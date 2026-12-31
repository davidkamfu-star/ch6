(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const X=root.Exam33||require('./exam33.js').Exam33
const A=root.Analytics35||require('./analytics35.js').Analytics35
const pct=(a,b)=>b?Math.round(a*100/b):null
const mean=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null
const validCode=x=>typeof x==='string'&&/^[A-Z0-9][A-Z0-9_-]{0,15}$/.test(x)
function limited(data){
 const entries=[]
 for(const {id,state,cause} of data.entries){
  if(typeof state.ok!=='boolean')continue
  const result={}
  for(const k of ['ok','first','stage','last','lastHelp','independent','attempts','misses','weeks35','due'])
   if(state[k]!==undefined)result[k]=state[k]
  entries.push({id,state:result,cause,note:''})
 }
 return {format:data.format,saved:data.saved,entries}
}
function student(text,code,by,now=Date.now()){
 if(!validCode(code))throw Error('Use a short student code, e.g. S01.')
 const data=limited(A.parse(text,by,now))
 if(!data.entries.length)throw Error('This file has no assessed answers.')
 return {code,data}
}
function group(bank,students,now=Date.now()){
 const people=students.map(({code,data})=>{
  const records={},labels={}
  for(const {id,state,cause} of data.entries){records[id]=state;if(cause)labels[id]=cause}
  const d=A.analyse(bank,records,labels,now)
  return {code,records,labels,saved:data.saved,d}
 }).sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}))
 const topics=Array.from({length:14},(_,i)=>{
  const results=people.map(p=>p.d.topics[i])
  const mc=results.filter(r=>r.mastery!=null)
  const mastery=mean(mc.map(r=>r.mastery))
  const n=mc.reduce((s,r)=>s+r.done-r.written,0)
  return {id:i+1,results,mastery,n,count:mc.length,score:mc.length?(100-mastery)*n/(n+4):-1}
 })
 const common=[]
 for(const q of bank){
  if(!C.eligible(q)||q.alias)continue
  const seen=people.filter(p=>typeof p.records[q.id]?.ok==='boolean')
  const wrong=seen.filter(p=>!p.records[q.id].ok)
  if(wrong.length<2)continue
  const reasons=Object.keys(X.causes).map(k=>[k,wrong.filter(p=>p.labels[q.id]===k).length]).sort((a,b)=>b[1]-a[1])
  common.push({q,n:seen.length,miss:wrong.length,rate:pct(wrong.length,seen.length),reason:reasons[0][1]?reasons[0][0]:null})
 }
 common.sort((a,b)=>b.miss-a.miss||b.rate-a.rate||C.paperOrder(a.q,b.q))
 const rank=[...topics].sort((a,b)=>b.score-a.score)
 const focus=rank[0].score>0?rank[0].id:common[0]?.q.t[0]||topics.find(t=>t.n===0)?.id||1
 const peers=people.filter(p=>p.d.stats.mastery!=null)
 return {people,topics,common,focus,mastery:mean(peers.map(p=>p.d.stats.mastery)),measured:peers.length,
  due:people.reduce((sum,p)=>sum+p.d.stats.ready,0)}
}
function homework(bank,model,topic,person,tier,language,now=Date.now()){
 const people=person?[person]:model.people
 const scores=people.map(p=>p.d.topics[topic-1]).filter(r=>r.mastery!=null)
 const mastery=mean(scores.map(r=>r.mastery)),n=scores.reduce((s,r)=>s+r.done-r.written,0)
 const suggested=n<5?0:mastery>=75?2:mastery>=50?1:0
 const band=tier==='auto'?suggested:Number(tier)
 const weak=new Map()
 for(const p of people)for(const q of bank){
  if(q.t.includes(topic)&&p.records[q.id]?.ok===false)weak.set(q.sub,(weak.get(q.sub)||0)+1)
 }
 const rows=[]
 for(const q of bank){
  if(q.alias||!C.eligible(q)||!q.t.includes(topic)||language!=='en'&&!X.eligible(q))continue
  const marks=people.map(p=>p.records[q.id]).filter(r=>r&&typeof r.ok==='boolean')
  if(person&&marks[0]?.due>now)continue
  const misses=marks.filter(s=>s.ok===false||s.due&&s.due<=now).length
  const level=X.eligible(q)?X.band(q):q.l-1
  const priority=(misses?0:marks.length?2:1)
  rows.push({q,level,priority,misses,weight:weak.get(q.sub)||0})
 }
 rows.sort((a,b)=>Math.abs(a.level-band)-Math.abs(b.level-band)||a.priority-b.priority||
  b.misses-a.misses||b.weight-a.weight||Number(b.q.mc)-Number(a.q.mc)||C.paperOrder(a.q,b.q))
 const unique=C.unique(rows.map(x=>x.q))
 const limit=[4,6,8][band],qs=unique.slice(0,limit)
 const matched=qs.filter(q=>(X.eligible(q)?X.band(q):q.l-1)===band).length
 return {qs,band,suggested,mastery,n,matched}
}
function lesson(material,topic,common,qs,ref){
 const a=material[topic],focus=common.find(r=>r.q.t.includes(topic))
 const anchor=focus?.q||qs[0]
 const extra=qs.filter(q=>!anchor||C.identity(q)!==C.identity(anchor))
 const items=extra.slice(0,2).map(ref).join(' · ')
 const last=extra[2]
 return [
  [8,'Recall',a[1]+' Ask students to write one prerequisite from memory and compare in pairs.'],
  [12,'Teach the concept',a[2]+' '+a[3]],
  [15,'Model the method',a[5]+' '+a[6]],
  [15,'Guided correction',(anchor?ref(anchor)+' · '+anchor.sub+'. ':'')+(focus?.reason?X.causes[focus.reason][1]:anchor?'Compare the response with the marking points. Identify the first missing idea.':a[4])+' Ask for a reason before revealing the guide.'],
  [15,'Independent practice',items?'Use '+items+'. Mark the first attempt and ask for one written correction.':'Change one condition in the worked example and have students justify its effect.'],
  [5,'Exit ticket',last?'Use '+ref(last)+' without notes. Collect the answer and one line of reasoning.':'Ask for one rule and an example of when it applies. Collect the answers before students leave.']
 ]
}
function demo(bank,now=Date.now()){
 const samples=Array.from({length:14},(_,i)=>bank.filter(q=>q.mc&&q.t[0]===i+1&&C.eligible(q)&&!q.alias).slice(0,8))
 return Array.from({length:6},(_,i)=>{
  const records={},labels={}
  samples.forEach((pool,t)=>pool.forEach((q,j)=>{
   if((i+t)%11===0||j>5+(i%3))return
   const at=now-((i+3*j+t)%8)*7*C.DAY
   const ok=(j*7+t*3+i*2)%10<(t===3?2:t===6?4:4+i)
   records[q.id]=C.result({},ok,false,at)
   if(!ok)labels[q.id]=Object.keys(X.causes)[(t+j)%6]
  }))
  return {code:'D0'+(i+1),data:A.pack(bank,records,{},labels,now)}
 })
}
// Keep class snapshots outside the student's localStorage and save one roster row per transaction.
function database(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('ChemFighterClass36',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('students',{keyPath:'code'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
}
async function transact(change){
 const db=await database()
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('students',change?'readwrite':'readonly'),store=tx.objectStore('students')
  let result,stale=false
  const req=change?store.get(change.code):store.getAll()
  req.onsuccess=()=>{
   if(!change){result=req.result;return}
   if((req.result?.data.saved??null)!==change.expected){stale=true;tx.abort();return}
   if(change.remove)store.delete(change.code)
   else store.put({code:change.code,data:change.data})
  }
  tx.oncomplete=()=>resolve(result)
  tx.onabort=()=>reject(Error(stale?'Record changed. Reload the class before continuing.':'Storage unavailable or full. No change was saved.'))
 })}finally{db.close()}
}
root.Class36={validCode,limited,student,group,homework,lesson,demo,transact}
})(typeof window==='object'?window:module.exports)
