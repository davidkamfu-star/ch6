'use strict'
const Diagnosis = (()=>{
 const R=MathRecords, D=Daily, RunKey='math.diagnostic.run.v8'
 const groups=[
  ['數與應用','Numbers',[0,2,7,'A1-5','A1-6','A1-7','A1-9','A2-16','A2-37']],
  ['代數','Algebra',[1,3,4,5,8,'A1-0','A1-1','A1-2','A1-3','A1-4','A1-8','A1-10','A2-17','B-24','B-26','B-28']],
  ['圖像坐標','Graphs',[6,9,15,16,'A1-11','A2-18','A2-19','A2-20','B-25','B-27','B-29']],
  ['幾何與量度','Geometry',[10,12,13,'A1-12','A1-13','A2-23','A2-36','B-31']],
  ['三角學','Trig',[11,14,'B-30']],
  ['統計與概率','Data',[17,18,'A1-14','A1-15','A2-21','A2-22','A2-35','B-32','B-33','B-34']]
 ]
 const areas=new Map(groups.flatMap((x,i)=>x[2].map(k=>[String(k),i])))
 const axis=k=>areas.get(String(k))
 const dataset=(map,raw,today=R.day(),paper=0,days=0)=>{
  const pool=[...map.values()].filter(q=>!paper||q.p===paper)
  const from=days?today-days+1:-Infinity, all=raw.attempts.filter(a=>{
   const q=map.get(a.id)
   return q&&(!paper||q.p===paper)&&Number.isInteger(a.score)&&a.score>=0&&a.score<=q.max&&Number.isSafeInteger(a.at)&&a.at>0&&R.day(a.at)<=today
  }).sort((a,b)=>a.at-b.at)
  const first=new Map()
  for(let a of all)if(!first.has(a.id))first.set(a.id,a)
  const attempts=all.filter(a=>R.day(a.at)>=from)
  function byQuestion(list){
   const m=new Map()
   for(const a of list){
    const q=map.get(a.id)
    if(!m.has(a.id))m.set(a.id,{q,first:first.get(a.id),errors:0,history:[]})
    const r=m.get(a.id)
    if(a.score<q.max){r.errors++;r.miss=a}
    r.last=a;r.history.push(a)
   }
   return [...m.values()].reverse().sort((a,b)=>b.last.at-a.last.at)
  }
  function stats(items){
   let score=0,max=0,full=0,initial=0,wrong=[],time=0,nTime=0
   for(const r of items){
    score+=r.last.score; max+=r.q.max
    if(r.last.score===r.q.max)full++;else wrong.push(r)
    if(r.first.score===r.q.max)initial++
    if(r.last.seconds>0&&Number.isSafeInteger(r.last.seconds)){time+=r.last.seconds;nTime++}
   }
   return {n:items.length,items,score,max,full,initial,wrong,repeated:wrong.filter(r=>r.errors>=2),avg:nTime?Math.round(time/nTime):null,nTime,rate:max?score/max:null,priority:items.length>=3&&wrong.length>=2}
  }
  const list=byQuestion(attempts)
  const calc=(name,test)=>({name,...stats(list.filter(r=>test(r.q))),pool:pool.filter(test)})
  const topics=[...new Set(pool.map(q=>q.topic))].map(k=>({...calc(k,q=>q.topic===k),axis:axis(k)}))
  const axes=groups.map((g,i)=>({...calc(i,q=>axis(q.topic)===i),topics:topics.filter(x=>x.axis===i)}))
  const bands=[0,1,2].map(i=>calc(i,q=>q.band===i))
  const histories=days===7?7:days===30?6:4,span=days===7?1:days===30?5:7
  const periods=Array.from({length:histories},(_,i)=>{
   const to=today-(histories-1-i)*span,start=to-span+1
   return {start,to,...stats(byQuestion(attempts.filter(a=>R.day(a.at)>=start&&R.day(a.at)<=to)))}
  })
  const errors=list.filter(x=>x.miss).sort((a,b)=>b.miss.at-a.miss.at)
  const priority=topics.filter(x=>x.priority).sort((a,b)=>a.rate-b.rate||b.wrong.length-a.wrong.length)
  const compare=(a,b)=>a.rate-b.rate||b.n-a.n
  const active=priority[0]?.axis??axes.filter(x=>x.n>=3).sort(compare)[0]?.name??axes.filter(x=>x.n).sort(compare)[0]?.name??0
  return {...stats(list),axes,topics,periods,bands,errors,priority,active,today,pool}
 }
 const activeRun=()=>{
  const p=D.get(RunKey)
  return D.valid(p)&&p.ids.length<=18&&/^[a-z0-9]+$/.test(p.uid)?p:null
 }
 function start(ids,kind){
  const start=Date.now(),p={ids,start,uid:start.toString(36),kind}
  if(!D.valid(p)||ids.length>18)return
  try{localStorage.setItem(RunKey,JSON.stringify(p));return p}catch{return null}
 }
 function choose(map,attempts,n=6,topic=null,area=null,paper=0){
  const last=new Map()
  for(const x of attempts)last.set(x.id,x)
  const rank=q=>!last.has(q.id)?0:last.get(q.id).score<q.max?1:2
  const pool=[...map.values()].filter(q=>topic!==null?String(q.topic)===String(topic):area!==null?axis(q.topic)===area&&(!paper||q.p===paper):q.p===2)
  const ids=[],used=new Map()
  for(let i=0;i<n;i++){
   const set=pool.filter(q=>!ids.includes(q.id)&&(topic!=null||area!=null||axis(q.topic)===i%6))
   if(!set.length)break
   // Start with the most accessible unseen item in each area and vary the following rounds.
   const turn=topic===null&&area===null?Math.min(2,Math.floor((set.filter(q=>last.has(q.id)).length+i/6))):i%3
   const value=q=>(i===0&&(topic!==null||area!==null)&&rank(q)===1?-1:rank(q))*100+(used.get(q.topic)||0)*8+Math.abs(q.band-turn)*3+(2026-q.year)*.35+q.cost*.05+q.n*.005
   set.sort((a,b)=>value(a)-value(b))
   ids.push(set[0].id);used.set(set[0].topic,(used.get(set[0].topic)||0)+1)
  }
  return ids
 }
 function example(map,today=R.day()){
  let attempts=[]
  const add=(q,offset,ok,cause,seconds)=>{
   const at=(today-offset)*86400000+3600000+attempts.length*93000
   attempts.push({id:q.id,score:ok?q.max:Math.floor(q.max*.35),reason:ok?null:cause,seconds,at})
  }
  groups.forEach((g,i)=>{
   const arr=[...map.values()].filter(q=>axis(q.topic)===i&&q.p===2).sort((a,b)=>b.year-a.year||a.n-b.n)
   let subset=arr.filter(q=>q.topic===[2,3,15,12,14,18][i]).slice(0,4)
   subset.push(...arr.filter(q=>!subset.includes(q)&&q.topic!==subset[0].topic).slice(0,4))
   subset.forEach((q,k)=>{
    const ok=k>=[1,3,2,1,4,2][i]
    if(k===0||k===6)add(q,26-i,false,k===0?7:1,68)
    add(q,[0,1,2,5,9,12,16,20][k],ok,[1,6,3,8,8,0][i],57+((i+5)*19+k*7)%71)
   })
   const long=[...map.values()].filter(q=>q.p===1&&axis(q.topic)===i).sort((a,b)=>b.year-a.year||a.n-b.n)
   for(let j=0;j<3;j++)add(long[j],j*7+3,i!==4||j===2,4,171+j*54)
  })
  return {attempts:attempts.sort((a,b)=>a.at-b.at),bookmarks:[]}
 }
 return {axis,groups,dataset,choose,start,activeRun,example}
})()
