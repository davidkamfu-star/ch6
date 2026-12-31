'use strict'
function renderHeader7(){
 const N=HubNav,T=N.teacher,here=T?'teach':'home'
 document.documentElement.lang=t('zh-Hant-HK','en')
 const h=T?t('教師工作台','Teacher workspace'):t('我的學習','My learning')
 document.title=h+' · HKDSE Maths Hub'
 const item=(id,txt,mobile)=>a(N.url(id),(mobile?N.glyph(Hub21.by[id].icon,21):'')+txt,id===here?'current':'',id===here?'aria-current="page"':'')
 const nav=T?[['classroom',t('班級','Classes')],['assignments',t('功課','Homework')],['family',t('家校通訊','Families')]]:[['geo',t('3D 幾何','3D Lab')],['mistakes',t('錯題簿','Mistakes')],['progress',t('學習紀錄','Progress')]]
 const home=item(here,t('首頁','Home'),false),search=t('統一搜尋','Search the Hub'),menu=t('快捷選單','Quick menu')
 $('top').innerHTML=a(N.url(here),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+home+nav.map(v=>item(...v,false)).join('')+'</nav>'+
  `<div class="toptools"><button class="find21" data-h21="search" aria-label="${search}">${N.glyph('Search')}<span>${t('搜尋試題、筆記及工具','Search the Hub')}</span><kbd>/</kbd></button>
  ${btn('lang',N.glyph('Globe',18)+t('EN','繁中'),'lang21')}
  <button class="square" aria-label="${menu}" data-h21="menu">${N.glyph('Grid',22)}</button></div>`
 $('dock').innerHTML=item(here,t('首頁','Home'),true)+item(...nav[0],true)+
  `<button data-h21="search" aria-label="${search}">${N.glyph('Search',23)}${t('搜尋','Search')}</button>`+
  item(...nav[1],true)+`<button data-h21="menu" aria-label="${menu}">${N.glyph('Grid',21)}${t('選單','Menu')}</button>`
 $('head').innerHTML=`<div class="headline21"><h1>${h}</h1><a class="guide23" href="guide/index.html?lang=${L()}&role=${HubNav.role}">${N.glyph('CircleHelp',18)}${t('使用指南','User guide')}</a><span class="date">${icon('CalendarDays',17)}${when(R.day())}</span></div>`+N.modeBar()
 $('alert').hidden=T||!(warn||!D.local||!records.local)
 $('alert').textContent=t('部分紀錄未能讀取或儲存。請檢查本機儲存權限，已儲存的紀錄會保留。','Some records could not be read or saved. Check browser storage. Existing records are preserved.')
 $('pins21').innerHTML=title(t('常用捷徑','My shortcuts'),`<button data-h21="edit" class="textbtn">${icon('PenLine',16)}${t('編輯捷徑','Edit shortcuts')}</button>`)+
  `<div class="h21-cards" id="shortcuts21">${N.cards()}</div>`
 $('all21').innerHTML=`<button class="textbtn" data-h21="menu">${N.glyph('Grid',19)}${t('瀏覽全部功能','Browse all tools')}</button>`
}
let selected21=''
function teacherPanel21(){
 const N=HubNav,C=Class16,demo=N.demo,today=R.day()
 const browse=path('index.html','&mode=teacher'+(demo?'':'&demo=1'))
 const mode=a(browse,N.glyph(demo?'FolderOpen':'Eye',18)+
  (demo?t('返回本機班級','My classes'):t('試用示例班級','Explore demo')),'textbtn')
 const tip=demo?t('示例班級 · 模擬數據','Demo class · Sample data'):t('本機班級','My classes')
 const band=(sub,name,summary,links)=>`<section class="banner21"><div class="plane"></div><img src="teacher-art.svg" alt="">
   <div class="eyebrow21">${icon('GraduationCap',21)}${sub}</div><h2>${name}</h2><p>${summary}</p><div class="actions">${links}</div></section>`
 let db
 try{
  const store=demo?sessionStorage:localStorage,key=demo?C.demoKey:C.key
  db=C.read(store,key)
  if(demo&&!db.rev)db=C.save(store,key,C.demo())
 }catch{
  $('teacher21').innerHTML=`<section class="paper">${title(t('班級資料未能載入','Class unavailable'),mode)}<p>${t('請檢查瀏覽器儲存權限，原有紀錄會保留。','Check browser storage. Existing records are preserved.')}</p></section>`
  $('follow21').innerHTML='';return
 }
 const groups=[...new Set(db.people.map(x=>x.group))]
 if(!groups.includes(selected21))selected21=groups[0]||''
 const gi=groups.indexOf(selected21),people=db.people.filter(x=>x.group===selected21)
 const query='&groupIndex='+gi+'&rev='+db.rev,group=N.url('classroom')+query,all=N.url('assignments')+query
 const roster=a(group,icon('GraduationCap',19)+t('管理班級','Manage class'),'gold')
 const add=a(all,icon('ClipboardList',19)+t('管理功課','Assignments'),'ghost')
 const intro=`<div class="split tline21"><b>${tip}</b>${mode}</div>`
 if(!people.length){
  $('teacher21').innerHTML=intro+band(t('教師管理中心','Teacher dashboard'),t('建立第一個班級','Start a class'),
   t('加入學生或匯入學習紀錄，即可在這裏查看功課進度及跟進名單。','Add students or import progress to see assignments and follow-ups here.'),
   a(N.url('classroom'),icon('Plus',18)+t('建立班級','Create class'),'gold')+a(browse,t('試用示例','Try demo'),'ghost'))
  $('follow21').innerHTML='';return
 }
 const v=C.summary(people,today,14)
 const jobs=Assign17.batches(db,selected21,today).sort((x,y)=>Number(x.complete===x.n)-Number(y.complete===y.n)||x.end-y.end)
 const pending=jobs.filter(x=>x.n>x.complete)
 const sel=`<label class="class21">${t('班級','Class')}<select id="group21">${groups.map((g,i)=>opt(i,g,gi)).join('')}</select>${N.glyph('SlidersHorizontal',17)}</label>`
 const stats=[[t('活躍學生','Active'),v.active+' / '+people.length,'GraduationCap',group],[t('得分率','Score'),percent(v.stats.earned,v.stats.possible),'ChartNoAxesColumn',group],
  [t('待跟進','Follow up'),v.flag,'NotebookPen',group+'&follow=1'],[t('未交齊功課','Open sets'),pending.length,'ClipboardList',all]]
 const line=`<section class="paper overview21">${title(t('班級概況','Class overview'),sel)}
   <div class="stats21">${stats.map(([name,value,ico,url])=>a(url,`<span>${N.glyph(ico,18)}${name}</span><b>${value}</b>`)).join('')}</div></section>`
 const first=v.flag?a(group+'&follow=1',icon('NotebookPen',18)+t('查看跟進名單','Follow up'),'gold'):roster
 const main=v.flag?t(v.flag+' 名學生需要跟進',v.flag+(v.flag===1?' student needs support':' students need support')):t('暫無學生需要優先跟進','No priority follow-ups')
 const message=t('近 14 天有 '+v.active+' 名學生練習，共完成 '+v.attempts+' 次作答。','Over the last 14 days, '+v.active+' of '+people.length+' students recorded '+v.attempts+' attempts.')
 $('teacher21').innerHTML=intro+'<div class="flexgrid">'+band(esc(selected21)+' · '+t('近 14 天','Past 14 days'),main,message,first+add)+line+'</div>'
 $('group21').onchange=e=>{selected21=groups[+e.target.value];teacherPanel21();$('group21').focus({preventScroll:true})}
 const card=(heading,href,body,empty)=>`<section class="paper">${title(heading,a(href,t('查看全部','View all'),'textbtn'))}${body||'<p>'+empty+'</p>'}</section>`
 const queue=jobs.slice(0,4).map(x=>{
  const label=Assign17.label(x,en)
  return a(all+'&batch='+encodeURIComponent(x.id),`<span><strong>${esc(label)}</strong><small>${when(x.end)} · ${x.late?t(x.late+' 人逾期',x.late+' overdue'):x.complete===x.n?t('已交齊','All in'):t('截止日期','Due date')}</small></span><b>${x.complete} / ${x.n}</b>`,'task21'+(x.late?' late21':''))
 }).join('')
 const follow=v.rows.filter(x=>x.flag).sort((a,b)=>b.late-a.late||b.due-a.due).slice(0,4).map(x=>{
  const code='&student='+db.people.indexOf(x.s)+'&rev='+db.rev
  const reason=x.late?t('功課逾期','Overdue work'):!x.last?t('未有作答','No attempts'):x.delay>=7?t(x.delay+' 天未練習',x.delay+' days inactive'):x.low?t('得分率偏低','Low score'):t('待重測 '+x.due+' 題',x.due+' retests due')
  const report=path('report.html',code+'&days=14'+(demo?'&demo=1':''))
  return `<div class="task21">${a(report,`<span><strong>${esc(x.s.name)}</strong><small>${reason}</small></span>`)}
   <div>${a(report,t('報告','Report'),'textbtn')+a(N.url('family')+code,t('家長訊息','Family'),'textbtn')}</div></div>`
 }).join('')
 $('follow21').innerHTML=card(t('功課進度','Assignment status'),all,queue,t('此班暫未有功課。','No assignments for this class.'))+
  card(t('優先跟進','Follow-ups'),group+'&follow=1',follow,t('暫時沒有待跟進學生。','No students flagged.'))
}
function draw(){
 const teaching=HubNav.teacher
 $('study21').hidden=$('review21').hidden=teaching
 $('teacher21').hidden=$('follow21').hidden=!teaching
 if(!teaching)load()
 renderHeader7()
 if(teaching)teacherPanel21()
 else{
  hero();weekly();recent();resources();labbox();planBox();guide()
  $('mission').insertAdjacentHTML('afterbegin',btn('settings',icon('Target',16)+'Level '+D.targets[s.level]+icon('PenLine',14),'set21','aria-label="'+t('調整學習目標','Edit study goal')+'"'))
 }
 footer21()
}
