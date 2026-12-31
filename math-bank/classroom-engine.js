'use strict'
const Class16=(()=>{
 const R=MathRecords,M=Daily.index(rows7,topics7),X=Diagnosis,qs=[...M.values()],key='math.teacher.roster.v16',demoKey=key+'.demo'
 const valid=(ok,msg='invalid')=>{if(!ok)throw Error(msg)}
 const total=(arr,f)=>arr.reduce((n,x)=>n+f(x),0)
 const identity=s=>s.trim().normalize('NFKC').toLowerCase()
 const text=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\u0000-\u001f\u007f]/.test(s)
 const clean=({id,at,score,reason})=>({id,at,score,reason})
 function merge(a,b,now=Date.now()){
  const seen=new Map()
  for(const x of [...a,...b]){
   const q=M.get(x.id)
   valid(q&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=now+300000&&Number.isInteger(x.score)&&x.score>=0&&x.score<=q.max)
   valid(x.reason===null||Number.isInteger(x.reason)&&x.reason>=0&&x.reason<R.reasons[0].length&&x.score<q.max)
   const k=x.id+'/'+x.at,old=seen.get(k)
   valid(!old||old.score===x.score,'conflict')
   seen.set(k,clean(x))
  }
  return [...seen.values()].sort((a,b)=>a.at-b.at)
 }
 function incoming(obj){
  if(obj?.type==='hkdse-maths-progress')return merge([],R.validate(obj,M).attempts)
  valid(obj?.type==='math-teacher-results'&&obj.version===1&&Array.isArray(obj.attempts)&&obj.attempts.length<=100000)
  return merge([],obj.attempts)
 }
 function job(j){
  valid(j&&Number.isSafeInteger(j.at)&&j.at>0&&j.at<=Date.now()+3e5&&Number.isInteger(j.end)&&j.end>=R.day(j.at)&&j.end<=R.day(j.at)+365)
  valid(Array.isArray(j.ids)&&j.ids.length>=1&&j.ids.length<=20&&j.ids.every(x=>M.has(x))&&new Set(j.ids).size===j.ids.length)
  const basic={at:j.at,end:j.end,ids:j.ids.slice()}
  if(!j.batch)return basic
  valid(j.batch===j.at&&text(j.title,52)&&['shared','tier','personal','repair'].includes(j.mode))
  valid(Number.isInteger(j.axis)&&j.axis>=-1&&j.axis<6&&[0,1,2].includes(j.level))
  valid(!j.parent||Number.isSafeInteger(j.parent)&&j.parent>0&&j.parent<j.at)
  return {...basic,batch:j.at,title:j.title,mode:j.mode,axis:j.axis,level:j.level,parent:j.parent||null}
 }
 function pack(j){job(j);return [j.at,j.end,...j.ids].join(',')}
 function unpack(str){const [at,end,...ids]=str.split(',');return job({at:+at,end:+end,ids})}
 function check(raw){
  valid(raw?.type==='math-teacher-class'&&raw.version===1&&Number.isSafeInteger(raw.rev)&&raw.rev>=0&&Array.isArray(raw.people))
  const seen=new Set()
  const people=raw.people.map(s=>{
   valid(text(s.name,36)&&text(s.group,24)&&Array.isArray(s.attempts)&&Array.isArray(s.jobs)&&[0,1,2].includes(s.level))
   const k=JSON.stringify([identity(s.group),identity(s.name)])
   valid(!seen.has(k),'duplicate');seen.add(k)
   return {name:s.name.trim(),group:s.group.trim(),level:s.level,attempts:merge([],s.attempts),jobs:s.jobs.map(job)}
  })
  return {type:raw.type,version:1,rev:raw.rev,people}
 }
 const empty=()=>({type:'math-teacher-class',version:1,rev:0,people:[]})
 function read(store,k){const s=store.getItem(k);return s===null?empty():check(JSON.parse(s))}
 function save(store,k,raw){
  const next=check(raw)
  valid(read(store,k).rev===next.rev,'stale')
  next.rev++;store.setItem(k,JSON.stringify(next));return next
 }
 function count(arr){
  const possible=total(arr,x=>x.q.max),earned=total(arr,x=>x.last.score)
  return {n:arr.length,possible,earned,rate:possible?earned/possible:null}
 }
 function scores(s,today,period=0){
  const attempts=s.attempts.filter(a=>R.day(a.at)<=today)
  const state=R.analyse({attempts,bookmarks:[]},M,today)
  const rows=state.graded.filter(x=>!period||R.day(x.last.at)>today-period)
  const list=attempts.filter(x=>!period||R.day(x.at)>today-period)
  const last=attempts.at(-1)?.at,delay=last?today-R.day(last):Infinity
  const due=state.due.length
  const jobs=s.jobs.map(j=>{
   const done=j.ids.filter(id=>state.byId.get(id)?.last?.at>=j.at)
   return {...j,done,complete:done.length===j.ids.length,late:done.length<j.ids.length&&j.end<today}
  })
  const late=jobs.some(j=>j.late)
  const stats=count(rows)
  const low=stats.n>=3&&stats.rate<.6
  return {s,rows,list,stats,p1:count(rows.filter(x=>x.q.p===1)),p2:count(rows.filter(x=>x.q.p===2)),due,delay,last,state,jobs,late,low,flag:late||delay>=7||low||due>=10}
 }
 function summary(people,today,period=0){
  const rows=people.map(s=>scores(s,today,period)),entries=rows.flatMap(x=>x.rows)
  const series=Array(7).fill(0)
  for(const x of rows)for(const a of x.list){const i=6-today+R.day(a.at);if(i>=0&&i<7)series[i]++}
  const areas=X.groups.map((_,i)=>{
   const byStudent=rows.map(x=>({s:x.s,...count(x.rows.filter(e=>X.axis(e.q.topic)===i))})).filter(x=>x.n)
   return {i,byStudent,...count(entries.filter(e=>X.axis(e.q.topic)===i))}
  }).sort((a,b)=>(a.rate??2)-(b.rate??2)||b.n-a.n)
  return {rows,series,areas,stats:count(entries),active:rows.filter(x=>x.list.length).length,flag:rows.filter(x=>x.flag).length,due:total(rows,x=>x.due),attempts:total(rows,x=>x.list.length)}
 }
 // No names or scores are embedded in task links.
 function suggest(s,today,axis=-1,paper=0,size=5,offset=0){
  const m=scores(s,today),state=m.state
  const weak=new Set(Daily.insights(state).map(x=>x.topic))
  const errors=new Set(state.wrong.map(x=>x.q.topic))
  const pending=new Set(m.jobs.filter(j=>!j.complete).flatMap(j=>j.ids.filter(id=>!j.done.includes(id))))
  const pool=qs.filter(q=>(axis===-1||X.axis(q.topic)===axis)&&(!paper||paper===q.p))
  const candidates=pool.map((q,i)=>{
   const old=state.byId.get(q.id)
   const reason=old?.due!=null&&old.due<=today?0:old?.last?4:weak.has(q.topic)||errors.has(q.topic)?1:axis>=0?2:3
   const rank=reason*150+Number(pending.has(q.id))*1000+Math.abs(q.band-s.level)*16+(2026-q.year)+((i+1)*37+offset*13)%43/2
   return {q,reason,rank}
  }).sort((a,b)=>a.rank-b.rank)
  const result=[]
  while(result.length<size&&candidates.length){
   const k=result.length
   const pick=!paper&&k%3===1?candidates.findIndex(x=>x.q.p===1&&x.rank<1000):-1
   result.push(candidates.splice(pick>=0?pick:0,1)[0])
  }
  return result
 }
 function demo(today=R.day()){
  const roster=empty(),now=Date.now(),hour=36e5
  for(let i=0;i<12;i++){
   const group=i<8?'S6A':'S6B',name=group+' · '+String(i%8+1).padStart(2,'0')
   const s={name,group,attempts:[],level:[1,0,1,2,1,0,1,2][i%8],jobs:[]}
   const pool=qs.filter(q=>q.year>=2021)
   const size=[34,23,38,56,31,18,47,41,26,17,42,34][i]
   for(let j=0;j<size;j++){
    const q=pool[(j*47+i*31)%pool.length],axis=X.axis(q.topic)
    const rate=[.69,.52,.67,.91,.78,.6,.76,.86,.68,.51,.72,.84][i]-(axis===4?.29:axis===2?.15:0)
    const correct=((j*23+i*29)%101)/100<rate
    const days=[0,0,1,2,2,2,3,4,4,5,5,5,6,7,8,9,10,11,12,13,14,15,16][(j*13+i*9)%23]+(i===5?8:i===2?2:i===1?1:0)
    const at=Math.min(now-1000-j*1000,(today-days)*864e5+hour*(3+i%5)+j*6e4)
    s.attempts.push({id:q.id,score:correct?q.max:Math.floor(q.max*.36),at,reason:correct?null:(i+j)%9})
   }
   s.attempts.sort((a,b)=>a.at-b.at)
   if(i%3!==1)s.jobs.push({at:(today-5)*864e5,end:today+(i%4===0?-1:3),ids:[...new Set(s.attempts.slice(-3).map(a=>a.id).concat(s.attempts[i%2?size-4:0].id))]})
   roster.people.push(s)
  }
  if(typeof Assign17!=='undefined')Assign17.samples(roster,today)
  return check(roster)
 }
 return {M,key,demoKey,empty,check,read,save,merge,incoming,job,pack,unpack,count,scores,summary,suggest,demo,total}
})()
