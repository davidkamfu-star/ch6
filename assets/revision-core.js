(function(root){
'use strict'
const DAY=86400000, intervals=[1,3,7,14]
const eligible=q=>!!q&&!q.deleted&&['A','B'].includes(q.a)
const identity=q=>q.ref||q.id
function unique(items){
 const seen=new Set()
 return items.filter(q=>{if(!q||seen.has(identity(q)))return false;seen.add(identity(q));return true})
}
// Monday of the Hong Kong calendar week, represented by its UTC date label.
const week35=ms=>(Math.floor((ms+8*3600000+3*DAY)/(7*DAY))*7-3)*DAY
function joinWeeks35(values){
 const w=new Map()
 for(const row of values){
  const k=week35(row[0])
  if(!w.has(k)||row[0]>w.get(k)[0])w.set(k,row)
 }
 return [...w.values()].sort((a,b)=>a[0]-b[0]).slice(-8)
}
function result(s={},ok,assisted=false,now=Date.now(),written=false){
 let stage=s.stage??0,due=s.due||null
 if(!ok||assisted){stage=0;due=now+DAY}
 else if(due&&now>=due){stage++;due=stage<intervals.length?now+intervals[stage]*DAY:null}
 const weeks35=joinWeeks35([...(s.weeks35||[]),[now,Number(ok)+2*Number(assisted)]])
 return {...s,ok,stage,due,weeks35,misses:(s.misses??(s.ok===false||s.first===false?1:0))+(ok?0:1),last:now,lastHelp:assisted,help:!!(s.help||assisted),independent:!written&&!assisted,attempts:(s.attempts||0)+1,first:s.first??s.ok??ok}
}
function groups(items,records,axis){
 const map=new Map()
 for(const q of items){
  const s=records[q.id]
  if(typeof s?.ok!=='boolean')continue
  const names=axis==='topic'?[q.t[0]]:axis==='skill'?q.sk:axis==='type'?[q.mc?'Multiple choice':q.p==='2'?'Paper 2 · Written':'Structured response']:axis==='source'?[q.s]:[q.sub]
  for(const k of names){
   const g=map.get(k)||{k,total:0,correct:0,assist:0,retry:0,ids:[]}
   g.total++;g.correct+=+s.ok;g.assist+=+(!!s.lastHelp&&s.ok);g.retry+=+!!s.due;g.ids.push(q.id)
   map.set(k,g)
  }
 }
 return [...map.values()].map(g=>({...g,priority:(g.total-g.correct+.5*g.assist+.25*g.retry)/(g.total+2)})).sort((a,b)=>b.priority-a.priority||b.total-a.total)
}
function review(items,records,now=Date.now()){
 const all=unique(items.filter(eligible).filter(q=>records[q.id]?.due||records[q.id]?.ok===false).sort((a,b)=>(records[a.id].due||0)-(records[b.id].due||0)))
 const topics=groups(items,records,'topic').filter(x=>x.priority>0).slice(0,3)
 return {due:all.filter(q=>(records[q.id].due||0)<=now),later:all.filter(q=>records[q.id].due>now),topics}
}
function plan(items,records,t){
 const pool=items.filter(q=>eligible(q)&&q.t.includes(t)&&!records[q.id]?.due)
 const sub=groups(items.filter(q=>q.t[0]===t),records,'sub').find(g=>g.priority>0)?.k
 const skills=groups(items.filter(q=>q.t[0]===t),records,'skill').filter(g=>g.priority>0).map(g=>g.k)
 function pick(source,n){
  const rank=q=>(q.sub===sub?-6:0)+(skills.includes(q.sk[0])?-2:0)+(records[q.id]?.ok==null?0:10)+(source==='HKCEE'?q.l:0)
  return unique(pool.filter(q=>q.s===source).sort((a,b)=>rank(a)-rank(b)||b.y-a.y)).slice(0,n)
 }
 return {sub,ce:pick('HKCEE',2),dse:pick('HKDSE',4).sort((a,b)=>a.l-b.l),al:pick('HKALE',1)}
}
function diagnostic(items){
 return Array.from({length:12},(_,i)=>items.filter(q=>q.p==='1A'&&eligible(q)&&q.t[0]===i+1&&q.r>=50&&q.r<80).sort((a,b)=>b.y-a.y||b.r-a.r)[0]).filter(Boolean)
}
function parse(value,by){
 const [lang,minutes,...ids]=value.split('.')
 if(!['en','zh','both'].includes(lang)||!/^(\d{1,3})$/.test(minutes)||+minutes>180||!ids.length||ids.length>36)return null
 const items=ids.map(id=>by.get(id))
 if(!items.every(q=>eligible(q)&&(lang==='en'||q.p==='1A'))||unique(items).length!==items.length)return null
 return {lang,minutes:+minutes,ids:items.map(q=>q.id)}
}
function catalogue(raw){
 const items=raw.filter(q=>!q.alias),by=new Map(items.map(q=>[q.id,q]))
 for(const q of raw)if(q.alias)by.set(q.id,by.get(q.alias))
 return {items,by}
}
function migrate(raw,stored,legacy={}){
 const out={...stored}
 for(const q of raw){
  if(!q.alias||!out[q.id])continue
  const a=out[q.alias]||{},b=out[q.id],late=b.ok!=null&&(a.ok==null||(b.last||0)>(a.last||0))
  const flags=[...new Set([a.flag,b.flag].filter(Boolean))]
  out[q.alias]={...b,...a,...(late?b:{}),star:!!(a.star||b.star),viewed:!!(a.viewed||b.viewed),help:!!(a.help||b.help),flag:flags.join(' / ')}
  delete out[q.id]
 }
 for(const q of raw){
  const key=q.alias||q.id,old=legacy[q.legacy]
  if(eligible(q)&&q.archiveKey&&old?.checked&&/^[A-D]$/.test(old.choice)&&out[key]?.ok==null)
   out[key]={...out[key],old:true,ok:old.choice===q.archiveKey}
 }
 return out
}
function restore(run,by,exam=false){
 if(!Array.isArray(run?.ids)||exam&&!['en','zh','both'].includes(run.lang))return null
 const ids=[],seen=new Set(),fields=exam?['a','marks']:['answers'],copy={...run}
 for(const field of fields)copy[field]={}
 for(const id of run.ids){
  const q=by.get(id)
  if(!q||exam&&(!eligible(q)||run.lang!=='en'&&q.p!=='1A'&&!(run.paper38&&(q.custom38||q.p==='2')))||seen.has(identity(q)))continue
  ids.push(q.id);seen.add(identity(q))
  for(const field of fields)if(run[field]?.[id]!=null){
   const val=run[field][id]
   if(field==='answers'&&!eligible(q))copy[field][q.id]={checked:!!val.checked,shown:!!val.shown}
   else if(field==='answers'&&q.mc&&q.review31==='restored'&&val.checked&&val.ok==null)copy[field][q.id]={checked:false,shown:false}
   else copy[field][q.id]=val
  }
 }
 if(!ids.length)return null
 const at=ids.indexOf(by.get(run.ids[run.at])?.id)
 return {...copy,ids,at:Math.max(0,at)}
}
function paperOrder(a,b,year){
 const number=q=>(q.years?q.n.split(/\s*\+\s*/).find(s=>s.startsWith(String(year||q.y)))?.replace(/^\d{4}\s*Q\*?/, ''):null)||q.n
 return a.s.localeCompare(b.s)||(!year&&b.y-a.y)||a.p.localeCompare(b.p)||number(a).localeCompare(number(b),'en',{numeric:true})
}
function reviewedWorksheet(bank,x){
 if(!['all','mc','written'].includes(x))return []
 return unique(bank.filter(q=>eligible(q)&&q.review31==='restored'&&(x==='all'||q.mc===(x==='mc')))).sort((a,b)=>Number(b.mc)-Number(a.mc)||paperOrder(a,b))
}
root.RevisionCore={week35,joinWeeks35,reviewedWorksheet,catalogue,migrate,restore,paperOrder,DAY,intervals,eligible,identity,unique,result,groups,review,plan,diagnostic,parse}
})(typeof window==='object'?window:module.exports)

