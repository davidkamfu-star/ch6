'use strict'
const Planner15=(()=>{
 const R=MathRecords,D=Daily,X=Diagnosis,M=D.index(rows7,topics7),pool=[...M.values()]
 const key='math.revision.plan.v15',demoKey=key+'.example',minutes=[10,15,20,30,45,60,75,90]
 const weekday=d=>((d+3)%7+7)%7
 const validDay=x=>Number.isInteger(x)&&x>=0&&x<200000
 const hit=(item,day)=>item.manual||item.done!=null
 const sum=a=>a.reduce((n,x)=>n+M.get(x.id).cost,0)
 const total=days=>{
  const list=days.flatMap(d=>d.items),completed=list.filter(hit)
  return {count:list.length,done:completed.length,minutes:sum(list),spent:sum(completed),days:days.filter(x=>x.items.length).length}
 }
 function defaults(today,level=0){
  return {end:today+27,level,mins:20,days:[0,1,2,3,4,5,6].filter(x=>x!==((weekday(today)+6)%7)),focus:-1,paper:0}
 }
 function valid(c,start){
  return c&&validDay(start)&&validDay(c.end)&&c.end>=start&&c.end-start<=365&&[0,1,2].includes(c.level)&&minutes.includes(c.mins)&&Array.isArray(c.days)&&c.days.length>0&&c.days.every(x=>Number.isInteger(x)&&x>=0&&x<7)&&new Set(c.days).size===c.days.length&&Number.isInteger(c.focus)&&c.focus>=-1&&c.focus<6&&[0,1,2].includes(c.paper)
 }
 function source(raw,today){
  const attempts=raw.attempts.filter(a=>Number.isSafeInteger(a.at)&&a.at>0&&R.day(a.at)<=today&&M.has(a.id)&&Number.isInteger(a.score)&&a.score>=0&&a.score<=M.get(a.id).max).sort((a,b)=>a.at-b.at)
  const state=R.analyse({attempts,bookmarks:raw.bookmarks||[]},M,today)
  return {attempts,state,weak:D.insights(state)}
 }
 function check(plan){
  if(!plan||!valid(plan.cfg,plan.start)||!Array.isArray(plan.days)||plan.days.length!==plan.cfg.end-plan.start+1||!validDay(plan.asOf)||!Number.isSafeInteger(plan.rev)||!Number.isSafeInteger(plan.created))return false
  return plan.days.every((d,i)=>d.day===plan.start+i&&Array.isArray(d.items)&&d.items.length<=50&&new Set(d.items.map(x=>x.id)).size===d.items.length&&d.items.every(x=>M.has(x.id)&&['due','carry','focus','weak','mix','review','new','saved'].includes(x.reason)&&(x.done==null||Number.isInteger(x.done)&&x.done>=0&&x.done<=M.get(x.id).max)))
 }
 function read(store,name=key){
  const str=store.getItem(name)
  if(str===null)return null
  const plan=JSON.parse(str)
  if(!check(plan))throw Error('Invalid plan')
  return plan
 }
 function write(store,plan,name=key){
  if(!check(plan))throw Error('Invalid plan')
  const old=read(store,name)
  if((old?.rev||0)!==plan.rev)throw Error('Stale plan')
  store.setItem(name,JSON.stringify({...plan,rev:plan.rev+1}));plan.rev++
 }
 // Link each scored attempt once, to the latest eligible assignment.
 function reconcile(plan,data,today){
  const assignments=new Map()
  for(const d of plan.days){
   if(d.day>today)break
   for(const item of d.items){
    const seq=assignments.get(item.id)||[]
    seq.push({day:d.day,item});assignments.set(item.id,seq)
   }
  }
  let changed=false
  for(const a of data.attempts){
   if(a.at<plan.created)continue
   const seq=assignments.get(a.id)
   if(!seq)continue
   const assignment=seq.findLast(x=>x.day<=R.day(a.at))
   if(assignment&&(assignment.item.last||0)<a.at){assignment.item.done=a.score;assignment.item.last=a.at;changed=true}
  }
  return changed
 }
 function create(cfg,today,data,prev=null,mode='new',now=Date.now()){
  const renew=!prev||prev.cfg.end<today&&mode==='edit'
  const start=renew?today:prev.start
  if(!valid(cfg,start))throw Error('Invalid plan settings')
  const plan={stamp:data.attempts.length+'-'+(data.attempts.at(-1)?.at||0),start,created:renew?now:prev.created,asOf:today,rev:prev?.rev||0,cfg,days:[]}
  const state=data.state,weak=new Set(data.weak.map(w=>w.topic)),used=new Map(),carry=new Set()
  const axis=q=>X.axis(q.topic)
  const permit=q=>(!cfg.paper||cfg.paper===q.p)&&q.cost<=cfg.mins
  const choices=pool.filter(permit),soon=new Map(state.pending.map(x=>[x.q.id,x.due]))
  const sameDay=prev?.asOf===today
  const first=mode==='refresh'&&sameDay?today+1:today
  for(const d of renew?[]:prev.days){
   if(d.day>=first||d.day>cfg.end)break
   plan.days.push(d)
   for(const item of d.items){
    used.set(item.id,d.day)
    if(d.day===today||hit(item))carry.delete(item.id)
    else if(d.day<today)carry.add(item.id)
   }
  }
  const candidates=choices.map(q=>{
   const last=state.byId.get(q.id),a=axis(q)
   return {q,a,due:soon.get(q.id),weak:weak.has(q.topic),prior:last?.last,star:last?.saved}
  })
  const positions=new Map()
  for(const x of candidates){
   const id=x.q.id
   if(used.has(id)&&!carry.has(id))positions.set(id,used.get(id))
  }
  const previous=prev?.days.find(d=>d.day===today)
  const rotated=(day,n)=>Math.floor(Math.abs(Math.sin((day+1)*.719+n*7.971))*1000)%100
  const dueList=candidates.filter(x=>x.due!=null).sort((a,b)=>a.due-b.due||Number(b.weak)-Number(a.weak))
  const carryList=candidates.filter(x=>carry.has(x.q.id))
  const weakList=candidates.filter(x=>x.weak)
  const focusList=candidates.filter(x=>x.a===cfg.focus)
  const general=candidates.slice().sort((a,b)=>Number(!!a.prior)-Number(!!b.prior)||b.q.year-a.q.year||a.q.n-b.q.n)
  const lastUsed=new Map(positions)
  const scheduled=new Set(plan.days.find(d=>d.day===today)?.items.filter(x=>!(soon.get(x.id)>today)).map(x=>x.id)||[])
  for(let day=start+plan.days.length;day<=cfg.end;day++){
   const items=day===today&&previous?previous.items.filter(hit):[]
   plan.days.push({day,items})
   const ids=new Set(items.map(x=>x.id))
   for(const id of ids){if(!(soon.get(id)>day))scheduled.add(id);lastUsed.set(id,day)}
   if(!cfg.days.includes(weekday(day)))continue
   const remaining=cfg.end-day
   let left=cfg.mins-sum(items),i=items.length
   const usedTopics=new Set(),topics=new Set()
   const cycles=remaining<7?[0,1,2,0,1,2]:[0,0,1,0,1,2]
   const desired=cycles[(day-start)%6]
   const target=cfg.level===0?Math.min(1,desired):cfg.level===1?Math.max(1,desired):desired===0?1:2
   function choose(list,aim,band,kind){
    let best=null,min=Infinity
    for(let j=0;j<list.length;j++){
     const o=list[j],q=o.q,id=q.id
     if(ids.has(id)||q.cost>left)continue
     if(!cfg.paper&&aim===1&&q.p===2&&kind!=='mix')continue
     if(kind==='due'&&(o.due>day||scheduled.has(id)))continue
     if(kind==='carry'&&(scheduled.has(id)||o.due!=null&&o.due>day))continue
     if(kind!=='due'&&kind!=='carry'&&(o.due!=null&&!scheduled.has(id)||lastUsed.has(id)&&day-lastUsed.get(id)<7))continue
     if(kind!=='due'&&o.prior&&R.day(o.prior.at)===day)continue
     if(kind==='due'&&best&&o.due>best.due)break
     let weight=(q.p===aim?0:85)+Math.abs(q.band-band)*23+(usedTopics.has(q.topic)?16:0)+(topics.has(o.a)?5:0)+(2026-q.year)*.85+rotated(day,j)*.1
     if(kind!=='due'){
      if(o.prior)weight+=55
      if(lastUsed.has(id))weight+=130+Math.max(0,100-(day-lastUsed.get(id)))
      if(o.star&&!o.prior)weight-=15
     }
     if(weight<min){best=o;min=weight}
    }
    return best
   }
   while(left>=2&&items.length<45){
    const aim=cfg.paper||(i%4===1?1:2)
    const kinds=i===0?['due','carry','focus','weak']:i===1?['carry','focus','weak']:i%4===2?['focus','weak','due']:i%4===3?[]:['due','carry','focus']
    let o,reason
    for(const k of kinds){
     o=choose(({due:dueList,carry:carryList,weak:weakList,focus:focusList})[k],aim,target,k)
     if(o){reason=k;break}
    }
    if(!o){o=choose(general,aim,target,'mix');if(!o)break
     reason=o.prior||lastUsed.has(o.q.id)?'review':o.star?'saved':remaining<7?'mix':'new'}
    const q=o.q
    ids.add(q.id);scheduled.add(q.id);lastUsed.set(q.id,day)
    usedTopics.add(q.topic);topics.add(o.a);left-=q.cost
    items.push({id:q.id,reason,manual:false});i++
   }
  }
  return plan
 }
 function week(plan,day){
  const n=Math.max(0,Math.min(Math.floor((day-plan.start)/7),Math.floor((plan.days.length-1)/7)))
  return plan.days.slice(n*7,n*7+7)
 }
 return {M,key,demoKey,minutes,weekday,valid,defaults,source,check,read,write,create,reconcile,hit,sum,total,week}
})()
