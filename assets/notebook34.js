(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const bilingual=q=>q.s==='HKDSE'&&q.p==='1A'&&q.mc
function status(r={},now=Date.now()){
 if(r.due)return r.due<=now?'due':'booked'
 if(r.ok===false)return 'due'
 if(r.ok===true&&(r.first===false||r.misses>0||r.stage>=4))return 'clear'
 return 'other'
}
function rows(bank,records,notes={},causes={},now=Date.now()){
 const list=[]
 for(const q of bank){
  if(q.alias||!C.eligible(q))continue
  const r=records[q.id]||{},kind=status(r,now)
  const note=typeof notes[q.id]==='string'?notes[q.id]:'',cause=causes[q.id]||''
  if(kind==='other'&&!r.star&&!note.trim()&&!cause)continue
  list.push({q,r,kind,note,cause})
 }
 const order={due:0,booked:1,other:2,clear:3}
 return list.sort((a,b)=>order[a.kind]-order[b.kind]||(a.r.due||0)-(b.r.due||0)||(b.r.last||0)-(a.r.last||0)||C.paperOrder(a.q,b.q))
}
function filter(rows,f){
 const term=(f.term||'').trim().toLowerCase()
 return rows.filter(({q,r,kind,note,cause})=>
  (!f.topic||q.t.includes(+f.topic))&&(!f.sub||q.sub===f.sub)&&
  (!f.cause||(f.cause==='none'?!cause:f.cause===cause))&&
  (!f.status||(f.status==='active'?kind==='due'||kind==='booked':f.status==='star'?r.star:f.status==='notes'?note.trim():f.status==='wrong'?r.ok===false:kind===f.status))&&
  (!f.format||(f.format==='mc'?q.mc:f.format==='written'?!q.mc:bilingual(q)))&&
  (!f.source||q.s===f.source)&&
  (!term||[q.ref,q.s,q.y,'Q'+q.n,q.f,q.sub,...q.sk,note].join(' ').toLowerCase().includes(term)))
}
function pick(qs,more,limit=36){
 return C.unique([...qs,...more].filter(q=>q&&!q.alias&&C.eligible(q))).slice(0,Math.min(36,limit))
}
function targeted(rows,bank,records,lang){
 const accept=q=>lang==='en'||bilingual(q)
 const misses=rows.filter(x=>x.kind==='due'||x.kind==='booked').filter(x=>accept(x.q))
 const counts=new Map()
 for(const x of misses)counts.set(x.q.sub,(counts.get(x.q.sub)||0)+1)
 const focus=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]
 if(!focus)return null
 const primary=pick([],misses.filter(x=>x.q.sub===focus).map(x=>x.q),4)
 const fresh=bank.filter(q=>accept(q)&&q.sub===focus&&records[q.id]?.ok==null&&!records[q.id]?.due&&q.t.some(t=>primary.some(m=>m.t.includes(t)))).sort((a,b)=>a.l-b.l||b.y-a.y)
 const chosen=pick(primary,fresh,primary.length+2)
 return {focus,chosen,n:primary.length}
}
function noteEditor(q,note,escape,inline=false){
 const body=`<label>What will you check next time?<textarea data-note34="${escape(q.id)}" maxlength="1400" rows="3" placeholder="Write a rule, a step or a reminder…">${escape(note)}</textarea></label><small role="status">Only in this browser · excluded from worksheets</small>`
 return inline?`<div class="journal34">${body}</div>`:`<details class="journal34" ${note?'open':''}><summary>Personal note</summary>${body}</details>`
}
function writeNote(field){
 const text=field.value.slice(0,1400),el=field.parentElement.nextElementSibling
 try{
  const notes=JSON.parse(localStorage.getItem('cf34-notes')||'{}')
  if(text.trim())notes[field.dataset.note34]=text
  else delete notes[field.dataset.note34]
  localStorage.setItem('cf34-notes',JSON.stringify(notes))
  el.textContent=text.trim()?'Saved on this device · excluded from worksheets':'Note removed'
  return true
 }catch{el.textContent='Could not save. Copy this note before leaving.';return false}
}
root.Notebook34={bilingual,status,rows,filter,pick,targeted,noteEditor,writeNote}
})(typeof window==='object'?window:module.exports)
