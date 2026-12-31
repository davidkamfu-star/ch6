(()=>{
'use strict'
const {topics,roman,original,items:raw}=window.CF28, {items,by}=RevisionCore.catalogue(raw), $=id=>document.getElementById(id), app=$('app'), params=new URLSearchParams(location.search)
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const get=(key,def={})=>{try{return JSON.parse(localStorage.getItem(key))||def}catch{return def}}
function put(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{tell('Storage is full or unavailable. Progress lasts for this visit only.')}}
let timer
function tell(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',4000)}
const day=86400000, key='cf28-progress', session='cf28-session', P=RevisionCore.migrate(raw,get(key),get('chemistry-legacy-responses-v1')), previous=original.map(([path,k])=>[get(k),get('cf-retest:'+path)])
const hist={}
for(const q of items){
 if(q.deleted)continue
 for(const [t,j,a] of q.old||[]){
  const [base,retest]=previous[t-1],v=base[j]
  if(v?.checked)hist[q.id]={ok:+v.selected===a||!!retest[j]?.passed,old:true}
 }

}
const state=q=>({...hist[q.id],...P[q.id]}), update=(q,x)=>{Object.assign(P,RevisionCore.migrate(raw,get(key)));P[q.id]={...P[q.id],...x};put(key,P)}
const modes=['Foundation Builder','Guided Practice','Exam Practice','Challenge Questions','Mistake Retest']
const levels=['All levels','Foundation','Standard','Challenge'], scope={A:'Direct match',B:'Partial match',C:'Beyond syllabus',D:'Review needed'}
const typename=q=>q.p==='1A'?'1A · MC':q.p==='1B'?'1B · Structured':q.p==='2'?'2 · Elective':q.p+' · '+(q.mc?'MC':'Written')
const ref=q=>q.ref?q.ref+(q.part?' · '+q.part:''):q.s+' '+(q.years?'P'+q.p+' · '+q.n:q.y+' · '+q.p+' · '+(q.n==='?'?'Unconfirmed':'Q'+q.n))
const list=(a,fn)=>a.map(fn).join(''), uniq=a=>[...new Set(a)], topicName=t=>t?roman[t]+' · '+topics[t]:topics[0]
const opts=(arr,v)=>list(arr,a=>{let [id,title]=Array.isArray(a)?a:[a,a];return `<option value="${E(id)}" ${String(id)===String(v)?'selected':''}>${E(title)}</option>`})
const sel=(id,name,arr,v)=>`<label>${name}<select id="${id}">${opts(arr,v)}</select></label>`
const button=(a,title,cls='',val='',attr='')=>`<button class="${cls}" data-act="${a}" data-v="${E(val)}" ${attr}>${title}</button>`
const tag=(text,cls='')=>`<span class="tag ${cls}">${E(text)}</span>`
const initial={topic:0,source:'All',mode:1,len:5,sort:'Recommended',chapter:'',sub:'',year:'',paper:'',type:'',level:'',rate:'',status:'',scope:'AB',search:''}
let f={...initial,...get('cf28-filter')}, run=RevisionCore.restore(get(session),by)||{}, pos=0, active, detail, answer='', hint=0, shown=false, checked=false, zoomScale=1, draft='', seq=0, more=12, rows=[], cache, expanded=false
if(!topics[f.topic]||typeof f.search!=='string'||typeof f.scope!=='string'||!modes[f.mode])f={...initial}
if(params.has('source'))f={...initial}
if(params.has('topic')&&topics[+params.get('topic')])f={...initial,topic:+params.get('topic')}
if(['Legacy','HKDSE','HKCEE','HKALE'].includes(params.get('source')))f.source=params.get('source')
const isDue=s=>s.due&&s.due<=Date.now()
const needs=s=>s.ok===false||!!s.due
const progress=q=>{let s=state(q);return !eligible(q)?'Discussion':isDue(s)?'Retest due':s.ok===false?'Retry':s.due?'Retest booked':s.ok?'Correct':s.pending?'Archive attempt':s.seen?'In progress':'New'}
function save(){put('cf28-filter',f)}
const eligible=RevisionCore.eligible
const acc=a=>a.length?Math.round(100*a.filter(q=>state(q).ok).length/a.length)+'%':'—'
const forTopic=()=>items.filter(q=>!f.topic||q.t.includes(f.topic))
function byYear(){
 return '<div class="annual"><table><thead><tr><th>Year</th><th>1A scored</th><th>1B sets</th><th>P2</th></tr></thead><tbody>'+list(Array.from({length:15},(_,i)=>2026-i),y=>{
  const a=items.filter(q=>q.s==='HKDSE'&&(q.years||[q.y]).includes(y))
  const count=p=>a.filter(q=>q.p===p&&!q.deleted).length
  return `<tr><td>${button('year',y,'light',y)}</td><td>${count('1A')} / 36</td><td>${count('1B')}</td><td>${count('2')}</td></tr>`
 })+'</tbody></table></div>'
}
function lesson(t=f.topic){
 const l=window.lesson28[t]
 if(!l)return `<aside class="card lesson"><small>STUDY ROUTE</small><h2>Pick a topic</h2><p>Learn one method, then practise it across exam years.</p><div class="chapters">${list(topics.slice(1),(s,i)=>button('topic',`<b>${roman[i+1]}</b> ${E(s)}`,'',i+1))}</div></aside>`
 return `<aside class="card lesson"><small>LEARNING GOAL</small><h2>${E(l[0])}</h2><details><summary>Before you start</summary><b>Prerequisites</b><p>${E(l[1])}</p><b>Key concept</b><p>${E(l[2])}</p><p class="formula">${E(l[3])}</p><b>Common mistake</b><p>${E(l[4])}</p></details><details><summary>Worked example</summary><p>${E(l[5])}</p><div class="box">${E(l[6])}</div></details>
 ${t<=12?`<a class="note" href="revision-notes.html?topic=${t}">Open revision notes ↗</a>`:''}
 <details class="sequence" open><summary>Practice sequence</summary>${list(['HKCEE · Build foundations','HKDSE · Standard','HKDSE · Challenge','HKALE · Extension','Mixed mistake retest'],(x,i)=>button('route',`<b>0${i+1}</b> ${x}`,'route',i))}</details></aside>`
}
const Path=window.Path32
const labels=['','H₂O','Na⁺','Fe','pH','CH₄','NH₃','e⁻','ΔH','Δt','Kc','OH','Cl','N₂','Ag⁺']
const stages=['Foundation','DSE practice','Challenge']
const textFor=['Build the basics, starting with easier items.','Apply the method to exam questions.','Try an advanced application.']
const entry=()=>({topic:0,sub:'',format:'',skill:'',size:5})
let focus=entry(),smartSets={}
function pathUrl(v){
 const u=new URLSearchParams()
 if(v.topic)u.set('topic',v.topic)
 for(const key of ['sub','format','skill','size'])if(v[key]&&v[key]!==entry()[key])u.set(key,v[key])
 return location.pathname+(u.size?'?'+u:'')
}
function parsePath(u){
 const opt=entry(),n=+u.get('topic')
 opt.topic=Number.isInteger(n)&&n>=1&&n<=14?n:0
 opt.size=[3,5,10].includes(+u.get('size'))?+u.get('size'):5
 if(opt.topic)for(const key of ['sub','format','skill']){
  const val=u.get(key)
  if(!val||key==='format'&&!['mc','written'].includes(val))continue
  if(Path.select(items,{...opt,[key]:val}).pool.length)opt[key]=val
 }
 return opt
}
function smartStart(id){
 const set=smartSets[id]
 if(set?.qs.length)start(set.qs,set.mode,{...focus},set.title)
}
function launch(id,qs,title,name,mode=1,cls='primary'){
 smartSets[id]={qs,title,mode}
 return button('smartStart',name,cls,id,qs.length?'':'disabled')
}
function measure(s){
 return `<div class="measures"><div><b>${s.done}<em> / ${s.total}</em></b><span>Assessed</span></div><div><b>${s.mastery==null?'—':s.mastery+'%'}</b><span>MC mastery</span></div><div><b>${s.written}</b><span>Self-marked</span></div></div>`
}
function scaleNote(){
 return `<details class="scalenote"><summary>How progress works</summary><p>Coverage is the share of eligible items assessed so far. MC mastery is the share of attempted multiple-choice questions last answered correctly without hints and with no outstanding review. Older MC results with no recorded hint status count as attempted but cannot earn mastery credit. Written work is self-marked and excluded from MC mastery.</p><p>A miss or hint schedules review in 1 day. Pass on or after the due date to move to 3, 7 and 14 days, then clear the review. Early retries keep the next review date if correct without help. Cross-topic questions share a single record.</p></details>`
}
function pathHeader(t){
 const saved=run.ids?.length&&by.has(run.ids[run.at])
 return `<div class="switch32">${t?'<a href="practice.html">‹ All topics</a>':'<b>Topic practice</b>'}<a href="practice.html?view=bank${t?'&amp;topic='+t:''}">Question bank</a><a href="revision.html#exam">Exam prep</a><a href="revision.html#notebook">Notebook</a><a href="revision.html#teacher">Teacher tools</a></div>${saved?`<div class="resume32"><span><b>${run.finished?'Last set':'Continue'} · ${run.at+1}/${run.ids.length}</b>　${E(ref(by.get(run.ids[run.at])))}</span>${button('resume',run.finished?'Review →':'Resume →','link')}</div>`:''}`
}
function meter32(s){
 return `<div class="track32" aria-hidden="true"><i style="width:${s.coverage}%"></i></div>`
}
function topicGrid(){
 const pool=Path.select(items).pool, stats=Path.stats(pool,state)
 const {reviews,later,suggested}=Path.route(pool,state,5)
 const target=!stats.done?1:suggested.items[0]?.t[0]||1
 const action=reviews.length?launch('today',reviews.slice(0,5),'Due today','Retest '+Math.min(5,reviews.length)+' now →',4,'gold32'):suggested.kind==='focus'?launch('focus',suggested.items,'Weak area','Practise '+suggested.items.length+' similar →',1,'gold32'):'<a class="gold32" href="practice.html?topic='+target+'">Explore '+E(topics[target])+' →</a>'
 const count=reviews.length?reviews.length+' ready for review':suggested.kind==='focus'?'Focus on '+E(suggested.sub):stats.done?'Continue your practice':'Where will you start?'
 const grid=(from,to)=>`<div class="topics32">${list(topics.slice(from,to),(title,j)=>{
  const t=from+j, a=pool.filter(q=>q.t.includes(t)),s=Path.stats(a,state)
  return `<a class="topic32 tone${t%5}" href="practice.html?topic=${t}"><div class="tile32"><span class="chem32" aria-hidden="true">${labels[t]}</span><div><small>TOPIC ${roman[t]}</small><h3>${E(title)}</h3></div><span class="arrow32" aria-hidden="true">›</span></div>
  <div class="read32"><span>${s.done} / ${s.total} assessed</span><span>${s.ready?`<b>${s.ready} due</b>`:s.mastery==null?'MC —':'MC '+s.mastery+'%'}</span></div>${meter32(s)}</a>`
 })}</div>`
 return `<section class="banner32"><img src="assets/island.webp" alt="" width="1200" height="800"><div><small>HKDSE CHEMISTRY　 /　 12 + 2 TOPICS</small><h1>${count}</h1>${measure(stats)}<div class="actions32">${action}${later.length?'<a href="revision.html">'+later.length+' scheduled →</a>':''}</div></div></section>
 <div class="heading32"><h2>Compulsory topics</h2><a href="revision.html#report">Learning report →</a></div>${grid(1,13)}
 <div class="heading32"><h2>Electives</h2></div>${grid(13,15)}
 ${scaleNote()}<a href="qa.html">Source review &amp; user guide →</a>`
}
function pathTopic(){
 const t=focus.topic,{topics:a,section,types,pool}=Path.select(items,focus),s=Path.stats(a,state),current=Path.stats(pool,state)
 const p=Path.route(pool,state,focus.size)
 const field=(k,label,all,arr)=>`<label>${label}<select data-field="${k}">${opts(all?[['',all],...arr]:arr,focus[k])}</select></label>`
 const choices=(a,getter)=>uniq(a.flatMap(getter)).sort((x,y)=>x.localeCompare(y)).map(k=>[k,k+' · '+a.filter(q=>[getter(q)].flat().includes(k)).length])
 const formats=[['mc','MC'],['written','Written']].map(([k,n])=>[k,n,section.filter(q=>q.mc===(k==='mc')).length]).filter(x=>x[2]).map(([k,n,count])=>[k,n+' · '+count])
 const preview=qs=>`<details class="preview32"><summary>Preview ${qs.length} ${qs.length===1?'question':'questions'}</summary>${list(qs,q=>`<div><b>${E(ref(q))}</b> · ${q.mc?'MC':'Written'}<br>${E(q.f)} · ${levels[q.l]}</div>`)}</details>`
 const stage=(group,i)=>{
  const {source,selected,items:all,done}=group
  const status=all.length?done+' / '+all.length+' assessed':a.some(q=>q.s===source)?'No items for this selection':'Not available in this topic'
  const action=selected.length?launch(source,selected,source+' · '+stages[i],(done===all.length?'Repeat ':'Start ')+selected.length+' →',1,'stepLaunch'):''
  return `<section class="step32 ${!all.length?'empty32':''}"><div class="tile32"><span class="num32">${i+1}</span><div><small>${source}</small><h3>${stages[i]}</h3></div>${action}</div>
  <div class="stepbody32"><p>${all.length?textFor[i]+' ':''}${status}.</p>${selected.length?preview(selected):all.length?'<small>All remaining items are in review.</small>':''}</div></section>`
 }
 const sug=p.suggested,when=q=>new Date(state(q).due).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
 const primary=sug.kind==='due'?'Retest now':sug.kind==='focus'?'Practise a weak area':sug.kind==='next'?'Next up · '+sug.source:'Selection complete'
 const reason=sug.kind==='due'?p.reviews.length+' ready. Start with the oldest review.':sug.kind==='focus'?E(sug.sub)+' · Try fresh questions before your retest.':sug.kind==='next'?'Start with new questions in the first available stage.':'Choose a stage to repeat, or change your filters.'
 const retry=p.later.length?`<div class="later32"><b>Next review · ${when(p.later[0])}</b><p>${p.later.length} scheduled. Passing early keeps your review date.</p>${launch('early',Capped(p.later),'Early retry','Retry early · '+Capped(p.later).length,4,'light')}</div>`:''
 function Capped(qs){return RevisionCore.unique(qs).slice(0,focus.size)}
 return `<section class="head32"><span class="chem32">${labels[t]}</span><div><small>TOPIC ${roman[t]}</small><h1>${E(topics[t])}</h1>${meter32(s)}</div>${measure(s)}</section>
 <div class="card controls32"><div class="line"><h2>Choose your focus</h2>${button('clear32','Clear filters','link')}</div><div class="fields32">
 ${field('sub','Subtopic','All subtopics',choices(a,q=>q.sub))}
 ${field('format','Question type','MC + written',formats)}
 ${field('skill','Skill','All skills',choices(types,q=>q.sk))}
 ${field('size','Set size',null,[3,5,10])}</div>
 <div role="status" class="match32">${current.total} matching · ${current.done} assessed · ${current.mastery==null?'No MC results yet':current.mastery+'% MC mastery'}</div></div>
 <div class="pathgrid32"><aside><section class="card suggest32"><small>FOR YOU</small><h2>${primary}</h2><p>${reason}</p>
 ${sug.items.length?launch('suggested',sug.items,primary,(sug.kind==='due'?'Retest ':'Start ')+sug.items.length+(sug.items.length===1?' question →':' questions →'),sug.kind==='due'?4:1,'gold32')+preview(sug.items):''}${retry}</section>
 <div class="side32">${lesson(t).replace(/<details class="sequence"[\s\S]*$/,'</aside>')}</div></aside>
 <div class="steps32"><h2>Practice path</h2>${list(p.steps,stage)}<a href="practice.html?view=bank&amp;topic=${t}">Browse all questions in this topic →</a>${scaleNote()}</div></div>`
}
function smartHome(keep){
 seq++;active=null;smartSets={}
 $('notes').href='revision-notes.html'+(focus.topic&&focus.topic<=12?'?topic='+focus.topic:'')
 app.className='smart32'
 app.innerHTML=pathHeader(focus.topic)+(focus.topic?pathTopic():topicGrid())
 if(keep)app.querySelector('[data-field="'+keep+'"]')?.focus({preventScroll:true})
}
function changePath(key,val){
 const order=['sub','format','skill']
 if(![...order,'size'].includes(key))return
 focus[key]=key==='size'?+val:val
 if(key!=='size')for(const k of order.slice(order.indexOf(key)+1))focus[k]=''
 history.replaceState({},'',pathUrl(focus));smartHome(key)
}
function setNext(){
 if(!run.path||!run.path.topic||!run.ids.every(id=>run.answers[id]?.ok!=null))return ''
 const {pool}=Path.select(items,focus)
 const {suggested:s}=Path.route(pool,state,focus.size)
 if(!s.items.length)return ''
 const title=s.kind==='focus'?'Focus · '+s.sub:s.kind==='due'?'Due for review':'Next · '+s.source
 return `<div class="next32"><b>${E(title)}</b>${launch('after',s.items,title,'Continue · '+s.items.length+' →',s.kind==='due'?4:1)}</div>`
}

function home(){
 seq++;active=null;save()
 $('notes').href='revision-notes.html'+(f.topic&&f.topic<=12?'?topic='+f.topic:'')
 const a=forTopic(),attempted=a.filter(q=>eligible(q)&&state(q).ok!=null),due=a.filter(q=>eligible(q)&&isDue(state(q))).length, count=a.filter(q=>eligible(q)&&needs(state(q))).length
 const lc=(id,label,vals)=>sel(id,label,[['','All'],...vals],f[id])
 const u=k=>uniq(a.flatMap(k)).sort((x,y)=>String(x).localeCompare(String(y),'en',{numeric:true}))
 const saved=run.ids?.length&&by.has(run.ids[run.at])
 app.className=''
 app.innerHTML=`<div class="switch32"><a href="practice.html">‹ All topics</a>${f.topic?`<a href="practice.html?topic=${f.topic}">Practice path</a>`:""}<b>Question bank</b></div><section class="hero"><div class="motif" aria-hidden="true"><svg viewBox="0 0 240 166"><g fill="none" stroke="#cadfff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="119" cy="85" r="77" opacity=".22"/><circle cx="119" cy="85" r="66" opacity=".24"/><g transform="rotate(14 149 80)"><path d="M144 18v94a14 14 0 0 0 28 0V18M138 18h40"/><path fill="#ffcf5a" stroke="none" d="M148 60h20v52a10 10 0 0 1-20 0Z"/></g><path d="M76 36h38m-32 0v39l-32 56q-4 11 9 11h72q13 0 9-11l-32-56V36" fill="#234cc2"/><path fill="#61dfed" stroke="none" d="M74 99q12-6 22 0t20 0l20 36H54Z"/><path d="M83 57h10m-10 10h6m-7 10h10M31 69h14m-7-7v14m163 12h14m-7-7v14"/><circle cx="94" cy="23" r="4"/><circle cx="112" cy="12" r="6"/><circle cx="100" cy="117" r="5"/><circle cx="82" cy="128" r="2"/></g></svg></div><small>CHEMISTRY &nbsp; / &nbsp; TOPIC PRACTICE</small>
 <h1>${f.topic?E(topics[f.topic]):'What will you practise?'}</h1>
 <select id="topic" aria-label="Choose a topic">${opts(topics.map((x,i)=>[i,i?topicName(i):'All 12 topics + 2 electives']),f.topic)}</select>
 <div class="metrics"><span><strong>${attempted.length}</strong> attempted</span><span><strong>${acc(attempted)}</strong> personal accuracy</span>${button('retry',count+' to review'+(due?' · '+due+' due':''),'ghost')}</div></section>
 ${saved?`<div class="resume line"><b>${run.finished?'Review last set':'Continue'} · ${E(ref(by.get(run.ids[run.at])))}</b>${button('resume','Open →')}</div>`:''}
 <div class="line resume"><a href="revision.html">My revision plan →</a><a href="revision.html#teacher">Teacher tools →</a></div><section class="card setup"><div class="line"><h2>Build a set</h2>${button('reset','Reset filters','link')}</div>
 <div class="setuprow">${sel('mode','Practice mode',modes.map((s,i)=>[i,s]),f.mode)}${sel('len','Set size',[5,10,15,20],f.len)}${button('start','Start practice →','primary')}</div>
 <p id="guide"></p></section>
 <div class="grid"><section class="card library"><h2>Question bank</h2><div class="tabs">${list(['All','HKDSE','Legacy','HKCEE','HKALE'],s=>button('src',s==='Legacy'?'CE + AL':s,'',s,'aria-pressed="'+(s===f.source)+'"'))}</div>
 <div class="search"><input id="search" type="search" placeholder="Search a skill, year or question…" aria-label="Search questions" value="${E(f.search)}">${button('filter','Filters','light')}</div>
 <div id="filters" class="filters" ${expanded?'':'hidden'}>
 ${lc('chapter','Chapter',u(q=>q.c).map(x=>[x,'Ch. '+x]))}${lc('sub','Subtopic',u(q=>q.sub))}${lc('year','Year',u(q=>q.years||q.y).reverse())}${lc('paper','Paper',u(typename))}${lc('type','Skill',u(q=>q.sk))}${lc('level','Difficulty',levels.slice(1))}${lc('rate','Candidate rate',['Under 45%','45–69%','70% or more','Unavailable'])}${lc('status','My progress',['New','Correct','Mistakes','Due now','Saved','Flagged','Used help','Viewed solution','Independent','Discussion'])}
 ${sel('scope','Syllabus match',[['AB','Direct + partial'],['A','Direct only'],['B','Partial only'],['ABC','Include extension'],['ABCD','Include review items'],['D','Needs review']],f.scope)}
 </div><div id="chips"></div><div class="line"><b id="result" aria-live="polite"></b>${sel('sort','Sort by',['Recommended','Easiest','Hardest','Newest','Oldest','Lowest rate','Weakest first','Paper order'],f.sort)}</div><div id="rows"></div></section>${lesson()}</div>
 <details class="card"><summary>Coverage, sources &amp; scoring</summary>
 <p>HKDSE 2012–2026 · All 540 Paper 1A places matched with the English teacher audit. 539 scored. 2015 Q33 is discussion only. The original 528 topic entries represent 527 references, with 2026 Q6 indexed twice. Candidate rates are from the supplied marking data. A missing rate is never treated as zero.</p>
 <p>Paper 1B · 236 selected teacher sets, including grouped extracts. Paper 2 · 2026 sections A and C only. The year filter keeps shared sets intact. Eight chapter assignments are inferred from concepts. Written answers use self-assessment. Personal accuracy counts the latest assessed outcome per item, including self-checks. Hints and viewed answers are tracked separately. Foundation starts at 70% candidate success and Challenge is below 45% where rates are available. Other levels are estimates.</p>
 ${byYear()}<p>Select a year to open all topics in paper order. A combined set appears under each year represented.</p>
 <p><a href="qa.html">Quality review &amp; user guide</a> · HKCEE · 804 archive entries. HKALE · 100. Repeated references appear once per set. Legacy relevance A–D, difficulty and skill labels are provisional teaching estimates based on chapter, wording and method. D is excluded from scoring. Confirm coverage with the <a href="https://www.edb.gov.hk/attachment/en/curriculum-development/kla/science-edu/ref-and-resources/Supplementory_note_for_Chem_20180818_Eng.pdf">EDB curriculum notes</a>.</p>
 <p>English material · Progress, saved items and reports stay in this browser. Different site addresses have separate storage.</p>${button('csv','Download coverage CSV')} ${button('reports','Export my flags')}</details>`
 if(matchMedia('(max-width:780px)').matches)document.querySelector('.sequence')?.removeAttribute('open')
 renderList()
}

function renderList(){
 save()
 const vals=['chapter','sub','year','paper','type','level','rate','status','scope'].filter(k=>f[k]!==initial[k])
 $('chips').innerHTML=list(vals,k=>button('remove',E(k==='scope'?$('scope').selectedOptions[0].text:f[k])+' ×','tiny',k))
 const search=f.search.trim().toLowerCase().split(/\s+/)
 const matches=forTopic().filter(q=>{
  let s=state(q)
  if((f.source==='Legacy'?q.s==='HKDSE':f.source!=='All'&&q.s!==f.source)||(!f.scope.includes(q.a)&&!['Discussion','Saved','Flagged'].includes(f.status))||f.chapter&&!q.c.includes(f.chapter)||f.year&&!(q.years||[q.y]).includes(+f.year)||f.type&&!q.sk.includes(f.type)||f.sub&&q.sub!==f.sub||f.level&&levels[q.l]!==f.level||f.paper&&typename(q)!==f.paper)return false
  if(f.rate&&f.rate!==(q.r==null?'Unavailable':q.r<45?'Under 45%':q.r<70?'45–69%':'70% or more'))return false
  if(!eligible(q)&&['Correct','Mistakes','Due now','Independent'].includes(f.status))return false
  if(f.status&&!({'New':progress(q)==='New','Correct':s.ok,'Mistakes':needs(s),'Due now':isDue(s),'Saved':s.star,'Flagged':s.flag,'Used help':s.help,'Viewed solution':s.viewed,'Independent':s.independent,'Discussion':!eligible(q)})[f.status])return false
  const text=[ref(q),q.ref,q.originalRef,q.y,q.n,q.f,q.sub,...q.sk,...q.t.map(i=>topics[i])].join(' ').toLowerCase()
  return search.every(v=>text.includes(v))
 })
 const weight=q=>q.deleted||q.a==='D'?100:isDue(state(q))?-5:state(q).ok===false?-3:state(q).ok?12:0
 const weakness=new Map()
 for(const q of items){let v=state(q);if(!eligible(q)||v.ok==null)continue;let a=weakness.get(q.sub)||[0,0];a[0]+=+v.ok;a[1]++;weakness.set(q.sub,a)}
 const weak=q=>{const a=weakness.get(q.sub);return a?a[0]/a[1]:1.1}
 const order=q=>q.s==='HKDSE'?q.l:q.s==='HKCEE'?(q.l===1?1:3):4
 const rating=q=>q.r==null?50:q.r
 const cmp=(a,b)=>{switch(f.sort){
  case 'Hardest':return b.l-a.l||rating(a)-rating(b)
  case 'Easiest':return a.l-b.l||rating(b)-rating(a)
  case 'Newest':return b.y-a.y
  case 'Oldest':return a.y-b.y
  case 'Lowest rate':return (a.r??101)-(b.r??101)
  case 'Weakest first':return weak(a)-weak(b)||weight(a)-weight(b)
  case 'Paper order':return RevisionCore.paperOrder(a,b,f.year)
  default:return weight(a)-weight(b)||(f.mode===4?(state(a).due||0)-(state(b).due||0):0)||(f.mode===2?b.y-a.y:order(a)-order(b))||a.l-b.l||b.y-a.y
 }}
 matches.sort((a,b)=>cmp(a,b)||a.n.localeCompare(b.n,'en',{numeric:true}))
 const seen=new Set()
 rows=matches.filter(q=>{
  if(!eligible(q)||f.mode===0&&q.l!==1||f.mode===3&&q.l!==3||f.mode===4&&!needs(state(q)))return false
  if(seen.has(q.ref||q.id))return false
  seen.add(q.ref||q.id);return true
 })
 const start=document.querySelector('[data-act=start]')
 document.querySelectorAll('.route').forEach(b=>{
  const i=+b.dataset.v, ok=forTopic().some(q=>eligible(q)&&[q.s==='HKCEE',q.s==='HKDSE'&&q.l===2,q.s==='HKDSE'&&q.l===3,q.s==='HKALE',needs(state(q))][i])
  b.disabled=!ok
  if(!ok)b.title=i===4?'No mistakes here':'No matching questions in this topic'
 })
 start.textContent=rows.length?'Start '+Math.min(rows.length,f.len)+' →':'No eligible items';start.disabled=!rows.length
 $('guide').textContent=['Foundation questions only. Start with a concept prompt.','Use two hints before checking your answer.','Hints stay hidden until you submit.','Challenge questions only. Try without help first.','Retry missed or assisted questions. Due items come first.'][f.mode]+(rows.length?' '+rows.length+' eligible.':' Change mode or clear a filter.')
 $('result').textContent=matches.length+' results'
 const shownRows=matches.slice(0,more)
 $('rows').innerHTML=list(shownRows,q=>{
  const s=state(q)
  return `<div class="row">${button('open',`<small>${E(ref(q))}${q.m?' · '+q.m+' mark'+(q.m===1?'':'s'):''}</small><b>${E(q.f)}</b><span>${E(q.sk.slice(0,2).join(' · '))} ${q.c.length?' · Ch. '+E(q.c.join(', ')):''}</span><div>${tag(levels[q.l])}${q.r==null?'':tag(q.r+'% candidates')}${q.legacy?tag(q.a+' · '+scope[q.a]):''}${tag(progress(q),s.ok?'good':needs(s)?'bad':'')}</div>`,'entry',q.id)}${button('star',s.star?'★':'☆','star',q.id,'aria-label="Save '+E(ref(q))+'" aria-pressed="'+!!s.star+'"')}</div>`
 })+(matches.length>more?button('more','Show more ↓','wide'):matches.length?'':`<p>No matches for this combination.</p>${f.topic?button('alltopics','Search across all topics','wide'):''}${button('reset','Clear filters')}`)
}
function start(arr,mode=f.mode,path=null,title=''){
 if(!arr.length)return bank()
 run={ids:arr.map(q=>q.id),at:0,mode,answers:{},path,title}
 history.pushState({},'',location.pathname+'?q='+arr[0].id);read(0)
}
function blocks(arr){return list(arr||[],x=>`<p>${E(x)}</p>`)}
function picture(src,alt){return `<img src="${src}" alt="${E(alt)}">`}
async function read(i){
 if(run.path)focus=parsePath(new URLSearchParams(run.path))
 const ticket=++seq;pos=i;run.at=i;put(session,run)
 active=by.get(run.ids[i]);const q=active
 history.replaceState({},'',location.pathname+'?q='+q.id)
 app.className='reader';app.innerHTML='<p role="status">Opening question…</p>';window.scrollTo(0,0)
 try{
  if(!cache?.[q.id]){
   const res=await fetch('bank28/'+q.b+'.json')
   if(!res.ok)throw Error()
   const pack=await res.json();if(seq!==ticket)return;cache=pack
  }
  detail=cache[q.id];if(!detail)throw Error()
 }catch{
  if(seq===ticket)app.innerHTML='<p>The question could not be loaded.</p>'+button('resume','Retry')+button('back','Back to bank');return
 }
 const d=detail, v=run.answers[q.id]||{}
 answer=v.answer||'';draft=v.draft||'';hint=v.hint??0;checked=!!v.checked;shown=!!v.shown
 if(eligible(q))update(q,{seen:true})
 app.innerHTML=`<div class="line tools">${button('back',run.path?(focus.topic?'‹ Path':'‹ Topics'):'‹ Bank','link')}<b>${E(run.title||modes[run.mode])}</b>${button('nav',(pos+1)+' / '+run.ids.length+' ▾','light')}</div>
 <div class="meter"><i style="width:${100*(pos+1)/run.ids.length}%"></i></div>
 <div class="card" id="numbers" hidden></div>
 <article class="card paper"><div class="line"><small>${E(ref(q))}</small><span>${button('star',state(q).star?'★ Saved':'☆ Save','tiny',q.id)}${button('flag',state(q).flag?'Flagged':'Flag error','tiny')}</span></div><div id="report" hidden></div>
 <div>${tag(typename(q))}${tag(topicName(q.t[0]))}${q.m?tag(q.m+' mark'+(q.m===1?'':'s')):''}${q.legacy?tag(q.a+' · '+scope[q.a]):''}</div>
 ${q.deleted?'<p class="box">Cancelled in the marking scheme. Discussion only, excluded from scores.</p>':q.a==='D'?'<p class="box">Source needs review. Discussion only. See the source note under Discuss.</p>':''}
 <div class="line"><b>${!eligible(q)?'Discussion only':q.mc?'Choose one answer':'Write your answer'}</b>${button('zoom','Enlarge +','light','question')}</div>
 ${d.readingChecked&&d.transcript?`<details class="reading"><summary>Large text · reading aid</summary><div class="source">${d.transcript}</div><small>Reading aid from the topic bank. Use the original below for complete wording, tables and diagrams.</small></details>`:''}
 <section id="question" class="source">${d.img?picture(d.img,ref(q)+' · '+q.f+' · original question and options'):d.qs?list(d.qs,(src,j)=>picture(src,q.f+' · page '+(j+1))):d.question+(!eligible(q)&&!d.inlineOptions&&q.mc?list(d.opts,(opt,i)=>`<p>${"ABCD"[i]}. ${opt}</p>`):"")}</section>
 ${!eligible(q)?'':q.mc?`<div class="answers ${d.img||d.inlineOptions?'lettersOnly':''}" role="group" aria-label="Answer options">${list([...'ABCD'],(x,j)=>{
 const opt=d.img||d.inlineOptions?'':d.opts?.[j]||E(d.labels?.[j]),art=!d.inlineOptions&&d.art?`<span class="sprite" style="aspect-ratio:${d.art[1]}/${d.art[2]};max-width:${d.art[1]}px"><img alt="" src="${d.art[0]}" style="top:-${j*100}%"></span>`:''
 return button('pick',`<b>${x}</b><span>${art}${opt}</span>`,'choice',x)
 })}</div>`:`<textarea id="draft" rows="4" aria-label="Written response" placeholder="Record your working here or answer on paper.">${E(draft)}</textarea><small>Self-mark with the supplied reference. Drafts stay on this device.</small>`}
 <div id="assistance"></div><div id="feedback" aria-live="polite"></div><section id="solution"></section>
 ${eligible(q)?window.Notebook34.noteEditor(q,get('cf34-notes')[q.id]||'',E)+'<a class="to34" href="revision.html#notebook">Mistake notebook →</a>':''}
 <details><summary>Source &amp; classification</summary><p>${E(d.credit)} · English ${q.review31?` · <a href="qa.html#${q.id}">Review record ↗</a>`:""}</p>${d.img?`<p>${E(d.ms)}</p>`:''}<p>${checked?E(d.note):""} ${E(d.scope)}</p>
 <p>${E(q.sub)}${q.inferred?' · Suggested chapter':''} · ${E(q.sk.join(' · '))} · ${levels[q.l]}${q.r!=null?' · '+q.r+'% candidates correct':''}</p>${q.old?.length?list(q.old,([t,j])=>`<a href="${original[t-1][0]}?q=${j+1}">Original topic ${roman[t]} ↗ </a>`):q.legacy?`<a href="https://davidkamfu-star.github.io/ch6/legacy-practice/?question=${encodeURIComponent(q.legacy)}">Archive entry ↗</a>`:''}</details>
 </article><div class="bar">${button('prev','‹ Prev','','',pos===0?'disabled':'')}${button('check','Check','primary')}${button('next',pos+1===run.ids.length?'Finish':'Next ›')}</div>`
 sync()
}
function remember(){
 run.answers[active.id]={...run.answers[active.id],answer,draft,hint,checked,shown};put(session,run)
}
function approach(q,d){
 const topic=q.t[0]
 const map={'14':'Write the ions released in water and connect them to the stated test.','15–17':'Decide which concentration is needed. Strength and concentration are separate quantities.','18':'Use solubility to decide which ions stay in solution and which form a precipitate.','19':'Identify the aliquot and titre. Use n = cV in dm³, then apply the coefficient ratio.','32':'List competing ions at each electrode and check the electrode material.','35':'Reverse equations as needed and change the sign of each reversed enthalpy.','43':'Compare connectivity before checking the spatial arrangement.','61–64':'Write an observation and its implication side by side. Test each candidate against both.'}
 return d.tip||map[q.c[0]]||window.lesson28[topic][2]
}
const hints={'Integrated':'Identify the data and the required result. Connect the two using one chemical principle at a time.','Mole calculation':'Convert volumes to dm³. Find moles before using the balanced equation.','Equations':'Check every element and the total charge separately on each side.','Apparatus':'Trace the path of the sample. Identify what each instrument measures.','Experiment':'Separate what you would see from the explanation for it.','Graph':'Check axes and units. Compare the gradient and the final value separately.','Data interpretation':'Compare two results that differ by just one controlled variable.','Explanation':'Link the observed change to a particle-level cause.','Error analysis':'Follow the measured quantity through the calculation to predict the direction of the error.','Concept':'State the definition, then check which conditions in the question satisfy it.'}
function sync(){
 const q=active,d=detail,r=run.answers[q.id]||{}
 document.querySelectorAll('.choice').forEach(b=>{
  b.setAttribute('aria-pressed',b.dataset.v===answer)
  b.disabled=checked
  b.classList.toggle('right',checked&&d.key===b.dataset.v)
  b.classList.toggle('wrong',checked&&answer===b.dataset.v&&answer!==d.key)
 })
 const check=document.querySelector('[data-act=check]')
 check.disabled=eligible(q)&&q.mc&&!answer&&!checked
 check.textContent=checked?(shown?'Try again':'Solution'):!eligible(q)?'Discuss':q.mc?(answer?'Check '+answer:'Check'):'Marking'
 $('assistance').innerHTML=checked||run.mode===2||!eligible(q)?'':`${hint>=1?`<p class="box"><b>1 · ${E(q.sub)}</b><br>${E(hints[q.sk[0]])}</p>`:''}${hint===2?`<p class="box"><b>2 · Approach</b><br>${E(approach(q,d))}</p>`:''}${hint<2?button('hint','Show hint '+(hint+1),'light'):''}`
 $('feedback').innerHTML=checked&&eligible(q)?q.mc?`<p class="box ${r.ok?'good':'bad'}"><b>${r.ok?'Correct':'Review this step'} · ${E(d.key)}</b> · ${hint?'With hints':'Independent attempt'}${!r.ok||hint?' · Retry tomorrow':''}</p>`:`<p>Compare each part with the marking points below. ${r.ok!=null?(r.ok?'Marked correct.':'Saved for retest.'):''}</p>${r.ok!=null?'':button('self','Met all points','light','yes')+button('self','Needs work','light','no')}`:''
 $('solution').innerHTML=shown?solution(q,d):checked?button('solution','View worked solution ↓','wide'):''
}
function solution(q,d){
 let similar=items.find(a=>a.id!==q.id&&eligible(a)&&a.sub===q.sub&&a.s==='HKDSE'&&!run.ids.includes(a.id))||items.find(a=>eligible(a)&&a.t.includes(q.t[0])&&a.sk[0]===q.sk[0]&&!run.ids.includes(a.id)&&(!q.ref||q.ref!==a.ref))
 if(run.path)similar=null
 let content=d.img?`<h3>Worked reasoning</h3><ol>${list(d.steps,v=>`<li>${E(v)}</li>`)}</ol>${blocks([d.conclusion])}<h3>Option review</h3>${list(d.reasons,(s,i)=>`<p class="option ${d.key==='ABCD'[i]?'good':''}"><b>${'ABCD'[i]}</b> ${E(s)}</p>`)}<h3>Exam technique</h3>${blocks([d.tech])}<details><summary>Concept notes</summary>${blocks(d.extra)}</details><details><summary>Try a similar idea</summary>${E(d.quick)}<details><summary>Check</summary>${E(d.model)}</details></details><details><summary>Practise written explanation</summary>${E(d.task)}<details><summary>Model answer</summary>${E(d.written)}</details></details>`:
 d.qs?list(d.ms,(src,i)=>picture(src,'Marking guidance '+(i+1))):
 `${blocks([d.why])}${list(d.lesson||[],([x,v])=>`<h3>${E(x)}</h3>${E(v)}`)}${d.work?.join('')||''}${d.reviews?'<h3>Option review</h3>'+blocks(d.reviews):''}${d.points?'<h3>Marking points</h3>'+blocks(d.points):''}`
 return `<div class="line"><h2>${q.mc?'Solution':'Marking guide'}</h2>${button('zoom','Enlarge +','light','worked')}</div><small>${q.p==='2'?'Tutor summary followed by supplied marking scans':q.legacy?'Archive and tutor commentary':'Wong Sir · Teacher edition'}</small><div id="worked" class="source">${q.review31?`<p><a href="qa.html#${q.id}">Review record · 核對依據 →</a></p>`:""}${q.legacy&&d.note?`<p class="box"><b>Source note</b> ${E(d.note)}</p>`:""}${content}</div>${similar?button('similar','Practise next · '+E(ref(similar)),'wide',similar.id):''}`
}

function score(ok){
 const q=active,s=state(q),now=Date.now(),assisted=hint>0
 if(!eligible(q)||run.answers[q.id]?.ok!=null)return
 const next=RevisionCore.result(s,ok,assisted,now,!q.mc)
 run.answers[q.id]={...run.answers[q.id],ok}
 update(q,next)
 remember();sync()
}
function bank(){
 history.pushState({},'',run.path?pathUrl(focus):location.pathname+'?view=bank');route();scrollTo(0,0)
}
function finish(){
 run.finished=true;put(session,run)
 const completed=run.ids.filter(id=>eligible(by.get(id))&&run.answers[id]?.ok!=null),correct=completed.filter(id=>run.answers[id].ok),redo=run.ids.filter(id=>eligible(by.get(id))&&needs(state(by.get(id))))
 const self=completed.filter(id=>!by.get(id).mc).length
 app.innerHTML=`<section class="card"><small>SET SUMMARY</small><h1>${correct.length} of ${completed.length} assessed correct</h1><p>${self} self-assessed · ${run.ids.length-completed.length} unassessed · ${completed.filter(id=>run.answers[id].hint).length} used hints</p><p>Missed or assisted questions return tomorrow. Pass each scheduled review to move to 3, 7 and 14 days.</p>${setNext()}${button('back',run.path?'Back to practice':'Back to bank','primary')} <a href="revision.html">My revision plan →</a> ${redo.length?button('again','Review '+redo.length):''}<h2>Question review</h2>${list(run.ids,(id,j)=>button('jump',E(ref(by.get(id)))+' · '+(run.answers[id]?.ok==null?'Unassessed':run.answers[id].ok?'Correct':'Retry'),'wide',j))}</section>`
 scrollTo(0,0)
}
function showZoom(id){
 const box=$('blown');box.innerHTML=$(id).innerHTML;box.className='source'
 $('zoom').showModal();zoomScale=Math.max(1.5,Math.min(3.5,850/$('pan').clientWidth));scale();$('pan').scrollTo(0,0)
}
window.addEventListener('resize',()=>{if($('zoom').open)scale()})
function scale(){
 const pan=$('pan'),x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth,y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight
 $('zoomPct').textContent=Math.round(zoomScale*100)+'%'
 $('zoom').querySelector('[data-act=minus]').disabled=zoomScale<=1
 $('zoom').querySelector('[data-act=plus]').disabled=zoomScale>=5
 $('blown').style.width=Math.round($('pan').clientWidth*zoomScale)+'px'
 $('blown').style.fontSize=18*zoomScale+'px'
 pan.scrollTo(x*pan.scrollWidth-pan.clientWidth/2,y*pan.scrollHeight-pan.clientHeight/2)
}
function download(href,name){const a=document.createElement('a');a.href=href;a.download=name;a.click()}
document.addEventListener('input',e=>{
 if(e.target.id==='search'){f.search=e.target.value;more=12;renderList()}
 if(e.target.dataset.note34)return window.Notebook34.writeNote(e.target)
 if(e.target.id==='draft'){draft=e.target.value;remember()}
})
document.addEventListener('change',e=>{
 if(e.target.dataset.field)return changePath(e.target.dataset.field,e.target.value)
 const id=e.target.id;if(!Object.hasOwn(initial,id)||e.target.tagName!=='SELECT')return
 const v=typeof initial[id]==='number'?+e.target.value:e.target.value
 more=12
 if(id==='topic'){
  f={...initial,topic:v,len:f.len,source:f.source};expanded=false;home()
 }else{f[id]=v;renderList()}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b){if(e.target.closest('#question img,#question svg'))showZoom('question');return}
 const act=b.dataset.act,v=b.dataset.v
 switch(act){
 case 'smartStart':smartStart(v);break
 case 'clear32':focus={...entry(),topic:focus.topic,size:focus.size};history.replaceState({},'',pathUrl(focus));smartHome('sub');break
 case 'fit':zoomScale=1;scale();$('pan').scrollTo(0,0);break
 case 'year':f={...initial,source:'HKDSE',year:v,sort:'Paper order',mode:2};home();document.querySelector('.library').scrollIntoView();break
 case 'topic':f={...initial,topic:+v};home();scrollTo(0,0);break
 case 'alltopics':f={...initial,source:f.source};home();scrollTo(0,0);break
 case 'reset':f={...initial,topic:f.topic};more=12;home();break
 case 'remove':f[v]=initial[v];home();break
 case 'src':f.source=v;f.paper=f.year='';more=12;home();break
 case 'retry':f={...initial,topic:f.topic,mode:4,status:'Mistakes'};home();break
 case 'filter':expanded=!expanded;$('filters').hidden=!expanded;break
 case 'route':{
  const i=+v
  f={...initial,topic:f.topic,source:['HKCEE','HKDSE','HKDSE','HKALE','All'][i],level:['','Standard','Challenge','',''][i],mode:[1,2,3,1,4][i],scope:i===3?'ABC':'AB',status:i===4?'Mistakes':''}
  home();document.querySelector('.setup').scrollIntoView();break
 }
 case 'more':more+=20;renderList();break
 case 'csv':download('bank28/coverage.csv','ChemFighter-coverage.csv');break
 case 'reports':{
  const data=items.filter(q=>state(q).flag).map(q=>({id:q.id,reference:ref(q),report:state(q).flag}))
  if(!data.length){tell('No errors flagged on this device.');break}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  download(url,'ChemFighter-flags.json');setTimeout(()=>URL.revokeObjectURL(url),5000);break
 }
 case 'start':if(rows.length)start(rows.slice(0,f.len));break
 case 'resume':if(!active)history.pushState({},'',location.pathname+'?q='+run.ids[run.at]);read(run.at);break
 case 'open':start([by.get(v)]);break
 case 'similar':if(!run.ids.includes(v))run.ids.push(v);read(run.ids.indexOf(v));break
 case 'star':{
  const q=by.get(v),star=!state(q).star;update(q,{star})
  if(active)b.textContent=star?'★ Saved':'☆ Save';else renderList()
  tell(star?'Saved for revision':'Removed from saved items');break
 }
 case 'back':bank();break
 case 'nav':{
  const el=$('numbers')
  el.hidden=!el.hidden
  el.innerHTML=list(run.ids,(id,j)=>{const r=run.answers[id],s=state(by.get(id));return button('jump',(j+1)+(r?.ok==null?(r?.answer?' •':''):r.ok?' ✓':' ×')+(s.star?' ★':''),j===pos?'primary':r?.ok===false?'bad':r?.ok?'good':'',j)})+'<p>• attempted &nbsp; ✓ correct &nbsp; × retry &nbsp; ★ saved</p>';break
 }
 case 'jump':read(+v);break
 case 'prev':if(pos>0)read(pos-1);break
 case 'next':if(pos+1<run.ids.length)read(pos+1);else finish();break
 case 'again':start(run.ids.map(id=>by.get(id)).filter(q=>eligible(q)&&needs(state(q))),4,run.path,'Mistake retest');break
 case 'pick':if(!checked){answer=v;remember();sync()}break
 case 'hint':hint++;update(active,{help:true});remember();sync();break
 case 'check':
  if(checked&&shown){
   run.answers[active.id]={};read(pos);break
  }
  if(checked){shown=true;update(active,{viewed:true});remember();sync();$('solution').scrollIntoView();break}
  checked=true
  if(active.mc&&eligible(active))score(answer===detail.key)
  else{shown=true;update(active,{viewed:true});remember();sync()}
  $('feedback').scrollIntoView({block:'nearest'});break
 case 'self':score(v==='yes');break
 case 'solution':shown=true;update(active,{viewed:true});remember();sync();$('solution').scrollIntoView();break
 case 'flag':{
  const el=$('report');el.hidden=!el.hidden
  el.innerHTML=`<label>What needs checking?<textarea maxlength="500" id="problem">${E(state(active).flag||'')}</textarea></label>${button('record','Save on device','light')} ${button('clear','Remove flag')}<p>Export flagged items from Coverage in the bank.</p>`;break
 }
 case 'clear':case 'record':{
  const flag=act==='clear'?'':$('problem').value.trim()
  if(!flag&&act!=='clear'){tell('Add a short description first.');break}
  update(active,{flag});$('report').hidden=true;document.querySelector('[data-act=flag]').textContent=flag?'Flagged':'Flag error';break
 }
 case 'zoom':showZoom(v);break
 case 'plus':zoomScale=Math.min(5,zoomScale+.5);scale();break
 case 'minus':zoomScale=Math.max(1,zoomScale-.5);scale();break
 case 'close':$('zoom').close();break
 }
})
function route(){
 const id=by.get(new URLSearchParams(location.search).get('q'))?.id
 if(by.has(id)){
  if(!run.ids?.includes(id))run={ids:[id],at:0,mode:1,answers:{}}
  read(run.ids.indexOf(id))
 }else{
  const u=new URLSearchParams(location.search)
  if(u.get('view')==='bank'||u.has('source'))home()
  else{focus=parsePath(u);smartHome()}
 }
}
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 Object.assign(P,RevisionCore.migrate(raw,get(key)))
 run=RevisionCore.restore(get(session),by)||{};route()
})
window.addEventListener('popstate',route);route()
})()

