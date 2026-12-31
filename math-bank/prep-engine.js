'use strict'
const Prep18=(()=>{
 const E=Exam12,P=Planner15,R=MathRecords,M=E.map
 const official=Date.parse('2027-04-12')/864e5,key='math.exam.prep.v18',demoKey=key+'.sample'
 const years=Array.from({length:15},(_,i)=>2026-i)
 const settings=(level=0)=>({level,date:official,targets:[null,65,70],mins:20})
 const valid=x=>x&&[0,1,2].includes(x.level)&&Number.isInteger(x.date)&&x.date>0&&x.date<100000&&[10,15,20,30,45,60].includes(x.mins)&&Array.isArray(x.targets)&&[1,2].every(p=>Number.isInteger(x.targets[p])&&x.targets[p]>=1&&x.targets[p]<=100)
 const getQs=(year,p)=>E.pool({p,mode:'year',year},{})
 const modes=['year','mix','weak','topic']
 function analyse(db,raw,today){
  const data=P.source(raw,today),state=data.state,completed=E.summary(db)
  const records=db.history.filter(s=>s.status==='done'&&s.logged&&!s.demo&&modes.includes(s.cfg.mode)&&R.day(s.finish)<=today).map(s=>{
   const r=E.results(s)
   return {...r,s,p:s.cfg.p,year:s.cfg.year,mode:s.cfg.mode,finish:s.finish,seconds:Math.round((s.finish-s.start)/1000),rate:r.got/r.max}
  }).sort((a,b)=>b.finish-a.finish)
  const map=years.flatMap(year=>[1,2].map(p=>{
   const qs=getQs(year,p),k=year+'-'+p,x=completed[k]
   const graded=qs.filter(q=>state.byId.get(q.id)?.last),unseen=qs.filter(q=>!state.byId.get(q.id)?.last)
   const mistakes=graded.filter(q=>state.byId.get(q.id).last.score<q.max)
   const run=db.session
   const current=run?.cfg.mode==='year'&&run.cfg.year===year&&run.cfg.p===p?run:null
   const result=x&&R.day(x.finish)<=today?x:null
   return {k,year,p,qs,graded,mistakes,unseen,current,result,rate:result?result.got/result.max:null,status:current?'active':result?'done':graded.length?'partial':'fresh'}
  }))
  const latest=[null,...[1,2].map(p=>map.filter(x=>x.p===p&&x.result).sort((a,b)=>b.result.finish-a.result.finish)[0]||null)]
  const count=map.filter(x=>x.result).length
  return {map,latest,count,records,data,state,session:db.session}
 }
 function trend(records,p){
  const rows=records.filter(x=>x.p===p&&x.mode==='year').reverse()
  const last=rows.at(-1),before=rows.at(-2)
  const topics=new Map()
  for(const x of rows)for(const g of x.groups){
   const v=topics.get(g.topic)||{labels:g.labels,lost:0,max:0,n:0}
   v.lost+=g.max-g.score;v.max+=g.max;v.n+=g.items.length;topics.set(g.topic,v)
  }
  return {rows,change:before?Math.round(last.rate*100)-Math.round(before.rate*100):null,topics:[...topics.values()].filter(x=>x.lost>0).sort((a,b)=>b.lost-a.lost).slice(0,3)}
 }
 function sprint(cfg,data,today,old=null,now=Date.now()){
  if(!valid(cfg))throw Error('Invalid settings')
  if(cfg.date<=today)return null
  const end=Math.min(cfg.date-1,today+6)
  const conf={...P.defaults(today,cfg.level),mins:cfg.mins,end,days:[0,1,2,3,4,5,6]}
  const keep=old&&old.start===today&&P.check(old)
  if(keep){
   P.reconcile(old,data,today)
   const stamp=data.attempts.length+'-'+(data.attempts.at(-1)?.at||0)
   if(old.cfg.level===cfg.level&&old.cfg.mins===cfg.mins&&old.cfg.end===end&&old.stamp===stamp)return old
  }
  const plan=P.create(conf,today,data,keep?old:null,keep&&old.cfg.mins===cfg.mins&&old.cfg.level===cfg.level?'refresh':'edit',now)
  return plan
 }
 function read(store,k,level){
  const str=store.getItem(k)
  if(str===null)return {cfg:settings(level),plan:null,rev:0}
  const obj=JSON.parse(str)
  if(!valid(obj.cfg)||!Number.isSafeInteger(obj.rev)||obj.rev<0||obj.plan&&!P.check(obj.plan))throw Error('Invalid data')
  return obj
 }
 function write(store,k,obj){
  if(!valid(obj.cfg)||obj.plan&&!P.check(obj.plan)||read(store,k).rev!==obj.rev)throw Error('Stale settings')
  store.setItem(k,JSON.stringify({...obj,rev:obj.rev+1}));obj.rev++
 }
 function example(today){
  const raw=Diagnosis.example(M,today),db=E.empty()
  const sets=[[2017,1,55],[2018,2,57],[2019,1,52],[2019,2,62],[2020,1,61],[2020,2,64],[2021,2,69],[2022,1,64],[2023,2,72],[2024,1,71],[2025,2,78],[2025,1,74]]
  for(const [j,[year,p,target]] of sets.entries()){
   const cfg={year,p,mode:'year',mins:p===1?135:75,count:3,topic:''}
   const qs=getQs(year,p),finish=(today-(sets.length-j)*3)*864e5+3600000
   const span=cfg.mins*60000-(j%4)*90000
   const s=E.create(cfg,qs,finish-span)
   const total=E.total(qs,q=>q.max)
   let used=0
   for(const [i,q] of qs.entries()){
    const blank=i===qs.length-1&&j%3===0,wrong=(i*37+year*11)%100>=target
    const score=blank?0:p===1?Math.max(0,Math.min(q.max,Math.round(q.max*target/100)+(i%3)-1)):Number(!wrong)
    if(!blank){if(p===1)s.manual[q.id]=true;else s.answers[q.id]=score?q.answer:q.answer==='A'?'B':'A'}
    s.grades[q.id]=score
    s.ms[q.id]=i===qs.length-1?span-used:Math.floor(span*q.max/total);used+=s.ms[q.id]
    if(score<q.max)s.causes[q.id]=i%6
    raw.attempts.push({id:q.id,score,at:finish,reason:s.causes[q.id]??null})
   }
   s.finish=finish;s.timeout=finish===s.end;s.status='done';s.logged=true;db.session=s;E.archive(db)
  }
  raw.attempts.sort((a,b)=>a.at-b.at)
  return {db,raw}
 }
 return {official,key,demoKey,years,settings,valid,analyse,trend,sprint,read,write,example}
})()
