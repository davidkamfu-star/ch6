(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const sources=['HKCEE','HKDSE','HKALE']
function select(all,{topic=0,sub='',format='',skill=''}={}){
 const topics=all.filter(q=>!q.alias&&C.eligible(q)&&(!topic||q.t.includes(topic)))
 const section=topics.filter(q=>!sub||q.sub===sub)
 const types=section.filter(q=>!format||(format==='mc'?q.mc:!q.mc))
 const pool=types.filter(q=>!skill||q.sk.includes(skill))
 return {topics,section,types,pool}
}
const assessed=s=>typeof s?.ok==='boolean'
const due=(s,now)=>s?.due?s.due<=now:s?.ok===false
const pending=s=>s?.ok===false||!!s?.due||!!s?.lastHelp
function stats(pool,get,now=Date.now()){
 let done=0,independent=0,mastered=0,written=0,correct=0,booked=0,ready=0
 for(const q of pool){
  const s=get(q)
  if(!assessed(s))continue
  done++;correct+=+s.ok
  if(!q.mc)written++
  else if(s.independent&&!s.lastHelp){
   independent++
   if(s.ok&&!s.due)mastered++
  }
  if(due(s,now))ready++
  else if(s.due)booked++
 }
 const total=pool.length
 return {total,done,correct,written,independent,mastered,ready,booked,coverage:total?Math.round(done/total*100):0,mastery:done>written?Math.round(mastered/(done-written)*100):null}
}
function order(a,b){
 return a.l-b.l||Number(b.mc)-Number(a.mc)||b.y-a.y||C.paperOrder(a,b)
}
function route(pool,get,size=5,now=Date.now()){
 const take=Math.min(10,Math.max(1,Math.trunc(+size)||5))
 const missed=pool.filter(q=>pending(get(q)))
 const reviews=C.unique(missed.filter(q=>due(get(q),now)).sort((a,b)=>(get(a).due||0)-(get(b).due||0)))
 const later=missed.filter(q=>get(q).due>now).sort((a,b)=>get(a).due-get(b).due)
 const trouble=new Map()
 for(const q of missed){
  const s=get(q),score=(s.ok===false?3:s.lastHelp?2:1)+(due(s,now)?3:0)
  trouble.set(q.sub,(trouble.get(q.sub)||0)+score)
 }
 const strengths=[...trouble].sort((a,b)=>b[1]-a[1])
 const fresh=q=>!assessed(get(q))
 const rank=q=>fresh(q)?0:pending(get(q))?2:1
 const sorted=(a,b)=>rank(a)-rank(b)||(trouble.get(b.sub)||0)-(trouble.get(a.sub)||0)||order(a,b)
 const steps=sources.map(source=>{
  const candidates=pool.filter(q=>q.s===source).sort(sorted)
  const questions=C.unique(candidates)
  const remaining=questions.filter(fresh)
  const selected=(remaining.length?remaining:questions.filter(q=>!pending(get(q)))).slice(0,take)
  return {source,items:candidates,selected,done:candidates.filter(q=>!fresh(q)).length}
 })
 const next=steps.find(s=>s.selected.some(fresh))
 let suggested={kind:'done',items:[]}
 if(reviews.length)suggested={kind:'due',items:reviews.slice(0,take)}
 else{
  for(const [sub] of strengths){
   const neighbors=pool.filter(q=>q.sub===sub&&fresh(q)&&!missed.some(m=>C.identity(m)===C.identity(q)))
   if(neighbors.length){
    suggested={kind:'focus',sub,items:C.unique(neighbors.sort((a,b)=>sources.indexOf(a.s)-sources.indexOf(b.s)||order(a,b))).slice(0,take)}
    break
   }
  }
  if(!suggested.items.length&&next)suggested={kind:'next',source:next.source,items:next.selected.filter(fresh)}
 }
 return {steps,reviews,later,suggested,weak:strengths[0]?.[0]}
}
root.Path32={select,stats,route,sources}
})(typeof window==='object'?window:module.exports)
