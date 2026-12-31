'use strict'
const Assign17=(()=>{
 const C=Class16,M=C.M,R=MathRecords,X=Diagnosis,pool=[...M.values()],sum=C.total
 const area=q=>X.axis(q.topic)
 const guard=(ok,k='invalid')=>{if(!ok)throw Error(k)}
 function track(s,j,day){
  const valid=s.attempts.filter(x=>x.at>=j.at&&R.day(x.at)<=day&&j.ids.includes(x.id))
  const first=new Map(),last=new Map()
  for(const a of valid){
   if(!first.has(a.id)||first.get(a.id)>a.at)first.set(a.id,a.at)
   if(!last.has(a.id)||last.get(a.id).at<a.at)last.set(a.id,a)
  }
  const done=last.size,complete=done===j.ids.length,late=!complete&&day>j.end
  const finish=complete?Math.max(...first.values()):null
  const onTime=complete&&R.day(finish)<=j.end
  const errors=j.ids.filter(id=>last.has(id)&&last.get(id).score<M.get(id).max)
  const possible=sum([...last.keys()],id=>M.get(id).max),earned=sum([...last.values()],a=>a.score)
  return {s,j,done,complete,late,onTime,finish,errors,last,possible,earned}
 }
 function stats(rows){
  const n=rows.length,complete=rows.filter(x=>x.complete).length,late=rows.filter(x=>x.late).length
  const need=rows.filter(x=>x.errors.length).length,onTime=rows.filter(x=>x.onTime).length
  return {n,complete,late,need,onTime,rate:n?complete/n:null,progress:sum(rows,x=>x.done),total:sum(rows,x=>x.j.ids.length)}
 }
 function batches(db,group,day){
  const sets=new Map()
  for(const [idx,s] of db.people.entries()){
   if(group&&group!==s.group)continue
   for(const [k,j] of s.jobs.entries()){
    const id=j.batch?'b'+j.batch:'i'+idx+'-'+k
    if(!sets.has(id))sets.set(id,{id,at:j.at,end:j.end,title:j.title||'',mode:j.mode||'single',axis:j.axis??-1,parent:j.parent,rows:[]})
    const entry=sets.get(id)
    guard(entry.end===j.end&&entry.mode===(j.mode||'single')&&entry.title===(j.title||''))
    entry.rows.push({...track(s,j,day),idx})
   }
  }
  return [...sets.values()].map(x=>({...x,...stats(x.rows)})).sort((a,b)=>b.at-a.at)
 }
 function mix(list,n,paper,target){
  const result=[]
  while(list.length&&result.length<n){
   const wish=target===0?(result.length%5===2?1:2):result.length%3===1?1:2
   const idx=paper?0:list.findIndex(q=>q.p===wish)
   result.push(list.splice(Math.max(0,idx),1)[0].id)
  }
  return result
 }
 function plan(db,idxs,cfg,today,seed=0,source=null){
  const {mode,axis,paper,n}=cfg
  guard(['shared','tier','personal','repair'].includes(mode)&&[0,1,2].includes(paper)&&Number.isInteger(axis)&&axis>=-1&&axis<6&&Number.isInteger(n)&&n>0&&n<=20)
  guard(new Set(idxs).size===idxs.length&&idxs.every(i=>db.people[i]))
  const base=pool.filter(q=>(axis<0||area(q)===axis)&&(!paper||paper===q.p))
  const variants=new Map()
  return idxs.map(idx=>{
   const s=db.people[idx],level=s.level
   let ids=[]
   if(mode==='personal')ids=C.suggest(s,today,axis,paper,n,seed).map(x=>x.q.id)
   else if(mode==='repair'){
    const row=source?.rows.find(r=>r.idx===idx)
    guard(row&&row.errors.length)
    const missed=row.errors.map(id=>M.get(id)),used=new Set(row.j.ids)
    const topics=new Set(missed.map(q=>q.topic)),areas=new Set(missed.map(area))
    const seen=new Set(s.attempts.map(a=>a.id))
    const rank=(q,i)=>Number(!topics.has(q.topic))*1000+Number(seen.has(q.id))*150+Math.abs(q.band-Math.max(0,level-1))*35+(2026-q.year)+((i*31+seed*23)%47)
    const extra=pool.filter(q=>areas.has(area(q))&&!used.has(q.id)).map((q,i)=>({q,r:rank(q,i)})).sort((a,b)=>a.r-b.r)
    const missedIds=row.errors.slice(0,Math.max(1,Math.floor(n/2)))
    ids=[...missedIds,...extra.map(x=>x.q.id)].slice(0,n)
   }else{
    const target=mode==='tier'?level:1
    if(!variants.has(target)){
     const ranked=base.map((q,i)=>{
      const distance=Math.abs(q.band-target)
      const cost=q.p===1?q.max*2+q.n:q.n
      const fallback=mode!=='tier'||!distance?0:target<q.band?cost*5:-cost*3
      const jitter=((i+1)*37+seed*19+target*11)%43
      return {q,r:distance*1000+fallback+(2026-q.year)*1.2+jitter}
     }).sort((a,b)=>a.r-b.r)
     const tier=ranked.filter(x=>x.q.band===target)
     const list=mode==='tier'&&tier.length>=n&&(!paper?new Set(tier.map(x=>x.q.p)).size===2:true)?tier:ranked
     variants.set(target,mix(list.map(x=>x.q),n,paper,target))
    }
    ids=variants.get(target).slice()
   }
   return {idx,level,ids}
  })
 }
 function issue(db,plans,opts,at=Date.now()){
  guard(plans.length&&new Set(plans.map(x=>x.idx)).size===plans.length)
  guard(!db.people.some(s=>s.jobs.some(j=>j.at===at)))
  const people=db.people.slice()
  for(const {idx,level,ids} of plans){
   const s=people[idx]
   guard(s&&s.level===level)
   const j=C.job({...opts,at,batch:at,level,ids})
   people[idx]={...s,jobs:[j,...s.jobs]}
  }
  return {...db,people}
 }
 function receive(row,obj,now=Date.now()){
  guard(obj?.work===C.pack(row.j)&&obj.type==='math-teacher-results','match')
  const added=C.incoming(obj)
  guard(added.length&&added.every(a=>row.j.ids.includes(a.id)&&a.at>=row.j.at&&a.at<=now+300000),'match')
  return C.merge(row.s.attempts,added)
 }
 function samples(db,today){
  const init=[[-2,4,'tier'],[0,1,'shared'],[2,3,'tier'],[5,5,'personal'],[9,0,'shared']]
  for(const [k,[delta,axis,mode]] of init.entries()){
   const at=(today-9+k)*864e5+3600000,opts={mode,axis,title:'#auto',end:today+delta,n:k===0?5:4,paper:0}
   const plans=plan(db,db.people.map((s,i)=>i),opts,today,k)
   db.people=issue(db,plans,opts,at).people
   for(const [i,s] of db.people.entries()){
    const ids=s.jobs[0].ids
    const count=k===0?(i%4===0?2:ids.length):k===1?(i%3===0?1:ids.length):k===2?i%4===0?ids.length:i%3:k===3?i%3:0
    for(let z=0;z<count;z++){
     const q=M.get(ids[z]),ok=(i+z+k)%3!==0
     s.attempts.push({id:q.id,at:at+864e5*(1+i%4)+z*18e4,score:ok?q.max:Math.floor(q.max*.35),reason:ok?null:(z+i)%8})
    }
    s.attempts=C.merge([],s.attempts)
   }
  }
 }
 const label=(x,en)=>x.title&&x.title!=='#auto'?x.title:x.axis>=0?[['數與應用小測','Number skills'],['代數鞏固練習','Algebra practice'],['圖像與坐標','Graphs & coordinates'],['幾何與量度','Geometry & measures'],['三角學應用','Applied trigonometry'],['統計與概率','Statistics & probability']][x.axis][en]:x.mode==='single'?x.rows[0].s.name+' · '+['個別功課','Individual work'][en]:['綜合練習','Mixed practice'][en]
 return {label,track,stats,batches,plan,issue,receive,samples}
})()
