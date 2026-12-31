(()=>{
'use strict'
const C=window.RevisionCore,{items:raw,topics,roman,original}=window.CF28,{items,by}=C.catalogue(raw),bank=items.filter(C.eligible),$=id=>document.getElementById(id),desk=$('desk'),progress='cf28-progress',workKey='cf29-work',setKey='cf29-builder'
const e=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const map=(a,fn)=>a.map(fn).join(''),ref=q=>q.ref?q.ref+(q.part?' · '+q.part:''):q.s+' '+(q.years?'P'+q.p+' · '+q.n:q.y+' · '+q.p+' · Q'+q.n),date=v=>new Date(v).toLocaleDateString('en-GB',{month:'short',day:'numeric'}),pct=(n,d)=>d?Math.round(n/d*100)+'%':'—'
const btn=(act,title,n='',style='',attrs='')=>`<button data-do="${act}" data-val="${e(n)}" class="${style}" ${attrs}>${title}</button>`
function select(id,name,choices,val){return `<label>${name}<select id="${id}">${map(choices,x=>{const [k,v]=Array.isArray(x)?x:[x,x];return `<option value="${e(k)}" ${val==k?'selected':''}>${e(v)}</option>`})}</select></label>`}
const get=(k,f={})=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{tell('Browser storage unavailable. Save a copy before leaving.');return false}}
let timeout
function tell(text){$('toast').textContent=text;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',4100)}
function historyData(){
 const data=C.migrate(raw,get(progress),get('chemistry-legacy-responses-v1')),old=original.map(([p,k])=>[get(k),get('cf-retest:'+p)])
 for(const q of bank){
  if(data[q.id]?.ok!=null)continue
  for(const [t,i,k] of q.old||[]){
   const [store,retries]=old[t-1],row=store[i]
   if(row?.checked)data[q.id]={...data[q.id],ok:+row.selected===k||!!retries[i]?.passed,old:true}
  }
 }
 return data
}
for(const q of window.Written38||[])by.set(q.id,q)
let records=historyData(),task=C.restore(get(workKey,null),by,true),plan,view,axis='topic',timer,token=0,at=0,page=0,filter={topic:0,source:'',paper:'',level:'',skill:'',year:'',search:'',saved:false}
const prefs=get(setKey,{ids:[],minutes:0,lang:'en'}),langs=[['en','English'],['zh','繁體中文'],['both','English + 繁中']]
let basket=C.unique((Array.isArray(prefs.ids)?prefs.ids:[]).map(id=>by.get(id)).filter(C.eligible)),minutes=Number.isInteger(prefs.minutes)&&prefs.minutes>=0&&prefs.minutes<=180?prefs.minutes:0,lang=langs.some(v=>v[0]===prefs.lang)?prefs.lang:'en'
const saveSet=()=>put(setKey,{ids:basket.map(q=>q.id),minutes,lang})
const routeLinks=()=>`<nav class="local" aria-label="Revision sections">${map([['plan','My plan'],['exam','Exam prep'],['notebook','Notebook'],['teacher','Teacher tools'],['report','Report'],['class','Class']],([k,x])=>`<a href="#${k}" ${(view===k||view==='demo36'&&k==='class')?'aria-current="page"':''}>${x}</a>`)}</nav>`
const example=()=>`<div class="example"><b>Acids and Bases · 5 questions</b><p>HKDSE Paper 1A · English and 繁體中文</p><div class="actions"><a href="#set=both.0.d2021-6.d2022-4.d2024-10.d2025-12.d2026-16">Try online</a><a href="bank29/acids-student.pdf">Student PDF</a><a href="qa.html">Guide &amp; QA</a><a href="bank29/acids-teacher.pdf">Teacher PDF</a></div></div>`
const resume=()=>task?`<section class="continue line"><div><b>${task.ended?'Last result':'In progress'} · ${e(task.title)}</b><br><small>${task.ids.length} questions${task.minutes?' · '+task.minutes+' min':''}</small></div>${btn('resume',task.ended?'View results':'Resume →')}</section>`:''
function head(title){
 return `<div class="line heading"><h1>${title}</h1>${routeLinks()}</div>`
}
function stats(){
 const assessed=bank.filter(q=>records[q.id]?.ok!=null)
 const mc=assessed.filter(q=>q.mc),correct=mc.filter(q=>records[q.id].ok)
 return [[assessed.length,'Assessed'],[pct(correct.length,mc.length),'MC accuracy'],[assessed.length-mc.length,'Self-marked'],[plan.due.length,'Due now']]
}
function metrics(){return `<div class="scores">${map(stats(),([v,l])=>`<div><strong>${v}</strong><small>${l}</small></div>`)}</div>`}
function stages(){
 return `<div class="intervals">${map(C.intervals,d=>`<b>${d}<small>day${d===1?'':'s'}</small></b>`)}</div><p>Pass a scheduled review independently to unlock the next interval. A mistake or hint restarts the cycle at one day. Early practice preserves your booking.</p>`
}
function topicCard(t,j){
 const p=C.plan(bank,records,t),l=window.lesson28[t],g=plan.topics[j]
 return `<article class="card focus"><small>${g?'PRIORITY 0'+(j+1):'TOPIC '+roman[t]}</small><h2>${e(topics[t])}</h2>
 ${g?`<p>${g.correct} of ${g.total} correct${g.total<3?' · Early signal':''}${p.sub?' · '+e(p.sub):''}</p>`:''}
 <details><summary>Review the prerequisites</summary><p>${e(l[1])}</p><p>${e(l[2])}</p><div class="box">${e(l[3])}</div><h3>Try this first</h3><p>${e(l[5])}</p><details><summary>Worked example</summary>${e(l[6])}</details></details>
 <div class="actions">${map([['ce','HKCEE foundation'],['dse','HKDSE practice'],['al','HKALE extension']],([k,x])=>p[k].length?btn('drill',x+' · '+p[k].length,t+'-'+k,k==='dse'?'primary':''):'')}</div>
 <a class="topiclink" href="practice.html?topic=${t}">Explore topic ${roman[t]} →</a></article>`
}
const X=window.Exam33
const keys33={level:'cf33-level',language:'cf33-language',notes:'cf33-notes',daily:'cf33-daily'}
let tier=[0,1,2].includes(get(keys33.level))?get(keys33.level):0
let language33=langs.some(a=>a[0]===get(keys33.language))?get(keys33.language):'en'
let prepared,repair33=[]
function link33(t,fmt=''){
 return 'practice.html?topic='+Number(t)+(fmt?'&amp;format='+fmt:'')
}
function reasons33(q){
 const notes=get(keys33.notes),k=notes[q.id]
 return `<div class="reason33"><label>What went wrong?
 <select data-reason="${e(q.id)}"><option value="">Choose a reason</option>${map(Object.entries(X.causes),([id,[name]])=>`<option value="${id}" ${k===id?'selected':''}>${name}</option>`)}</select></label>
 <p role="status">${Object.hasOwn(X.causes,k)?X.causes[k][1]:''}</p></div>`
}
function coach33(misses){
 const {counts,unlabelled}=X.analyse(misses,records,get(keys33.notes))
 const top=counts[0]?.[0]
 return `<div class="reasonSummary"><div class="actions">${map(counts,([k,n])=>`<span>${X.causes[k][0]} · ${n}</span>`)}${unlabelled?`<span>Unlabelled · ${unlabelled}</span>`:''}</div>
 ${top?`<p><b>${X.causes[top][0]}</b> · ${X.causes[top][1]}</p>`:'<p>Tag a mistake after checking the solution to get a revision tip.</p>'}</div>`
}
function repairButton33(misses){
 repair33=X.repair(bank,records,misses,tier)
 return repair33.length?btn('repair33','Practise similar MC · '+repair33.length,'','light'):''
}
function saved33(){
 const saved=get(keys33.daily)
 return saved.day===X.clock().day?saved:{day:X.clock().day}
}
function mark33(){
 if(task.kind33!=='daily')return
 const day=saved33()
 if(day.day!==task.day33)return
 day[task.level33]={score:task.ids.filter(id=>task.marks[id]).length,total:task.ids.length}
 put(keys33.daily,day)
}
function rates33(qs){
 return map(X.tiers,([name,label,range],j)=>`<div><b>${qs.filter(q=>X.band(q)===j).length}</b>${label}<small>${range}</small></div>`)
}
function result33(){
 const qs=task.ids.map(id=>by.get(id)).filter(X.eligible)
 if(!qs.length)return ''
 const missed=qs.filter(q=>task.marks[q.id]===false)
 const blanks=missed.filter(q=>!task.a[q.id]).length
 const weak=C.groups(qs,Object.fromEntries(qs.map(q=>[q.id,{ok:task.marks[q.id]}])),'sub').find(x=>x.correct<x.total)
 return `<section class="post33"><div class="line"><b>HKDSE Paper 1A · ${qs.length} MC</b><a href="#exam">Exam prep →</a></div>
 ${weak?`<h3>Revisit ${e(weak.k)}</h3><p>${weak.correct} / ${weak.total} correct in this subtopic. ${blanks} blank across the MC set.</p>
 <div id="summary33">${coach33(missed)}</div><div class="actions">${repairButton33(missed)}<a href="${link33(by.get(weak.ids[0]).t[0])}&amp;sub=${encodeURIComponent(weak.k)}&amp;format=mc">Open subtopic →</a></div>`:'<p>All correct. Check the reasoning behind any guesses.</p>'}
 </section>`
}
function draw33(){
 const {day,days,index}=X.clock(),p=prepared=X.build(bank,records,tier)
 const done=saved33()[tier],next=task&&!task.ended&&task.kind33==='daily'&&task.day33===day&&task.level33===tier
 const {missed}=X.analyse(bank,records,get(keys33.notes))
 const qs=next?task.ids.map(id=>by.get(id)):p.sets
 const range=X.tiers[tier][2],available=p.mix.length
 const progress=bank.filter(q=>X.eligible(q)&&records[q.id]?.ok!=null).length
 const written=bank.some(q=>!q.mc&&q.t.includes(p.focus))
 const t=index===1?(days%2?13:14):p.focus
 const detail=days===0?'Exam day. Check your arrangements and take a break.':index<0?'Continue at your own pace.':X.stages[index][2]
 const dayText=new Date(day).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 desk.innerHTML=head('Exam prep')+`<div class="prep33">
 <section class="hero33"><div><small>HKDSE CHEMISTRY　 /　 16 APR 2027</small>
 <h2>${days===0?'Exam day':index<0?'Keep practising':X.stages[index][1]}</h2><p>${detail}</p>
 <a href="${link33(t,t>=13||written?'written':'')}">${e(topics[t])} →</a></div>
 <div class="orb33"><svg viewBox="0 0 160 160" aria-hidden="true" fill="none"><circle cx="80" cy="80" r="62" stroke="#b1dbff" stroke-width="1.5"/><circle cx="80" cy="80" r="75" stroke="#93baff" stroke-dasharray="2 5"/><path d="M80 18a62 62 0 0 1 62 62" stroke="#ffd263" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="18" r="6" fill="white"/><circle cx="142" cy="80" r="7" fill="#ffd263"/><circle cx="32" cy="119" r="6" fill="#82e7ee"/></svg><strong>${Math.max(0,days)}</strong><span>${days===1?'day left':'days left'}</span></div>
 </section>
 <div class="road33">${map(X.stages,([n,name],i)=>`<div ${i===index?'aria-current="step"':''}><small>${['61+ days','31–60 days','8–30 days','1–7 days'][i]}</small>${name}</div>`)}</div>
 ${resume()}
 <div class="layout"><div class="flow">
 <section class="card today33"><div class="line"><small>DAILY SET　 /　 ${dayText} HK</small><span class="coverage33">${progress} / 539 assessed</span></div>
 <h2>${done?'Daily set complete':next?'Continue today’s set':'Choose your target'}</h2>
 <div class="tiers33">${map(X.tiers,([level,name],i)=>btn('tier33',level+'<span>'+name+'</span>',i,'','aria-pressed="'+(tier===i)+'"'))}</div>
 ${done?`<div class="complete33"><strong>${done.score} / ${done.total}</strong> correct · ${e(X.tiers[tier][0])}<p>Review your mistakes below or try a timed set. A new daily set opens at midnight in Hong Kong.</p></div>`:qs.length?`<p>${next?'Your saved set keeps its original language and questions.':(p.reviews.length?p.reviews.length+' due first · ':'')+p.drill.length+' practice items · '+e(topics[p.focus])+' is your suggested focus.'}</p>
 <div class="rates33">${rates33(qs)}</div>
 <p>Historical correct rates · target ${range}. Reviews and gaps in coverage can change the mix.</p>
 ${next?btn('resume','Continue set →','','primary wide'):btn('daily33','Start '+qs.length+' MC · untimed →','','primary wide')}
 <details><summary>Preview question sources</summary>${map(qs,q=>`<div class="line item33"><b>${e(ref(q))}</b><span>${e(q.sub)} · ${q.r}%</span></div>`)}</details>`:'<p>All MC items are awaiting scheduled review.</p>'}
 <div class="line lang33">${select('language33','Language for new sets',langs,language33)}<a href="#plan">All reviews →</a></div>
 <p>Targets guide question selection only. They do not predict your grade. Progress is saved in this browser.</p>
 </section>
 <section class="card mistakes33"><div class="line"><h2>Mistake analysis</h2><a href="#notebook">Notebook →</a><b>${missed.length} MC</b></div>
 ${missed.length?`<p>Latest incorrect or blank HKDSE MC. Reasons are your own notes.</p><div id="summary33">${coach33(missed)}</div>
 ${repairButton33(missed)}
 <details><summary>Record or edit reasons · ${missed.length}</summary>
 ${map(missed,q=>`<div class="miss33"><a href="practice.html?q=${e(q.id)}">${e(ref(q))} ↗</a><p>${e(q.sub)}</p>${reasons33(q)}</div>`)}</details>`:'<p>After your first missed MC, record why it happened and practise the same skill.</p>'}
 </section></div>
 <aside class="flow"><section class="card timed33"><small>TIMED PRACTICE</small><h2>Paper 1A mock</h2>
 <p>Mixed past questions at 90 seconds each. The 36-item set aims for three questions from each compulsory topic.</p>
 ${map([6,12,36],n=>btn('mock33',`<span>${n} MC</span><b>${n*1.5} min →</b>`,n,'mock33',n>available?'disabled':''))}
 <p>${available<36?'Some questions are reserved for later review. ':''}The timer keeps running if you leave. At expiry, blank MC count as missed. Return to the set to finish marking.</p>
 <a href="#teacher">Build a custom set →</a></section>
 <section class="card"><small>BEYOND MC</small><h2>Written practice</h2><p>Write the full answer, then check each marking point.</p>
 ${map([p.focus,13,14],i=>`<a class="more33" href="${link33(i,'written')}">${e(topics[i])} →</a>`)}
 </section></aside></div></div>`
}
function launch33(kind,n){
 if(kind!=='repair'&&prepared.day!==X.clock().day){draw33();tell('New day in Hong Kong. Your set has been refreshed.');return}
 const qs=kind==='daily'?prepared.sets:kind==='mock'?prepared.mix.slice(0,n):repair33
 const name=kind==='daily'?'Daily · '+X.tiers[tier][0]:kind==='mock'?'Timed mock · '+n+' MC':'Targeted practice'
 start(qs,name,language33,kind==='mock'?n*1.5:0,{kind33:kind,level33:tier,day33:X.clock().day})
}
function tag33(x){
 const notes=get(keys33.notes),id=x.dataset.reason
 if(Object.hasOwn(X.causes,x.value))notes[id]=x.value
 else delete notes[id]
 put(keys33.notes,notes)
 x.parentElement.nextElementSibling.textContent=X.causes[x.value]?.[1]||''
 if($('summary33'))$('summary33').innerHTML=coach33(view==='results'?task.ids.filter(k=>task.marks[k]===false).map(k=>by.get(k)):bank)
}

const N=window.Notebook34,bookKey='cf34-selection'
const initial34={topic:'',sub:'',status:'',cause:'',source:'',format:'',term:''}
let filters34={...initial34},limit34=8,entries34=[],visible34=[],focus34
const stored34=get(bookKey)
let selected34=N.pick([],Array.isArray(stored34?.ids)?stored34.ids.map(id=>by.get(id)):[])
let lang34=langs.some(x=>x[0]===stored34?.lang)?stored34.lang:'en'
function save34(){
 put(bookKey,{ids:selected34.map(q=>q.id),lang:lang34})
}
function refresh34(){
 entries34=N.rows(bank,records,get('cf34-notes'),get(keys33.notes))
}
function chips34(){
 const total=k=>N.filter(entries34,{status:k}).length
 return map([['','All'],['due','Due'],['booked','Scheduled'],['clear','Corrected'],['star','Saved'],['notes','Notes']],([k,name])=>btn('status34',name+' <b>'+total(k)+'</b>',k,'','aria-pressed="'+(filters34.status===k)+'"'))
}
function book34(){
 view='notebook';refresh34()
 const f=filters34,categories=Object.entries(X.causes).map(([k,[label]])=>[k,label])
 const options=(k,label,choices)=>select('nb-'+k,label,choices,f[k])
 const choices=entries34.filter(x=>!f.topic||x.q.t.includes(+f.topic))
 const sub=[...new Set(choices.map(x=>x.q.sub))].sort()
 if(!sub.includes(f.sub))f.sub=''
 const due=entries34.filter(x=>x.kind==='due').length
 const missed=entries34.filter(x=>x.r.ok===false).length
 const cleared=entries34.filter(x=>x.kind==='clear').length
 const reviewed=entries34.filter(x=>x.kind==='booked').length+due+cleared
 desk.innerHTML=head('Mistake notebook')+`<div class="book34">
 <section class="cover34">
 <div><small>CHEMISTRY　 /　 REVIEW</small><h2>${due?due+' ready for review':missed?'Prepare for your next review':entries34.length?'Your revision shelf':'Start your notebook'}</h2>
 <p>${entries34.length?'Missed and hint-assisted questions return here. Add a note or save any question for later.':'Questions appear here when you miss one, use a hint and submit, save a question or add a note.'}</p>
 <div class="actions">${due?btn('due34','Retest up to '+Math.min(10,due)+' now →'):''}<a href="practice.html">Topic practice →</a><a href="#exam">Exam prep →</a></div></div>
 <div class="count34"><strong>${cleared} <em>/ ${reviewed}</em></strong><span>Corrected</span><progress max="${reviewed||1}" value="${cleared}" aria-label="Corrected among tracked reviews"></progress><small>${missed} last missed</small></div>
 </section>
 ${resume()}<div class="chips34" id="chips34">${chips34()}</div>
 <div class="layout"><div class="flow"><section class="card find34"><div class="line"><h2>Find questions</h2>${btn('reset34','Clear filters','','link')}</div>
 <div class="fields34">
 ${options('topic','Topic',[['','All topics'],...topics.slice(1).map((name,i)=>[i+1,roman[i+1]+' · '+name])])}
 ${options('sub','Subtopic',[['','All subtopics'],...sub])}
 ${options('cause','Mistake reason',[['','Any reason'],['none','Not labelled'],...categories])}
 ${options('source','Source',[['','All exams'],'HKDSE','HKCEE','HKALE'])}
 ${options('format','Format',[['','All formats'],['mc','MC'],['written','Written'],['both','Bilingual MC']])}
 <label>Search<input type="search" value="${e(f.term)}" placeholder="Year, skill or note" id="nb-term"></label></div></section>
 <div class="line"><b role="status" id="total34"></b>${btn("jump34","Worksheet ↓","","link mobile34")}${btn('batch34','Add first 10','','light')}</div>
 <div id="rows34"></div></div><aside id="tray34" class="card tray34"></aside></div>
 <details class="learn34"><summary>How reviews work</summary><p>Corrected means a tracked item is now correct with no review pending. Written answers are self-marked. A miss or hint schedules a review after one day. Successful scheduled retries move to 3, 7 and 14 days. Correct early retries keep the current date. Imported history can be incomplete.</p><p>Your notes, selection and progress stay in this browser. Worksheets contain questions and, on teacher copies, guides. Personal notes and previous responses are excluded.</p></details></div>`
 list34()
}
function card34({q,r,kind,note,cause}){
 const label={due:'Due now',booked:'Review '+date(r.due),clear:'Corrected',other:'Reference'}[kind]
 const selected=selected34.some(x=>x.id===q.id)
 const stage=Math.min(4,r.stage||0)
 const reason=Object.hasOwn(X.causes,cause)?X.causes[cause]:null
 return `<article class="card row34"><div class="line"><span class="tag34 ${kind}">${label}</span>${btn('star34',r.star?'★ Saved':'☆ Save',q.id,'link','aria-pressed="'+!!r.star+'"')}</div>
 <h3>${e(ref(q))}</h3><p>${e(q.f||q.sub)}</p>
 <div class="meta34">${e(topics[q.t[0]])} · ${e(q.sub)} · ${q.mc?'MC':'Written'}${N.bilingual(q)?' · EN / 繁中':''}</div>
 ${kind!=='other'?`<div class="route34"><div aria-hidden="true">${[1,2,3,4].map(i=>'<i class="'+(stage>=i?'passed':'')+'"></i>').join('')}</div><span>${stage}/4 scheduled passes</span></div>`:''}
 <div class="meta34">${r.ok==null?'Not assessed':r.ok?(q.mc?'Last correct':'Self-marked correct'):(q.mc?'Last missed':'Needs work')}${r.lastHelp?' · With hints':''}${r.attempts?' · Attempts '+r.attempts:''}${r.last?' · '+date(r.last):''}</div>
 <div class="actions">${btn('toggle34',selected?'✓ Selected':'+ Select',q.id,selected?'primary':'light','aria-pressed="'+selected+'"')}${btn('view34','View question',q.id,'link')}${btn('one34',kind==='booked'?'Retry early':'Practise',q.id,'link')}</div>
 <details class="edit34"><summary>${note?'Edit note':'Add note'} · ${reason?e(reason[0]):'Record reason'}</summary>${reasons33(q)}${N.noteEditor(q,note,e,true)}</details>
 ${note?`<blockquote>${e(note)}</blockquote>`:''}</article>`
}
function list34(){
 visible34=N.filter(entries34,filters34)
 $('total34').textContent=visible34.length+' matching · '+entries34.length+' total'
 $('rows34').innerHTML=map(visible34.slice(0,limit34),card34)+(visible34.length>limit34?btn('more34','Show more ↓','','wide'):visible34.length?'':`<div class="card"><h3>${entries34.length?'No matches':'No questions yet'}</h3><p>${entries34.length?'Clear filters or try another topic.':'Save a question in practice, or try the short diagnostic to find gaps.'}</p>${entries34.length?btn('reset34','Clear filters'):btn('diagnose','Start diagnostic →','','primary')}</div>`)
 desk.querySelector('[data-do=batch34]').disabled=!visible34.length
 tray34()
}
function tray34(){
 const blocked=lang34==='en'?0:selected34.filter(q=>!N.bilingual(q)).length
 const off=!selected34.length||blocked?'disabled':''
 const scope=filters34
 const pool=bank.filter(q=>(!scope.source||q.s===scope.source)&&(!scope.topic||q.t.includes(+scope.topic))&&(!scope.format||(scope.format==='both'?N.bilingual(q):q.mc===(scope.format==='mc'))))
 focus34=N.targeted(visible34,pool,records,lang34)
 const held=selected34.filter(q=>records[q.id]?.due>Date.now()).length
 $('tray34').innerHTML=`<div class="line"><small>MY WORKSHEET</small>${btn('empty34','Clear','','link',selected34.length?'':'disabled')}</div><h2>${selected34.length} / 36 selected</h2>
 <div class="basket34">${map(selected34,(q,i)=>`<div><span>${i+1}. ${e(ref(q))}${N.bilingual(q)?'':' · EN'}</span>${btn('toggle34','×',q.id,'link','aria-label="Remove '+e(ref(q))+'"')}</div>`)}</div>
 ${select('language34','Question language',langs,lang34)}
 <p>${blocked?blocked+' English-only item(s) selected. Choose English or remove those items to continue.':'Chinese is available for 539 scored HKDSE Paper 1A questions.'}</p>
 ${held?`<p>${held} scheduled for later. Passing early keeps the review date.</p>`:''}
 ${btn('test34','Start selected set →','','primary wide',off)}
 <div class="editions34">${btn('student34','Student A4','','light',off)}${btn('teacher34','Teacher A4','','light',off)}</div>
 <p>Choose Print / Save PDF in the preview. Neither edition includes your notes.</p>
 ${focus34?`<div class="focus34"><small>TEACHER PRACTICE</small><h3>${e(focus34.focus)}</h3><p>${focus34.n} to revisit · ${focus34.chosen.length-focus34.n} new on the same subtopic. Adds to your selection.</p>${btn('target34','Add focused set','','wide')}</div>`:''}`
}
function pick34(next){
 const old=selected34.length
 selected34=N.pick(selected34,next)
 const added=selected34.length-old
 if(added<next.length)tell(added+' added. Maximum 36, one item per question reference.')
 save34();list34()
}
function record34(id){
 const current=C.migrate(raw,get(progress)),star=!(current[id]?.star??records[id]?.star)
 current[id]={...current[id],star}
 if(!put(progress,current))return
 records[id]={...records[id],star}
 book34()
}
function edit34(el){
 if(!N.writeNote(el))return
 if(view!=='notebook')return
 const id=el.dataset.note34,entry=entries34.find(x=>x.q.id===id)
 if(entry)entry.note=el.value
 const summary=el.closest('.edit34').querySelector('summary')
 summary.textContent=(el.value.trim()?'Edit note':'Add note')+' · '+(X.causes[entry?.cause]?.[0]||'Record reason')
 const card=el.closest('article'),box=card.querySelector('blockquote')||document.createElement('blockquote')
 box.textContent=el.value
 if(box.textContent.trim())card.append(box)
 else box.remove()
 $('chips34').innerHTML=chips34()
}
async function action34(a,id,b){
 const q=by.get(id)
 if(a==='jump34'){$('tray34').scrollIntoView({block:'start'});return}
 if(a==='status34'){filters34.status=id;limit34=8;book34();return}
 if(a==='reset34'){filters34={...initial34};limit34=8;book34();return}
 if(a==='more34'){limit34+=8;list34();return}
 if(a==='star34'){record34(id);return}
 if(a==='empty34'){selected34=[];save34();list34();return}
 if(a==='toggle34'){
  if(!selected34.some(x=>x===q))pick34([q])
  else{selected34=selected34.filter(x=>x!==q);save34();list34()}
  return
 }
 if(a==='batch34')return pick34(visible34.slice(0,10).map(x=>x.q))
 if(a==='target34'&&focus34)return pick34(focus34.chosen)
 if(a==='view34'){
  const ticket=++token,docs=await data(q,N.bilingual(q)?lang34:'en')
  if(ticket===token)modal(`<h2>${e(ref(q))}</h2>${question(q,docs)}<details><summary>Show marking guide</summary>${answers(q,docs)}</details>`)
  return
 }
 if(a==='return34'){token++;book34();scrollTo(0,0);return}
 const qs=a==='due34'?N.pick([],entries34.filter(x=>x.kind==='due').map(x=>x.q),10):a==='one34'?[q]:selected34
 if(!qs.length)return
 const language=qs.every(N.bilingual)?lang34:'en'
 if(language!==lang34){
  tell('This set includes English-only questions. Select English in My worksheet.');$('tray34').scrollIntoView();return
 }
 if(a==='student34'||a==='teacher34')return sheet(a==='teacher34',qs,language,true)
 start(qs,'Notebook practice',language,0,{notebook:true})
}

function showPlan(){
 const due=plan.due.length,first=plan.topics[0],done=stats()[0][0]
 desk.innerHTML=head('My revision plan')+resume()+`<div class="layout"><div class="flow">
 <section class="lead"><small>${due?'REVIEW TODAY':first?'NEXT PRIORITY':done?'KEEP PRACTISING':'START HERE'}</small><h2>${due?due+' question'+(due===1?'':'s')+' ready to retry':first?e(topics[first.k]):'12 topics in 12 questions'}</h2>
 <p>${due?'Recall the method without hints. Your next review depends on this attempt.':first?'Prepare with a short set built around your most recent results.':'Try one HKDSE multiple-choice question per compulsory topic. Use your results to choose what to revise first.'}</p>
 ${due?btn('due','Start review · '+Math.min(due,20)+' →'):first?btn('focus','Practise this topic →',first.k):btn('diagnose',done?'Repeat diagnostic →':'Start diagnostic →')}
 <svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#8ebfff" stroke-width="2.4"><ellipse cx="100" cy="100" rx="92" ry="36"/><ellipse cx="100" cy="100" rx="92" ry="36" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="92" ry="36" transform="rotate(120 100 100)"/></g><circle cx="100" cy="100" r="21" fill="#ffda7c"/><circle cx="100" cy="64" r="9" fill="#fff"/><circle cx="147" cy="179" r="8" fill="#79ebf7"/><circle cx="54" cy="179" r="7" fill="#fff"/></svg></section>
 ${metrics()}
 <div class="line"><h2>${first?'Focus topics':'Choose a topic'}</h2>${first?btn('diagnose','12-question diagnostic','','link'):''}</div>
 ${first?map(plan.topics,(g,j)=>topicCard(g.k,j)):`<div class="card">${select('pilot','Start targeted practice',topics.slice(1).map((v,i)=>[i+1,roman[i+1]+' · '+v]),4)}<div id="pilotBox">${topicCard(4)}</div></div>`}
 </div><aside class="flow"><section class="card"><div class="line"><h2>Review calendar</h2>${btn('calendar','See all','','link')}</div>
 ${due||plan.later.length?calendar(4):'<p>Missed and assisted questions will appear here after practice.</p>'}
 <h3>Review intervals</h3>${stages()}</section>
 <section class="card"><h2>What to work on</h2>${chart('skill',3)}<a href="#report">Open full report →</a></section>
 <section class="card"><h2>Teaching a class?</h2><p>Combine past papers, assign homework or prepare an A4 worksheet.</p><a href="#teacher">Open teacher tools →</a></section></aside></div>
 <p class="privacy"><a href="qa.html">Quality review &amp; guides</a> · Results stay in this browser. Only your latest assessed answer per question is counted. No sign-in or class roster is needed inside the app.</p>`
}
function calendar(limit=Infinity){
 const a=[...plan.due,...plan.later]
 return map(a.slice(0,limit),q=>`<div class="cal"><div><b>${e(ref(q))}</b><small>${e(q.sub)}</small></div>${btn('single',plan.due.includes(q)?'Due now':date(records[q.id].due),q.id,'light')}</div>`)+(a.length>limit?btn('calendar','+'+(a.length-limit)+' more','','link'):a.length?'':'<p>No upcoming reviews.</p>')
}
const axes=[['topic','Topic'],['sub','Subtopic'],['type','Question type'],['source','Exam source'],['skill','Skill']]
function chart(key,limit=Infinity){
 const groups=C.groups(bank,records,key)
 return groups.length?map(groups.slice(0,limit),g=>`<div class="stat"><div class="line"><b>${e(key==='topic'?topics[g.k]:g.k)}</b><span>${g.correct}/${g.total} · ${pct(g.correct,g.total)}</span></div><progress value="${g.correct}" max="${g.total}"></progress><small>${g.assist} assisted correct · ${g.retry} scheduled</small></div>`):'<p>Complete a question to see your breakdown.</p>'
}
const A35=window.Analytics35
let data35,pending35
const value35=n=>n==null?'—':n+'%'
const gap35=n=>n==null?'—':(n>0?'+':'')+n+' pp'
const date35=ms=>new Date(ms).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})
const meter35=(n,tone='')=>`<span class="meter35 ${tone}" aria-hidden="true"><i style="width:${n||0}%"></i></span>`
const match35=b=>b.n?`<div class="pair35"><div><span>Your accuracy</span><b>${b.mine}%</b></div>${meter35(b.mine)}<div><span>Past candidates</span><b>${b.past}%</b></div>${meter35(b.past,'teal35')}</div>
 <p>${b.correct} / ${b.n} correct · ${gap35(b.gap)} against the mean historical rate for these same questions.${b.n<10?' Small sample.':''}</p>`:'<p>Answer a scored HKDSE Paper 1A question without hints for a comparison.</p>'
