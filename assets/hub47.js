(()=>{
'use strict'
if(!document.body)return
const D=window.HubData46,$=id=>document.getElementById('cf-'+id),main=$('home')
const page=location.pathname.split('/').pop()||'index.html'
const get=(k,d={})=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const list=(arr,fn)=>arr.map(fn).join('')
const symbols={
 home:'M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 pen:'M14 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M9 15l1-4 9-9 3 3-9 9Z',
 copy:'M7 3h10l4 4v12q0 1-1 1H8q-1 0-1-1ZM16 3v5h5M3 7v14q0 1 1 1h11M11 12h6m-6 4h4',
 clock:'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 9v4l3 2M10 2h4M19 6l2-2',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
 chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V8',
 save:'M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4Z',
 recent:'M3 11a9 9 0 1 1 1 6M2 5v6h6m4-4v5l3 2',
 more:'M4 11h1v1H4zm8 0h1v1h-1zm8 0h1v1h-1z',
 note:'M6 3h13a1 1 0 0 1 1 1v16q0 1-1 1H6q-1 0-1-1V4q0-1 1-1ZM3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h4',
 school:'M2 9 12 4l10 5-10 5ZM6 11v6q6 4 12 0v-6m4-2v7',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
 menu:'M3 5h18M3 12h18M3 19h18', panel:'M3 4h18v16H3zM9 4v16',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 x:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',
 play:'M6 4v16l14-8Z',edit:'m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
 target:'M21 11a9 9 0 1 1-8-8m4 9a5 5 0 1 1-5-5m0 5L20 4m-3 3V3l3-2v3h3l-2 3Z',
 lab:'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.2',
 folder:'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 swap:'M3 7h16l-4-4m6 14H5l4 4'
}
const icon=(k,size=21,fill='none')=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[k]}"/></svg>`
const logo=`<svg width="36" height="39" viewBox="0 0 38 41" aria-hidden="true"><path d="M12 5h12m-9 1v10L4 33q-1.5 4 4 4h20q6 0 4-4L21 16V6" fill="#fff" stroke="#2358ea" stroke-linecap="round" stroke-width="3.5"/><path d="M13 23q4-2 11 1l6 10H7z" fill="#2358ea"/><circle cx="17" cy="28" r="1.8" fill="white"/><circle cx="22" cy="31" r="1" fill="white"/><path d="m31 6 1.9 4.5L37 12l-4.1 1.5L31 18l-1.9-4.5L25 12l4.1-1.5Z" fill="#ffb322"/><circle cx="8" cy="15" r="2.2" fill="#43bafc"/></svg>`
const brand=`<a class="cf-brand" href="index.html">${logo}<span>Chem<span>Fighter</span></span></a>`
let zh,teacher,goal,name,model,mode='',results=[],meta,lastVisit='',searchTimer
const l=(en,hk)=>zh?hk:en
const topic=t=>zh?D.cn[t]:D.topics[t]
const ref=q=>q.ref?q.ref+(q.part?' · '+q.part:''):q.s+' '+(q.years?'P'+q.p+' · '+q.n:q.y+' · '+q.p+' · Q'+q.n)
function prefs(){
 zh=get('cf47-lang','en')==='zh'
 teacher=get('cf47-role','student')==='teacher'
 name=String(get('cf47-name','')).slice(0,24)
 goal=Math.max(1,Math.min(500,parseInt(get('cf47-goal',25))||25))
}
const topicExams=['HKDSE','HKCEE','HKALE']
const links={
 dseByTopic:['pen','HKDSE by topic','HKDSE 分課題','practice.html?exam=HKDSE'],
 ceByTopic:['pen','HKCEE by topic','HKCEE 分課題','practice.html?exam=HKCEE'],
 alByTopic:['pen','HKALE by topic','HKALE 分課題','practice.html?exam=HKALE'],
 home:['home','Home','首頁','index.html'],learn:['book','Learn','課題筆記','revision-notes.html'],practice:['pen','Practise','分課題練習','practice.html'],
 past:['copy','Past papers','歷屆試題','practice.html?source=HKDSE'],mock:['clock','Mock exam','模擬考試','revision.html#papers'],
 world:['world','Chemistry World','化學世界','world-map.html'],progress:['chart','My progress','學習進度','revision.html#report'],
 notebook:['note','Mistake notebook','錯題簿','revision.html#notebook'],saved:['save','Saved','我的收藏','@saved'],recent:['recent','Recent','最近瀏覽','@recent'],
 tools:['grid','All tools','所有工具','@tools'],more:['menu','More','更多','@more'],plan:['calendar','Revision plan','溫習計劃','revision.html#plan'],
 exam:['target','Exam prep','考前訓練','revision.html#exam'],coach:['target','Revision coach','溫習指導','mistakes.html#revisionCoach'],
 assignments:['note','Assignments','功課管理','revision.html#assignments'],class:['school','My class','班別管理','revision.html#class'],
 teacher:['pen','Build a worksheet','自訂工作紙','revision.html#teacher'],papers:['copy','Paper generator','試卷生成','revision.html#papers'],
 worksheets:['folder','Reviewed worksheets','已核對工作紙','revision.html#teacher31'],
 archive:['folder','HKCEE & HKALE','會考及高考試題','practice.html?source=Legacy'],ce:['copy','HKCEE','會考','practice.html?source=HKCEE'],al:['copy','HKALE','高考','practice.html?source=HKALE'],
 bank:['search','Question bank','搜尋題庫','practice.html?view=bank'],daily:['target','Daily question','每日一題','classic.html#dailyQuestion'],
 lab:['lab','Experiment lab','實驗室','experiment-lab.html'],games:['world','3D labs','立體實驗室','3d-games.html'],companions:['world','Companions','化學夥伴','pets.html'],
 classic:['home','Original hub','原版首頁','classic.html'],alltopics:['book','Topic readers','分課題題庫','@topics'],help:['help','Quick guide','使用指南','@help'],
 profile:['user','Preferences','個人設定','@profile'],qa:['check','Question checks','試題核對','qa.html'],math:['grid','Maths Hub','數學平台','math-bank/'],
 session:['clock','Current session','進行中的練習','revision.html#session'],revision:['calendar','Smart revision','智能溫習','revision.html']
}
const labels={search:['Search','搜尋'],topics:['Topic readers','分課題題庫'],goal:['Weekly goal','每週目標']}
const label=k=>links[k]?l(links[k][1],links[k][2]):l(...labels[k])
const path=k=>links[k][3]
const link=(url,body,cls='',extra='')=>url[0]==='@'?`<button type="button" class="${cls}" data-cf="${url.slice(1)}" ${extra}>${body}</button>`:`<a class="${cls}" href="${esc(url)}" ${extra}>${body}</a>`
const button=(k,body,cls,alt)=>link('@'+k,body,cls,alt?`aria-label="${esc(alt)}" title="${esc(alt)}"`:'')
const practice=t=>'practice.html?topic='+t, notes=t=>'revision-notes.html?topic='+t, question=q=>'practice.html?q='+q.id
const shortcuts=()=>teacher?['papers','teacher','class','assignments','past','progress']:['learn','practice','past','mock','world','progress']
const menu=()=>teacher?['home','class','assignments','teacher','papers','past','practice']:['home',...shortcuts()]
function here(){
 const u=new URLSearchParams(location.search),h=location.hash.slice(1).split('=')[0]
 if(page==='practice.html')return u.get('view')==='bank'?'bank':u.has('source')?'past':'practice'
 if(page==='revision-notes.html')return 'learn'
 if(page==='mistakes.html')return 'coach'
 if(page==='revision.html')return h==='papers'&&!teacher?'mock':h==='report'?'progress':Object.hasOwn(links,h)?h:'revision'
 return 'home'
}
function current(){
 const key=here(),u=new URLSearchParams(location.search),q=D.by.get(u.get('q')),t=Number(u.get('topic'))
 if(q&&page==='practice.html')return {url:question(q),text:ref(q),sub:topic(q.t[0]),i:'pen'}
 if(key==='practice'&&topicExams.includes(u.get('exam')))return destination('practice.html?'+u.toString())||entry('practice')
 if(key==='practice'&&t&&u.has('sub'))return destination('practice.html?'+u.toString())||entry('practice')
 if((key==='learn'||key==='practice')&&D.topics[t]&&t)return {url:key==='learn'?notes(t):practice(t),text:topic(t),sub:label(key),i:links[key][0]}
 if(key==='past'&&u.has('year'))return destination('practice.html?'+u.toString())||entry('past')
 if(key==='past'&&['HKCEE','HKALE','Legacy'].includes(u.get('source')))return entry(({HKCEE:'ce',HKALE:'al',Legacy:'archive'})[u.get('source')])
 return entry(key)
}
function entry(k){return {url:path(k),text:label(k),i:links[k][0]}}
function navItem(k,sel=here(),compact=false){
 const short={papers:l('Papers','出卷'),assignments:l('Tasks','功課'),class:l('Class','班別'),practice:l('Practise','練習'),mock:l('Mock exam','模擬試'),learn:l('Learn','筆記')}
 return link(path(k),icon(links[k][0])+'<span>'+(compact&&short[k]||label(k))+'</span>','cf-item',k===sel?'aria-current="page"':'')
}
function icons(keys,sel){return list(keys,k=>navItem(k,sel))}
function destination(url){
 for(const k in links)if(path(k)===url)return entry(k)
 if(typeof url!=='string')return
 const m=url.match(/^practice\.html\?q=([\w-]+)$/),q=m&&D.by.get(m[1])
 if(q)return {url,text:ref(q),sub:topic(q.t[0]),i:'pen'}
 if(url.startsWith('practice.html?')&&url.length<1600){
  const u=new URLSearchParams(url.split('?')[1]),src=u.get('source'),t=+u.get('topic')
  const exam=u.get('exam')
  if(topicExams.includes(exam)&&(!t||D.topics[t])){
   const sub=u.get('sub'),hint=zh?window.Discover49?.names?.[sub]||sub:sub
   return {url,text:exam+' · '+(t?topic(t):label('practice')),sub:[hint,u.get('skill'),u.get('format')].filter(Boolean).join(' · '),i:'pen'}
  }
  if(['HKDSE','HKCEE','HKALE','Legacy'].includes(src)&&u.has('year')){
   const y=u.get('year')==='all'?l('All years','全部年份'):u.get('year')
   return {url,text:[src,y,u.get('paper')].filter(Boolean).join(' · '),sub:[t?topic(t):label('past'),u.get('sub'),u.get('query')].filter(Boolean).join(' · '),i:'copy'}
  }
  if(t&&D.topics[t]&&u.has('sub'))return {url,text:topic(t),sub:u.get('sub'),i:'pen'}
 }
 const reader=D.original.findIndex(([file])=>url.startsWith(file+'?q='))
 if(reader>=0&&/^\d+$/.test(url.split('?q=')[1]))return {url,text:topic(reader+1),sub:label('alltopics')+' · Q'+url.split('?q=')[1],i:'book'}
 const t=url.match(/^(revision-notes|practice)\.html\?topic=(\d+)$/)
 if(t&&D.topics[+t[2]])return {url,text:topic(+t[2]),sub:label(t[1]==='practice'?'practice':'learn'),i:t[1]==='practice'?'pen':'book'}
}
function readList(k){const a=get('cf47-'+k,[]);return Array.isArray(a)?a.filter(x=>typeof x==='string'&&x[0]!=='@'&&destination(x)):[]}
function remember(url){
 if(!destination(url)||lastVisit===url)return
 lastVisit=url
 save('cf47-recent',[url,...readList('recent').filter(x=>x!==url)].slice(0,20))
 if(url.startsWith('practice.html?q='))save('cf47-last','practice')
 if(url===path('session'))save('cf47-last','session')
}
function tileArt(k){
 const shapes={
 learn:['#68b7ff','#245afa',`<path d="M5 12q13-4 23 2 10-6 23-2v33q-12-2-23 3-11-5-23-3Z" fill="#183aca"/><path d="M8 9q11-3 20 3 9-6 20-3v32q-11-2-20 4-9-6-20-4Z"/><path d="M28 12v33m-15-27 10 2m-10 5 10 2m10-7 10-2m-10 9 10-2" stroke="white" stroke-opacity=".83" stroke-width="2.2"/>`],
 practice:['#60e1bd','#009d84',`<g transform="rotate(-7 24 28)"><rect x="9" y="7" width="32" height="42" rx="6"/><path d="M15 18h17m-17 6h12m-12 6h8" stroke="#eafff7" stroke-width="2.8"/></g><g transform="rotate(35 38 29)"><rect x="34" y="9" width="9" height="33" rx="3" fill="#ffb32c"/><path fill="#ffeba0" d="M34 41h9l-4.5 9Z"/><path stroke="white" stroke-width="2" d="M35 16h7"/></g>`],
 past:['#ffcf54','#f48916',`<rect x="9" y="8" width="29" height="38" rx="4" transform="rotate(-12 24 26)" fill="#ffb42e"/><rect x="17" y="6" width="30" height="40" rx="4" transform="rotate(6 32 26)" fill="#fff1c9"/><path d="M5 23q0-3 4-3h17l4 4h18q4 0 3 4l-4 16q-1 4-5 4H12q-4 0-4-4Z"/><path d="M16 32h13" stroke="white" stroke-width="2.8"/>`],
 mock:['#bf95ff','#7848f6',`<path d="M23 6h10M28 7v6M13 17l-4-4m34 4 4-4" stroke="#693bd4" stroke-width="5"/><circle cx="28" cy="30" r="20"/><circle cx="28" cy="30" r="14.6" fill="white"/><path d="M28 20v10l7 4" stroke="#8558f4" stroke-width="3.6" fill="none"/><circle cx="28" cy="30" r="2.6" fill="#8655fb"/>`],
 world:['#6ae9ff','#1888ec',`<circle cx="28" cy="28" r="21"/><path fill="#2cc98a" d="M9 19q5-10 18-12l9 2-4 6-7 1-1 5-6-1-3 7-5-1Zm8 9 7-3 7 7-4 5-2 8-5-5v-6Zm23-13 6 2q6 10 0 22l-6-4-4-7 5-5Z"/><path d="M9 26Q-9 46 30 35q25-8 21-16l-4-1" stroke="#ffbc2b" stroke-width="3.3" fill="none"/><circle cx="45" cy="28" r="3.5" fill="#ffe68d"/>`],
 progress:['#ff9980','#fe5c49',`<rect x="8" y="32" width="10" height="16" rx="3" fill="#ffb990"/><rect x="23" y="23" width="10" height="25" rx="3" fill="#ff8966"/><rect x="38" y="11" width="10" height="37" rx="3"/><path d="M9 23 21 12l6 2 5-6" stroke="#fd7149" stroke-width="3.6" fill="none"/>`]
 }
 const [a,b,s]=shapes[({papers:'past',teacher:'practice',class:'learn',assignments:'mock'})[k]||k]
 return `<svg width="52" height="52" viewBox="0 0 56 56" aria-hidden="true"><defs><linearGradient id="cf-${k}" x2=".4" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g fill="url(#cf-${k})" stroke-linecap="round" stroke-linejoin="round">${s}</g></svg>`
}
const role=()=>button('role',icon('school',19)+'<span>'+l('Student','學生')+'</span>','cf-mode '+(!teacher?'is-on':''),'')+button('teach',icon('user',18)+'<span>'+l('Teacher','教師')+'</span>','cf-mode '+(teacher?'is-on':''),'')
function shell(){
 const sel=here(),info=current(),reading=!main&&!!document.querySelector('#app .bar,#desk .examTop'),saved=readList('saved').includes(info.url)
 const toggle=button('pin',icon('save',20,saved?'currentColor':'none'),'cf-round',saved?l('Remove from saved','取消收藏'):l('Save this page','收藏本頁'))
 const bar=teacher?['home','class','papers','assignments','more']:['home','learn','practice','mock','more']
 $('shell').innerHTML=`<div class="cf-side">${brand}<div class="cf-scroll">
 <div class="cf-caption">${teacher?l('Teaching','教學'):l('Study','學習')}</div>
 <div class="cf-links">${icons(menu(),sel)}</div>
 <div class="cf-caption">${l('Library','個人資源')}</div><div class="cf-links">${icons(teacher?['saved','recent','tools']:['notebook','saved','recent','tools'],sel)}</div></div>
 <div class="cf-side-end">${navItem('help')}<div class="cf-roles">${role()}</div></div></div>
 <div class="cf-top"><div class="cf-wide">${button('fold',icon('panel'),'cf-round',l('Toggle sidebar','展開或收起側欄'))}<a href="index.html">${l('Learning hub','學習中心')}</a><span class="cf-slash">/</span><strong>${label(sel)}</strong></div>
 <div class="cf-narrow">${brand}</div>
 <div class="cf-actions">${button('search',icon('search',19)+'<span>'+l('Search topics, questions…','搜尋課題、試題…')+'</span><kbd>/</kbd>','cf-search',l('Search','搜尋'))}
 ${!main?toggle:''}
 ${button('language',icon('world',18)+'<span>'+l('繁中','EN')+'</span>','cf-language',l('繁體中文','English'))}
 ${reading?button('more',icon('menu',21),'cf-round cf-in-menu',label('more')):''}
 ${button('profile',name?esc(Array.from(name)[0].toUpperCase()):icon(teacher?'user':'school',23),'cf-avatar',label('profile'))}</div></div>
 <div class="cf-bottom">${list(bar,k=>navItem(k,bar.includes(sel)?sel:'more',true))}</div>`
 document.body.classList.toggle('cf-fold',!!get('cf47-fold',false))
 document.body.classList.toggle('cf-answer',reading)
 if(!main)remember(info.url)
}
function row(i,title,sub,url,color='blue',right=''){
 return link(url,`<span class="cf-chip cf-${color}">${icon(i,20)}</span><span class="cf-row-text"><strong>${esc(title)}</strong>${sub?`<small>${esc(sub)}</small>`:''}</span>${right}`,'cf-row')
}
function heading(title,k,text){
 return `<div class="cf-heading"><h2>${title}</h2>${k?link(path(k),text,'cf-inline'):''}</div>`
}
function draw(){
 if(!main)return
 const {done,correct,due,weak,topic:t,reader,first,resume,q,isExam,attempted,days,now}=model=D.snapshot(get)
 const time=D.hk(now),hour=time.getUTCHours(),date=time.toLocaleDateString(zh?'zh-HK':'en-GB',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
 const greeting=hour<5||hour>=18?l('Good evening','晚上好'):hour<12?l('Good morning','早晨'):l('Good afternoon','午安')
 const pct=Math.min(100,100*done/goal)
 const has=!!(reader||resume)&&!teacher, start=teacher?path('papers'):reader?reader.url:has?isExam?path('session'):question(q):first?question(first):practice(t)
 const title=teacher?l('Build a mock exam','自訂模擬試卷'):reader?topic(t):isExam?resume.title:topic(t)
 const sub=teacher?l('Paper 1A, 1B & 2 · Bilingual PDFs','卷一甲、卷一乙及卷二 · 中英文 PDF'):reader?l('Topic ','課題 ')+D.roman[t]+' · Q'+reader.n:has?l('Question ','第 ')+(resume.at+1)+' / '+resume.ids.length+l('',' 題')+'  ·  '+ref(q):l('Topic ','課題 ')+D.roman[t]+'   ·   HKDSE '+(first?.p==='1A'?l('Paper 1A','卷一甲'):l('Practice','試題練習'))
 const mood=`<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="8" fill="#ffbd24"/><path stroke="#ffb01c" stroke-width="2.7" stroke-linecap="round" d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/></svg>`
 const countdown=days>0?`<b>${days}</b> ${l('days left','天後開考')}`:days===0?l('Today','今天考試'):l('16 Apr 2027','2027年4月16日')
 let focus=weak.slice(0,3)
 const study=teacher?['class','assignments','teacher'].map((k,i)=>row(links[k][0],label(k),[l('Class dashboard','查看班別表現'),l('Set and review homework','分派及檢視功課'),l('Choose questions by topic','按課題選題')][i],path(k),['blue','green','amber'][i])).join(''):
 row('book',l('Review ','重溫')+topic(t),t<=12?l('Topic notes','課題筆記'):l('Elective practice','選修課題練習'),t<=12?notes(t):practice(t))+
 row('pen',l('Practise by subtopic','按分課題練習'),topic(t),topicExams.includes(q?.s)&&!reader?'practice.html?exam='+q.s+'&topic='+t:practice(t),'green')+
 (due?row('recent',l('Revisit questions','重溫到期試題'),l(due+' due for review',due+' 題待重溫'),path('plan'),'amber'):row('target',label('daily'),l('Try one quick MC question','試答一道選擇題'),path('daily'),'amber'))
 const recent=recentList().slice(0,3)
 const review=focus.length?list(focus,x=>row('target',topic(x.t),l(x.errors+' to revisit out of '+x.n,x.n+' 題中有 '+x.errors+' 題待重溫'),practice(x.t),'amber')):`<div class="cf-empty">${icon('target',31)}<strong>${attempted.length?l('No outstanding mistakes','暫時沒有未改正的錯題'):l('Find your focus topics','找出需要加強的課題')}</strong><p>${attempted.length?l('Revisit due questions in your revision plan.','按溫習計劃重溫到期試題。'):l('Answer a few questions to see which topics need more practice.','完成練習後，這裏會按錯題列出需要加強的課題。')}</p>${link(path(attempted.length?'plan':'practice'),attempted.length?label('plan'):label('practice'),'cf-inline')}</div>`
 const progress=`<section class="cf-box cf-week"><div class="cf-heading"><h2>${l('Weekly progress','本週進度')}</h2>${button('goal',icon('edit',17),'cf-round',l('Edit question goal','修改每週題數目標'))}</div>
 <div class="cf-metric"><div class="cf-ring" style="--pct:${pct*3.6}deg"><div><b>${Math.round(pct)}%</b><small>${l('of goal','完成度')}</small></div></div><div class="cf-values"><div><strong>${done}</strong> / ${goal}</div><small>${l('Questions','已答題數')}</small>
 <div><strong>${done?Math.round(100*correct/done)+'%':'—'}</strong></div><small>${l('Accuracy','答對率')}</small></div></div>
 ${link(path('progress'),icon('chart',17)+label('progress'),'cf-report')}</section>`
 document.title=l('Learning hub','學習中心')+' · ChemFighter'
 document.documentElement.lang=zh?'zh-Hant-HK':'en'
 main.innerHTML=`<div class="cf-intro"><div><h1>${greeting}${name?l(', ','，')+esc(name):''}${l('!','！')} ${mood}</h1><span>${date}</span></div><div class="cf-count" title="${l('16 April 2027','2027 年 4 月 16 日')}">${icon('calendar',20)}<span>HKDSE ${l('Chemistry','化學科')}</span><i></i><span>${countdown}</span></div></div>
 <div class="cf-first">
 <section class="cf-hero"><img src="assets/hero46.webp" width="1536" height="1024" alt=""><div class="cf-hero-copy"><div class="cf-tag"><i></i>${teacher?l('Teacher tools','教師工具'):has?l('Continue learning','繼續學習'):l('Today’s focus','今日重點')}</div>
 <h2>${esc(title)}</h2><p>${esc(sub)}</p>${link(start,icon(teacher?'copy':'play',17,teacher?'none':'currentColor')+(teacher?l('Create paper','開始出卷'):has?l('Resume','接續練習'):l('Start practice','開始練習')),'cf-start')}</div></section>
 ${teacher?`<section class="cf-box cf-week">${heading(l('Teaching tools','教學工具'))}${row('folder',label('worksheets'),'HKCEE',path('worksheets'))}${row('copy',label('past'),'HKDSE · CE · AL',path('past'),'amber')}</section>`:progress}
 </div>
 <section class="cf-quick">${heading(l('Quick access','快速入口'),'tools',label('tools'))}<div>${list(shortcuts(),k=>link(path(k),tileArt(k)+'<strong>'+label(k)+'</strong>','cf-box cf-tile'))}</div></section>
 <div class="cf-lower"><section class="cf-box">${heading(teacher?l('Teaching tasks','教學工作'):l('Today’s plan','今日計劃'),teacher?'class':'plan',teacher?label('class'):l('Full plan','完整計劃'))}${study}</section>
 <section class="cf-box">${heading(teacher?label('recent'):l('Topics to review','待加強課題'),teacher?'saved':'notebook',teacher?label('saved'):label('notebook'))}${teacher?(recent.length?list(recent,r=>row(r.i,r.text,r.sub,r.url)):row('search',label('bank'),l('Browse questions by year','按年份搜尋試題'),path('bank'))):review}</section></div>
 <section class="cf-game cf-box"><img src="assets/island.webp" width="123" height="82" alt="" loading="lazy"><div><h2>${l('Blue Lagoon','藍湖探索')}</h2><small>${l('A 3D chemistry challenge','立體化學挑戰')}</small></div><button type="button" id="island">${icon('play',15,'currentColor')}${l('Play in 3D','開始挑戰')}</button></section>
 <div class="cf-footer">${link(path('classic'),label('classic'))} · ${link(path('math'),label('math'))}</div>`
}
function recentList(){
 const seen=new Set(readList('recent'))
 if(model?.reader)seen.add(model.reader.url)
 for(const q of (model||D.snapshot(get)).attempted.slice(0,12))seen.add(question(q))
 return Array.from(seen).map(destination).filter(Boolean)
}
function groups(keys){return `<div class="cf-links">${icons(keys)}</div>`}
function section(title,keys){return '<div class="cf-caption">'+title+'</div>'+groups(keys)}
function renderTools(){
 return section(l('Study','學習'),['learn','practice','bank','alltopics','daily','revision','exam','plan'])+
 section(l('Practice by topic','按課題練習'),['dseByTopic','ceByTopic','alByTopic'])+
 section(l('Past papers','歷屆試題'),['past','ce','al','mock'])+section(l('Review','重溫'),['notebook','progress','coach','saved','recent'])+
 section(l('Teaching','教學'),['class','assignments','teacher','papers','worksheets'])+
 section(l('Explore','探索'),['world','companions','lab','games','classic','math','qa','help'])
}
function togglePin(url){
 if(!destination(url)||url.startsWith('@'))return
 const a=readList('saved'),remove=a.includes(url)
 if(!save('cf47-saved',remove?a.filter(x=>x!==url):[url,...a]))return warn()
 shell()
 if(mode==='saved')content()
 else if(mode==='recent'||mode==='search')showRows(results)
}
function warn(){const out=$('dialog').open?$('warning'):$('warn');out.textContent=l('Browser storage is unavailable. This change could not be saved.','瀏覽器無法儲存這項變更。');setTimeout(()=>out.textContent='',4200)}
function showRows(rows){
 results=rows
 const saved=readList('saved')
 $('results').innerHTML=rows.length?list(rows,(r,i)=>{
  const on=saved.includes(r.url),title=on?l('Remove from saved','取消收藏'):l('Save','收藏')
  return `<div class="cf-result">${row(r.i||'book',r.text,r.sub,r.url)}${r.url[0]!=='@'&&!r.starOnly?button('save-'+i,icon('save',19,on?'currentColor':'none'),'cf-round '+(on?'cf-on':''),title+' · '+r.text):''}</div>`
 }):`<div class="cf-empty">${icon(mode==='search'?'search':mode==='saved'?'save':'recent',34)}<p>${mode==='search'?l('No matches. Try a year, topic or question number.','沒有結果，請嘗試其他年份、課題或題號。'):mode==='saved'?l('Use the bookmark in search or on a study page. Starred practice questions appear here too.','可在搜尋或學習頁面按收藏圖示。練習中的星號題目也會在這裏顯示。'):l('Your recently visited topics and questions will appear here.','最近瀏覽的課題和試題將在這裏顯示。')}</p>${button('search',label('search'),'cf-inline')}</div>`
}
const norm=s=>String(s).toLowerCase().replace(/\b(?:paper|question|卷|第)\s*/g,' ').replace(/q\s*(\d+)/g,'q$1').replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim()
function search(){
 const value=norm($('query').value),terms=value.split(' '),hits=[]
 const match=s=>{const index=norm(s).split(' ');return terms.every(x=>index.some(w=>/^q?\d+$/.test(x)?w===x:w.includes(x)))}
 if(!value){
  $('count').textContent=l('Suggested','建議')
  return showRows(['practice','learn','past','ce','al','papers','notebook','world'].map(entry))
 }
 for(const k of Object.keys(links)){
  if(!['home','session','more'].includes(k)&&match(links[k].slice(1,3).join(' ')+(k==='past'?' HKDSE DSE':k==='papers'?' PDF marking scheme 評卷參考 答題紙 試題講評':'')))hits.push(entry(k))
 }
 const topicText=t=>D.topics[t]+' '+D.cn[t]+' '+(t===4?'酸和鹼 酸鹼':t===7?'氧化還原 電解 電池':t===5?'hydrocarbons':'')
 for(let t=1;t<D.topics.length;t++){
  if(t<=12&&match(topicText(t)))hits.push(destination(notes(t)))
  for(const exam of topicExams)if(match(exam+' '+topicText(t))&&D.bank.some(q=>q.s===exam&&q.t.includes(t)))hits.push(destination('practice.html?exam='+exam+'&topic='+t))
 }
 for(const q of D.bank){
  if(match([ref(q),q.s,q.y,q.n,'Q'+q.n,q.p,q.sub,q.f,...q.t.map(topicText)].join(' ')))hits.push(destination(question(q)))
 }
 $('count').textContent=l(hits.length+' results',hits.length+' 項結果')+(hits.length>50?l(' · Showing the first 50',' · 顯示首 50 項'):'')
 showRows(hits.slice(0,50))
}
function content(){
 const pane=$('content')
 $('modal-title').textContent=label(mode)
 if(mode==='more')pane.innerHTML=`<div class="cf-roles">${role()}</div>`+groups(menu())+section(l('Library','個人資源'),['notebook','saved','recent','tools','profile','help'])
 if(mode==='tools')pane.innerHTML=renderTools()
 if(mode==='topics')pane.innerHTML=list(D.original,([url],i)=>row('book',topic(i+1),'Topic '+D.roman[i+1],url))
 if(mode==='search'){
  pane.innerHTML=`<label class="cf-query">${icon('search')}<input type="search" id="cf-query" autocomplete="off" placeholder="${l('Try acids, 2026 Q1, HKCEE…','試輸入「酸」、2026 Q1 或 HKCEE…')}" aria-label="${label('search')}"></label><div id="cf-count" aria-live="polite" class="cf-caption"></div><div id="cf-results"></div>`
  search()
  $('query').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(search,85)}
  $('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();clearTimeout(searchTimer);search();$('results').querySelector('.cf-row')?.click()}}
 }
 if(mode==='saved'||mode==='recent'){
  model=D.snapshot(get)
  pane.innerHTML='<div id="cf-results"></div>'
  if(mode==='recent')showRows(recentList())
  else{
   const a=readList('saved').map(destination)
   for(const q of model.saved)if(!a.find(x=>x.url===question(q))){
    const r=destination(question(q))
    a.push({...r,starOnly:true,sub:r.sub+l(' · Starred in practice',' · 練習中的星號題目')})
   }
   showRows(a)
  }
 }
 if(mode==='help')pane.innerHTML=`<div class="cf-guide">${row('pen',label('practice'),l('Pick a topic and a skill. Return home to resume your last set.','選擇課題及技巧，返回首頁可接續上次練習。'),path('practice'))}${row('search',label('search'),l('Press / to find a question such as 2026 Q1. Use the bookmark to save it.','按 / 搜尋試題，例如 2026 Q1，再按書籤收藏。'),'@search','green')}${row('copy',label('papers'),l('Choose papers, language and PDF downloads.','選擇試卷、語言並下載 PDF。'),path('papers'),'amber')}<p>${l('Progress, bookmarks and preferences stay in this browser. The role switch changes your shortcuts. Choose separate languages for exam papers in the generator.','進度、收藏及偏好儲存在此瀏覽器。切換身分會更改快捷選項。試卷語言可在試卷生成器內另選。')}</p></div>`
 if(mode==='goal'||mode==='profile')pane.innerHTML=`<form id="cf-form">${mode==='profile'?`<label>${l('Display name','顯示名稱')}<input id="cf-name" maxlength="24" autocomplete="off" value="${esc(name)}"></label><div class="cf-roles">${role()}</div>`:''}<label>${l('Questions per week','每週目標題數')}<input type="number" id="cf-goal" min="1" max="500" required value="${goal}"></label><p>${l('Each question counts once per week, using its latest result. The week begins on Monday in Hong Kong.','每題每週只計一次，採用該週的最後一次作答結果。每週由香港時間星期一開始。')}</p><button type="submit" class="cf-submit">${l('Save changes','儲存設定')}</button></form>`
}
function open(k){
 clearTimeout(searchTimer)
 mode=k;content()
 $('dialog').classList.toggle('cf-drawer',k==='more')
 if(!$('dialog').open)$('dialog').showModal()
 $('dialog').scrollTop=0
 if(k==='search')$('query').focus()
 else $('close').focus({preventScroll:true})
}
function refresh(){
 prefs();shell();draw()
 for(const el of [$('shell'),$('dialog')])el.lang=zh?'zh-Hant-HK':'en'
}
function init(){
 if(main&&['#dailyQuestion','#revisionTools','#concepts','#explore','#archives','#settings'].includes(location.hash)){location.replace('classic.html'+location.hash);return}
 document.body.classList.add('cf-mounted')
 if(main){
  const game=document.createElement('dialog')
  game.id='play';game.innerHTML='<button aria-label="Close / 關閉" id="closeGame">'+icon('x')+'</button>'
  document.body.append(game)
  document.getElementById('closeGame').onclick=()=>game.close()
  main.addEventListener('click',e=>{
   if(!e.target.closest('#island'))return
   const frame=document.createElement('iframe')
   frame.title='Play Elemental Adventure'
   frame.src='odyssey.html'
   game.append(frame);game.showModal()
  })
  game.onclose=()=>game.querySelector('iframe')?.remove()
 }
 document.body.insertAdjacentHTML('afterbegin',`<div id="cf-shell" role="navigation" aria-label="ChemFighter"></div><dialog id="cf-dialog" aria-labelledby="cf-modal-title"><div class="cf-heading"><h2 id="cf-modal-title"></h2><button id="cf-close" class="cf-round" data-cf="close" aria-label="Close / 關閉">${icon('x')}</button></div><div id="cf-content"></div><div role="status" id="cf-warning"></div></dialog><div id="cf-warn" role="status"></div>`)
 const dialog=$('dialog')
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cf]')
  if(!b){
   if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
   if(e.target.closest('#cf-dialog a'))dialog.close()
   return
  }
  const k=b.dataset.cf
  if(k==='close')return dialog.close()
  if(k==='fold'){const v=document.body.classList.toggle('cf-fold');if(!save('cf47-fold',v))warn();return}
  if(k==='language'||k==='role'||k==='teach'){
   if(!save(k==='language'?'cf47-lang':'cf47-role',k==='language'?(zh?'en':'zh'):k==='teach'?'teacher':'student'))return warn()
   refresh()
   if(k==='language')window.dispatchEvent(new Event('hub47-language'))
   if(mode==='profile')$('form').querySelector('.cf-roles').innerHTML=role()
   else if(mode==='more')content()
   return
  }
  if(k==='pin')return togglePin(current().url)
  if(k.startsWith('save-'))return togglePin(results[Number(k.slice(5))].url)
  open(k)
 })
 dialog.addEventListener('close',()=>{mode='';clearTimeout(searchTimer)})
 dialog.addEventListener('submit',e=>{
  e.preventDefault()
  if(!save('cf47-goal',+$('goal').value)||($('name')&&!save('cf47-name',$('name').value.trim())))return warn()
  dialog.close()
  refresh()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){
   e.preventDefault();open('search')
  }
 })
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 window.addEventListener('storage',e=>{if(!dialog.open&&(e.key?.startsWith('cf47-')||main))refresh()})
 window.addEventListener('hashchange',()=>{if(!main)shell();else if(location.hash==='#topics')open('topics')})
 window.addEventListener('popstate',()=>{if(!main)shell()})
 refresh()
 if(main&&location.hash==='#topics')open('topics')
 if(!main){
  const area=document.querySelector('#app,#desk,#note')
  if(area)new MutationObserver(()=>shell()).observe(area,{childList:true})
 }
}
init()
})()
