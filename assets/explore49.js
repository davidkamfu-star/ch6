// Phase 48–49. Selection and navigation only. The original question reader owns assessment.
(function(root){
'use strict'
const C=root.RevisionCore,H=root.Discover49,D=root.HubData46,L=root.Path32
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const each=(a,fn)=>a.map(fn).join(''),uniq=a=>[...new Set(a)],alpha=(a,b)=>a.localeCompare(b,'en',{numeric:true})
const formulas=['','H₂O','Na⁺','Fe','pH','CH₄','NH₃','e⁻','ΔH','Δt','K꜀','OH','Cl','N₂','Ag⁺']
const colors=['','blue','purple','gold','teal','coral','blue','gold','coral','teal','purple','blue','gold','purple','teal']
const icons={search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',paper:'M5 3h10l4 4v14H5zm9 0v6h5M9 12h6m-6 4h4',chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V8',save:'M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4Z',play:'M6 4v16l14-8Z',clock:'M3 11a9 9 0 1 1 1 6M2 5v6h6m4-4v5l3 2',filter:'M3 7h8m4 0h6M3 17h3m4 0h11M11 4h4v6h-4zM6 14h4v6H6z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',check:'M4 12l5 5L20 6',cal:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',target:'M21 11a9 9 0 1 1-8-8m4 9a5 5 0 1 1-5-5m0 5L20 4m-3 3V3l3-2v3h3l-2 3Z'}
const icon=(k,solid=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="${solid?'currentColor':'none'}"><path d="${icons[k]}"/></svg>`
const chip=(k,key,label,v,style='')=>`<button class="x-chip ${style}" data-x="${k}" data-n="${esc(key)}" aria-pressed="${String(key)===String(v)}">${label}</button>`
const btn=(k,label,n='',style='',disabled=false)=>`<button class="${style}" data-x="${k}" data-n="${esc(n)}" ${disabled?'disabled':''}>${label}</button>`
const link=(url,label,style='x-link')=>`<a class="${style}" href="${esc(url)}">${label}</a>`
const field=(k,label,choices,val,style='')=>`<label class="x-field ${style}"><span>${label}</span><select data-choose="${k}">${each(choices,([v,title])=>`<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(title)}</option>`)}</select></label>`
const search=(key,value,hint)=>`<label class="x-search">${icon('search')}<input type="search" maxlength="120" data-text="${key}" aria-label="${hint}" placeholder="${hint}" value="${esc(value)}"></label>`
const tag=(txt,cls='')=>`<span class="x-tag ${cls}">${esc(txt)}</span>`
const symbol=t=>`<span aria-hidden="true" class="x-symbol x-${colors[t]}">${formulas[t]}</span>`
const track=s=>`<span class="x-track"><i style="width:${s.coverage}%"></i></span>`
const ring=s=>`<div class="x-ring" style="--angle:${s.coverage*3.6}deg"><b>${s.coverage}%</b></div>`
const clean=H.clean
const loc=()=>new URLSearchParams(location.search)
const url=query=>'practice.html'+(query?'?'+query:'')
const ref=q=>q.ref?q.ref+(q.part?' · '+q.part:''):q.s+' '+(q.years?'P'+q.p+' · '+q.n:q.y+' · '+q.p+' · Q'+q.n)
function mount({app,items,state,saveStar,launch,inspect,resumable,resumeExam,lesson,get,parsePath,pathUrl}){
 const $=id=>document.getElementById('x-'+id)
 let f,view,focus,group='',term='',limit=15,sets,expand=false,zh
 const lang=(en,cn)=>zh?cn:en
 const tr=k=>zh&&H.names[k]?H.names[k]:k
 const topic=t=>zh?D.cn[t]:D.topics[t]
 const ctx={topics:D.topics,cn:D.cn}
 const level=n=>lang(['','Foundation','Standard','Challenge'][n],['','基礎','標準','挑戰'][n])
 const topicURL=(t,sub='')=>url(L.topicParams({exam:focus.exam,topic:t,sub}).toString())
 const label=t=>lang('Topic ','課題 ')+D.roman[t]
 const qcount=n=>lang(n+(n===1?' question':' questions'),n+' 題')
 const done=s=>s.done+' / '+s.total+lang(' assessed',' 已作答')
 const catalogues=new Map(L.exams.map(exam=>[exam,L.forExam(items,exam)]))
 let pool,data
 function examTabs(){
  const t=focus.topic
  return `<div class="x-exams" role="group" aria-label="${lang('Choose exam','選擇考試')}">${each(L.exams,key=>{
   const {indexed,available}=catalogues.get(key)
   const summary=t?qcount(indexed[t-1].qs.length):lang(available.length+' topics',available.length+' 個課題')
   const query=L.topicParams({...focus,exam:key})
   const target=L.topicParams(parsePath(query))
   if(!t){
    if(group)target.set('group',group)
    if(term)target.set('find',term)
   }
   return `<a href="${esc(url(target.toString()))}" data-for-exam="${key}" class="x-exam x-${key}" ${key===focus.exam?'aria-current="page"':''}><strong>${key}</strong><span>${summary}</span></a>`
  })}</div>`
 }
 function loadTopics(){
  const catalog=catalogues.get(focus.exam)
  pool=catalog.pool
  data=catalog.indexed.map(o=>{
   const t=o.t
   return {...o,search:clean([D.topics[t],D.cn[t],formulas[t],t===4?'酸鹼 酸和鹼 acids bases':t===7?'redox electrolysis 氧化還原':''].join(' '))}
  })
 }
 function unavailable(){
  const t=focus.topic,can=L.exams.filter(key=>catalogues.get(key).indexed[t-1].qs.length)
  app.innerHTML=`<div class="x-head"><h1>${esc(topic(t))}</h1>${link(topicURL(0),lang('All topics','全部課題'))}</div>
   ${examTabs()}<div class="x-panel x-empty x-missing">${icon('book')}<h2>${esc(focus.exam)} · ${lang('No practice questions in the bank for this topic','本題庫尚未收錄此課題的練習題')}</h2>
   ${link(topicURL(0),lang('Browse other ','瀏覽其他 ')+focus.exam+lang(' topics',' 課題'),'x-primary')}
   <div class="x-other">${each(can,key=>link(url('exam='+key+'&topic='+t),esc(topic(t))+' · '+key))}</div></div>`
 }
 const noResults=(k,title)=>`<section class="x-empty x-panel">${icon('search')}<h2>${title}</h2>${btn(k,lang('Clear filters','清除篩選'))}</section>`
 function record(){
  const snap={x49:true,href:location.search,top:Math.max(0,Math.round(scrollY)),limit,expand}
  history.replaceState({...history.state,x49:snap},'')
  return snap
 }
 function persist(search){
  history.replaceState({...history.state,x49:null},'',url(search))
 }
 function jump(snap){
  if(snap&&snap.href===location.search){
   if(+snap.limit>15)limit=Math.min(+snap.limit,items.length+15)
   expand=!!snap.expand
  }
 }
 function goBack(snap){
  if(!snap?.x49||typeof snap.href!=='string'||(snap.href&&!snap.href.startsWith('?'))||new URLSearchParams(snap.href).has('q'))return false
  history.replaceState({x49:snap},'',url(snap.href.slice(1)))
  render()
  return true
 }
 function resume(){
  const set=resumable(focus.exam)
  if(!set||focus.topic&&!set.ids.every(id=>D.by.get(id)?.t.includes(focus.topic)))return ''
  const q=D.by.get(set.ids[set.at])
  return `<div class="x-resume">${icon('clock')}<div><b>${lang('Continue','接續練習')} · ${set.at+1} / ${set.ids.length}</b><span>${esc(ref(q))}</span></div>${btn('resumeExam',lang('Resume','繼續'))}</div>`
 }
 const stat=(s)=>`<div class="x-stat">${ring(s)}<div><b>${done(s)}</b><span>${lang('Accuracy','答對率')}　${s.done?Math.round(100*s.correct/s.done)+'%':'—'}</span></div></div>`
 function overview(){
  const s=L.stats(pool,state),rev=L.route(pool,state,5)
  const nums=data.filter(o=>o.qs.length).map(o=>({...o,s:L.stats(o.qs,state)}))
  const ready=nums.filter(o=>o.s.ready).length
  const tabs=[['',lang('All topics','全部課題')+' '+nums.length],['core',lang('Compulsory','必修')+' '+nums.filter(o=>o.t<=12).length],['elective',lang('Electives','選修')+' '+nums.filter(o=>o.t>12).length],['due',lang('Due now','到期重溫')+' '+ready]]
  const list=nums.filter(o=>group==='due'?o.s.ready:group==='core'?o.t<=12:group==='elective'?o.t>12:true)
  const body=()=>list.map(({t,subs,s,mc,search:index})=>{
   const hit=clean(term),match=!hit||index.includes(hit)||String(t)===hit||D.roman[t].toLowerCase()===hit
   const matches=match?[]:subs.filter(sub=>clean(sub+' '+H.names[sub]).includes(hit))
   if(!match&&!matches.length)return ''
   return `<article class="x-panel x-topic x-${colors[t]}"><a href="${topicURL(t)}" class="x-cardlink"><div class="x-topic-name">${symbol(t)}<div><small>${label(t)}${t>12?' · '+lang('Elective','選修'):''}</small><h3>${esc(topic(t))}</h3></div></div>
    <div class="x-breakdown"><span>${lang('MC','選擇題')} <b>${mc}</b></span><span>${lang('Written','長題目')} <b>${s.total-mc}</b></span></div>
    <div class="x-meter"><span>${done(s)}</span><b>${s.ready?s.ready+lang(' due',' 題到期'):s.done&&!s.coverage?'&lt;1%':s.coverage+'%'}</b></div>${track(s)}</a>
    ${matches.length?`<div class="x-hits">${each(matches,k=>link(topicURL(t,k),esc(tr(k))))}</div>`:''}</article>`
  }).join('')||noResults('clearGrid',group==='due'?lang('No reviews due','暫無到期重溫題目'):lang('No matching topics','找不到相符課題'))
  const launchReview=rev.reviews.slice(0,5)
  if(launchReview.length)sets.today={qs:launchReview,mode:4,title:lang('Due now','到期重溫')}
  const active=resume()
  const task=active?active:launchReview.length?`<div class="x-resume">${icon('target')}<div><b>${lang('Ready for review','到期重溫')}</b><span>${qcount(rev.reviews.length)}</span></div>${btn('launch',lang('Retest','重測'),'today')}</div>`:`<div class="x-resume">${icon('book')}<div><b>${lang('Explore a topic','探索課題')}</b><span>${lang('Start with a short set.','先嘗試一組短練習。')}</span></div>${link(topicURL(rev.suggested.items[0]?.t[0]||nums[0].t),lang('Explore','探索'))}</div>`
  app.innerHTML=`<div class="x-head"><h1>${lang('Topic practice','分課題練習')}</h1>${link(url('source='+focus.exam),icon('cal')+lang('By year','按年份'))}</div>
   ${examTabs()}<section class="x-band"><div class="x-headline"><small>${focus.exam}　/　${lang('Chemistry','化學')}</small><h2>${lang('Your practice progress','你的練習進度')}</h2>${stat(s)}</div>${task}</section>
   <section class="x-toolbar"><div class="x-tabs">${each(tabs,([k,n])=>chip('group',k,n,group))}</div>${search('term',term,lang('Find a topic or subtopic','搜尋課題或分課題'))}</section>
   <div id="x-grid" class="x-grid">${body()}</div>${foot()}`
  $('grid').setAttribute('aria-live','polite')
  app.querySelector('[data-text=term]').oninput=e=>{term=e.target.value;gridURL();$('grid').innerHTML=body()}
 }
 function gridURL(){
  const u=new URLSearchParams({exam:focus.exam})
  if(group)u.set('group',group)
  if(term)u.set('find',term)
  persist(u.toString())
  const switches=app.querySelector('.x-exams')
  if(switches)switches.outerHTML=examTabs()
 }
 function foot(){
  return `<div class="x-foot">${link(url('view=bank&source='+(view==='papers'?f.source:focus.exam)+(focus.topic?'&topic='+focus.topic:'')),lang('Advanced question bank','進階題庫'))}${link('revision.html#notebook',lang('Mistake notebook','錯題簿'))}${link('revision.html#report',lang('Learning report','學習報告'))}${link('qa.html',lang('Sources and coverage','來源與收錄範圍'))}</div>`
 }
 function preview(qs){
  return `<details class="x-preview"><summary>${lang('Preview','預覽')} · ${qcount(qs.length)}</summary>${each(qs,q=>`<p><b>${esc(ref(q))}</b><br>${esc(tr(q.sub))} · ${level(q.l)}</p>`)}</details>`
 }
 function topicView(){
  const t=focus.topic,{topics:base,section,types,pool:qs}=L.select(items,focus),whole=L.stats(base,state),s=L.stats(qs,state),plan=L.route(qs,state,focus.size)
  if(!base.length)return unavailable()
  const sgs=data[t-1].subs,continued=resume()
  const opts=(a,fn)=>uniq(a.flatMap(fn)).sort(alpha).map(k=>[k,tr(k)+' · '+a.filter(q=>[fn(q)].flat().includes(k)).length])
  const subList=opts(base,q=>q.sub),skills=opts(types,q=>q.sk)
  const title=lang('All subtopics','全部分課題'),filterTitle=lang('Question type','題型')
  const formats=[['',lang('All','全部')],['mc',lang('MC','選擇題')],['written',lang('Written','長題目')]]
  const sug=plan.suggested
  const name=sug.kind==='due'?lang('Retest now','到期重測'):sug.kind==='focus'?lang('Focus on ','加強練習 · ')+tr(sug.sub):sug.kind==='next'?sug.source+' · '+lang('Next set','下一組'):lang('Selection complete','已完成本組練習')
  const early=C.unique(plan.later).slice(0,focus.size)
  sets.again={title:lang('Early retry','提前重測'),qs:early,mode:4}
  const repeat=plan.steps.find(step=>step.source===focus.exam).selected
  const recommended=sug.items.length?sug.items:repeat
  sets.next={title:focus.exam+' · '+tr(focus.sub||topic(t)),qs:recommended,mode:sug.kind==='due'?4:1}
  const readyTitle=sug.items.length?name:repeat.length?lang('Repeat practice','再練習一次'):lang('Scheduled for review','已安排重溫')
  const size=lang('Set size','每組題數')
  const toPapers=new URLSearchParams({source:focus.exam,year:'all',topic:String(t)})
  for(const k of ['sub','format','skill'])if(focus[k])toPapers.set(k,focus[k])
  app.innerHTML=`<div class="x-head x-breadcrumb">${link(topicURL(0),icon('grid')+focus.exam+' · '+lang('All topics','全部課題'))}${t<=12?link('revision-notes.html?topic='+t,icon('book')+lang('Topic notes','課題筆記')):''}</div>
  ${examTabs()}<div class="x-band x-topicband"><div class="x-title">${symbol(t)}<div><small>${focus.exam} · ${label(t)} · ${t>12?lang('Elective','選修'):lang('Compulsory','必修')}</small><h1>${esc(topic(t))}</h1></div></div>${stat(whole)}</div>
  ${continued?`<div class="x-existing">${continued}</div>`:''}
  <div class="x-layout"><aside class="x-panel x-subs"><div class="x-head"><h2>${lang('Subtopics','分課題')}</h2>${tag(sgs.length)}</div>
  ${field('sub',lang('Subtopic','分課題'),[['',title+' · '+base.length],...subList],focus.sub,'x-mobile')}
  <div class="x-sublist">${each(['',...sgs],k=>{
    const items=k?base.filter(q=>q.sub===k):base,stats=L.stats(items,state)
    return chip('sub',k,'<span>'+esc(k?tr(k):title)+'</span><b>'+stats.done+'/'+stats.total+'</b>',focus.sub)
  })}</div></aside>
  <div class="x-right"><section class="x-panel x-controls"><div class="x-head"><h2>${esc(focus.sub?tr(focus.sub):lang('Choose your practice','選擇練習'))}</h2>${btn('clearPath',lang('Reset','重設'),'','x-plain')}</div>
  <div class="x-row"><div class="x-choice"><span>${filterTitle}</span><div>${each(formats,([k,n])=>chip('format',k,n,focus.format,!k||section.some(q=>q.mc===(k==='mc'))?'':'x-unavailable'))}</div></div>
  <div class="x-choice"><span>${size}</span><div>${each([3,5,10],n=>chip('size',n,n,focus.size))}</div></div></div>
  ${field('skill',lang('Skill','技巧'),[['',lang('All skills','全部技巧')],...skills],focus.skill)}
  <div class="x-tip">${done(s)} · ${lang('MC','選擇題')} ${qs.filter(q=>q.mc).length} · ${lang('Written','長題目')} ${qs.filter(q=>!q.mc).length}${s.mastery==null?'':' · '+lang('MC mastery','選擇題掌握率')+' '+s.mastery+'%'}</div></section>
  <section class="x-panel x-next"><div class="x-head"><div><small>${lang('Recommended','建議練習')}</small><h2>${esc(readyTitle)}</h2></div>
  ${recommended.length?btn('launch',icon('play',true)+lang('Start ','開始 ')+qcount(recommended.length),'next','x-primary'):''}</div>
  ${recommended.length?preview(recommended):''}
  ${early.length?`<div class="x-early"><span>${lang('Next review','下次重溫')} · ${new Date(state(early[0]).due).toLocaleDateString(zh?'zh-HK':'en-GB',{month:'short',day:'numeric',timeZone:'Asia/Hong_Kong'})}</span>${btn('launch',lang('Retry early','提前重測'),'again','x-plain')}</div>`:''}</section>
  <details class="x-panel x-lesson"><summary>${lang('Key concepts and worked example','核心概念與例題（英文）')}</summary>${lesson(t).replace(/<details class="sequence"[\s\S]*$/,'</aside>')}</details>
  <details class="x-panel x-lesson"><summary>${lang('How progress works','進度計算方法')}</summary><p>${lang('Each topic counts all assessed items. Written work is self-marked. MC mastery counts correct independent answers with no pending review, out of attempted MC items. A question tagged with multiple topics shares one progress record. Practice sets use each reference once.','題目作答後計入進度，長題目由學生自評。選擇題掌握率按已作答選擇題中，獨立答對且無待重溫紀錄的比例計算。同一題即使列在多個課題，亦只計一次進度。每組練習只抽取同一題號一次。')}</p><p>${lang('Missed or assisted items return after 1 day. Pass on schedule to move through 3, 7 and 14 days. An early pass keeps the existing date.','答錯或曾使用提示的題目會在一天後重溫。依期答對後，重溫間距為 3、7、14 天。提前答對會保留原定日期。')}</p></details>
  <div class="x-head x-question-head"><h2>${focus.exam} · ${lang('Questions','試題')}</h2>${link(url(toPapers.toString()),icon('cal')+lang('By year','按年份'))}</div>
  <div id="x-total" role="status"></div><div id="x-rows" class="x-panel"></div>
  </div></div>${foot()}`
  f=H.parse(items,toPapers)
  drawRows()
  for(const b of app.querySelectorAll('.x-unavailable'))b.disabled=true
  const selected=app.querySelector('.x-sublist [aria-pressed=true]')
  if(selected)selected.parentElement.scrollTop=Math.max(0,selected.offsetTop-80)
 }
 const paper=p=>p==='?'?lang('Unverified','待核對'):lang('Paper '+p,'卷'+({'1A':'一甲','1B':'一乙','2':'二','I':'一','II':'二'})[p])
 const sourceLabel=k=>k==='Legacy'?'CE + AL':k
 function saved(){
  const a=get('cf47-saved',[])
  ctx.saved=new Set(Array.isArray(a)?a.filter(v=>typeof v==='string'&&v.startsWith('practice.html?q=')).map(v=>v.split('=')[1]):[])
 }
 function status(q){
  const r=state(q)
  if(!C.eligible(q))return tag(lang('Discussion only','只供討論'),'x-gold')
  if(r.due&&r.due<=Date.now())return tag(lang('Due now','到期重溫'),'x-coral')
  if(r.ok===false)return tag(lang('Retry','重做'),'x-coral')
  if(r.ok)return tag(lang('Correct','答對'),'x-teal')
  if(r.seen)return tag(lang('Opened','已開啟'))
  return ''
 }
 function past(){
  const source=H.exams(items,f.source),years=H.years(source),annual=source.filter(q=>H.ofYear(q,f.year==='all'?'':f.year))
  const papers=uniq(annual.map(q=>q.p)).sort((a,b)=>a==='?'?1:b==='?'?-1:alpha(a,b))
  const src=f.source,avail=H.papers.filter(k=>k!=='Legacy'||src==='Legacy')
  const byPaper=annual.filter(q=>!f.paper||q.p===f.paper)
  const topicOptions=data.filter(({t})=>f.topic===t||byPaper.some(q=>q.t.includes(t)))
  const subOptions=uniq(byPaper.filter(q=>!f.topic||q.t.includes(f.topic)).map(q=>q.sub).concat(f.sub||[])).sort(alpha)
  const yearName=lang('Year','年份'),all=lang('All','全部')
  const labelYear=y=>y==='all'?lang('All years','全部年份'):y
  const allYears=[['all',labelYear('all')],...years.map(y=>[y,y])]
  const yearField=field('year',yearName,allYears,f.year,'x-year-mobile')
  const backToTopic=new URLSearchParams({exam:src==='Legacy'?'HKCEE':src})
  if(f.topic){
   backToTopic.set('topic',f.topic)
   for(const key of ['sub','skill','format'])if(f[key])backToTopic.set(key,f[key])
  }
  const activeFilters=['topic','sub','format','skill','level','status'].filter(k=>f[k]).length
  const selected=[['',lang('All papers','全部試卷')],...papers.map(k=>[k,paper(k)])]
  const sels=(key,name,pairs,empty=all)=>field(key,name,[['',empty],...pairs],f[key])
  const statusList=[['new',lang('Unanswered','未作答')],['done',lang('Assessed','已作答')],['retry',lang('Needs review','待重溫')],['due',lang('Due now','已到期')],['saved',lang('Saved','已收藏')],['review',lang('Discussion only','只供討論')]]
  const scope=src==='HKDSE'?lang('Paper 1A lists 36 questions per year. Paper 1B contains selected sets and extracts. Paper 2 covers 2026 A and C only.','卷一甲每年 36 個題位。卷一乙收錄選題及節錄題組。卷二只收錄 2026 年 A 及 C 部分。'):lang('Selected archive questions. Original paper numbers are preserved. Repeated references count once per practice set.','會考及高考選題按原卷編號排列。同一試題在一組練習中只計一次。')
  app.innerHTML=`<div class="x-head"><h1>${lang('Past papers','歷屆試題')}</h1>${link(url(backToTopic.toString()),icon('grid')+lang('By topic','按課題'))}</div>
  <div class="x-head x-sources"><div class="x-tabs">${each(avail,k=>chip('source',k,sourceLabel(k),src))}</div>${yearField}
  ${link(url('view=bank&source='+src+(f.topic?'&topic='+f.topic:'')),icon('filter')+lang('Advanced bank','進階題庫'),'x-link x-advanced')}</div>
  <div class="x-paper-layout"><aside class="x-panel x-years"><h2>${icon('cal')}${yearName}</h2><div class="x-yearlist">${each(allYears,([k,name])=>{
    const list=k==='all'?source:source.filter(q=>H.ofYear(q,k))
    return chip('year',k,'<span>'+name+'</span><b>'+list.length+'</b>',f.year)
  })}</div></aside>
  <div class="x-right"><div class="x-paperband"><div class="x-head"><h2>${sourceLabel(src)}　${labelYear(f.year)}</h2>${icon('paper')}</div><p>${scope}</p>
  <div class="x-tabs">${each(selected,([k,n])=>chip('paper',k,n+' <b>'+annual.filter(q=>!k||q.p===k).length+'</b>',f.paper))}</div></div>
  <section class="x-panel x-filters"><div class="x-head">${search('query',f.query,lang('Topic or Q no.','課題或題號'))}
  <button data-x="expand" aria-expanded="${expand}">${icon('filter')}${lang('Filters','篩選')}${activeFilters?' ('+activeFilters+')':''}</button>${btn('clearPapers',lang('Reset','重設'),'','x-plain')}</div>
  <div class="x-fields" id="x-advanced" ${expand?'':'hidden'}>
  ${sels('topic',lang('Topic','課題'),topicOptions.map(({t})=>[t,D.roman[t]+' · '+topic(t)]),lang('All topics','全部課題'))}
  ${sels('sub',lang('Subtopic','分課題'),subOptions.map(v=>[v,tr(v)]))}
  ${sels('format',lang('Question type','題型'),[['mc',lang('Multiple choice','選擇題')],['written',lang('Written','長題目')]])}
  ${sels('skill',lang('Skill','技巧'),uniq(items.flatMap(q=>q.sk)).sort(alpha).map(k=>[k,tr(k)]))}
  ${sels('level',lang('Difficulty','難度'),[1,2,3].map(n=>[n,level(n)]))}
  ${sels('status',lang('My progress','作答狀態'),statusList)}</div>
  <div class="x-applied">${each(['topic','sub','format','skill','level','status'].filter(k=>f[k]),k=>btn('remove',esc(({topic:topic(f.topic),sub:tr(f.sub),format:f.format==='mc'?lang('MC','選擇題'):lang('Written','長題目'),level:level(f.level),skill:tr(f.skill),status:statusList.find(a=>a[0]===f.status)?.[1]})[k])+' ×',k,'x-token'))}</div>
  <div class="x-selection"><div class="x-sort">${field('order',lang('Order','排序'),[['',lang('Paper order','原卷次序')],['easy',lang('Easiest first','基礎題優先')],['hard',lang('Hardest first','挑戰題優先')],['rate',lang('Lowest answer rate','低答對率優先')],['recent',lang('Newest first','最新年份優先')],['old',lang('Oldest first','最早年份優先')]],f.order)}
  ${field('count',lang('Set size','題數'),[3,5,10,20,'all'].map(v=>[v,v==='all'?all:v]),f.count)}</div>
  <button class="x-primary" id="x-start" data-x="launch" data-n="exam"></button></div></section>
  <div id="x-total" role="status"></div><div id="x-rows" class="x-panel"></div></div></div>${foot()}`
  const yearItem=app.querySelector('.x-yearlist [aria-pressed=true]')
  if(yearItem)yearItem.parentElement.scrollTop=Math.max(0,yearItem.offsetTop-95)
  app.querySelector('[data-text=query]').oninput=e=>{f.query=e.target.value;limit=15;persist(H.params(f));drawRows()}
  drawRows()
 }
 function drawRows(){
  saved()
  const {results,scored}=H.filter(items,f,state,ctx)
  const byTopic=view==='topic'
  if(byTopic)results.sort((a,b)=>alpha(a.sub,b.sub)||Number(b.mc)-Number(a.mc))
  const take=f.count==='all'?scored.length:+f.count
  const qs=scored.slice(0,take)
  sets.exam={title:sourceLabel(f.source)+(f.year==='all'?'':' '+f.year)+(f.paper?' · '+paper(f.paper):''),qs,mode:2}
  if(!byTopic)$('start').disabled=!qs.length
  if(!byTopic)$('start').innerHTML=icon('play',true)+(qs.length?lang('Start ','開始 ')+qcount(qs.length):lang('No scored items','無計分題目'))
  const tracked=results.filter(C.eligible).length
  const countsText=[lang(tracked+' for progress','可計入進度 '+tracked+' 項')]
  if(tracked!==scored.length)countsText.push(lang(scored.length+' distinct references for practice','按題號去重後可抽取 '+scored.length+' 項'))
  if(results.length>tracked)countsText.push(lang((results.length-tracked)+' for discussion only','另有 '+(results.length-tracked)+' 項只供討論'))
  $('total').textContent=results.length===scored.length
   ?lang(results.length+' results · '+scored.length+' eligible',results.length+' 項結果 · '+scored.length+' 項可計分')
   :countsText.join(' · ')
  const rows=results.slice(0,limit)
  const setsByRef=new Map()
  for(const entry of results)if(entry.p==='1B'){
   const key=H.reference(entry,f.year==='all'?entry.y:f.year)
   if(!setsByRef.has(key))setsByRef.set(key,[])
   setsByRef.get(key).push(entry.id)
  }
  const summary=q=>{
   const y=f.year==='all'?'':f.year
   const id=q.years?H.reference(q,y||q.y).replace(/^\d{4}\s+/,'').replace(/Q\*/,'Q').replace(/\*$/,''):q.n==='?'?'—':'Q'+q.n
   const name=zh?tr(q.sub):q.f.replace(/^(S\d+|Extension)\s*-\s*/,'')
   const title=f.source==='HKDSE'?((y||q.y)+' · '+paper(q.p)):ref(q)
   const variants=q.p==='1B'&&setsByRef.get(H.reference(q,y||q.y))
   const extract=variants?.length>1?lang(' · Extract ',' · 節錄 ')+(variants.indexOf(q.id)+1)+'/'+variants.length:''
   const r=state(q)
   return `<article class="x-q"><button class="x-open" data-x="inspect" data-n="${esc(q.id)}">
   <span class="x-index">${esc(id)}</span><span class="x-copy"><small>${esc(title+extract)}${q.m?'　'+q.m+lang(q.m===1?' mark':' marks',' 分'):''}</small>
   <strong>${esc(name)}</strong><span class="x-muted">${esc(topic(f.topic||q.t[0]))} · ${q.mc?lang('MC','選擇題'):lang('Written','長題目')}${q.n.includes(' + ')?' · '+esc(q.n):''}</span>
   <span class="x-tags">${tag(level(q.l))}${q.r!=null?tag(q.r+lang('% candidates correct','% 考生答對'),'x-blue'):''}${q.legacy?tag(lang('Match ','課程配對 ')+q.a):''}${status(q)}</span></span></button>
   <button class="x-save" data-x="star" data-n="${esc(q.id)}" aria-pressed="${!!r.star}" aria-label="${esc((r.star?lang('Unstar ','取消星號 '):lang('Star ','加上星號 '))+ref(q))}">${icon('save',!!r.star)}</button></article>`
  }
  const counts=new Map()
  for(const q of results)counts.set(q.sub,(counts.get(q.sub)||0)+1)
  const rowsHtml=each(rows,(q,i)=>{
   const section=byTopic&&q.sub!==rows[i-1]?.sub?`<div class="x-group-title"><strong>${esc(tr(q.sub))}</strong><span>${counts.get(q.sub)}</span></div>`:''
   return section+summary(q)
  })
  $('rows').innerHTML=rowsHtml?rowsHtml+(limit<results.length?btn('more',lang('Show more','顯示更多')+' · '+rows.length+' / '+results.length,'','x-more'):''):noResults('clearPapers',lang('No matches in this paper','本卷沒有相符試題'))
 }
 function change(k,v){
  if(view==='topics'){
   if(k==='clearGrid'){group='';term=''}else group=v
   gridURL();overview();return
  }
  if(view==='topic'){
   const u=new URLSearchParams(pathUrl(focus).split('?')[1]||'')
   if(k==='clearPath'){for(const field of ['sub','format','skill','size'])u.delete(field)}
   else{
    if(v)u.set(k,v);else u.delete(k)
    if(k==='sub'){u.delete('format');u.delete('skill')}
    if(k==='format')u.delete('skill')
   }
   focus=parsePath(u);limit=15
   history.replaceState({},'',pathUrl(focus));topicView();return
  }
  if(k==='remove'){k=v;v=''}
  if(k==='source'){
   const opt=new URLSearchParams({source:v})
   if(f.topic&&catalogues.get(v)?.indexed[f.topic-1]?.qs.length){
    const kept=parsePath(new URLSearchParams({exam:v,topic:f.topic,sub:f.sub,format:f.format,skill:f.skill}))
    opt.set('year','all')
    for(const field of ['topic','sub','format','skill'])if(kept[field])opt.set(field,kept[field])
   }
   f=H.parse(items,opt);expand=!!f.topic
  }else if(k==='clearPapers'){
   f=H.parse(items,new URLSearchParams({source:f.source,year:f.year,paper:f.paper}));expand=false
  }else{
   f[k]=k==='topic'?+v:v
   if(k==='year'||k==='paper'){
    const next=H.exams(items,f.source).filter(q=>H.ofYear(q,f.year==='all'?'':f.year))
    if(k==='year'&&!next.some(q=>q.p===f.paper))f.paper=''
    if(k==='paper'&&f.format&&!next.some(q=>(!f.paper||f.paper===q.p)&&q.mc===(f.format==='mc')))f.format=''
   }
   if(k==='topic')f.sub=''
  }
  limit=15;persist(H.params(f))
  if(['order','count'].includes(k))drawRows()
  else past()
 }
 function render(){
  const u=loc()
  zh=get('cf47-lang','en')==='zh'
  sets={};limit=15;expand=false
  focus=parsePath(u)
  view=u.has('source')?'papers':focus.topic?'topic':'topics'
  loadTopics()
  if(view==='topic')jump(history.state?.x49)
  document.title=(view==='papers'?lang('Past papers','歷屆試題'):focus.exam+' · '+(focus.topic?topic(focus.topic):lang('Topic practice','分課題練習')))+' · ChemFighter'
  app.className='explore49';app.lang=zh?'zh-Hant-HK':'en'
  if(view==='papers'){
   f=H.parse(items,u)
   expand=!!(f.topic||f.sub||f.format||f.level||f.status||f.skill)
   jump(history.state?.x49)
   past()
  }else if(view==='topic')topicView()
  else{
   group=['core','elective','due'].includes(u.get('group'))?u.get('group'):''
   term=(u.get('find')||'').slice(0,120);overview()
  }
  const snap=history.state?.x49
  if(snap?.href===location.search&&Number.isFinite(snap.top))window.scrollTo({top:snap.top,behavior:'instant'})
 }

 function opened(){return app.classList.contains('explore49')}
 app.addEventListener('click',e=>{
  const el=e.target.closest('[data-x]')
  if(!opened())return
  if(!el){
   if(e.target.closest('a'))record()
   return
  }
  const k=el.dataset.x,n=el.dataset.n
  if(k==='resumeExam'){resumeExam(focus.exam,record());return}
  if(k==='launch'){
   const set=sets[n]
   if(set?.qs.length)launch(set,view==='papers'?null:focus,record())
   return
  }
  if(k==='inspect'){inspect(n,record());return}
  if(k==='expand'){
   expand=!expand;$('advanced').hidden=!expand;el.setAttribute('aria-expanded',String(expand));return
  }
  if(k==='more'){limit+=15;drawRows();return}
  if(k==='star'){
   const q=D.by.get(n)
   saveStar(q,!state(q).star)
   drawRows();return
  }
  change(k,n)
 })
 app.addEventListener('change',e=>{if(opened()&&e.target.dataset.choose)change(e.target.dataset.choose,e.target.value)})
 const relabel=()=>{if(opened()&&zh!==(get('cf47-lang','en')==='zh')){record();render()}}
 window.addEventListener('hub47-language',relabel)
 window.addEventListener('storage',e=>{if(e.key==='cf47-lang')relabel()})
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 return {render,opened,goBack,record}
}
root.Explore49={mount}
})(window)
