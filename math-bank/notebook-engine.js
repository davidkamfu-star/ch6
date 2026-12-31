'use strict'
const Notebook=(()=>{
 const S=Smart,R=MathRecords,map=S.map
 // Match long-question topics with their corresponding Paper 2 concepts.
 const parallel={
  'A1-0':1,'A1-1':3,'A1-2':3,'A1-3':3,'A1-4':4,'A1-5':0,'A1-6':2,'A1-7':7,'A1-8':5,'A1-9':7,'A1-10':8,'A1-11':15,'A1-12':12,'A1-13':10,'A1-14':17,'A1-15':18,
  'A2-16':7,'A2-17':4,'A2-18':6,'A2-19':16,'A2-20':15,'A2-21':18,'A2-22':17,'A2-23':10,'A2-35':18,'A2-36':12,'A2-37':7,
  'B-24':5,'B-25':6,'B-26':1,'B-27':9,'B-28':8,'B-29':15,'B-30':14,'B-31':13,'B-32':18,'B-33':17,'B-34':17
 }
 const topic=q=>q.p===1?parallel[q.topic]:q.topic
 const due=x=>x.due!=null&&x.due<=x.today
 const states=['all','due','repeat','wrong','corrected','mastered','blank','notes']
 function build(raw,today=R.day()){
  const s=S.context(raw,today)
  const items=s.errors.map(x=>{
   const misses=x.history.filter(a=>a.score<x.q.max),wrong=x.last.score<x.q.max,mastered=x.due==null
   const repeat=!mastered&&misses.length>=2,unclassified=x.error.reason==null
   return {...x,today,misses,wrong,mastered,repeat,corrected:!wrong&&!mastered,blank:unclassified,notes:raw.corrections?.[x.q.id]||'',cause:unclassified?'na':String(x.error.reason)}
  })
  const rank=x=>x.mastered?6:due(x)?x.repeat?0:1:x.repeat&&x.wrong?2:x.wrong?3:4
  items.sort((a,b)=>rank(a)-rank(b)||(a.due??Infinity)-(b.due??Infinity)||b.misses.length-a.misses.length||b.error.at-a.error.at)
  return {s,items,byId:new Map(items.map(x=>[x.q.id,x])),today}
 }
 const matches=(x,kind)=>kind==='all'||(kind==='due'?due(x):states.includes(kind)&&!!x[kind])
 function filter(items,{kind='all',paper='',reason='',topic='',search=''}={}){
  const words=search.toLowerCase().trim().split(/\s+/)
  return items.filter(x=>{
   const q=x.q
   if(!matches(x,kind)||paper&&Number(paper)!==q.p||reason&&reason!==x.cause||topic&&String(q.topic)!==topic)return false
   if(!search)return true
   const text=[q.id,q.year,'Q'+q.n,...q.name,...q.labels,x.notes,...R.reasons.map(v=>v[x.cause]||'')].join(' ').toLowerCase()
   return words.every(w=>/^q\d+$/.test(w)?Number(w.slice(1))===q.n:text.includes(w))
  })
 }
 function breakdown(items){
  const counts=new Map()
  for(const x of items)counts.set(x.cause,(counts.get(x.cause)||0)+1)
  return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
 }
 function drill(state,x){
  const q=x.q,group=topic(q),id=q.id
  const pool=[...map.values()].filter(v=>v.id!==id&&topic(v)===group&&state.s.byId.get(v.id)?.due==null)
  const rank=v=>(state.s.byId.get(v.id)?.last?200:0)+(v.topic===q.topic?0:13)
    +(v.name[0]===q.name[0]?-25:0)+(q.band<v.band?18:0)+v.band*5+(2026-v.year)*.1+v.n*.0005
  pool.sort((a,b)=>rank(a)-rank(b))
  const picked=pool.slice(0,3)
  // Include a lower-band question where possible when the original has proved difficult.
  const foundation=pool.filter(v=>!state.s.byId.get(v.id)?.last&&v.band<q.band).sort((a,b)=>a.band-b.band||rank(a)-rank(b))[0]
  if(foundation&&!picked.includes(foundation))picked[picked.length-1]=foundation
  return picked.sort((a,b)=>a.band-b.band||rank(a)-rank(b))
 }
 function plan(state,x){
  const qs=drill(state,x)
  return {c:S.config({count:3,mode:'base'}),ids:qs.map(q=>q.id),why:Object.fromEntries(qs.map(q=>[q.id,state.s.byId.get(q.id)?.last?'again':'new'])),band:0,initial:0,source:x.q.id,seed:0,results:{},drafts:{},changes:0,streak:0}
 }
 function sample(today=R.day()){
  const attempts=[],corrections={}
  const make=(id,why,events,tip='')=>{
   const q=map.get(id)
   events.forEach(([days,score],i)=>{
    const at=(today-days)*86400000+3600000+attempts.length*47000
    const full=score===q.max
    const a={id,at,score,reason:full?null:why,seconds:65+i*15}
    if(q.p===2)a.answer=full?q.answer:q.answer==='A'?'C':'A'
    else a.note=''
    attempts.push(a)
   })
   if(tip)corrections[id]=tip
  }
  make('2025-40',8,[[16,0],[10,0],[4,0]],'先找出直線在底面上的投影，再標示所求的角。')
  make('A2-2026-13',6,[[15,3],[3,5]],'先寫出長度比 k，再用 k² 和 k³ 比較面積和體積。')
  make('2026-38',8,[[5,0],[2,0]])
  make('A1-2026-4',7,[[2,2]])
  make('2026-11',null,[[1,0]])
  make('2026-24',8,[[0,0]])
  make('2026-28',3,[[0,0]])
  make('2026-19',8,[[7,0],[6,1],[2,1]])
  make('A1-2026-7',6,[[3,2],[1,4]])
  make('2026-06',7,[[16,0],[15,1],[12,1],[5,1]])
  make('2026-03',7,[[35,0],[34,1],[31,1],[24,1],[10,1]])
  make('2026-27',8,[[33,0],[32,1],[29,1],[22,1],[8,1]])
  return {attempts:attempts.sort((a,b)=>a.at-b.at),corrections,bookmarks:[]}
 }
 return {build,due,filter,matches,breakdown,states,drill,plan,sample,topic}
})()
