(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const T=root.Class36||require('./classroom36.js').Class36
const format='ChemFighter-return-37'
const date=ms=>new Date(ms+28800000).toISOString().slice(0,10)
const cutoff=day=>Date.parse(day+'T16:00:00Z')
function check(ok,message='Check the original assignment link.'){
 if(!ok)throw Error(message)
}
function decode(key,by){
 check(typeof key==='string'&&key.length<=650)
 const [uid,due,...set]=key.split('.'),s=C.parse(set.join('.'),by)
 check(/^[a-z0-9]{10}$/.test(uid)&&/^20\d\d-\d\d-\d\d$/.test(due)&&Number.isFinite(cutoff(due))&&date(cutoff(due)-1)===due&&s)
 check(key===[uid,due,s.lang,s.minutes,...s.ids].join('.'))
 return {...s,key,due,uid}
}
function create(uid,due,lang,minutes,ids,title,students,by,now=Date.now()){
 const pack=decode([uid,due,lang,minutes,...ids].join('.'),by)
 check(cutoff(due)>now,'Choose today or a later date in Hong Kong.')
 const codes=students.toUpperCase().trim().split(/[\s,，]+/)
 check(codes.length<=120&&codes.every(T.validCode),'Enter 1–120 student codes, each with 1–16 letters, digits, hyphens or underscores, starting with a letter or digit.')
 check(new Set(codes).size===codes.length,'A student code appears twice.')
 check(title.trim()&&title.trim().length<=70,'Enter a short assignment title.')
 return {...pack,title:title.trim(),codes,returns:[],checked:[],archived:false}
}
function assess(job,row,keys,now=Date.now()){
 check(T.validCode(row?.code)&&Array.isArray(row.rounds)&&row.rounds.length>0&&row.rounds.length<=100,'Invalid student code or attempt history.')
 const n=job.ids.length
 let first,latest,latestPicks,stamp=0
 const rounds=row.rounds.map(r=>{
  check(Number.isSafeInteger(r?.time)&&r.time>0&&r.time>stamp&&r.time<=now+300000,'Invalid submission time. Check the device clock.')
  check(typeof r.picks==='string'&&r.picks.length===n,'Incomplete answer list.')
  if(latest)check(latest.some(x=>!x),'A completed set cannot be retried.')
  const marks=job.ids.map((id,i)=>{
   const pick=r.picks[i],key=keys[id]
   check(key===null?/^[01]$/.test(pick):/^[ABCD-]$/.test(pick)&&typeof key==='string'&&/^[ABCD]$/.test(key),'Invalid answer format.')
   check(!latest?.[i]||pick===latestPicks[i],'A retest changed an already correct response.')
   return key===null?pick==='1':pick===key
  })
  stamp=r.time;latest=marks;first??=marks
  latestPicks=r.picks
  return {time:stamp,picks:r.picks}
 })
 const count=a=>a.filter(Boolean).length,mc=a=>a.filter((v,i)=>v&&keys[job.ids[i]]!==null).length
 return {code:row.code,rounds,first,latest,initial:count(first),score:count(latest),mc:mc(latest),firstMC:mc(first),miss:n-count(latest),late:rounds[0].time>=cutoff(job.due)}
}
function exported(job,row){
 return {format,key:job.key,code:row.code,rounds:row.rounds.map(({time,picks})=>({time,picks}))}
}
function receive(job,text,keys,now=Date.now()){
 check(typeof text==='string'&&text.length<=50000,'Choose a small assignment return JSON file.')
 const file=JSON.parse(text)
 check(file?.format===format&&file.key===job.key,'This file belongs to another assignment or is a learning backup.')
 check(job.codes.includes(file.code),'Student code is not on this assignment.')
 const row=assess(job,file,keys,now)
 const prev=job.returns.find(r=>r.code===row.code)
 if(prev){
  check(prev.rounds.length<row.rounds.length,'Already recorded or older than the saved attempt.')
  check(prev.rounds.every((r,i)=>r.time===row.rounds[i].time&&r.picks===row.rounds[i].picks),'Different first submission. Check this student’s file.')
 }
 return row
}
function advance(job,old,choices,time,keys,now=Date.now()){
 const r=old.rounds.length?assess(job,old,keys,now):null
 const picks=job.ids.map((id,i)=>{
  if(r?.latest[i])return r.rounds.at(-1).picks[i]
  check(typeof choices[id]==='string'&&choices[id].length===1,'Complete all answers and written assessments.')
  return choices[id]
 }).join('')
 return assess(job,{code:old.code,rounds:[...old.rounds,{time,picks}]},keys,now)
}
function update(job,row){
 const {code,rounds,miss}=row
 return {...job,returns:[...job.returns.filter(r=>r.code!==code),{code,rounds,miss,manual:!!row.manual}],checked:job.checked.filter(x=>x!==code)}
}
function stats(job,keys,now=Date.now()){
 const rows=job.returns.map(r=>assess(job,r,keys,now))
 const total=job.codes.length,returned=rows.length,overdue=now>=cutoff(job.due)
 const missing=job.codes.filter(c=>!rows.some(r=>r.code===c))
 const retry=rows.filter(r=>r.miss>0)
 const missed=job.ids.map((id,i)=>({id,i,before:rows.filter(r=>!r.first[i]).length,after:rows.filter(r=>!r.latest[i]).length})).sort((a,b)=>b.after-a.after||b.before-a.before||a.i-b.i)
 return {rows,missing,retry,missed,overdue,total,returned,completion:Math.round(100*returned/total),late:rows.filter(r=>r.late).length}
}
function weekly(jobs,now=Date.now()){
 const start=C.week35(now)-28800000,end=start+7*C.DAY,work=[]
 for(const j of jobs){
  if(j.archived)continue
  for(const code of j.codes){
   const r=j.returns.find(row=>row.code===code)
   if(!r&&cutoff(j.due)>end)continue
   if(r&&!r.miss)continue
   work.push({uid:j.uid,code,title:j.title,due:j.due,done:j.checked.includes(code),
    action:r?'Retest '+r.miss+' item'+(r.miss===1?'':'s'):cutoff(j.due)<=now?'Follow up overdue work':'Collect this week'})
  }
 }
 return work.sort((a,b)=>Number(a.done)-Number(b.done)||a.due.localeCompare(b.due)||a.code.localeCompare(b.code))
}
root.Assign37={format,date,cutoff,decode,create,assess,exported,receive,update,advance,stats,weekly}
})(typeof window==='object'?window:module.exports)
