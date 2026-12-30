'use strict'
// Preserve old summaries as unknown-history rows. Never turn the latest result into a first attempt.
const journal6=(()=>{
 const key='geometry.lab.learning.v6',legacy='geometry.lab.preview.2025-40.v1'
 let ok=true,mem
 function get(){
  if(!ok)return mem
  try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.events))return mem=data}catch{ok=false}
  return mem??={base:JSON.parse(JSON.stringify(records.row)),events:[]}
 }
 function add(id,kind,pass=null,value='',part=0){
  if(document.body.classList.contains('present6'))return
  const d=get(); d.events.push({id,kind,pass,value,part,at:Date.now()})
  try{if(ok)localStorage.setItem(key,JSON.stringify(d))}catch{ok=false}
  if(!ok)document.querySelector('#storage6')?.removeAttribute('hidden')
 }
 function read(){
  let d=get(),seq=[],old={},hints=0
  try{old=JSON.parse(localStorage.getItem(legacy))||{}}catch{}
  const put=(id,kind,pass,part=0,value='',at=0)=>seq.push({id,kind,pass,part,value,at})
  for(const [id,r] of Object.entries(d.base)){
   if(r.constructed||r.needsWork)put(id,'practice',r.needsWork?false:true)
   if(r.attempted)put(id,'exam',r.examCorrect??null)
  }
  for(const [src,kind] of [['answers','exam'],['practice','quiz'],['construction','build']]){
   for(const rec of old[src]||[])put('2025-40',kind,rec.ok??rec.correct,rec.part??rec.quiz??0,rec.selection??'ABCD'[rec.choice],rec.at)
  }
  hints=+old.hints||0
  seq.push(...d.events);seq.sort((a,b)=>a.at-b.at)
  const sessions=new Map(),tried=new Set(),done=new Set(),retry=new Set(),miss=new Set(),summary={}
  const stats={practice:[0,0],exam:[0,0]}
  for(let e of seq){
   const {kind,id,part,pass,at}=e
   const row=BANK.find(r=>r.key===id);if(!row)continue
   if(kind==='hint'){hints++;continue}
   const group=kind==='check'?'exam':kind
   const code=id+'/'+group+'/'+part
   let slot=sessions.get(code)
   if(!slot){
    slot={row,kind:group,part,miss:0};sessions.set(code,slot)
    if(at&&stats[group]&&typeof pass==='boolean'){stats[group][1]++;if(pass)stats[group][0]++}
   }
   tried.add(id)
   if(pass===true)done.add(id)
   else if(pass===false){slot.miss++;miss.add(id);slot.error=e}
   slot.latest=e
  }
  let queue=[]
  for(let s of sessions.values()){
   let id=s.row.key,topic=s.row.topic
   if(s.miss){
    let r=summary[topic]??={miss:0,open:new Set()};r.miss+=s.miss
    if(s.latest.pass===false)r.open.add(id)
   }
   if(s.latest.pass!==true){retry.add(id);queue.push(s)}
  }
  queue.sort((a,b)=>b.miss-a.miss||b.latest.at-a.latest.at)
  return {tried,done,retry,queue,miss,summary,hints,stats,seq,ok:ok&&records.local}
 }
 // Capture the baseline before the first activity updates a legacy row.
 get()
 return {add,read}
})()