function weekly35(weeks){
 const a=weeks[6],b=weeks[7],change=a.rate!=null&&b.rate!=null?gap35(b.rate-a.rate)+' vs last week':'A comparison needs independent MC from both this week and last week.'
 return `<div class="week35">${map(weeks,w=>`<div title="${date35(w.start)} · ${w.total} assessed · ${w.correct}/${w.mc} independent MC"><strong>${value35(w.rate)}</strong><div><i style="height:${w.rate||0}%" class="${w.rate===0?'zero35':''}"></i></div><span>${date35(w.start)}</span></div>`)}</div>
 <p>${b.total} assessed this week · ${change}</p>
 <details><summary>Show weekly counts</summary><table><thead><tr><th>Mon</th><th>All</th><th>Solo MC</th><th>Hints¹</th><th>Written</th></tr></thead><tbody>${map([...weeks].reverse(),w=>`<tr><td>${date35(w.start)}</td><td>${w.total}</td><td>${w.mc?w.correct+'/'+w.mc:'—'}</td><td>${w.help}</td><td>${w.written}</td></tr>`)}</tbody></table><p>¹ MC with hints. The current week is partial. Different questions and repeat attempts affect week-to-week comparisons.</p></details>`
}
function topics35(rows){
 return `<div class="topicTable35"><div class="line35 labels35"><span>Topic</span><span>Assessed</span><span>MC mastery</span><span>You / past</span></div>${map(rows,r=>{
 const b=r.comparison
 return `<div class="line35"><a href="practice.html?topic=${r.id}"><b>${roman[r.id]}</b> ${e(topics[r.id])}</a><div><small>Assessed</small>${r.done} / ${r.total}${meter35(r.coverage,'teal35')}</div>
 <div><small>MC mastery</small>${value35(r.mastery)} <em>${r.done-r.written?'('+r.mastered+'/'+(r.done-r.written)+')':''}</em>${meter35(r.mastery)}</div>
 <div><small>You / past</small>${b.n?`${b.mine}% / ${b.past}%<em> · n=${b.n}</em>`:'—'}</div></div>`
 })}</div><p>Mastery counts the latest independent correct answers with no outstanding review, divided by all assessed MC. Written work is self-marked. Shared questions appear in each related topic and count once overall.</p>
 <p>You / past compares independent HKDSE Paper 1A results with historical rates on the same items. n counts matched questions. The electives have no Paper 1A benchmark. — means no data.</p>`
}
function causes35(d){
 const sorted=[...d.reasons].sort((a,b)=>b.total-a.total)
 return `<div class="causes35">${map(sorted,x=>`<div><span>${X.causes[x.id][0]}</span>${meter35(d.wrong?Math.round(100*x.total/d.wrong):0,'amber35')}<b>${x.total}</b></div>`)}</div>
 <p>${d.wrong} latest misses · ${d.untagged} without a reason. Labels are self-reported.</p>
 ${sorted[0].total?`<p><b>${X.causes[sorted[0].id][0]}</b> · ${X.causes[sorted[0].id][1]}</p>`:''}`
}
const cues35={
 'Mole calculation':'Convert units, calculate moles, then apply the equation ratio.',
 'Graph':'Read the axes and units. Use two points to justify the trend.',
 'Experiment':'Separate the observation from the inference and identify a control.',
 'Data interpretation':'Quote two comparable values and state what they support.',
 'Apparatus':'Name the apparatus and explain the measurement it controls.',
 'Equations':'Balance atoms and charges. Check states and reaction conditions.',
 'Explanation':'Name the chemical principle, then link the cause to the observation.',
 'Error analysis':'Trace how a measurement error changes the calculated result.',
 'Concept':'State the definition and identify the condition it requires.',
 'Integrated':'List the given data and link each step to the quantity required.'
}
function priorities35(d,teacher=false,paper=false){
 if(!d.priorities.length)return `<p>${d.stats.done?'No unresolved weak area in the assessed items. Check an untested topic next.':'Start with one MC question per compulsory topic. Use the results to choose a focus.'}</p>${paper?'<p>Record the first step you found difficult and try a second example without hints.</p>':btn('diagnose','12-question diagnostic →','','primary')}`
 return map(d.priorities,(g,i)=>{
  const tip=g.reason?X.causes[g.reason][1]:cues35[g.skill]||cues35.Integrated
  const refs=qs=>qs.map(q=>e(ref(q))).join(' · ')
  return `<article class="focus35"><small>${i+1}　${e(topics[g.topic])}</small><h3>${e(g.sub)}</h3>
  <p>${g.correct} / ${g.n} correct${g.n<3?' · Early signal':''}${g.due?' · '+g.due+' due':g.later?' · Next review '+date35(g.later+8*3600000):''}</p>
  ${teacher?`<p><b>Check</b>　${refs(g.examples)}. Ask the student to explain their reasoning before showing the marking guide.</p>`:''}
  <p><b>${e(g.reason?X.causes[g.reason][0]:g.skill||'Method')}</b> · ${e(tip)}</p>
  ${paper?`<p><b>${teacher?'Assign':'Try'}</b>　${g.practice.length?refs(g.practice):'Revisit '+refs(g.examples)+' on the scheduled date.'}</p>`:`<div class="actions">${g.practice.length?btn('practice35','Practise '+g.practice.length+' →',i,'light'):''}<a href="practice.html?topic=${g.topic}&amp;sub=${encodeURIComponent(g.sub)}">Open subtopic</a></div>`}
  </article>`
 })
}
function overview35(d){
 const s=d.stats,b=d.comparison,focus=d.priorities[0]
 return `<section class="hero35"><div><small>HKDSE CHEMISTRY　 /　 ${X.clock().day}</small><h2>${focus?'Focus on '+e(focus.sub):s.done?'Keep building coverage':'Find your starting point'}</h2>
 <p>${s.done} / ${s.total} assessed · ${s.written} self-marked · ${s.ready} due</p>
 <div class="actions">${s.ready?btn('due','Review due questions →'):focus?.practice.length?btn('practice35','Start focused practice →',0):btn('diagnose','Try 12 questions →')}<a href="#notebook">Notebook →</a></div></div>
 <div class="ring35"><svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="57" fill="none" stroke="#ffffff36" stroke-width="9"/><circle cx="64" cy="64" r="57" fill="none" stroke="#ffdb70" stroke-width="9" pathLength="100" stroke-dasharray="${s.mastery||0} 100" transform="rotate(-90 64 64)"/></svg><strong>${value35(s.mastery)}</strong><span>MC mastery</span></div></section>
 <div class="grid35"><section class="card"><small>PAPER 1A　 /　 ${b.n} MATCHED</small><h2>Same-question comparison</h2>${match35(b)}<p>Latest independent MC only. The gap is in percentage points.</p></section>
 <section class="card"><small>8 WEEKS　 /　 HONG KONG</small><h2>Independent MC accuracy</h2>${weekly35(d.weeks)}<p>Last result per question each week from Phase 35 onwards. — means no independent MC.</p></section></div>`
}
function report35(){
 pending35=null
 data35=A35.analyse(bank,records,get(keys33.notes))
 const d=data35
 desk.innerHTML=head('Learning report')+`<div class="analysis35"><div class="toolbar35 actions"><a href="#student35">Student A4</a><a href="#teacher35">Teacher A4</a>${btn('studentFile36','Export for teacher','','primary')}${btn('backup35','Backup &amp; restore','','light')}<a href="#breakdown">Detailed results &amp; CSV →</a></div>
 <p>Export for teacher saves assessed results, review dates and error tags without personal notes or stars. Send the file privately.</p>
 ${overview35(d)}
 <div class="grid35"><section class="card"><h2>Your revision plan</h2>${priorities35(d)}<p>Work on one focus at a time. Check the marking guide, then repeat missed questions on their review dates.</p></section>
 <section class="card"><h2>Why questions went wrong</h2>${causes35(d)}<a href="#notebook">Record a reason →</a></section></div>
 <section class="card"><div class="line"><h2>Topic progress</h2><a href="practice.html">All 14 topics →</a></div>${topics35(d.topics)}</section>
 <section class="card backup35" id="backup35"><h2>Backup &amp; restore</h2>
 <p>Move progress, scheduled reviews, stars, weekly results, notes and mistake labels between browsers. Keep the JSON file private. It excludes worksheets, game saves, drafts and open tests.</p>
 <div class="actions">${btn('export35','Download backup','','primary')}<label class="file35">Choose backup<input type="file" accept=".json,application/json" id="import35"></label></div>
 <p>The file is read on this device. Review the merge before saving. Back up the receiving device first.</p>
 <div id="status35" role="status"></div></section></div>`
}
function paper35(teacher,learner=null){
 const d=learner?.d||A35.analyse(bank,records,get(keys33.notes)),s=d.stats,b=d.comparison
 const label=(learner?e(learner.code)+(demo36?' · DEMO':'')+' · ':'')+(teacher?'Teacher':'Student')
 desk.innerHTML=`<div class="line heading">${learner?back36():`<a href="#report">‹ Learning report</a><a href="#${teacher?'student':'teacher'}35">${teacher?'Student':'Teacher'} edition</a>`}${btn('print','Print / Save PDF','','primary')}</div>
 <div class="analysis35 paper35"><section class="card"><small>CHEMFIGHTER　 /　 ${label.toUpperCase()}　 /　 ${X.clock().day}</small><h1>${teacher?'Teaching diagnosis':'My chemistry progress'}</h1>
 <p>${s.done} / ${s.total} assessed · ${value35(s.mastery)} MC mastery · ${s.written} written · ${s.ready} due</p>
 <h2>Topic progress</h2>${topics35(d.topics)}
 <h2>Paper 1A comparison</h2><p>${b.n?`Independent results · ${b.correct}/${b.n} (${b.mine}%). Historical average · ${b.past}%. Gap · ${gap35(b.gap)}. Small samples can fluctuate.`:'No independent Paper 1A results yet.'}</p></section>
 <section class="card"><small>CHEMFIGHTER　 /　 ${label.toUpperCase()}　 /　 ${X.clock().day}</small><h1>${teacher?'Follow-up lesson':'My next steps'}</h1>
 <h2>Weekly independent MC</h2>${weekly35(d.weeks)}<p>Weeks start on Monday in Hong Kong. Latest attempts from Phase 35 only.</p>
 <h2>Self-reported error patterns</h2>${causes35(d)}
 <h2>${teacher?'Teaching priorities':'Practice plan'}</h2>${priorities35(d,teacher,true)}
 <p>${teacher?'Check each response against the marking points and schedule a second independent example.':'Review the explanation and write one correction. Retry on the date in your notebook.'}</p></section></div>`
}
function export35(){
 try{
  const file=A35.pack(bank,historyData(),get('cf34-notes'),get(keys33.notes))
  const text=JSON.stringify(file)
  A35.parse(text,by)
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a')
  a.href=url;a.download='ChemFighter-'+X.clock().day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
  tell('Backup prepared · '+file.entries.length+' entries. Check your downloads.')
 }catch{tell('Could not prepare this backup. Your browser data is unchanged.')}
}
const snapshot35=()=>[historyData(),get('cf34-notes'),get(keys33.notes)]
async function import35(input){
 const file=input.files?.[0];input.value=''
 if(!file)return
 const el=$('status35'),ticket=++token
 pending35=null;el.textContent='Checking backup…'
 try{
  if(file.size>12000000)throw Error()
  const data=A35.parse(await file.text(),by)
  if(ticket!==token)return
  const local=snapshot35(),m=A35.merge(data,...local)
  pending35={m,baseline:JSON.stringify(local)}
  el.innerHTML=`<h3>Review backup · ${X.clock(data.saved).day}</h3><p>${data.entries.length} entries · ${m.added} new results · ${m.newer} newer results will replace older ones.</p>
  <p>Stars and weekly histories combine. The latest dated result wins. Existing notes and labels win ${m.conflicts} conflicts. Close other practice tabs before merging.</p><div class="actions">${btn('merge35','Merge into this browser','','primary')}${btn('cancel35','Cancel')}</div>`
 }catch{if(ticket===token)el.textContent='This file is invalid or incompatible. Choose a ChemFighter JSON backup. Nothing was changed.'}
}
function action35(a,n){
 if(a==='practice35'){
  const g=data35.priorities[n]
  if(g?.practice.length)start(g.practice,'Focus · '+g.sub,'en',0,{report35:true})
 }
 if(a==='backup35')$('backup35').scrollIntoView({block:'start'})
 if(a==='export35')export35()
 if(a==='cancel35'){pending35=null;$('status35').textContent='Cancelled. No records changed.'}
 if(a==='merge35'&&pending35){
  const {m,baseline}=pending35;pending35=null
  if(JSON.stringify(snapshot35())!==baseline){$('status35').textContent='Local results changed. Choose the file again to preview a fresh merge.';return}
  try{A35.apply(localStorage,{[progress]:m.records,'cf34-notes':m.notes,[keys33.notes]:m.labels})}
  catch{$('status35').textContent='Storage unavailable or full. Check your local records before retrying.';return}
  route();tell('Backup merged. Report updated.')
 }
}

