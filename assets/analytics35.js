(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const X=root.Exam33||require('./exam33.js').Exam33
const P=root.Path32||require('./path32.js').Path32
const DAY=C.DAY,week=C.week35
const percent=(a,b)=>b?Math.round(100*a/b):null
const seen=s=>typeof s?.ok==='boolean'
function compare(pool,records){
 const matched=pool.filter(q=>X.eligible(q)&&seen(records[q.id])&&records[q.id].independent&&!records[q.id].lastHelp)
 const n=matched.length,correct=matched.filter(q=>records[q.id].ok).length
 const avg=n?matched.reduce((s,q)=>s+q.r,0)/n:null
 return {n,correct,mine:percent(correct,n),past:n?Math.round(avg):null,gap:n?percent(correct,n)-Math.round(avg):null}
}
function timeline(pool,records,now){
 const start=week(now)-49*DAY
 const rows=Array.from({length:8},(_,i)=>({start:start+i*7*DAY,total:0,correct:0,mc:0,written:0,help:0}))
 for(const q of pool){
  for(const [time,code] of records[q.id]?.weeks35||[]){
   const row=rows[(week(time)-start)/(7*DAY)]
   if(!row||time>now)continue
   row.total++
   if(!q.mc)row.written++
   else if(code>=2)row.help++
   else{row.mc++;row.correct+=code}
  }
 }
 return rows.map(r=>({...r,rate:percent(r.correct,r.mc)}))
}
function analyse(items,records,labels={},now=Date.now()){
 const bank=items.filter(q=>C.eligible(q)&&!q.alias),get=q=>records[q.id]||{}
 const topics=Array.from({length:14},(_,i)=>{
  const pool=bank.filter(q=>q.t.includes(i+1))
  return {id:i+1,...P.stats(pool,get,now),comparison:compare(pool,records)}
 })
 const stats=P.stats(bank,get,now)
 const wrong=bank.filter(q=>get(q).ok===false)
 const reasons=Object.keys(X.causes).map(k=>({id:k,total:wrong.filter(q=>labels[q.id]===k).length}))
 const untagged=wrong.length-reasons.reduce((s,r)=>s+r.total,0)
 const priorities=[]
 const groups=C.groups(bank,records,'topic').filter(g=>g.priority>0)
 for(const g of groups){
  const pool=bank.filter(q=>q.t[0]===g.k)
  const weak=C.groups(pool,records,'sub').find(s=>s.priority>0)
  if(!weak)continue
  const related=pool.filter(q=>q.sub===weak.k),r=C.review(related,records,now)
  const fresh=related.filter(q=>!seen(get(q))&&!get(q).due).sort((a,b)=>a.l-b.l||C.paperOrder(a,b))
  const practice=C.unique([...r.due,...fresh]).slice(0,3)
  const examples=related.filter(q=>get(q).ok===false||get(q).due||get(q).lastHelp)
  const cause=reasons.map(({id})=>({id,total:examples.filter(q=>get(q).ok===false&&labels[q.id]===id).length})).sort((a,b)=>b.total-a.total)[0]
  priorities.push({topic:g.k,sub:weak.k,n:weak.total,correct:weak.correct,due:r.due.length,later:r.later[0]?get(r.later[0]).due:null,
   practice,examples:examples.slice(0,3),skill:examples[0]?.sk[0],reason:cause.total?cause.id:null})
 }
 priorities.sort((a,b)=>Number(b.due>0)-Number(a.due>0))
 return {stats,topics,comparison:compare(bank,records),weeks:timeline(bank,records,now),reasons,untagged,wrong:wrong.length,priorities:priorities.slice(0,3)}
}
const format='ChemFighter.learning.1'
const fields=['ok','first','stage','due','last','lastHelp','help','independent','attempts','misses','star','old','viewed','seen','weeks35']
function pack(bank,records,notes,labels,now=Date.now()){
 const entries=[]
 for(const q of bank){
  if(q.alias||!C.eligible(q))continue
  const s=records[q.id]||{},state={}
  for(const k of fields)if(s[k]!==undefined)state[k]=s[k]
  const note=notes[q.id]||'',cause=labels[q.id]||''
  if(Object.keys(state).length||note||cause)entries.push({id:q.id,state,note,cause})
 }
 return {format,saved:now,entries}
}
const valid=b=>{if(!b)throw Error('Invalid ChemFighter backup')}
const object=o=>o&&typeof o==='object'&&!Array.isArray(o)
function parse(text,by,now=Date.now()){
 valid(typeof text==='string'&&text.length<=12000000)
 const raw=JSON.parse(text)
 const time=v=>Number.isSafeInteger(v)&&v>=0&&v<=now+DAY
 valid(object(raw)&&raw.format===format&&time(raw.saved)&&Array.isArray(raw.entries)&&raw.entries.length<=by.size)
 const ids=new Set()
 for(const x of raw.entries){
  valid(object(x)&&typeof x.id==='string')
  const q=by.get(x.id)
  valid(C.eligible(q)&&!ids.has(q.id));ids.add(q.id);x.id=q.id
  valid(typeof x.note==='string'&&x.note.length<=1400&&typeof x.cause==='string'&&(!x.cause||Object.hasOwn(X.causes,x.cause)))
  const s=x.state
  valid(object(s))
  for(const [k,v] of Object.entries(s)){
   valid(fields.includes(k))
   if(k==='weeks35'){
    valid(Array.isArray(v)&&v.length<=8)
    for(const row of v)valid(Array.isArray(row)&&row.length===2&&time(row[0])&&[0,1,2,3].includes(row[1]))
    s.weeks35=C.joinWeeks35(v)
   }else if(k==='due')valid(v===null||Number.isSafeInteger(v)&&v>0&&v<=now+16*DAY)
   else if(k==='last')valid(time(v))
   else if(['stage','attempts','misses'].includes(k))valid(Number.isSafeInteger(v)&&v>=0&&v<=(k==='stage'?4:10000000))
   else valid(typeof v==='boolean')
  }
  valid(!s.independent||q.mc&&!s.lastHelp)
  valid(!s.due||seen(s))
 }
 return raw
}
function merge(data,local,notes,labels){
 const next={...local},memo={...notes},tags={...labels}
 let newer=0,added=0,conflicts=0
 for(const {id,state:s,note,cause} of data.entries){
  const prev=next[id]||{},replace=seen(s)&&(!seen(prev)||(s.last||0)>(prev.last||0))
  if(replace){if(seen(prev))newer++;else added++}
  const value={...prev}
  if(replace){
   for(const key of fields)delete value[key]
   delete value.run
   Object.assign(value,s)
  }
  for(const k of ['star','seen','viewed','help'])if(prev[k]||s[k])value[k]=true
  const weeks=C.joinWeeks35([...(prev.weeks35||[]),...(s.weeks35||[])])
  if(weeks.length)value.weeks35=weeks
  if(Object.keys(value).length)next[id]=value
  if(note&&memo[id]&&memo[id]!==note)conflicts++
  if(cause&&tags[id]&&tags[id]!==cause)conflicts++
  if(note&&!memo[id])memo[id]=note
  if(cause&&!tags[id])tags[id]=cause
 }
 return {records:next,notes:memo,labels:tags,newer,added,conflicts}
}
function apply(store,changes){
 const previous=Object.keys(changes).map(k=>[k,store.getItem(k)])
 const written=[]
 try{
  for(const [key,old] of previous){
   store.setItem(key,JSON.stringify(changes[key]));written.push([key,old])
  }
 }catch(err){
  for(const [k,old] of written.reverse())if(old===null)store.removeItem(k);else store.setItem(k,old)
  throw err
 }
}
root.Analytics35={analyse,compare,pack,parse,merge,apply}
})(typeof window==='object'?window:module.exports)
