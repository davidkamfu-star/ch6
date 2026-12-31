'use strict'
const Report19=(()=>{
 const E=Exam12,X=Diagnosis,R=MathRecords,M=E.map,A=Assign17
 const daysList=[7,14,30,0]
 const day=a=>R.day(a.at)
 const summary=rows=>{
  let score=0,max=0,full=0
  for(const {q,last} of rows){score+=last.score;max+=q.max;full+=Number(last.score===q.max)}
  return {n:rows.length,score,max,rate:max?score/max:null,full,lost:max-score}
 }
 const valid=(a,today)=>{
  const q=M.get(a?.id)
  return q&&Number.isSafeInteger(a.at)&&a.at>0&&day(a)<=today&&Number.isInteger(a.score)&&a.score>=0&&a.score<=q.max
 }
 function period(attempts,from,to){
  const rows=new Map(),dates=new Set()
  for(const a of attempts){
   const d=day(a)
   if(d<from||d>to)continue
   dates.add(d)
   rows.set(a.id,{q:M.get(a.id),last:a})
  }
  const items=[...rows.values()]
  return {...summary(items),items,days:dates.size,from,to}
 }
 function analyse(raw,{today=R.day(),days=30,paper=0,db=null,person=null,startDay=null}={}){
  if(!daysList.includes(days)||![0,1,2].includes(paper)||!Number.isInteger(today))throw Error('Bad scope')
  const attempts=raw.attempts.filter(a=>valid(a,today)&&(!paper||M.get(a.id).p===paper)).sort((a,b)=>a.at-b.at)
  if(startDay!==null&&(!Number.isInteger(startDay)||startDay>today||days!==0))throw Error('Bad date range')
  const start=startDay!==null?startDay:days?today-days+1:attempts.length?day(attempts[0]):today
  const v=period(attempts,start,today)
  const prior=days?period(attempts,start-days,start-1):null
  const diff=prior?.n&&v.n?Math.round(100*v.rate)-Math.round(100*prior.rate):null
  const history=R.analyse({attempts,bookmarks:[]},M,today)
  const items=v.items.map(r=>history.byId.get(r.q.id))
  const recovered=items.filter(r=>r.error&&r.last.score===r.q.max)
  const due=items.filter(r=>r.due!=null&&r.due<=today).sort((a,b)=>a.due-b.due)
  const pending=items.filter(r=>r.last.score<r.q.max)
  const errors=new Map()
  for(const r of pending){
   const i=r.last.reason,code=Number.isInteger(i)&&R.reasons[0][i]?i:-1
   const x=errors.get(code)||{code,n:0,lost:0}
   x.n++;x.lost+=r.q.max-r.last.score;errors.set(code,x)
  }
  const causes=[...errors.values()].sort((a,b)=>b.lost-a.lost||b.n-a.n)
  const split=test=>summary(items.filter(r=>test(r.q)))
  const areas=X.groups.map((labels,k)=>({labels,k,...split(q=>X.axis(q.topic)===k)}))
  const byPaper=[1,2].filter(k=>!paper||paper===k).map(p=>({p,...split(q=>q.p===p)}))
  const topics=[...new Set(items.map(r=>r.q.topic))].map(k=>{
   const list=items.filter(r=>r.q.topic===k).sort((a,b)=>(b.q.max-b.last.score)-(a.q.max-a.last.score)||b.last.at-a.last.at)
   const q=list[0].q
   return {k,p:q.p,labels:q.labels,axis:X.axis(k),items:list,...summary(list)}
  }).sort((a,b)=>b.lost-a.lost||a.rate-b.rate||b.n-a.n)
  const reliable=areas.filter(x=>x.n>=3).sort((a,b)=>b.rate-a.rate||b.n-a.n)
  const strength=reliable.find(x=>x.rate>=.7)||null
  const focus=topics.find(x=>x.lost>0&&x.n>=3)||topics.find(x=>x.lost>0)||null
  const picks=[]
  function add(x,why){
   if(!x||picks.length>=3||picks.some(y=>y.q.id===x.q.id))return
   picks.push({q:x.q,why,reason:x.last?.reason,score:x.last?.score})
  }
  if(focus)add(focus.items[0],'loss')
  add(due.find(x=>!picks.some(z=>z.q.id===x.q.id)),'due')
  for(const x of topics)if(x.lost)add(x.items[0],'loss')
  for(const x of pending)add(x,'loss')
  for(const x of due)add(x,'due')
  const pool=[...M.values()].filter(q=>!paper||q.p===paper)
  if(picks.length<3){
   const seen=new Set(history.graded.map(x=>x.q.id))
   const targets=[focus?.axis??areas.find(x=>!x.n)?.k??0,...areas.slice().sort((a,b)=>a.n-b.n).map(x=>x.k)]
   for(const axis of targets){
    const opts=pool.filter(q=>X.axis(q.topic)===axis&&!seen.has(q.id)&&!picks.some(y=>y.q.id===q.id))
    opts.sort((a,b)=>Number(b.topic===focus?.k)-Number(a.topic===focus?.k)||a.band-b.band||b.year-a.year||a.n-b.n)
    if(opts.length)add({q:opts[0]},'new')
    if(picks.length===3)break
   }
   if(picks.length<3)for(const x of history.graded)add(x,'review')
  }
  const length=today-start+1,n=Math.min(days===30?6:7,length)
  const series=Array.from({length:n},(_,i)=>period(attempts,start+Math.floor(length*i/n),start+Math.floor(length*(i+1)/n)-1))
  const mocks=db&&!person?Object.values(E.summary(db)).filter(x=>(!paper||x.p===paper)&&R.day(x.finish)>=start&&R.day(x.finish)<=today).sort((a,b)=>b.finish-a.finish):[]
  const jobs=person?A.stats(person.jobs.filter(j=>R.day(j.at)<=today).map(j=>A.track(person,j,today))):null
  return {...v,items,paper,daysRange:days,prior,diff,areas,byPaper,topics,causes,picks,series,recovered,due,focus,strength,mocks,jobs,pool:pool.length}
 }
 function roster(store,demo,index,rev,today){
  const C=Class16
  let data=C.read(store,demo?C.demoKey:C.key)
  if(demo&&!data.rev)data=C.demo(today)
  if(!Number.isInteger(index)||!data.people[index]||data.rev!==rev)throw Error('Roster changed')
  return data.people[index]
 }
 return {analyse,daysList,roster}
})()