function report(){
 desk.innerHTML=head('Detailed results')+'<a class="to34" href="#report">‹ Learning report</a>'+metrics()+`<div class="card"><div class="line">${select('axis','Compare results by',axes,axis)}<div class="actions">${btn('export','Download CSV')}${btn('print','Print / PDF','','primary')}</div></div>
 <p>Latest results by ${axes.find(x=>x[0]===axis)[1].toLowerCase()} · ${date(Date.now())}. Multiple-choice results are marked automatically. Written results are self-assessed. Skills may overlap.</p>
 ${chart(axis)}</div><section class="card"><h2>Revision priorities</h2>${map(plan.topics,g=>`<h3>${e(topics[g.k])}</h3><p>${e(window.lesson28[g.k][1])}</p>`)||'<p>No outstanding weak areas identified from the available results.</p>'}<details><summary>How the ranking works</summary><p>A missed answer counts once, an assisted correct answer counts half, and a scheduled review adds a quarter. The sum is divided by the assessed total plus two to reduce the effect of small samples. The report uses the primary topic. Early signals have fewer than three observations.</p></details></section>`
}
function download(name,text){
 const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function csv(){
 const rows=[['Exam','Reference','Topic','Subtopic','Skills','Assessment','Latest','Assisted','Next review']]
 for(const q of bank){
  const s=records[q.id];if(s?.ok==null)continue
  rows.push([q.s,ref(q),topics[q.t[0]],q.sub,q.sk.join(' / '),q.mc?'MC':'Self',s.ok?'Correct':'Retry',s.lastHelp?'Yes':s.lastHelp===false?'No':'Unknown',s.due?new Date(s.due).toISOString():''])
 }
 download('ChemFighter-progress.csv',map(rows,row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')+'\r\n'))
}
const all=(values)=>[['','All'],...values]
const T36=window.Class36
let demo36,model36,person36,topic36,level36,lang36,draft36,place36,read36=0
const device36=()=>T36.limited(A35.pack(bank,historyData(),{},get(keys33.notes)))
const tone36=v=>v==null?'none36':v<50?'low36':v<75?'mid36':'high36'
const name36=i=>roman[i]+' · '+topics[i]
const back36=()=>`<a href="#${demo36?'demo36':'class'}" data-do="return36">‹ Class dashboard</a>`
const badge36=()=>demo36?'DEMO CLASS · SIMULATED':'MY CLASS'
async function open36(demo,code=''){
 const ticket=++token
 demo36=demo;draft36=null;read36++
 desk.innerHTML=head('Class dashboard')+'<p>Reading local records…</p>'
 try{
  const rows=demo?T36.demo(bank):await T36.transact()
  if(ticket!==token)return
  model36=T36.group(bank,rows)
  person36=model36.people.find(p=>p.code===code)||null
  topic36=model36.focus;level36='auto';lang36='en'
  render36()
 }catch(err){
  console.warn(err.message);if(ticket===token)desk.innerHTML=head('Class dashboard')+'<section class="card"><p>Could not load the dashboard. Reload the page and check browser storage.</p><a href="#demo36">Explore the demo class →</a></section>'
 }
}
function intake36(){
 return `<details class="card intake36" ${model36.people.length?'':'open'}><summary>Add or update a student</summary>
 <p>Ask students to choose <a href="#report">Report → Export for teacher</a> and send you their results file privately. Use a code and keep names elsewhere. Only assessed results, dates, review progress and reason tags are retained.</p>
 <div class="actions"><label>Student code<input id="code36" placeholder="S01" maxlength="16" autocomplete="off"></label>
 <label class="file35">Choose results file<input type="file" accept=".json,application/json" id="file36"></label>${btn('local36','Use this device’s results')}</div>
 <div id="check36" role="status"></div>
 <p>One snapshot per code, stored in this browser only. Anyone using this browser profile can see it. Keep original files securely. Clearing site data removes the class. Personal history stays separate.</p></details>`
}
function comparison36(print=false){
 return `<div class="scroll36"><table><thead><tr><th>Student</th><th>Assessed</th><th>MC mastery</th><th>Last week</th><th>This week</th><th>Due</th>${print?'':'<th>Snapshot</th>'}</tr></thead><tbody>${map(model36.people,p=>{
  const s=p.d.stats,w=p.d.weeks
  return `<tr class="${p===person36?'active36':''}"><th>${print?e(p.code):btn('pick36',e(p.code),p.code,'link')}</th><td>${s.done}</td><td>${value35(s.mastery)}</td>${map(w.slice(-2),k=>`<td>${value35(k.rate)} ${k.mc?'('+k.correct+'/'+k.mc+')':''}</td>`)}<td>${s.ready}</td>${print?'':'<td>'+X.clock(p.saved).day+'</td>'}</tr>`
 })}</tbody></table></div><p>Weekly columns show independent MC accuracy, Monday to Sunday in Hong Kong. This week is partial. Students may have attempted different questions.</p>`
}
function common36(print=false){
 const list=model36.common
 const row=r=>`<div class="miss36"><strong>${r.miss}/${r.n}<small> missed</small></strong><div><b>${e(ref(r.q))}</b> · ${e(r.q.sub)}<br>${r.q.mc?'MC':'Self-marked'}${r.reason?' · Top reason · '+e(X.causes[r.reason][0]):''}</div>${print?'':btn('peek36','View',r.q.id,'light','aria-label="View '+e(ref(r.q))+'"')}</div>`
 return `<h2>Shared mistakes · ${list.length}</h2><p>${list.length?'At least two students missed the same question on their latest attempt. Counts show misses out of those who tried it.':'No question has been missed by two or more students in these snapshots.'}</p>${map(list.slice(0,5),row)}${!print&&list.length>5?'<details><summary>All other shared mistakes ('+(list.length-5)+')</summary>'+map(list.slice(5),row)+'</details>':''}`
}
function plan36(learner=person36,tier=level36,language=lang36){
 const hw=T36.homework(bank,model36,topic36,learner,tier,language)
 const steps=T36.lesson(window.lesson28,topic36,model36.common,hw.qs,ref)
 return {hw,steps}
}
const lesson36=steps=>`<h2>70-minute lesson</h2>${map(steps,([min,title,desc])=>`<div class="step36"><b>${min} min</b><div><strong>${e(title)}</strong><p>${e(desc)}</p></div></div>`)}`
const bands36=()=>[['auto','Auto'],...X.tiers.map((t,i)=>[i,t[1]])]
function work36(hw,print=false,language=lang36){
 const {qs,band,mastery,n,matched}=hw
 return `<h2>${!print&&person36?e(person36.code):'Whole class'} · ${X.tiers[band][1]}</h2>
 <p>${value35(mastery)} topic mastery · ${n} MC results · ${(print&&person36||level36==='auto')?'Automatic':'Manual'} level</p>
 ${!print?'<div class="pair36">'+select('level36','Practice level',bands36(),level36)+select('lang36','Worksheet language',langs,lang36)+'</div>':''}
 <p>${qs.length} questions${matched<qs.length?' · '+(qs.length-matched)+' from nearby levels':''} · ${e(langs.find(r=>r[0]===language)[1])}</p>
 <ol>${map(qs,q=>`<li>${e(ref(q))} · ${e(q.sub)}</li>`)}</ol>
 ${!qs.length?'<p>No eligible questions. For electives, choose English. Otherwise try a different topic.</p>':print?'':`<div class="actions">${btn('sheet36','Student A4','0','primary')}${btn('sheet36','Teacher A4','1','light')}${btn('class37','Track assignment','','light')}</div>`}
 ${print?'':'<p>Auto selects Foundation below 50% or with fewer than five MC results, Application at 50–74%, and Challenge from 75%. These are practice levels. Chinese and bilingual sets use available HKDSE 1A questions only.</p>'}`
}
function detail36(){
 const {hw,steps}=plan36(),p=person36
 return `<div class="pair36">${select('learner36','Plan for',[['','Whole class'],...model36.people.map(p=>p.code)],p?.code||'')}${select('topic36','Focus topic',model36.topics.map(t=>[t.id,name36(t.id)]),topic36)}</div>
 ${p?`<div class="person36"><div class="line"><h2>${e(p.code)} · 8 weeks</h2><div class="actions">${btn('individual36','Individual report','1','primary')}${btn('individual36','Student report','0','light')}${demo36?'':btn('remove36','Remove student',p.code,'link')}</div></div>${weekly35(p.d.weeks)}<p>MC mastery by topic</p><div class="heat36">${map(p.d.topics,t=>`<button data-do="focus36" data-val="${t.id}" class="${tone36(t.mastery)}" aria-pressed="${t.id===topic36}"><small>${e(name36(t.id))}</small><strong>${value35(t.mastery)}</strong>${t.done-t.written} MC</button>`)}</div></div>`:''}
 <div class="duo36"><div><small>DIFFERENTIATED HOMEWORK</small>${work36(hw)}</div><div><small>THIS WEEK　 /　 ${e(name36(topic36))}</small>${lesson36(steps)}</div></div>`
}
function render36(){
 const g=model36,has=g.people.length>0
 desk.innerHTML=head('Class dashboard')+`<div class="analysis35 class36">
 <section class="hero36"><div><small>${badge36()}　 /　 ${X.clock().day}</small><h2>${has?'Suggested focus · '+e(topics[g.focus]):'Start with student results'}</h2>
 <p>${has?g.people.length+' students　 ·　 '+g.due+' reviews due　 ·　 '+g.common.length+' shared mistakes':'Use a student code to import one results file at a time, or try the six-student demo.'}</p>
 <div class="actions">${has?btn('classprint36','Class report')+btn('jump36','Plan homework','','outline36'):''}<a href="#assignments">Assignments</a><a href="#${demo36?'class':'demo36'}">${demo36?'My class':'Try demo class'} →</a></div></div>
 ${has?`<div class="avg36"><strong>${value35(g.mastery)}</strong>Mean MC mastery<br>${g.measured} of ${g.people.length} students</div>`:''}</section>
 ${demo36?'':intake36()}
 ${has?`<section class="card"><small>CLASS OVERVIEW　 /　 14 TOPICS</small><h2>Topic mastery</h2>
 <div class="key36"><span class="low36">Below 50%</span><span class="mid36">50–74%</span><span class="high36">75% and up</span><span class="none36">— No MC</span></div>
 <div class="heat36">${map(g.topics,t=>`<button data-do="focus36" data-val="${t.id}" class="${tone36(t.mastery)}" aria-pressed="${topic36===t.id}"><small>${e(name36(t.id))}</small><strong>${value35(t.mastery)}</strong>${t.count} students · ${t.n} MC</button>`)}</div>
 <p>Select a topic to plan the lesson. Each student with results counts equally. Mastery measures independent correct answers with no outstanding review, divided by assessed MC questions.</p>
 <details><summary>How the focus is chosen</summary><p>We rank the gap from 100% by the number of MC results divided by that number plus four. This reduces the influence of small samples. Without an MC gap, we use a shared mistake or an unassessed topic where possible.</p></details></section>
 <section class="card"><small>STUDENT PROGRESS</small><h2>Compare students</h2><p>Choose a code to open an individual report or tailor homework.</p>${comparison36()}</section>
 <section class="card">${common36()}</section>
 <section class="card"><small>LESSON PLANNER</small><h2 id="plan36" tabindex="-1">Lesson &amp; homework</h2><div id="detail36">${detail36()}</div></section>`:''}
 </div>`
}
function print36(){
 const g=model36,tier=person36?'auto':level36
 let language=lang36,plan=plan36(null,tier,language)
 if(!plan.hw.qs.length&&language!=='en'){language='en';plan=plan36(null,tier,language)}
 const {hw,steps}=plan
 const stamp=`<small>CHEMFIGHTER　 /　 ${badge36()}　 /　 ${X.clock().day}</small>`
 desk.innerHTML=`<div class="line heading">${back36()}${btn('print','Print / Save PDF','','primary')}</div>
 <div class="analysis35 paper35 class36"><section class="card">${stamp}<h1>Class diagnosis</h1><p>${g.people.length} students · ${value35(g.mastery)} mean MC mastery (${g.measured} measured) · ${g.due} due</p><h2>Suggested focus · ${e(topics[g.focus])}</h2>
 <table><thead><tr><th>Topic</th><th>Students</th><th>MC</th><th>Mastery</th></tr></thead><tbody>${map(g.topics,t=>`<tr><th>${e(name36(t.id))}</th><td>${t.count}</td><td>${t.n}</td><td class="${tone36(t.mastery)}">${value35(t.mastery)}</td></tr>`)}</tbody></table>
 <p>Mean share of assessed MC answered independently and correctly with no pending review. — indicates no MC results. A question can count in multiple topics.</p></section>
 <section class="card">${stamp}<h1>Student progress</h1>${comparison36(true)}${common36(true)}</section>
 <section class="card">${stamp}<h1>${e(name36(topic36))}</h1>${lesson36(steps)}${language!==lang36?'<p>English is used because this topic has no bilingual items.</p>':''}${work36(hw,true,language)}</section></div>`
}

async function preview36(input){
 const ticket=++read36,box=$('check36'),code=$('code36').value.trim().toUpperCase()
 draft36=null
 try{
  if(!T36.validCode(code))throw Error('Enter a code first, using 1–16 letters, digits, hyphens or underscores. Start with a letter or digit.')
  const file=input?.files[0]
  if(input&&!file)return
  if(file?.size>12000000)throw Error('Choose a results file up to 12 MB.')
  box.textContent='Checking results…'
  const text=file?await file.text():JSON.stringify(device36())
  if(ticket!==read36||!box.isConnected)return
  const row=T36.student(text,code,by),old=model36.people.find(p=>p.code===code)
  if(old&&old.saved>=row.data.saved)throw Error('Same or newer snapshot already saved. Check the code and export date.')
  draft36={...row,expected:old?.saved??null}
  box.innerHTML=`<p><b>${e(code)}</b> · ${X.clock(row.data.saved).day} · ${row.data.entries.length} assessed. ${old?'This replaces all '+old.d.stats.done+' previous results for this code.':'New student.'}</p><div class="actions">${btn('save36',old?'Replace snapshot':'Add student','','primary')}${btn('cancel36','Cancel')}</div>`
 }catch(err){box.textContent=err instanceof SyntaxError?'Choose a ChemFighter JSON file.':err.message}
 finally{if(input)input.value=''}
}
document.addEventListener('input',ev=>{
 if(ev.target.id==='code36'){draft36=null;read36++;$('check36').textContent=''}
})
function change36(x){
 if(x.id==='file36')return preview36(x)
 if(x.id==='code36')return
 if(x.id==='learner36'){
  person36=model36.people.find(p=>p.code===x.value)||null;level36='auto'
  document.querySelectorAll('.scroll36 tbody tr').forEach(row=>row.classList.toggle('active36',row.querySelector('button')?.dataset.val===person36?.code))
 }
 if(x.id==='topic36')topic36=+x.value
 if(x.id==='level36')level36=x.value
 if(x.id==='lang36')lang36=x.value
 document.querySelectorAll('.heat36 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val==topic36))
 $('detail36').innerHTML=detail36()
 $(x.id)?.focus({preventScroll:true})
}
async function action36(a,x,b){
 if(a==='studentFile36'){
  const file=device36()
  if(!file.entries.length)return tell('Complete a question before exporting results.')
  T36.student(JSON.stringify(file),'TEST',by)
  const url=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'})),link=document.createElement('a')
  link.href=url;link.download='ChemFighter-Results-'+X.clock().day+'.json';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
  return tell('Results prepared. Send the file to your teacher privately.')
 }
 if(a==='local36')return preview36()
 if(a==='cancel36'){read36++;draft36=null;$('check36').textContent='';return}
 if(a==='save36'||a==='remove36'){
  if(demo36)return
  const p=model36.people.find(p=>p.code===x)
  const change=a==='save36'?draft36:p&&{remove:true,code:x,expected:p.saved}
  if(!change||change.remove&&!confirm('Remove '+x+' from this browser? Personal results will be kept.'))return
  const ticket=token
  b.disabled=true
  try{
   await T36.transact(change)
   if(token===ticket){await open36(false,change.remove?'':change.code);tell(change.code+(change.remove?' removed.':' saved in this browser.'));scrollTo(0,0)}
  }catch(err){b.disabled=false;tell(err.message)}
  return
 }
 if(a==='peek36'){
  const q=by.get(x),ticket=++token,docs=await data(q,'en')
  if(ticket===token)modal(`<h2>${e(ref(q))}</h2>${question(q,docs)}<details><summary>Show marking guide</summary>${answers(q,docs)}</details>`)
  return
 }
 if(a==='return36'){++token;view=demo36?'demo36':'class';render36();scrollTo(0,place36);return}
 if(['sheet36','classprint36','individual36'].includes(a)){
  place36=window.scrollY
  if(a==='sheet36')return sheet(x==='1',plan36().hw.qs,lang36,false,true)
  view='paper36'
  if(a==='individual36')paper35(x==='1',person36)
  else print36()
  scrollTo(0,0);return
 }
 if(a==='pick36'){person36=model36.people.find(p=>p.code===x);level36='auto'}
 if(a==='focus36')topic36=+x
 if(a==='focus36'||a==='pick36'||a==='jump36'){
  if(a!=='jump36'){
   document.querySelectorAll('.heat36 button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.val==topic36))
   document.querySelectorAll('.scroll36 tbody tr').forEach(row=>row.classList.toggle('active36',row.querySelector('button')?.dataset.val===person36?.code))
   $('detail36').innerHTML=detail36()
  }
  $('plan36').focus({preventScroll:true});$('plan36').scrollIntoView({block:'start'})
 }
}


const H37=window.Assign37,boardKey37='cf37-board',sampleIds37=['d2021-6','d2022-4','d2024-10','d2025-12','d2026-16']
let board37=[],demoBoard37,showDemo37=false,openJob37,keys37,draft37,pending37,active37,returnTicket37=0
const code37=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>v.toString(16).padStart(2,'0')).join('')
const base37=()=>showDemo37?'demo37':'assignments'
const jobLink37=j=>'#job37='+j.uid
const langName37=l=>langs.find(r=>r[0]===l)[1]
const back37=()=>`<a href="#${base37()}">Assignment centre</a>`
const unit37=j=>`${j.ids.length} ${j.ids.length===1?'question':'questions'} · ${langName37(j.lang)} · ${j.minutes?j.minutes+' min':'Untimed'}`
const due37=j=>`${j.due} · 23:59 HKT`
const progress37=(done,total)=>`<div class="track37"><div style="width:${total?100*done/total:0}%"></div></div>`
function saveBoard37(next){
 if(showDemo37){board37=demoBoard37=next;return true}
 if(JSON.stringify(get(boardKey37,[]))!==JSON.stringify(board37))throw Error('Records changed in another tab. Reload before saving.')
 if(!put(boardKey37,next))throw Error('Cannot save in this browser. Free storage and try again.')
 board37=next
}
function replace37(job){
 saveBoard37(board37.map(j=>j.uid===job.uid?job:j))
 if(openJob37?.uid===job.uid)openJob37=job
}
async function answerKeys37(j){
 const keys={}
 for(const id of j.ids){
  const q=by.get(id)
  keys[id]=q.mc?(await data(q,'en'))[0].key:null
 }
 return keys
}
async function simulated37(){
 const now=Date.now()
 let j=H37.create('demo37test',H37.date(now-C.DAY),'both',0,sampleIds37,'Acids and bases · Week 1','D01 D02 D03 D04 D05 D06',by,now-5*C.DAY)
 const keys=await answerKeys37(j)
 for(let i=0;i<4;i++){
  const picks=k=>j.ids.map((id,t)=>t>=k?keys[id]:keys[id]==='B'?'A':'B').join('')
  const rounds=[{time:now-(4-i)*C.DAY+1000,picks:picks(i+1)}]
  if(i===0||i===2)rounds.push({time:now-30000,picks:picks(i===0?0:1)})
  j=H37.update(j,H37.assess(j,{code:j.codes[i],rounds},keys))
 }
 return [j]
}
async function centre37(hash){
 const ticket=++token
 pending37=null;returnTicket37++;openJob37=null;keys37=null
 showDemo37=hash==='demo37'||hash==='job37=demo37test'
 try{
  if(hash.startsWith('hw37='))return landing37(H37.decode(hash.slice(5),by))
  if(showDemo37&&!demoBoard37){
   desk.innerHTML=head('Assignment centre')+'<p>Preparing simulated returns…</p>'
   demoBoard37=await simulated37()
  }
  if(ticket!==token)return
  board37=showDemo37?demoBoard37:get(boardKey37,[])
  if(hash.startsWith('job37=')){
   const j=board37.find(r=>r.uid===hash.slice(6))
   if(!j)throw Error('This tracker is available on the browser where it was created. Students should use the assignment link.')
   desk.innerHTML=head('Assignment tracker')+'<p>Checking answer keys…</p>'
   const keys=await answerKeys37(j)
   if(ticket!==token)return
   openJob37=j;keys37=keys;return track37()
  }
  if(hash==='new37'&&draft37)return configure37()
  home37()
 }catch(err){
  if(ticket===token)desk.innerHTML=head('Assignment centre')+`<section class="card"><p>${e(err.message||'Could not load question data. Check the connection.')}</p><a href="#assignments">My assignments</a></section>`
 }
}
function home37(){
 const active=board37.filter(j=>!j.archived).sort((a,b)=>a.due.localeCompare(b.due)),past=board37.filter(j=>j.archived)
 const total=active.reduce((s,j)=>s+j.codes.length,0),done=active.reduce((s,j)=>s+j.returns.length,0)
 const week=H37.weekly(board37),start=C.week35(Date.now())-28800000
 const tile=j=>{
  const n=j.returns.length,m=j.codes.length
  return `<a class="tile37" href="${jobLink37(j)}"><div><small>${j.uid.toUpperCase()}　 /　 ${n===m?'ALL RETURNED':Date.now()>=H37.cutoff(j.due)?'OVERDUE':'DUE'}　${j.due}</small><h3>${e(j.title)}</h3>${unit37(j)}</div><div><strong>${n} / ${m} returned</strong>${progress37(n,m)}${j.returns.filter(r=>r.miss).length} to retest</div></a>`
 }
 desk.innerHTML=head('Assignment centre')+`<div class="a37">
 <section class="hero36"><div><small>${showDemo37?'DEMO　 /　 SIMULATED RETURNS':'TEACHER　 /　 '+H37.date(Date.now())}</small>
 <h2>${total?(total-done?'Waiting for '+(total-done)+(total-done===1?' return':' returns'):'All assignments returned'):'Set your first assignment'}</h2>
 <p>${total?active.length+(active.length===1?' active set':' active sets')+' · Weekly tasks remaining · '+week.filter(w=>!w.done).length:'Choose questions, set a deadline and track each student’s progress.'}</p>
 <div class="actions">${showDemo37?'<a href="#assignments">My assignments</a>':`<a class="gold37" href="#teacher">Build a set</a><a href="#class">Personalise by student</a><a href="#demo37">Try the demo</a>`}</div></div>
 ${total?`<div class="avg36"><strong>${Math.round(100*done/total)}%</strong>${done} of ${total} returned</div>`:''}</section>
 <div class="columns37"><section class="card"><h2>Active assignments</h2>${map(active,tile)||'<p>No active sets. In Teacher tools, filter by topic, exam, year and difficulty. Add up to 36 questions, then select Track assignment.</p>'}
 ${showDemo37?'':`<div class="starter37"><small>QUICK START　 /　 HKDSE 1A</small><h3>Acids and bases</h3><p>5 MC questions · English + 繁中</p>${btn('quick37','Set deadline & students','','light')}</div>`}
 ${past.length?`<details><summary>Archived sets (${past.length})</summary>${map(past,tile)}</details>`:''}</section>
 <section class="card"><small>${date35(start+28800000)} – ${date35(start+6*C.DAY+28800000)} · HK</small><h2>Weekly follow-up</h2>
 <p>Due by Sunday, overdue or awaiting a retest. Tick after following up. Completion only changes when work is recorded.</p>
 ${map(week,w=>`<div class="todo37"><input type="checkbox" aria-label="Followed up ${e(w.code)} ${e(w.title)}" data-job37="${w.uid}" value="${e(w.code)}" ${w.done?'checked':''}><div><b>${e(w.code)} · ${w.action}</b><br><a href="#job37=${w.uid}">${e(w.title)}</a> · ${w.due}</div></div>`)||'<p>Nothing pending this week.</p>'}</section></div>
 <p>${showDemo37?'Demo edits last until you refresh. Personal records are separate.':'This browser stores the tracker. Use codes only and retain return files securely. Anyone with a link can open the assignment. For offline practice, print Student A4 and record the answers here.'}</p></div>`
}
function prepare37(qs,language,mins,title,codes=''){
 if(!qs.length)return
 draft37={qs,language,mins,title,codes}
 location.hash='new37'
}
function configure37(){
 const {qs,language,mins,title,codes}=draft37
 desk.innerHTML=head('New assignment')+`<div class="a37">${back37()}<div class="columns37">
 <section class="card"><small>01　 /　 TEACHER RECORD</small><h2>Deadline &amp; students</h2>
 <label>Title<input id="title37" value="${e(title)}" maxlength="70"></label>
 <label>Due by 23:59 Hong Kong time<input type="date" id="due37" min="${H37.date(Date.now())}" value="${H37.date(Date.now()+7*C.DAY)}"></label>
 <label>Student codes<textarea rows="3" id="students37" placeholder="S01, S02, S03" maxlength="2200">${e(codes)}</textarea></label>
 <p>Separate codes with spaces or commas. Use one code per student. The link and QR omit your class list and title.</p>
 <div class="actions">${btn('create37','Create assignment','','primary')}${btn('roster37','Use class codes','','light')}</div>
 <p>Saved only on this browser. No invitations are sent.</p></section>
 <section class="card"><small>02　 /　 QUESTION ORDER</small><h2>${qs.length} ${qs.length===1?"question":"questions"} · ${mins?mins+' min':'Untimed'}</h2>
 <p>${langName37(language)}</p><ol>${map(qs,q=>`<li><b>${e(ref(q))}</b><br>${e(q.sub)}</li>`)}</ol><a href="#teacher">Open question builder</a></section></div></div>`
}
function svg37(url){
 const rows=window.qr37(url),size=rows.length+8
 let path=''
 rows.forEach((row,y)=>row.forEach((dot,x)=>{if(dot)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}))
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${size*10}" height="${size*10}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Assignment QR code" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${path}" fill="#091d3a"/></svg>`
}
function file37(value,type,name){
 const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a')
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function share37(j){
 const u=new URL(location.href)
 u.search='';u.hash='hw37='+j.key
 return `<section class="card share37"><div class="qr37">${svg37(u.href)}</div><div><h2>Student link</h2><p>Anyone with this link can open the assignment. Give each student their code separately. For paper returns, print Student A4 and record answers below.</p>
 <input id="url" aria-label="Student link" readonly value="${e(u.href)}">
 <div class="actions">${btn('copy','Copy link','','primary')}${btn('qr37','Save QR code','','light')}<a href="#hw37=${j.key}">Open student view</a></div></div></section>`
}
function score37(j,r){
 return `${r.initial}/${j.ids.length} initially · ${r.score}/${j.ids.length} now · ${r.rounds.length-1} ${r.rounds.length===2?"retest":"retests"}`
}
function track37(){
 pending37=null;returnTicket37++
 const j=openJob37,s=H37.stats(j,keys37),n=j.ids.length,m=j.ids.filter(id=>by.get(id).mc).length
 const before=s.rows.reduce((a,r)=>a+r.firstMC,0),after=s.rows.reduce((a,r)=>a+r.mc,0)
 const missed=s.missed.filter(x=>x.before)
 desk.innerHTML=head('Assignment tracker')+`<div class="a37"><div class="line">${back37()}${showDemo37?'Simulated data':btn('archive37',j.archived?'Restore assignment':'Archive assignment','','link')}</div>
 <section class="hero36"><div><small>${showDemo37?'DEMO　 /　 ':''}${j.uid.toUpperCase()}　 /　 ${j.archived?'ARCHIVED':s.overdue&&s.missing.length?'OVERDUE':'DUE'}　${due37(j)}</small>
 <h2>${e(j.title)}</h2><p>${unit37(j)} · ${s.missing.length} missing · ${s.late} late · ${s.retry.length} to retest</p>
 <div class="actions">${btn('sheet37','Student A4','0')}${btn('sheet37','Teacher A4','1','outline36')}${btn('print','Print tracker','','outline36')}</div></div>
 <div class="avg36"><strong>${s.completion}%</strong>${s.returned} of ${s.total} returned</div></section>
 ${!showDemo37&&!j.archived?share37(j):''}
 <section class="card" id="returns37"><div class="line"><h2>Student returns</h2>
 ${j.archived?'':`<div class="actions">${showDemo37?'':'<label class="file35">Import return<input type="file" accept=".json,application/json" id="returnFile37"></label>'}${btn('manual37','Record paper answers','','primary')}</div>`}</div>
 <p>Completion counts recorded submissions, including blanks. A retest updates the score and keeps the original submission time. No automatic sync.</p>
 <div id="review37" role="status"></div>
 ${map(j.codes,code=>{
  const r=s.rows.find(row=>row.code===code)
  return `<div class="row37"><b>${e(code)}</b><div>${r?score37(j,r)+'<br>'+H37.date(r.rounds[0].time)+(r.late?' · Late':' · On time')+(m?' · MC '+r.mc+'/'+m:'')+(n>m?' · Written '+(r.score-r.mc)+'/'+(n-m):'')+(j.returns.find(v=>v.code===code).manual?' · Paper':' · Online'):s.overdue?'Overdue':'Awaiting return'}</div><div>${r?r.miss?`<span class="warn37">Retry ${r.miss}</span>`:'<span class="ok37">Complete</span>':'—'}${!j.archived&&(!r||r.miss)?btn('manual37',r?'Mark retest':'Record',code,'link','aria-label="Record '+e(code)+'"'):''}</div></div>`
 })}
 <p>Written results use self-assessment online or teacher marking on paper. Keep return files private. Use these results for practice planning.</p></section>
 <section class="card"><small>FIRST ATTEMPT AND LATEST RESULT</small><h2>Question analysis</h2>
 <p>${m&&s.returned?'Class MC accuracy · '+pct(before,m*s.returned)+' initially · '+pct(after,m*s.returned)+' now. ':''}${s.returned?'Counts below show students who missed each question.':'Record a return to see the most common mistakes.'}</p>
 ${map(missed,r=>`<div class="error37"><div><b>${r.i+1}. ${e(ref(by.get(r.id)))}</b> · ${e(by.get(r.id).sub)}<br>${r.before} initially · ${r.after} still missed${r.after?' · '+s.rows.filter(v=>!v.latest[r.i]).map(v=>e(v.code)).join(', '):''}</div>${btn('peek36','View',r.id,'light')}</div>`)}
 ${!missed.length&&s.returned?'<p>All questions were correct on the first attempt.</p>':''}</section></div>`
}
function manual37(code){
 const j=openJob37,people=H37.stats(j,keys37)
 const available=j.codes.filter(c=>!people.rows.some(r=>r.code===c&&!r.miss))
 if(!available.length)return tell('All responses are correct.')
 if(!available.includes(code))code=available[0]
 const row=people.rows.find(r=>r.code===code)
 pending37=null;returnTicket37++
 $('review37').innerHTML=`<section class="inset37"><h3>${row?'Record a paper retest':'Record a paper return'}</h3><div class="grid37">${select('paperCode37','Student code',available,code)}
 <label>Received on · HKT<input id="received37" type="date" value="${H37.date(Date.now())}" max="${H37.date(Date.now())}"></label></div>
 <p>Select the student’s MC responses. For written work, compare the answer with Teacher A4 and select a result.</p>
 <div class="grid37">${map(j.ids,(id,i)=>row?.latest[i]?'':select('pick37-'+i,(i+1)+'. '+e(ref(by.get(id))),[['','Choose'],...by.get(id).mc?['A','B','C','D',['-','Blank']]:[['1','Met all points'],['0','Needs work']]],''))}</div>
 <div class="actions">${btn('mark37','Check results','','primary')}${btn('cancel37','Cancel')}</div></section>`
 $('review37').scrollIntoView({block:'nearest'})
}
function previewReturn37(row,manual=false){
 row.manual=manual
 const j=openJob37
 pending37=row
 const wrong=j.ids.map((id,i)=>!row.latest[i]?i+1:null).filter(Boolean)
 $('review37').innerHTML=`<div class="inset37"><h3>${e(row.code)} · ${row.late?'Late':'On time'}</h3><p>${score37(j,row)}<br>${wrong.length?'Retry questions '+wrong.join(', '):'No outstanding errors.'}</p>
 <div class="actions">${btn('commit37','Save return','','primary')}${btn('cancel37','Cancel')}</div></div>`
 $('review37').scrollIntoView({block:'nearest'})
}
async function change37(x){
 try{
  if(x.dataset.job37){
   const j=board37.find(r=>r.uid===x.dataset.job37)
   replace37({...j,checked:x.checked?[...j.checked,x.value]:j.checked.filter(c=>c!==x.value)})
   return
  }
  if(x.id==='paperCode37')return manual37(x.value)
  if(x.id!=='returnFile37'||!x.files[0])return
  const ticket=++returnTicket37,t=token,j=openJob37,file=x.files[0]
  pending37=null;x.value='';$('review37').textContent=''
  if(file.size>50000)throw Error('Choose an assignment return file under 50 KB.')
  const text=await file.text()
  if(ticket===returnTicket37&&t===token)previewReturn37(H37.receive(j,text,keys37))
 }catch(err){if(x.dataset.job37)x.checked=!x.checked;tell(err instanceof SyntaxError?'Invalid JSON file.':err.message)}
}
const storeKey37=(j,code)=>'cf37-learner:'+j.uid+':'+code
function landing37(j){
 active37=j
 const same=task?.hw37===j.key
 desk.innerHTML=head('Assigned practice')+`<div class="a37"><section class="hero36"><div><small>SET ${j.uid.toUpperCase()}　 /　 ${Date.now()>=H37.cutoff(j.due)?'LATE RETURNS ACCEPTED':'DUE'}</small><h2>${due37(j)}</h2><p>${unit37(j)}</p></div></section>
 <section class="card"><h2>Return your work</h2><p>Use the code from your teacher. Submit your answers, self-mark any written responses, then download your return file and send it privately. Your teacher receives nothing automatically. ${j.minutes?'The timer continues if you leave.':''}</p>
 ${same?resume():''}<label>Student code<input id="codeEntry37" maxlength="16" autocomplete="off" placeholder="S01"></label>
 <div class="actions">${btn('begin37','Open assignment','','primary')}</div><div id="history37"></div></section></div>`
}
function receipt37(j,r){
 return `<div class="inset37"><h3>${e(r.code)} · ${j.uid.toUpperCase()} · ${r.late?'Late':'On time'}</h3><p>${score37(j,r)}. ${r.miss?r.miss+' still to retry.':'All correct.'}</p><p>Download the JSON file and send it to your teacher privately. It includes your code, dates, MC choices and written scores. Written text and notes stay on your device.</p>
 <div class="actions">${btn('export37','Download return','','primary')}${r.miss&&r.rounds.length<100?btn('retry37','Retest mistakes · '+r.miss,'','light'):''}</div></div>`
}
let ready37
function capture37(){
 if(!task.hw37)return ''
 ready37=null
 if(!task.ids.every(id=>typeof task.marks[id]==='boolean'))return '<div class="inset37">Open Review and self-mark each written question before downloading your return.</div>'
 const j=H37.decode(task.hw37,by)
 const picks=j.ids.map((id,i)=>task.ids.includes(id)?by.get(id).mc?task.a[id]||'-':task.marks[id]?'1':'0':task.previous37.at(-1).picks[i]).join('')
 const row={code:task.code37,rounds:[...task.previous37,{time:task.stamp,picks}]}
 const local=get(storeKey37(j,row.code),null)
 if(local&&local.key===j.key&&(local.rounds.length>row.rounds.length||local.rounds.some((v,i)=>v.time!==row.rounds[i]?.time||v.picks!==row.rounds[i]?.picks)))return '<p>There is a newer return. Reopen the assignment link to see it.</p>'
 put(storeKey37(j,row.code),H37.exported(j,row))
 const first=task.previous37.length?task.initial37:task.ids.filter(id=>task.marks[id]).length
 const wrong=task.ids.filter(id=>!task.marks[id])
 const result={...row,initial:first,score:j.ids.length-wrong.length,miss:wrong.length,late:row.rounds[0].time>=H37.cutoff(j.due)}
 ready37={j,row:result,wrong}
 return receipt37(j,result)
}
document.addEventListener('input',ev=>{
 if(ev.target.id==='codeEntry37'){$('history37').innerHTML='';ready37=null}
})
async function begin37(){
 const j=active37,code=$('codeEntry37').value.toUpperCase().trim()
 if(!T36.validCode(code))throw Error('Enter the student code supplied by your teacher.')
 if(task?.hw37===j.key&&task.code37===code&&!task.ended)return openRun()
 const file=get(storeKey37(j,code),null)
 if(file?.key===j.key){
  const ticket=++token,keys=await answerKeys37(j)
  if(ticket!==token||$('codeEntry37').value.toUpperCase().trim()!==code)return
  const row=H37.assess(j,file,keys)
  ready37={j,row,wrong:j.ids.filter((id,i)=>!row.latest[i])}
  $('history37').innerHTML=receipt37(j,row)
  return
 }
 start(j.ids.map(id=>by.get(id)),'Assignment '+j.uid.toUpperCase(),j.lang,j.minutes,{hw37:j.key,code37:code,previous37:[]})
}
async function action37(a,x,b){
 const j=openJob37
 try{
  if(a==='quick37')return prepare37(sampleIds37.map(id=>by.get(id)),'both',0,'Acids and bases')
  if(a==='track37')return prepare37(basket.slice(),lang,minutes,topics[+filter.topic||0]+' practice')
  if(a==='class37'){
   const h=plan36().hw
   return prepare37(h.qs,lang36,0,topics[topic36]+' · '+X.tiers[h.band][1],demo36?'':person36?.code||model36.people.map(r=>r.code).join(', '))
  }
  if(a==='roster37'){
   const ticket=token,rows=await T36.transact()
   if(ticket!==token)return
   if(!rows.length)return tell('No saved class codes. Enter the codes manually.')
   $('students37').value=[...new Set([...$('students37').value.toUpperCase().split(/[\s,，]+/).filter(Boolean),...rows.map(r=>r.code)])].join(', ')
   return
  }
  if(a==='create37'){
   const d=draft37
   const job=H37.create(code37(),$('due37').value,d.language,d.mins,d.qs.map(q=>q.id),$('title37').value,$('students37').value,by)
   saveBoard37([job,...board37]);draft37=null;location.hash=jobLink37(job);return
  }
  if(a==='qr37')return file37(svg37($('url').value),'image/svg+xml','ChemFighter-'+j.uid+'.svg')
  if(a==='archive37'){
   replace37({...j,archived:!j.archived});location.hash='assignments';return
  }
  if(a==='sheet37')return await sheet(x==='1',j.ids.map(id=>by.get(id)),j.lang,false,false,j)
  if(a==='back37'){++token;view=location.hash.slice(1);track37();scrollTo(0,0);return}
  if(a==='manual37')return manual37(x)
  if(a==='cancel37'){pending37=null;returnTicket37++;$('review37').innerHTML='';return}
  if(a==='mark37'){
   const code=$('paperCode37').value,day=$('received37').value,now=Date.now()
   if(!day||day>H37.date(now))throw Error('Check the date received.')
   const old=j.returns.find(r=>r.code===code)||{code,rounds:[]}
   const choices=Object.fromEntries(j.ids.map((id,i)=>[id,$('pick37-'+i)?.value]))
   const received=day===H37.date(now)?now:Math.max(H37.cutoff(day)-12*3600000,(old.rounds.at(-1)?.time||0)+1)
   if(received>=H37.cutoff(day))throw Error('The retest must follow the previous attempt.')
   const row=H37.advance(j,old,choices,received,keys37)
   previewReturn37(row,true);return
  }
  if(a==='commit37'&&pending37&&!j.archived){
   const row=H37.receive(j,JSON.stringify(H37.exported(j,pending37)),keys37)
   row.manual=pending37.manual;replace37(H37.update(j,row));track37();$('returns37').scrollIntoView({block:'start'});tell(row.code+' recorded.');return
  }
  if(a==='begin37'){b.disabled=true;try{return await begin37()}finally{b.disabled=false}}
  if(a==='export37'&&ready37){
   const {j,row}=ready37
   file37(JSON.stringify(H37.exported(j,row)),'application/json','ChemFighter-return-'+j.uid+'-'+row.code+'.json')
   tell('Send the downloaded return file to your teacher privately.');return
  }
  if(a==='retry37'&&ready37){
   const {j,row,wrong}=ready37
   start(wrong.map(id=>by.get(id)),'Retest '+j.uid.toUpperCase(),j.lang,0,{hw37:j.key,code37:row.code,previous37:row.rounds,initial37:row.initial})
  }
 }catch(err){if(view==='sheet')return fail(err);tell(err.message||'Could not access stored results.')}
}

const H38=window.Paper38,all38=bank.concat(window.Written38||[]),last38='cf38-generated'
const zhTopics38=['','地球','微觀世界 I','金屬','酸和鹽基','化石燃料和碳化合物','微觀世界 II','氧化還原、電池和電解','化學反應與能量','反應速率','化學平衡','碳化合物的化學','化學世界中的規律','工業化學','分析化學']
const previous38=p=>get(last38,{})[p]||[]
let cfg38,set38
function open38(p='1A'){
 const saved=previous38(p)
 cfg38=saved.cfg||H38.defaults(p)
 set38=saved.ids?.length&&saved.ids.every(id=>by.has(id))?{...saved,qs:saved.ids.map(id=>by.get(id))}:null
 draw38()
}

const history42='cf42-last-full'
const levels42=[['mix','Mixed · 混合'],['1','Foundation · 基礎'],['2','Standard · 標準'],['3','Challenge · 進階']]
let full42=null
function restore42(){
 if(full42)return
 const saved=get(history42,null)
 if(!saved?.code)return
 try{
  const set=window.Full42.create(all38,saved)
  if(set.qs.length===saved.ids.length&&set.qs.every((q,i)=>q.id===saved.ids[i]))full42=set
 }catch{ /* A changed catalogue must not silently replace a teacher's saved set. */ }
}
function panel42(){
 restore42()
 const c=full42?.cfg||{},language=c.lang||'en'
 return `<section class="annual40 full42" id="full42" aria-labelledby="title42">
 <div class="book40"><div><h3 id="title42">自訂全卷 · 160 分 <span>Full mock</span></h3>
 <p>卷一甲 36 分 ＋ 乙 84 分，共 150 分鐘　·　卷二 40 分，60 分鐘</p>
 <p>卷一涵蓋 12 個必修課題。卷二固定選用 2026 年 A 工業化學及 C 分析化學，兩部分均須作答。</p></div></div>
 <div class="build42">
 ${select('lang42','Language · 語言',langs,language)}
 ${select('source42','Paper 1B · 題源',[['original','Wong Sir · 原創題'],...(language==='en'?[['archive','HKDSE · 英文歷屆題']]:[])],c.source||'original')}
 ${select('level42','Paper 1 · 難度偏好',levels42,c.difficulty||'mix')}
 ${btn('make42','生成全卷 · 160 分','','primary')}
 </div>
 ${full42?`<div class="last42"><div><b>上次生成　${e(c.code)}</b><p>${langs.find(x=>x[0]===c.lang)[1]} · 1B ${c.source==='original'?'原創題':'歷屆題'} · ${levels42.find(x=>x[0]===c.difficulty)[1]}</p></div><div class="actions">${btn('preview42','學生卷與答題紙','0','light')}${btn('preview42','教師卷與答案','1','light')}${btn('preview42','評卷參考 · 全卷','ms','light')}${btn('preview42','試題講評','review','light')}</div></div>`:''}
 <details><summary>以卷碼重開同一套題目　·　預覽中英文 PDF</summary>
 <p>選好上方語言後輸入卷碼。卷碼已記錄題源和難度，A 開首的卷碼只適用於英文版。</p>
 <div class="actions recall42"><input id="code42" aria-label="卷碼" autocomplete="off" autocapitalize="characters" maxlength="9" placeholder="M0-26DEMO" value="${e(c.code||'')}">${btn('recall42','重開試卷','','light')}</div>
 <div class="forms40"><strong>M0-26DEMO</strong>${[['EN_Student','English · Student'],['EN_Teacher','English · Teacher'],['ZH_Student','中文學生卷'],['ZH_Teacher','中文教師卷']].map(([file,text])=>`<a href="bank38/Chemistry_160_${file}.pdf">${text}</a>`).join('')}</div>
 <div class="forms40"><strong>評卷參考</strong><a href="bank38/Chemistry_160_EN_Marking_Scheme.pdf">English</a><a href="bank38/Chemistry_160_ZH_Marking_Scheme.pdf">繁體中文</a>
 <strong>試題講評</strong><a href="bank38/Chemistry_160_EN_Review.pdf">English</a><a href="bank38/Chemistry_160_ZH_Review.pdf">繁體中文</a></div>
 </details><p role="alert" id="error42"></p></section>`
}
async function action42(a,x){
 if(a==='back42'){
  ++token;view='papers';draw38();$('full42').scrollIntoView({block:'start'});return
 }
 if(a==='make42'||a==='recall42'){
  const code=a==='recall42'?$('code42').value.trim():''
  if(a==='recall42'&&!code){$('error42').textContent='請輸入卷碼。';$('code42').focus();return}
  try{
   full42=window.Full42.create(all38,{code,lang:$('lang42').value,source:$('source42').value,difficulty:$('level42').value})
   put(history42,{code:full42.cfg.code,lang:full42.cfg.lang,ids:full42.qs.map(q=>q.id)})
  }catch(err){$('error42').textContent=err.message;return}
 }
 if(full42)return print38(['1','ms','review'].includes(x),full42,x==='ms',x==='review')
}
function contents42(pages,zh){
 const translation={
  'Paper 1A - 36 marks':'卷一甲 · 36 分','Paper 1B - 84 marks':'卷一乙 · 84 分','Paper 2 - 40 marks':'卷二 · 40 分',
  'Paper 1A - answer key':'卷一甲答案紙','Paper 1A - answer sheet':'卷一甲答題紙','Paper 2 - answer book':'卷二答題簿',
  'Paper 1A - marking scheme':'卷一甲評卷參考','Paper 1B - marking scheme':'卷一乙評卷參考','Paper 2 - marking scheme':'卷二評卷參考',
  'Paper 1A - worked solutions':'卷一甲答案解析'
 }
 Object.assign(translation,{'Paper 1 - Section A (ZH)':'卷一甲講評','Paper 1 - Section B (ZH)':'卷一乙講評','Paper 2 (ZH)':'卷二講評'})
 const nav=$('jump42')
 for(const [i,page] of pages.entries())if(page.bookmark){
  const link=document.createElement('button')
  link.className='light'
  const next=pages.findIndex((p,j)=>j>i&&p.bookmark),end=next<0?pages.length:next
  const span=(i+1)+(end===i+1?'':'–'+end)
  link.textContent=zh?(translation[page.bookmark]||page.bookmark)+' · 第 '+span+' 頁':page.bookmark+(end===i+1?' · p. ':' · pp. ')+span
  link.onclick=()=>$('pages').children[i].scrollIntoView({block:'start'})
  nav.append(link)
 }
}

function draw38(){
 const c=cfg38,p=c.p,orig=c.source==='original',available=H38.pool(all38,c,previous38(p).ids||[])
 const locked=p==='1B'&&!orig,only=p==='2'
 desk.innerHTML=head('Mock paper generator')+`<div class="a37 exam38">
 <section class="cover38"><div><small>HKDSE CHEMISTRY　 /　 模擬試卷</small><h2>Build a 2026 DSE-style paper</h2><p>自訂試卷 · 2026 HKDSE 版式　卷一甲附答題紙，卷一乙設作答框，卷二另附答題簿</p></div>
 <div class="tabs38">${map(['1A','1B','2'],k=>btn('part38','Paper '+k,k,'','aria-pressed="'+(p===k)+'"'))}</div></section>
 ${panel42()}
 <section class="annual40" aria-label="2024 HKDSE Chemistry reference">
 <div class="book40"><div><h3>2024 HKDSE · 評卷參考與考生表現摘要</h3>
 <p>卷一甲 36 題答案及答對率　·　Q4、24、30 選項分析　·　卷一乙 14 題講評　·　卷二 A、B、C 選答率</p>
 <p>數據來自 2024 年原卷。自訂試卷的「試題講評」按新題序列出批改重點。</p></div>
 <div class="forms40"><a href="bank38/Chemistry_2024_EN_Performance.pdf">English PDF</a><a href="bank38/Chemistry_2024_ZH_Performance.pdf">中文 PDF</a></div></div></section>
 <section class="annual40" aria-label="2026 Chemistry papers">
 <div class="book40"><div><h3>2026 HKDSE Chemistry · 英文全卷</h3>
 <p>卷一甲 36 分　卷一乙 84 分　卷二 40 分（A、B、C 三選二）</p></div>
 <a class="open40" href="bank38/Chemistry_2026_Student.pdf">學生全卷 PDF · 44 頁</a></div>
 <div role="group" class="forms40" aria-label="Answer sheets">
 <strong>答題用紙</strong>
 <a href="bank38/Chemistry_Answer_Sheet_36.pdf">卷一甲答題紙 · 只答 1–36</a>
 <a href="bank38/Chemistry_Answer_Sheet_100.pdf">通用答題紙 · 1–100</a>
 <a href="bank38/Chemistry_2026_Answer_Book.pdf">卷二答題簿 · 4 頁</a>
 </div>
 <details><summary>自訂卷排版預覽 · 2026 格式</summary>
 <div class="sample38"><b>Paper 1A · 36 分</b><a href="bank38/Chemistry_Custom_1A_EN.pdf">English · 混合年份</a><a href="bank38/Chemistry_Custom_1A_ZH.pdf">中文 · 混合年份</a></div>
 <div class="sample38"><b>Paper 1B · 84 分</b><a href="bank38/Chemistry_1B_EN_Student.pdf">English · 試題答題簿</a><a href="bank38/Chemistry_1B_ZH_Student.pdf">中文 · 試題答題簿</a></div>
 <div class="sample38"><b>Paper 2 · 40 分</b><a href="bank38/Chemistry_Custom_2_EN.pdf">English · A + C</a><a href="bank38/Chemistry_Custom_2_ZH.pdf">中文 · 甲部及丙部</a></div>
 <p>在下方設定題數或分數，生成後選 Student A4 或 Teacher A4。卷一甲可另存答題紙或答案紙，卷二學生版可另存答題簿。</p></details>
 <details><summary>評卷參考 · Paper 1B 及 Paper 2</summary>
 <p>按卷別及題號排列給分點。自訂試卷請開啟 Teacher A4 或「教師卷與答案」，再單獨下載評卷參考。卷一甲答案紙另列。</p>
 <div class="sample38"><b>M0-26DEMO</b><a href="bank38/Chemistry_160_EN_Marking_Scheme.pdf">English · 1B + 2</a><a href="bank38/Chemistry_160_ZH_Marking_Scheme.pdf">繁體中文 · 卷一乙及卷二</a></div>
 </details>
 <details><summary>按分冊列印 · 2026 英文試卷</summary>
 <div class="sample38"><a href="bank38/Chemistry_2026_Paper_1A.pdf">卷一甲 · 11 頁</a><a href="bank38/Chemistry_2026_Paper_1B.pdf">卷一乙試題答題簿 · 20 頁</a><a href="bank38/Chemistry_2026_Paper_2.pdf">卷二 · 8 頁</a></div>
 <p>雙面列印時，請分冊列印。卷一甲的元素周期表在卷一乙末頁，另印卷一甲答題紙及卷二答題簿。</p></details>
 <details><summary>${p==='1A'?'卷一甲中英文學生版及教師版 · 2026 / 2025':p==='1B'?'卷一乙中英文樣卷 · 學生版及教師版':'卷二選答及列印說明'}</summary>
 ${p==='1A'?`<div class="sample38"><b>2026 · Paper 1A · 36 題</b><a href="bank38/Chemistry_1A_2026_EN_Student.pdf">English · Student</a><a href="bank38/Chemistry_1A_2026_EN_Teacher.pdf">English · Teacher</a><a href="bank38/Chemistry_1A_2026_ZH_Student.pdf">中文學生版</a><a href="bank38/Chemistry_1A_2026_ZH_Teacher.pdf">中文教師版</a></div>`:p==='2'?'<p>全卷包括工業化學、材料化學和分析化學。自訂出卷可選工業化學及分析化學。每題另開新頁，在答題簿填上部分及題號。</p>':''}
 ${p==='1A'?`<div class="sample38"><b>2025 · Paper 1A · 36 題</b><a href="bank38/Chemistry_1A_2025_EN_Student.pdf">English · Student</a><a href="bank38/Chemistry_1A_2025_EN_Teacher.pdf">English · Teacher</a><a href="bank38/Chemistry_1A_2025_ZH_Student.pdf">中文學生版</a><a href="bank38/Chemistry_1A_2025_ZH_Teacher.pdf">中文教師版</a></div>`:p==='1B'?`<div class="sample38"><b>Paper 1B · 84 marks</b><a href="bank38/Chemistry_1B_EN_Student.pdf">English · Student</a><a href="bank38/Chemistry_1B_EN_Teacher.pdf">English · Teacher</a><a href="bank38/Chemistry_1B_ZH_Student.pdf">中文學生版</a><a href="bank38/Chemistry_1B_ZH_Teacher.pdf">中文教師版</a></div>
 <div class="sample38"><b>Paper 1B · 雙語樣卷　30 marks</b><a href="bank38/Chemistry_1B_Student.pdf">Student PDF · 學生版</a><a href="bank38/Chemistry_1B_Teacher.pdf">Teacher PDF · 教師版</a></div>`:''}
 </details></section>
 ${task?.paper38?resume():''}
 <div class="grid38"><section class="card"><h2>Paper ${p} · ${p==='1A'?'Multiple choice':only?'Electives':'Structured questions'}</h2>
 ${p==='1A'?'<p>539 scored HKDSE questions · 2012–2026</p>':select('source38','Source',[['archive',only?'2026 HKDSE · A and C':'236 grouped HKDSE extracts · English'],['original',only?'Wong Sir · short elective drills':'Wong Sir · bilingual questions']],c.source)}
 <div class="grid37">${select('lang38','Language',locked?langs.slice(0,1):langs,c.lang)}
 ${only?'<p>One question per selected elective.</p>':select('diff38','Difficulty preference',[['mix','Mixed'],['1','Foundation'],['2','Standard'],['3','Challenge']],c.difficulty)}
 <label>Total marks<input type="number" min="1" max="${H38.max[p]}" step="1" id="marks38" value="${c.target}"></label>
 <label>Minutes · 0 untimed<input type="number" min="0" max="180" step="1" id="mins38" value="${c.minutes}"></label></div>
 <p>${only?(orig?'Two original 10-mark drills.':'Two 20-mark sections from 2026. Use 20 marks for a single elective.'):p==='1A'?'Difficulty favours historical correct rates near 80%, 62% or 41%.':'Difficulty uses teaching estimates. '+(orig?'24 original questions worth 5 or 6 marks.':'Question groups stay intact. English only.')}</p>
 <details open><summary>Topic weights　課題比例</summary><p>Use relative weights from 0 to 100. Zero excludes a topic. Each question counts toward its first topic.</p>
 <div class="actions">${btn('weights38','Equal weights','1','link')}${btn('weights38','Clear all','0','link')}</div>
 <div class="weights38">${map(H38.ids(p),t=>`<label><span>${e(c.lang==='zh'?zhTopics38[t]:topics[t])}</span><input type="number" data-weight38="${t}" min="0" max="100" step="1" value="${c.weights[t]}"></label>`)}</div></details>
 <label class="avoid38"><input id="avoid38" type="checkbox" ${c.avoid?'checked':''}> Exclude the previous Paper ${p} on this device</label>
 <div id="problem38" role="status"></div><div class="actions">${btn('make38','Generate paper','','primary')}${btn('reset38','Reset settings','','light')}</div></section>
 <section class="card preview38" id="ready38" tabindex="-1">${output38(available)}</section></div></div>`
}
function output38(available){
 if(!set38)return `<small>QUESTION POOL</small><h2>${available.length} available</h2><p>Generate to check the exact marks and topic distribution before printing or starting the timer.</p>
 <div class="bands38">${map(H38.ids(cfg38.p),t=>{const n=available.filter(q=>q.t[0]===t).length;return `<div>${e(cfg38.lang==='zh'?zhTopics38[t]:topics[t])}<b>${n}</b></div>${progress37(n,Math.max(1,...H38.ids(cfg38.p).map(k=>available.filter(q=>q.t[0]===k).length)))}`})}</div>`
 const {qs,cfg:c,breakdown,rate}=set38
 return `<small>GENERATED SET　 /　 ${c.source==='archive'?'HKDSE':'WONG SIR ORIGINAL'}</small>
 <h2>Paper ${c.p} · ${c.target} marks</h2>
 <p>${qs.length} ${qs.length===1?'item':'items'} · ${c.minutes?c.minutes+' min':'Untimed'} · ${langName37(c.lang)}${rate!=null?' · Mean historical correct rate '+rate+'%':''}</p>
 <div class="actions">${btn('start38','Start practice','','primary')}${btn('print38','Student A4','0','light')}${btn('print38','Teacher A4','1','light')}${btn('print38','Marking scheme · 評卷參考','ms','light')}${btn('print38','Review · 試題講評','review','light')}</div>
 <p>${c.p==='1A'?'MC answers are marked automatically.':'Teacher A4 includes a separate marking scheme PDF.'} Open Review for teaching notes matched to this paper.</p>
 <h3>Target and selected marks</h3><div class="bands38">${map(breakdown,r=>`<div><span>${e(c.lang==='zh'?zhTopics38[r.t]:topics[r.t])}</span><b>${+r.want.toFixed(1)} / ${r.marks}</b></div>${progress37(r.marks,Math.max(...breakdown.map(b=>b.marks)))}`)}</div>
 <p>Topics and difficulty are best fits within the exact total. Regenerate to try another selection.</p>
 <details><summary>Question order · ${qs.length}</summary>${map(qs,(q,i)=>`<div class="order38"><div><b>${i+1}. ${e(ref38(q,c.lang))}</b><br>${q.m} marks${q.mc?' · '+q.r+'% correct':''}</div>${btn('view38','View',q.id,'link')}</div>`)}</details>`
}
function ref38(q,language){
 if(q.custom38)return 'Wong Sir · '+(language==='zh'?zhTopics38[q.t[0]]:q.sub)
 return q.p==='1A'?ref(q):'HKDSE · '+q.n
}
function update38(){
 const c=cfg38
 c.minutes=$('mins38').valueAsNumber;c.target=$('marks38').valueAsNumber
 c.avoid=$('avoid38').checked;c.lang=$('lang38').value
 if($('diff38'))c.difficulty=$('diff38').value
 for(const el of desk.querySelectorAll('[data-weight38]'))c.weights[el.dataset.weight38]=el.valueAsNumber
}
function change38(x){
 update38()
 if(x.id==='source38'){
  cfg38.source=x.value
  if(cfg38.p==='1B'&&x.value==='archive')cfg38.lang='en'
  if(cfg38.p==='2')cfg38.target=x.value==='archive'?40:20
 }
 set38=null
 if(x.id==='source38'||x.id==='lang38')draw38()
 else $('ready38').innerHTML=output38(H38.pool(all38,cfg38,previous38(cfg38.p).ids||[]))
}
function custom38(q,zh,solution=false){
 return `<div class="source original38 ${solution?'key':''}" lang="${zh?'zh-Hant':'en'}">${solution?'<h3>'+(zh?'評分參考':'Marking guide')+'</h3>':''}${map(q.parts,(part,i)=>`<div class="part38"><b>(${'ab'[i]})</b><span>${e((solution?part.answer:part.text)[+zh])}</span><b>(${part.m}${zh?' 分':''})</b></div>`)}</div>`
}
function score38(q){
 if(task.points38?.[q.id]!=null)return `<p>${task.points38[q.id]} / ${q.m}</p>`
 return `<div class="actions">${select('score38-'+q.id,'Marks awarded',[['','Choose'],...Array.from({length:q.m+1},(_,i)=>[String(i),i+' / '+q.m])],'')}${btn('mark38','Record marks',q.id,'primary')}</div>`
}
const results38=()=>H38.report(task.ids.map(id=>by.get(id)),task.marks,task.points38,all38)
function summary38(){
 const s=results38(),complete=s.assessed===s.total
 return `<section class="inset37 result38"><small>PAPER ${task.paper38}　 /　 ${complete?'RESULT':'MARKING IN PROGRESS'}</small><h2>${s.assessed?`${s.earned} / ${complete?s.total:s.assessed} marks${complete?' · '+pct(s.earned,s.total):' assessed'}`:'Awaiting marks'}</h2>
 ${complete?'':'<p>Open Review for each written item, compare the guide and record partial marks. '+(s.total-s.assessed)+' marks remain unassessed.</p>'}
 <div class="bands38">${map(s.topics,r=>`<div>${e(task.lang==='zh'?zhTopics38[r.t]:topics[r.t])}<b>${r.assessed?r.earned+' / '+r.assessed:'Pending'}</b></div>${r.missed.length?'<p>'+e(r.missed.map(q=>q.sub).join(' · '))+'</p>':''}`)}</div>
 ${complete&&s.practice.length?`<p>Focus on the largest mark losses first. Try another question on each topic, or repeat the original if the pool is exhausted.</p>${btn('repair38','Start targeted practice · '+s.practice.length,'','primary')}`:complete?'<p>Full marks. Try a new selection.</p>':''}
 <a href="#papers">Paper generator</a></section>`
}
async function action38(a,x){
 if(a==='part38'){open38(x);desk.querySelector('.grid38').scrollIntoView({block:'start'});return}
 if(a==='reset38'){cfg38=H38.defaults(cfg38.p);set38=null;return draw38()}
 if(a==='weights38'){update38();for(const t in cfg38.weights)cfg38.weights[t]=+x;set38=null;return draw38()}
 if(a==='make38'){
  update38()
  try{
   const cfg=JSON.parse(JSON.stringify(cfg38)),k=cfg.p
   const result=H38.build(all38,cfg,previous38(k).ids||[])
   set38={...result,cfg}
   const {qs,...rest}=set38
   put(last38,{...get(last38),[k]:{...rest,ids:qs.map(q=>q.id)}})
   put('cf38-part',k);draw38();$('ready38').focus({preventScroll:true});$('ready38').scrollIntoView({block:'start'})
  }catch(err){$('problem38').textContent=err.message}
  return
 }
 if(a==='back38'){++token;view='papers';draw38();$('ready38').scrollIntoView({block:'start'});return}
 if(a==='mark38'){
  const q=by.get(x),v=$('score38-'+x).value
  if(v==='')return tell('Choose a score first.')
  if(task.marks[x]!=null||!Number.isInteger(+v)||+v<0||+v>q.m)return
  task.points38??={};task.points38[x]=+v;task.marks[x]=+v===q.m
  if(!q.custom38)record(q,task.marks[x])
  save();summary();return
 }
 if(a==='repair38'){
  const s=results38()
  return start(s.practice,'Targeted practice',task.lang,0,{paper38:task.paper38,points38:{}})
 }
 if(!set38)return
 const {qs,cfg:c}=set38
 if(a==='view38'){
  const q=by.get(x),ticket=++token,docs=await data(q,c.lang)
  if(ticket===token)modal(`<h2>${e(ref38(q,c.lang))}</h2>${question(q,docs)}<details><summary>Show marking guide</summary>${answers(q,docs)}</details>`)
 }
 if(a==='start38')return start(qs,'Chemistry · Paper '+c.p,c.lang,c.minutes,{paper38:c.p,points38:{}})
 if(a==='print38'){
  const [role,lang]=x.split('-')
  return print38(role!=='0',lang?{...set38,cfg:{...c,lang}}:set38,role==='ms',role==='review')
 }
}
let fonts39,illustrations43
async function figures43(){
 return illustrations43??=fetch('bank38/marking43-figures.json').then(res=>{
  if(!res.ok)throw Error('Missing marking diagrams')
  return res.json()
 }).catch(error=>{illustrations43=null;throw error})
}
async function download39(pages,teacher,c,ticket){
 const container=$('file39'),label=c.lang==='zh',engine=window.ExamPDF
 const show=message=>{if(ticket===token)container.textContent=message}
 try{
  const fonts=await (fonts39??=engine.loadFonts().catch(err=>{fonts39=null;throw err}))
  if(ticket!==token)return
  const pdf=await engine.build(pages,fonts,async(i,n)=>{
   if(ticket!==token)throw Error('Cancelled')
   if(i%4===0){
    show((label?'製作 PDF　':'Preparing PDF · ')+i+' / '+n)
    await new Promise(resolve=>setTimeout(resolve,0))
   }
  })
  if(ticket!==token)return
  const forms=pages.filter(p=>p.kind==='answers'&&(!c.code||p.omr))
  const book=c.code&&!teacher?await engine.build(pages.filter(p=>p.kind==='answers'&&!p.omr),fonts):null
  const scheme=teacher&&!c.msOnly?pages.filter(p=>p.ms43):[]
  const marking=scheme.length?await engine.build(scheme,fonts):null
  const isBook=c.p==='2'
  const card=forms.length?await engine.build(forms,fonts):null
  if(ticket!==token)return
  const link=document.createElement('a'),url=URL.createObjectURL(pdf)
  link.href=url
  link.download=['Chemistry',c.code?'Full_'+c.code:c.p,c.lang==='both'?'EN_ZH':c.lang.toUpperCase(),c.target+'m',c.review?'Review':c.msOnly?'Marking_Scheme':teacher?'Teacher':'Student'].join('_')+'.pdf'
  link.className='download39'
  link.textContent=label?'下載 PDF':c.lang==='both'?'Download PDF · 下載':'Download PDF'
  container.replaceChildren(link)
  const cardURL=card?URL.createObjectURL(card):null
  if(cardURL){
   const extra=document.createElement('a')
   extra.href=cardURL
   extra.download=link.download.replace('.pdf',isBook?'_Answer_Book.pdf':teacher?'_Key.pdf':'_Answer_Sheet.pdf')
   extra.className='download39 sheet40'
   extra.textContent=isBook?(label?'單獨下載答題簿':'Answer book only'):teacher?(label?'單獨下載答案紙':'Answer key only'):(label?'單獨下載答題紙':'Answer sheet only')
   container.append(extra)
  }
  const bookURL=book?URL.createObjectURL(book):null
  if(bookURL){
   const extra=document.createElement('a')
   extra.href=bookURL
   extra.download=link.download.replace('.pdf','_Answer_Book.pdf')
   extra.className='download39 sheet40'
   extra.textContent=label?'單獨下載卷二答題簿':'Paper 2 answer book only'
   container.append(extra)
  }
  const markingURL=marking?URL.createObjectURL(marking):null
  if(markingURL){
   const extra=document.createElement('a')
   extra.href=markingURL
   extra.download=link.download.replace('_Teacher.pdf','_Marking_Scheme.pdf')
   extra.className='download39 sheet40'
   extra.textContent=label?(c.code?'全卷評卷參考':'評卷參考 PDF'):(c.code?'Marking schemes · 1A + 1B + 2':'Marking scheme PDF')
   container.append(extra)
  }
  const watch=new MutationObserver(()=>{
   if(!link.isConnected){watch.disconnect();setTimeout(()=>{URL.revokeObjectURL(url);if(cardURL)URL.revokeObjectURL(cardURL);if(bookURL)URL.revokeObjectURL(bookURL);if(markingURL)URL.revokeObjectURL(markingURL)},30000)}
  })
  watch.observe(desk,{childList:true,subtree:true})
 }catch(err){
  if(ticket===token){
   console.error(err)
   show(label?'未能製作 PDF，請選「列印」或重新開啟。':'PDF unavailable. Use Print or reopen this preview.')
  }
 }
}

async function print38(teacher,set,msOnly=false,review=false){
 const {qs,cfg:c}=set,ticket=++token,zh=c.lang==='zh',docs=[]
 const layout=window.DSELayout
 view='sheet'
 desk.innerHTML=`<div class="line heading controlsDSE">${btn(set.full42?'back42':'back38',zh?'返回出卷':'Paper generator')}<b id="printStatus">Preparing…</b><div class="actions"><span id="file39" role="status">${zh?'製作 PDF 中…':'Preparing PDF…'}</span>${btn('print',zh?'列印':'Print','','light','disabled')}</div></div>
 ${set.full42?`<div class="actions copiesDSE"><b>${c.code}　·　${review?(zh?'試題講評':'Question review'):msOnly?(zh?'評卷參考':'Marking schemes'):zh?'160 分':'160 marks'}</b>${btn('preview42',teacher?(zh?'切換至學生卷':'Open student copy'):(zh?'切換至教師卷':'Open teacher copy'),teacher?'0':'1','light')}</div><nav class="copiesDSE actions jump42" id="jump42" aria-label="Jump to section"></nav>`:set38.cfg.lang==='both'?`<div class="actions copiesDSE">${[['en','English'],['zh','繁體中文'],['both','中英對照']].map(([l,name])=>btn('print38',name,(review?'review-':msOnly?'ms-':teacher?'1-':'0-')+l,l===c.lang?'primary':'light','aria-pressed="'+(l===c.lang)+'"')).join('')}</div>`:''}
 <p class="hintDSE">${set.full42&&!msOnly&&!review?(zh?'雙面列印時，按上列 PDF 頁碼分冊列印。卷一甲答題紙請單面列印。':'For duplex printing, print each PDF range above separately. Print the MC sheet single-sided. '):''}${zh?'下載的 PDF 已固定 A4 分頁。如直接列印，請選自動方向、原大、無邊界，並關閉頁首及頁尾。':'Download the PDF for fixed A4 pages. For browser printing, use auto orientation, 100% scale, no margins and no headers or footers.'}</p>
 <section class="dsePaper" id="pages"></section>`
 scrollTo(0,0)
 async function raster(src,neutral=false){
  const pic=new Image()
  pic.src=src
  await pic.decode()
  const w=pic.naturalWidth,h=pic.naturalHeight
  if(neutral){
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   try{
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(pic,0,0)
    const pixels=ctx.getImageData(0,0,w,h)
    layout.bookInk(pixels.data)
    ctx.putImageData(pixels,0,0)
    const jpeg=canvas.toDataURL('image/jpeg',.97)
    if(jpeg.startsWith('data:image/jpeg;'))src=jpeg
   }finally{canvas.width=canvas.height=1}
  }
  return {src,w,h}
 }
 for(const [i,q] of qs.entries()){
  if(review||msOnly&&q.mc){
   const files=q.mc?await data(q,c.lang):[]
   if(ticket!==token)return
   docs.push(files.map(({zh,key,tech,steps})=>({zh,key,tech,steps})))
   $('printStatus').textContent=(i+1)+' / '+qs.length
   continue
  }
  if(msOnly&&window.Credits43[q.id]){
   const figures=q.p==='1B'&&!q.custom38?(await figures43())[q.id]:null
   if(ticket!==token)return
   docs.push([{figures}])
   continue
  }
  const files=await data(q,c.lang)
  const record=[]
  for(const d of files){
   if(q.custom38)continue
   if(q.mc)record.push({...d,img:await raster(d.img)})
   else{
    let source=d.qs,printScan=false
    if(!msOnly&&q.p==='2'&&!d.zh&&['paper2-13','paper2-14'].includes(q.id)){
     const result=await fetch('bank38/print-'+q.t[0]+'.json')
     if(!result.ok)throw Error('Missing print pages')
     source=(await result.json()).qs
     printScan=true
    }
    const figures=teacher&&q.p==='1B'?(await figures43())[q.id]:null
    const ms=teacher&&!window.Credits43[q.id]?await Promise.all(d.ms.map(src=>raster(src))):[]
    record.push({zh:d.zh,printScan,figures,ms,qs:msOnly?[]:await Promise.all(source.map(src=>raster(src,q.p==='1B')))})
   }
  }
  if(ticket!==token)return
  docs.push(record)
  $('printStatus').textContent=(i+1)+' / '+qs.length
 }
 const render=msOnly?window.Marking43:layout
 const pages=review?window.Assessment44.report(set,docs):set.full42?window.Full42.compose(render,set,docs,teacher):render.compose(set,docs,teacher)
 const surface=$('pages')
 const loaded=[]
 for(const [i,p] of pages.entries()){
  const wrapper=document.createElement('div')
  wrapper.innerHTML=layout.svg(p,i)
  for(const img of wrapper.querySelectorAll('image')){
   loaded.push(new Promise((resolve,reject)=>{
    img.addEventListener('load',resolve,{once:true})
    img.addEventListener('error',reject,{once:true})
   }))
  }
  surface.append(wrapper.firstElementChild)
 }
 await Promise.all(loaded)
 if(ticket!==token)return
 if(set.full42)contents42(pages,zh)
 if(teacher&&!review){
  const r=document.createElement('button')
  r.className='light'
  r.textContent=zh?'試題講評':'Question review'
  r.onclick=()=>print38(true,set,false,true).catch(showPrintError44)
  desk.querySelector('.controlsDSE').append(r)
 }
 if(review){
  const r=document.createElement('button')
  r.className='light'
  r.textContent=zh?'評卷參考':'Marking schemes'
  r.onclick=()=>print38(true,set,true).catch(showPrintError44)
  desk.querySelector('.controlsDSE').append(r)
 }
 function showPrintError44(){
  const status=$('printStatus')
  if(status)status.textContent=zh?'未能載入試卷，請返回出卷後重試。':'Could not load the paper. Return to the generator and try again.'
 }
 if(!set.full42&&teacher&&!review&&!msOnly&&pages.some(p=>p.ms43)){
  const target=pages.findIndex(p=>p.ms43)
  const jump=document.createElement('button')
  jump.className='light'
  jump.textContent=(zh?'前往評卷參考 · 第 ':'View marking scheme · p. ')+(target+1)+(zh?' 頁':'')
  jump.onclick=()=>surface.children[target].scrollIntoView({block:'start'})
  desk.querySelector('.controlsDSE').append(jump)
 }
 const pageCount=pages.length+(zh?' 頁':pages.length===1?' page':' pages')
 const partLabel=set.full42?'1A + 1B + 2':c.p
 const title=review?(zh?'試題講評 · ':'Question review · ')+partLabel:
  msOnly?(zh?'評卷參考 · ':'Marking schemes · ')+partLabel:
  (set.full42?(zh?'全卷':'Full mock'):'Paper '+c.p)+' · '+(teacher?(zh?'教師版':'Teacher'):(zh?'學生版':'Student'))
 $('printStatus').textContent=title+' · A4 · '+pageCount
 download39(pages,teacher,{...c,msOnly,review},ticket)
 desk.querySelector('[data-do=print]').disabled=false
}

function teacher(){
 desk.innerHTML=head('Teacher tools')+'<p><a href="#papers">Mock paper generator</a>　<a href="#assignments">Assignment centre</a>　<a href="#class">Class dashboard →</a></p>'+resume()+`<section class="layout builder"><div class="card">
 <div class="line"><h2>Find questions</h2>${btn('clearFilters','Clear filters','','link')}</div>
 <div class="filters">${select('topic','Topic',topics.map((t,i)=>[i,t]),filter.topic)}${select('source','Source',all(['HKDSE','HKCEE','HKALE']),filter.source)}${select('paper','Format',all([['1A','Paper 1A'],['1B','Paper 1B'],['2','Paper 2'],['mc','All MC'],['written','All written']]),filter.paper)}${select('skill','Skill',all([...new Set(bank.flatMap(q=>q.sk))].sort()),filter.skill)}${select('level','Difficulty',all([[1,'Foundation'],[2,'Standard'],[3,'Challenge']]),filter.level)}${select('year','Year',all([...new Set(bank.flatMap(q=>q.years||q.y))].sort().reverse()),filter.year)}</div>
 <input type="search" id="search" aria-label="Question search" placeholder="Search reference, topic or concept" value="${e(filter.search)}">
 <div class="line results"><b id="count"></b>${btn('stars','Saved only','','link','aria-pressed="'+filter.saved+'"')}${btn('add5','Add up to 5')}</div><div id="choices"></div></div>
 <aside class="card tray"><small>WORKSHEET &amp; HOMEWORK</small><div id="selected"></div>
 ${select('language','Question language',langs,lang)}
 <p id="languageHelp"></p><label>Timer in minutes · 0 for homework<input id="duration" type="number" min="0" max="180" value="${minutes}"></label>
 <div id="controls"></div><div id="share"></div>
 <div class="example"><b>HKCEE · Source review</b><p>8 MC + 4 written · English</p><a href="#teacher31">Load a reviewed worksheet →</a></div>${example()}<details><summary>What is included?</summary><p>Up to 36 items. Only direct or partial matches are included. Reference duplicates and cancelled questions are excluded. Combined extracts remain grouped. Shared links contain only item IDs, language and timer. Anyone with the link can open the worksheet.</p></details></aside></section>`
 renderSet()
}
let matches=[]
function renderSet(){
 const both=lang!=='en',unsupported=both&&basket.some(q=>q.p!=='1A')
 const seen=new Set(basket.map(C.identity))
 matches=bank.filter(q=>(!both||q.p==='1A')&&(!+filter.topic||q.t.includes(+filter.topic))&&(!filter.source||q.s===filter.source)&&(!filter.paper||q.p===filter.paper||filter.paper===(q.mc?'mc':'written'))&&(!filter.skill||q.sk.includes(filter.skill))&&(!filter.level||q.l===+filter.level)&&(!filter.year||(q.years||[q.y]).includes(+filter.year))&&(!filter.saved||records[q.id]?.star)&&[ref(q),q.originalRef,q.y,q.n,q.f,q.sub,...q.t.map(t=>topics[t]),...q.sk].join(' ').toLowerCase().includes(filter.search.trim().toLowerCase())).sort((a,b)=>C.paperOrder(a,b,filter.year))
 $('count').textContent=matches.length+' matches'
 $('choices').innerHTML=map(matches.slice(page,page+8),q=>`<div class="cal"><div><small>${e(ref(q))}${q.m?' · '+q.m+'m':''}</small><b>${e(q.f)}</b><small>${e(q.sk.slice(0,2).join(' · '))}${q.a==='B'?' · Partial match':''}</small>${btn('peek','Preview',q.id,'link')}</div>${btn('add',seen.has(C.identity(q))?'Added':'+ Add',q.id,'',seen.has(C.identity(q))||basket.length>=36?'disabled':'')}</div>`)+(matches.length?`<div class="line">${btn('prevPage','‹ Back','','',!page?'disabled':'')}${page+1}–${Math.min(page+8,matches.length)}${btn('nextPage','More ›','','',page+8>=matches.length?'disabled':'')}</div>`:'<p>No matches. Try a different source or language.</p>')
 $('selected').innerHTML=`<div class="line"><h2>${basket.length} of 36 selected</h2>${btn('clear','Clear set','','link')}</div><div class="picks">${map(basket,(q,i)=>`<div class="cal"><b>${i+1}. ${e(ref(q))}</b>${i?btn('up','↑',i,'','aria-label="Move item '+(i+1)+' up"'):''}${btn('remove','×',i,'','aria-label="Remove item '+(i+1)+'"')}</div>`)||'<p>Add questions from any topic or source.</p>'}</div>`
 $('languageHelp').textContent=unsupported?'Remove English-only items or choose English.':both?'539 scored Paper 1A questions with matched bilingual keys.':'Includes HKDSE, HKCEE and HKALE.'
 const disabled=unsupported||!basket.length?'disabled':''
 $('controls').innerHTML=`<div class="actions">${btn('worksheet','Student A4','','',disabled)}${btn('marking','Teacher A4','','',disabled)}${btn('track37','Track assignment','','primary',disabled)}${btn('share','Homework link','','',disabled)}${btn('launch',minutes?'Start timed exam':'Start homework','','primary',disabled)}</div>`
 $('share').innerHTML='';saveSet()
}

const bundles=new Map()
async function data(q,language){
 const paths=language==='both'?['en','zh']:[language]
 return Promise.all(paths.map(async l=>{
  if(q.custom38)return {zh:l==='zh',custom38:true}
  const url=(l==='zh'?q.p==='2'?'bank38/':'bank29/':'bank28/')+q.b+'.json'
  if(!bundles.has(url)){
   if(bundles.size>9)bundles.delete(bundles.keys().next().value)
   bundles.set(url,fetch(url).then(res=>{if(!res.ok)throw Error();return res.json()}).catch(err=>{bundles.delete(url);throw err}))
  }
  const d=(await bundles.get(url))[q.id];if(!d)throw Error()
  return {...d,zh:l==='zh'}
 }))
}
const img=(src,label)=>`<img alt="${e(label)}" src="${src}">`
function question(q,docs){
 if(q.custom38)return map(docs,d=>custom38(q,d.zh))
 return map(docs,d=>`<div class="source" lang="${d.zh?'zh-Hant':'en'}">${docs.length>1?`<b>${d.zh?'中文':'English'}</b>`:''}${d.img?img(d.img,ref(q)):d.qs?map(d.qs,x=>img(x,ref(q))):d.question+map(d.inlineOptions?[]:d.opts||[],(o,j)=>`<div class="opt"><b>${'ABCD'[j]}.</b> <div>${d.art?`<span class="sprite" style="aspect-ratio:${d.art[1]}/${d.art[2]};max-width:${d.art[1]}px"><img alt="" src="${d.art[0]}" style="top:-${j*100}%"></span>`:''}${o}</div></div>`)}</div>`)
}
function answers(q,docs){
 if(q.custom38)return map(docs,d=>custom38(q,d.zh,true))
 return map(docs,d=>`<section class="key source" lang="${d.zh?'zh-Hant':'en'}"><h3>${d.zh?'導師詳解':'Teacher guide'} ${q.mc?' · '+e(d.key):''}</h3>${d.qs?map(d.ms,x=>img(x,'Marking guide')):d.img?map(d.steps,x=>`<p>${e(x)}</p>`)+map(d.reasons,(x,i)=>`<p><b>${'ABCD'[i]}.</b> ${e(x)}</p>`)+`<p>${e(d.tech)}</p>`:`${d.note?`<p class="box"><b>Source note</b> ${e(d.note)}</p>`:""}<p>${e(d.why)}</p>${(d.work||[]).join('')}${map(d.reviews||d.points||[],x=>`<p>${e(x)}</p>`)}`}</section>`)
}
function title(q,i){return `<div class="line qtitle"><b>${i+1}. ${e(ref(q))}</b><small>${q.m?q.m+' mark'+(q.m===1?'':'s'):q.mc?'MC':'Written'}</small></div>`}
function modal(html){$('content').innerHTML=html;$('modal').showModal();$('modal').scrollTop=0}
async function sheet(teacherCopy,qs=basket,language=lang,notebook=false,classSheet=false,assignment=null){
 const ticket=++token;view='sheet'
 desk.innerHTML=`<div class="line heading">${assignment?`<a href="${jobLink37(assignment)}" data-do="back37">Assignment tracker</a>`:classSheet?back36():notebook?'<a href="#notebook" data-do="return34">‹ Notebook</a>':'<a href="#teacher" data-do="return">‹ Teacher tools</a>'}<b id="printStatus">Preparing…</b>${btn('print','Print / Save PDF','','primary','disabled')}</div><section class="printout"><h1>ChemFighter · ${classSheet?'Practice · ':notebook?'Revision · ':''}${teacherCopy?'Teacher':'Student'}</h1><p>${qs.length} items · ${assignment?assignment.uid.toUpperCase()+' · Due '+due37(assignment)+(assignment.minutes?' · '+assignment.minutes+' min':''):!classSheet&&!notebook&&minutes?minutes+' min':'Homework'} · ${langs.find(a=>a[0]===language)[1]}</p>${teacherCopy?'':'<p>Name _______________________　 Date ______________</p>'}<div id="pages"></div></section>`
 scrollTo(0,0)
 for(const [i,q] of qs.entries()){
  const docs=await data(q,language)
  if(ticket!==token)return
  $('pages').insertAdjacentHTML('beforeend',`<article class="printq">${title(q,i)}${notebook&&teacherCopy?`<p class="aim34">${e(topics[q.t[0]])} · ${e(q.sub)}</p>`:''}${question(q,docs)}${teacherCopy?answers(q,docs):q.mc?'<p class="write"><span>A ○</span><span>B ○</span><span>C ○</span><span>D ○</span></p>':q.legacy?'<div class="lines"><hr><hr><hr><hr></div>':''}</article>`)
  $('printStatus').textContent=(i+1)+' / '+qs.length
 }
 await Promise.all([...desk.querySelectorAll('img')].map(x=>x.decode()))
 if(ticket===token)document.querySelector('[data-do=print]').disabled=false
}
function start(qs,name,language='en',mins=0,extra={}){
 if(!qs.length){tell('No eligible questions in this selection.');return}
 if(task&&!task.ended&&task.ids.length&&(task.hw37||task.minutes||Object.keys(task.a).length)&& !confirm('Replace the unfinished set? Assessed progress will be kept.'))return
 const ids=C.unique(qs).map(q=>q.id)
 task={...extra,title:name,ids,lang:language,minutes:mins,deadline:mins?Date.now()+mins*60000:null,a:{},at:0}
 put(workKey,task);openRun()
}
function openRun(){
 if(location.hash!=='#session')location.hash='session'
 else run()
}
function save(){put(workKey,task)}
function tick(){
 if(!task?.deadline||task.ended)return false
 const remaining=Math.max(0,Math.ceil((task.deadline-Date.now())/1000))
 if($('time'))$('time').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
 if(!remaining){submit().catch(fail);return true}
 return false
}
async function run(){
 clearInterval(timer)
 if(!task)return route()
 if(task.ended)return summary()
 if(task.closed)return submit()
 if(tick())return
 const n=++token,i=task.at,q=by.get(task.ids[i]);view='session'
 desk.innerHTML=`<div class="line examTop">${task.paper38?'<a href="#papers">Paper generator</a>':task.hw37?`<a href="#hw37=${e(task.hw37)}">Assignment</a>`:task.report35?'<a href="#report">‹ Learning report</a>':task.notebook?'<a href="#notebook">‹ Notebook</a>':task.kind33?'<a href="#exam">‹ Exam prep</a>':'<a href="#plan">‹ My plan</a>'}<b>${e(task.title)}</b><b id="time"></b></div><div id="exam"><p>Loading question…</p></div>`;scrollTo(0,0)
 if(task.deadline){timer=setInterval(tick,500);if(tick())return}
 const docs=await data(q,task.lang);if(n!==token)return
 $('exam').innerHTML=`<div class="jump">${map(task.ids,(id,j)=>btn('jump',j+1,j,j===i?'primary':task.a[id]?'good':''))}</div><section class="card">${title(q,i)}<div id="stimulus">${question(q,docs)}</div>${btn('zoom','Enlarge +','','link')}
 ${q.mc?`<div class="letters">${map([...'ABCD'],x=>btn('choice',x,x,'','aria-pressed="'+(task.a[q.id]===x)+'"'))}</div>`:`<label>Write your response or work on paper<textarea rows="5" id="written">${e(task.a[q.id])}</textarea></label>`}</section>
 <div class="bar">${btn('jump','‹ Prev',i-1,'',i===0?'disabled':'')}${btn('submit','Submit set','','primary')}${btn('jump','Next ›',i+1,'',i===task.ids.length-1?'disabled':'')}</div>`
}
function record(q,ok){
 const current=C.migrate(raw,get(progress))
 if(current[q.id]?.run===task.stamp||current[q.id]?.last>task.stamp)return
 current[q.id]={...C.result(current[q.id]||records[q.id],ok,false,task.stamp,!q.mc),run:task.stamp}
 put(progress,current);records[q.id]=current[q.id]
}
async function submit(){
 if(task.ended)return summary()
 clearInterval(timer);const ticket=++token
 if($('modal').open)$('modal').close()
 task.closed=true;task.stamp??=Date.now();task.marks??={};save()
 desk.innerHTML='<p role="status">Marking the set…</p>'
 for(const id of task.ids){
  const q=by.get(id)
  if(!q.mc)continue
  const [d]=await data(q,'en');if(ticket!==token)return
  task.marks[id]=task.a[id]===d.key
 }
 for(const id of task.ids){const q=by.get(id);if(q.mc)record(q,task.marks[id])}
 task.ended=true;mark33();save();summary()
}
function summary(){
 clearInterval(timer);view='results';token++
 const mc=task.ids.filter(id=>by.get(id).mc),count=mc.filter(id=>task.marks[id]).length,manual=task.ids.filter(id=>!by.get(id).mc&&task.marks[id]!=null).length
 const retry=task.ids.filter(id=>task.marks[id]===false)
 desk.innerHTML=`<div class="line heading"><h1>${e(task.title)}</h1><a href="#plan">My revision plan →</a></div><section class="card result"><small>SET REPORT</small><h2>${mc.length?count+' / '+mc.length+' MC correct':'Written practice'}</h2><p>${[mc.length?(mc.length-count)+' missed or blank':'',task.ids.length>mc.length?manual+' of '+(task.ids.length-mc.length)+' written self-marked':''].filter(Boolean).join(' · ')}.</p>
 <div class="actions">${btn('print','Print report / PDF')}${!task.hw37&&!task.paper38&&retry.length?btn('errors','Retry missed · '+retry.length,'','primary'):''}</div>
 <a class="to34" href="#notebook">Open mistake notebook →</a>　<a class="to34" href="#report">Learning report →</a>
 ${task.paper38?summary38():task.hw37?capture37():result33()}
 ${map(task.ids,(id,j)=>`<div class="resultRow">${title(by.get(id),j)}<div class="line"><span>${by.get(id).mc?'Your choice ' +e(task.a[id]||'—'):'Written'} · <b>${task.points38?.[id]!=null?task.points38[id]+' / '+by.get(id).m:task.marks[id]==null?'Self-mark':task.marks[id]?'Correct':'Retry'}</b></span>${btn('review','Review',id)}</div>${task.marks[id]===false&&!by.get(id).custom38?reasons33(by.get(id)):''}${by.get(id).custom38?'':N.noteEditor(by.get(id),get('cf34-notes')[id]||'',e)}<div id="r${id}"></div></div>`)}</section>`
 scrollTo(0,0)
}
async function review(id){
 const q=by.get(id),el=$('r'+id)
 if(el.innerHTML){el.innerHTML='';return}
 const docs=await data(q,task.lang)
 el.innerHTML=question(q,docs)+(q.mc?'':`<h3>Your response</h3><p class="response">${e(task.a[id]||'On paper / blank')}</p>`)+answers(q,docs)+(!q.mc&&task.paper38?score38(q):q.mc||task.marks[id]!=null?'':`<div class="actions">${btn('pass','Met all points',id)}${btn('miss','Needs work',id)}</div>`)
}
function fail(err){
 console.warn(err?.message);tell('Could not load all material. Check your connection and try again.')
 if(view==='sheet'||view==='session')desk.innerHTML='<p>Could not finish loading.</p>'+btn(view==='session'?'resume':location.hash==='#papers'?'back38':location.hash.startsWith('#job37=')?'back37':['#class','#demo36'].includes(location.hash)?'return36':location.hash==='#notebook'?'return34':'return','Try again')+' <a href="#plan">My plan</a>'
}
function route(){
 ++token;clearInterval(timer);records=historyData();plan=C.review(bank,records)
 pending35=null;const hash=location.hash.slice(1);view=hash||'plan';scrollTo(0,0)
 if($('modal').open)$('modal').close()
 if(['assignments','demo37','new37'].includes(hash)||hash.startsWith('job37=')||hash.startsWith('hw37=')){centre37(hash);return}
 if(view==='papers'){open38(get('cf38-part','1A'));return}
 if(view==='class'||view==='demo36'){open36(view==='demo36');return}
 if(view==='teacher31'){
  desk.innerHTML=head('Reviewed HKCEE questions')+`<section class="card"><h2>Choose a worksheet</h2><p>English · Sources checked against public reproductions. Written responses use booklet marks and self-assessment.</p><p>Loading a worksheet replaces the current selection (${basket.length} items) and sets the timer to zero. Your answers and practice history are kept.</p><div class="actions">${btn('load31','8 multiple-choice questions','mc','primary')}${btn('load31','4 written questions','written','primary')}${btn('load31','All 12 questions','all')}</div><p><a href="#teacher">Keep current worksheet</a> · <a href="qa.html">Source review</a></p></section>`
 }
 else if(view==='notebook')book34()
 else if(view==='exam')draw33()
 else if(view==='teacher')teacher()
 else if(view==='report')report35()
 else if(view==='student35'||view==='teacher35')paper35(view==='teacher35')
 else if(view==='breakdown')report()
 else if(view==='session'&&task)run().catch(fail)
 else if(hash.startsWith('set=')){
  const set=C.parse(hash.slice(4),by)
  desk.innerHTML=`<section class="card"><h1>Assigned practice</h1>${set?`<p>${set.ids.length} questions · ${set.minutes?set.minutes+' min':'Untimed'} · ${langs.find(x=>x[0]===set.lang)[1]}</p><p>Answers stay on this device. Print your report after submitting. ${set.minutes?'Time continues if you leave this page.':''}</p>${btn('assigned','Start set','','primary')}`:'<p>Incomplete or unsupported set. Check the original link.</p>'} <a href="#plan">My plan</a></section>`+resume()
 }else{view='plan';showPlan()}
}
document.addEventListener('input',ev=>{
 const x=ev.target
 if(x.dataset.note34){edit34(x);return}
 if(x.id==='nb-term'){filters34.term=x.value;limit34=8;list34();return}
 if(x.id==='written'&&!task.closed&&!tick()){task.a[task.ids[task.at]]=x.value;save()}
 if(x.id==='search'){filter.search=x.value;page=0;renderSet()}
 if(x.id==='duration'){minutes=Math.max(0,Math.min(180,Math.floor(+x.value||0)));renderSet()}
})
document.addEventListener('change',ev=>{
 const x=ev.target
 if(x.dataset.reason){
  tag33(x)
  if(view==='notebook'){
   const item=entries34.find(r=>r.q.id===x.dataset.reason)
   if(item)item.cause=x.value
   const outer=x.closest('.edit34')
   outer.querySelector('summary').textContent=(item?.note?'Edit note':'Add note')+' · '+(X.causes[x.value]?.[0]||'Record reason')
  }
  return
 }
 if(view==='papers'&&x.id==='lang42'){
  const source=$('source42')
  if(x.value==='en'&&source.options.length===1)source.add(new Option('HKDSE · 英文歷屆題','archive'))
  if(x.value!=='en'){source.value='original';if(source.options.length>1)source.remove(1)}
  $('error42').textContent=''
  return
 }
 if(view==='papers'&&(x.id.endsWith('38')||x.dataset.weight38))return change38(x)
 if(x.dataset.job37||x.id==='paperCode37'||x.id==='returnFile37')return change37(x)
 if(x.id==='import35')return import35(x)
 if(x.id?.endsWith('36'))return change36(x)
 if(x.id==='language34'){lang34=x.value;save34();tray34();return}
 if(x.id?.startsWith('nb-')&&x.tagName==='SELECT'){
  const k=x.id.slice(3);filters34[k]=x.value;limit34=8
  if(k==='topic')filters34.sub=''
  book34();$(x.id).focus({preventScroll:true});return
 }
 if(x.id==='language33'){language33=x.value;put(keys33.language,language33);return}
 if(x.id==='pilot')$('pilotBox').innerHTML=topicCard(+x.value)
 if(x.id==='axis'){axis=x.value;report()}
 if(x.id==='duration')x.value=minutes
 if(x.id==='language'){lang=x.value;page=0;renderSet()}
 if(x.tagName==='SELECT'&&Object.hasOwn(filter,x.id)){filter[x.id]=x.value;page=0;renderSet()}
})
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-do]');if(!b)return
 ev.preventDefault();handle(b).catch(fail)
})
async function handle(b){
 const x=b.dataset.val,n=+x,a=b.dataset.do
 if(view==='session'&&a!=='resume'&&(task.closed||tick()))return
 if(a.endsWith('42'))return action42(a,x)
 if(a.endsWith('38'))return action38(a,x)
 if(a.endsWith('37'))return action37(a,x,b)
 if(a.endsWith('36'))return action36(a,x,b)
 if(a.endsWith('35'))return action35(a,n)
 if(a.endsWith('34'))return action34(a,x,b)
 switch(a){
 case 'tier33':tier=n;put(keys33.level,tier);draw33();desk.querySelector('[data-do=tier33][aria-pressed=true]').focus({preventScroll:true});break
 case 'daily33':launch33('daily');break
 case 'mock33':launch33('mock',n);break
 case 'repair33':launch33('repair');break
 case 'load31':{
  basket=C.reviewedWorksheet(bank,x)
  lang='en';minutes=0;saveSet();location.hash='teacher';break
 }
 case 'diagnose':start(C.diagnostic(bank),'Topic diagnostic');break
 case 'due':start(plan.due.slice(0,20),'Scheduled review');break
 case 'calendar':modal('<h2>All reviews</h2>'+calendar());break
 case 'single':start([by.get(x)],'Review');break
 case 'drill':{const [t,k]=x.split('-');start(C.plan(bank,records,+t)[k],topics[t]);break}
 case 'focus':{const p=C.plan(bank,records,n);start([...p.ce,...p.dse],topics[n]);break}
 case 'export':csv();break
 case 'print':window.print();break
 case 'stars':filter.saved=!filter.saved;b.setAttribute('aria-pressed',filter.saved);page=0;renderSet();break
 case 'clearFilters':filter={topic:0,source:'',paper:'',level:'',skill:'',year:'',search:'',saved:false};page=0;teacher();break
 case 'prevPage':page-=8;renderSet();break
 case 'nextPage':page+=8;renderSet();break
 case 'peek':{const q=by.get(x);modal('<b>'+e(ref(q))+'</b>'+question(q,await data(q,lang)));break}
 case 'add':case 'add5':{
  const before=basket.length
  basket=C.unique([...basket,...(a==='add'?[by.get(x)]:matches)]).slice(0,Math.min(36,before+5))
  renderSet();tell((basket.length-before)+' added · '+basket.length+' selected');break
 }
 case 'clear':if(!basket.length||confirm('Clear your selected items?')){basket=[];renderSet()}break
 case 'remove':basket.splice(n,1);renderSet();break
 case 'up':[basket[n-1],basket[n]]=[basket[n],basket[n-1]];renderSet();break
 case 'share':{
  const u=new URL(location.href);u.search='';u.hash='set='+[lang,minutes,...basket.map(q=>q.id)].join('.')
  $('share').innerHTML=`<label>Share worksheet link<input readonly id="url" value="${e(u.href)}"></label>${btn('copy','Copy link')}<p>Anyone with the link can open the worksheet. Choose Student A4 for a paper copy.</p>`;break
 }
 case 'copy':try{await navigator.clipboard.writeText($('url').value);tell('Link copied')}catch{$('url').select();tell('Copy the selected link.')};break
 case 'assigned':{const s=C.parse(location.hash.slice(5),by);if(s)start(s.ids.map(id=>by.get(id)),'Assigned practice',s.lang,s.minutes);break}
 case 'return':view='teacher';token++;teacher();scrollTo(0,0);break
 case 'worksheet':case 'marking':await sheet(a==='marking');break
 case 'launch':start(basket,minutes?'Timed exam':'Homework',lang,minutes);break
 case 'resume':openRun();break
 case 'choice':task.a[task.ids[task.at]]=x;save();document.querySelectorAll('[data-do=choice]').forEach(el=>el.setAttribute('aria-pressed',el===b));document.querySelectorAll('.jump button')[task.at].classList.add('picked');break
 case 'jump':task.at=n;save();await run();break
 case 'zoom':modal('<p class="zoomGuide">Swipe or scroll sideways to read the full question.</p><div class="large">'+$('stimulus').innerHTML+'</div>');break
 case 'submit':{
  const blank=task.ids.filter(id=>!task.a[id]?.trim()).length
  if(confirm('Submit this set? '+blank+' blank or on paper. Unanswered MC counts as missed.'))await submit()
  break
 }
 case 'review':await review(x);break
 case 'pass':case 'miss':{
  if(task.marks[x]!=null)return;const ok=a==='pass';task.marks[x]=ok;record(by.get(x),ok);save();summary();$('r'+x).parentElement.scrollIntoView({block:'center'});break
 }
 case 'errors':start(task.ids.filter(id=>task.marks[id]===false).map(id=>by.get(id)),'Mistake retest',task.lang);break
 }
}
window.addEventListener('hashchange',route)
window.addEventListener('pageshow',ev=>{if(ev.persisted){task=C.restore(get(workKey,null),by,true);route()}})
route()
})()

