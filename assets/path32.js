(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const sources=['HKCEE','HKDSE','HKALE']
function select(all,{topic=0,sub='',format='',skill='',exam=''}={}){
 const topics=all.filter(q=>!q.alias&&C.eligible(q)&&(!exam||q.s===exam)&&(!topic||q.t.includes(topic)))
 const section=topics.filter(q=>!sub||q.sub===sub)
 const types=section.filter(q=>!format||(format==='mc'?q.mc:!q.mc))
 const pool=types.filter(q=>!skill||q.sk.includes(skill))
 return {topics,section,types,pool}
}
// Parse each selection in its own exam. Keep only choices available in the selected topic.
const exams=['HKDSE','HKCEE','HKALE']
function topicPath(items,u){
 const opt={exam:exams.includes(u.get('exam'))?u.get('exam'):'HKDSE',topic:0,sub:'',format:'',skill:'',size:5}
 const t=Number(u.get('topic'))
 if(Number.isInteger(t)&&t>=1&&t<=14)opt.topic=t
 if([3,5,10].includes(+u.get('size')))opt.size=+u.get('size')
 if(opt.topic)for(const k of ['sub','format','skill']){
  const val=u.get(k)
  if(!val||k==='format'&&!['mc','written'].includes(val))continue
  if(select(items,{...opt,[k]:val}).pool.length)opt[k]=val
 }
 return opt
}
function topicParams(opt){
 const u=new URLSearchParams({exam:exams.includes(opt.exam)?opt.exam:'HKDSE'})
 if(opt.topic)u.set('topic',opt.topic)
 for(const k of ['sub','format','skill','size'])if(opt[k]&&!(k==='size'&&opt[k]===5))u.set(k,opt[k])
 return u
}
function sessionExam(set,by){
 const ids=set?.ids
 if(!Array.isArray(ids)||!ids.length)return ''
 const key=by.get(ids[0])?.s
 return exams.includes(key)&&ids.every(id=>by.get(id)?.s===key)?key:''
}
function forExam(items,exam){
 const all=items.filter(q=>!q.alias&&q.s===exam),pool=all.filter(C.eligible)
 const indexed=Array.from({length:14},(_,i)=>{
  const t=i+1,qs=pool.filter(q=>q.t.includes(t))
  return {t,qs,mc:qs.filter(q=>q.mc).length,subs:[...new Set(qs.map(q=>q.sub))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))}
 })
 return {all,pool,indexed,available:indexed.filter(a=>a.qs.length)}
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
root.Path32={select,stats,route,sources,exams,topicPath,topicParams,sessionExam,forExam}
})(typeof window==='object'?window:module.exports)
