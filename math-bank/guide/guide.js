'use strict'
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${svgPaths[name]||svgPaths.BookOpen}</svg>`
const roles={student:['學生','Students','BookOpen'],teacher:['教師','Teachers','GraduationCap'],parent:['家長','Parents','Heart']}
const groups=[
 ['入門與導航','Getting started','LayoutList','home menu search'],
 ['答題與自評','Practice & marking','PenLine','p1 p2 smart tutor adventure'],
 ['圖解與筆記','Visual learning','Shapes','geo voice centres concepts notes'],
 ['改正與重測','Review mistakes','BookMarked','mistakes retest saved diagnosis'],
 ['溫習與備試','Exam preparation','CalendarDays','planner exam prep'],
 ['進度及檔案','Results & files','Files','report progress pdf family'],
 ['班級管理','Class management','GraduationCap','teacher classroom progress'],
 ['功課與組卷','Assignments & papers','ClipboardList','assign sets paper pdf'],
 ['跟進與溝通','Follow-up & families','NotebookPen','report msg diagnosis'],
 ['課堂示範','Demonstrate in class','Shapes','geo voice centres concepts tutor'],
 ['查看學習情況','Understand progress','ChartNoAxesColumn','family report diagnosis'],
 ['陪孩子溫習','Study together','Heart','home mistakes retest planner prep'],
 ['使用與私隱','Access & privacy','FolderClock','menu progress msg']
]
const paths={student:[0,1,2,3,4,5],teacher:[6,7,8,9,0],parent:[10,11,12]}
const articles=Object.fromEntries(guideLessons.map(a=>[a[0],a]))
const idsFor=r=>paths[r].flatMap(i=>groups[i][3].split(' '))
const direct={home:'home',menu:'home',search:'home',voice:'geo',teacher:'teach',assign:'assignments',sets:'assignments',paper:'builder',family:'myfamily',msg:'family',pdf:'bank2'}
const tags={geo:'3d 立體三角學 trigonometry 2025 Q40',p1:'長題 lq marks 評卷 自評 paper1',p2:'mc mcq 2026 q1 卷二 答案',pdf:'匯出 列印 印卷 下載 download print export',family:'parent 家長月報',msg:'whatsapp 家長 家校',voice:'audio 聲音 旁白 語速 廣東話 cantonese',progress:'backup restore 成績 學習紀錄 轉機 還原',menu:'語言 切換 手機 首次 導覽 tour',assign:'homework 派發 功課',diagnosis:'分析 弱項'}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·–-]/g,'')
let params=new URLSearchParams(location.search),lang=(params.get('lang')||read('hub.lang'))==='en'?'en':'zh'
let role=Object.hasOwn(roles,params.get('role'))?params.get('role'):'student'
let chapter='',query='',pin=-1,zoom=1,from='',seen=(read('math.guide.recent')||'').split(',').filter(k=>Object.hasOwn(articles,k))
const t=(a,b)=>lang==='zh'?a:b, pair=(a,i=0)=>a[i+(lang==='en'?1:0)]
const title=k=>pair(articles[k],1),textStep=(k,i)=>pair(articles[k],5+2*i)
const homeURL=()=>Hub21.link(Hub21.by[role==='teacher'?'teach':'home'],lang,'../')
const actionURL=k=>{
 const manual={geo:'geometry/classroom.html?q=2025-40',voice:'geometry/classroom.html?q=2025-40',p1:'practice.html?paper=1&item=A1-2026-1',p2:'practice.html?paper=2&item=2026-01',progress:'progress.html?backup=1',concepts:'concepts.html?lab=trig',tutor:'tutor.html?item=2025-40',menu:'index.html?panel=menu&mode='+(role==='teacher'?'teacher':'student'),search:'index.html?panel=search',teacher:'index.html?mode=teacher&demo=1',sets:'assignments.html?demo=1'}
 return Hub21.link(manual[k]?{file:manual[k]}:Hub21.by[direct[k]||k],lang,'../')
}
function baseBar(){
 document.documentElement.lang=t('zh-Hant-HK','en')
 document.title=(chapter?title(chapter):t('使用指南','User guide'))+' · HKDSE Maths Hub'
 $('#bar').innerHTML=`<a class="brand" href="${homeURL()}"><b>∑</b><span>DSE Maths <em>Hub</em></span></a><a class="back" href="${homeURL()}">${icon('ChevronLeft',16)}${t('回首頁','Hub home')}</a><button class="lang" data-cmd="language">${icon('Globe',16)}${t('EN','繁中')}</button>`
}
function addr(){
 let u=new URL(location.href);u.searchParams.set('lang',lang);u.searchParams.set('role',role);u.searchParams.delete('tour');history.replaceState(null,'',u)
}
const quick=(k,label=title(k))=>`<a class="pill" href="#${k}">${label}</a>`
const routeData={
 student:[['10 分鐘入門','First 10 min','home p2 mistakes'],['Level 2–3','Level 2–3','notes concepts p1 retest'],['Level 4','Level 4','diagnosis smart geo exam'],['Level 5+','Level 5+','exam mistakes prep report'],['考前 30 天','Last 30 days','prep planner exam report']],
 teacher:[['第一班學生','First class','teacher classroom assign progress'],['70 分鐘課堂','70-min lesson','diagnosis geo paper assign'],['家長跟進','Family update','classroom report msg']],
 parent:[['每週 10 分鐘','Weekly check-in','family report mistakes planner'],['考前支援','Exam support','prep retest home']]
}
function route(n){
 const r=routeData[role][n]
 const budget=role==='teacher'&&n===1?['10','15','30','15']:null
 $$('#routes button').forEach((e,i)=>e.setAttribute('aria-pressed',i===n))
 $('#sequence').innerHTML=r[2].split(' ').map((k,i)=>`<a href="#${k}"><b>${i+1}</b><span>${title(k)}</span>${budget?'<small>'+budget[i]+t(' 分鐘',' min')+'</small>':''}${icon('ChevronRight',17)}</a>`).join('')
}
let routeNo=0
function index(){
 $('#guide').innerHTML=`<section class="hero"><div class="art"><img src="../desk.webp" alt="" width="840" height="560"></div>
 <div class="kicker">${icon('BookOpen',17)} HKDSE MATHS HUB</div><h1>${t('使用指南','User guide')}</h1><p>${t('想學哪個操作？','What would you like to do?')}</p>
 <form id="lookup" role="search">${icon('Search',22)}<input id="q" type="search" value="${esc(query)}" aria-label="${t('搜尋指南','Search guides')}" placeholder="${t('搜尋指南、功能或常見問題','Search guides, tools or FAQs')}"><button aria-label="${t('搜尋','Search')}" class="go">${icon('ChevronRight')}</button></form>
 <div class="topics">${quick('p2',t('卷二 MC','Paper 2'))}${quick('geo',t('3D 幾何','3D Lab'))}${quick('pdf',t('匯出 PDF','Export PDF'))}${quick('progress',t('備份','Backup'))}</div></section>
 <div class="roles">${Object.entries(roles).map(([key,r])=>`<button data-role="${key}" aria-pressed="${key===role}">${icon(r[2])}${pair(r)}</button>`).join('')}</div>
 <div id="results" hidden></div><div id="contents">
 <section class="invite"><div class="symbol">${icon('Sparkles',29)}</div><div><strong>${pair({student:['跟着導覽試答一題','Try a question together'],teacher:['試用示例班級','Explore a sample class'],parent:['一起閱讀示例月報','Read a sample report']}[role])}</strong><p>${t('使用示例資料，不影響學習紀錄。','Explore with sample data. Your records stay unchanged.')}</p></div><button class="primary" data-cmd="tour">${t('開始導覽','Start tour')}${icon('ChevronRight',17)}</button></section>
 <section class="routines"><h2>${t('建議使用流程','Suggested routines')}</h2><div id="routes">${routeData[role].map((a,i)=>`<button data-route="${i}">${pair(a)}</button>`).join('')}</div><div id="sequence"></div></section>
 ${seen.length?`<div class="recent">${icon('History',18)}${t('最近瀏覽','Recent')}${seen.slice(0,3).map(k=>quick(k)).join('')}</div>`:''}
 <div class="head"><h2>${t('圖解教學','Illustrated guides')}</h2><a href="#faq">${t('常見問題','FAQs')} ${icon('ChevronDown',16)}</a></div>
 <div class="grid">${paths[role].map(n=>{const g=groups[n];return `<section class="group"><h3>${icon(g[2],22)}${pair(g)}</h3>${g[3].split(' ').map(link).join('')}</section>`}).join('')}</div>
 <section id="faq"><h2>${t('常見問題','FAQ')} <small>30</small></h2><div class="faqs">${[...helpQuestions].sort((a,b)=>Number(idsFor(role).includes(b[0]))-Number(idsFor(role).includes(a[0]))).map(faq).join('')}</div></section>
 <a class="top" href="#top">${icon('ArrowUp',17)}${t('返回頂部','Back to top')}</a></div>`
 route(routeNo)
 $('#q').oninput=e=>{query=e.target.value;find()}
 $('#lookup').onsubmit=e=>{e.preventDefault();$('#q').blur();if(query.trim())$('#results').scrollIntoView({block:'start'})}
 find()
}
const link=k=>`<a class="row" href="#${k}">${title(k)}${icon('ChevronRight',17)}</a>`
const faq=a=>`<details><summary>${pair(a,1)}${icon('Plus',17)}</summary><p>${pair(a,3)}</p><a href="#${a[0]}">${title(a[0])}${icon('ChevronRight',16)}</a></details>`
function find(){
 const q=norm(query.trim()),r=$('#results')
 $('#contents').hidden=!!q;r.hidden=!q;if(!q)return
 const aa=guideLessons.filter(a=>norm(a.join(' ')+(tags[a[0]]||'')).includes(q)),ff=helpQuestions.filter(a=>norm(a.join(' ')).includes(q))
 r.innerHTML=`<div class="head"><h2 aria-live="polite">${t('搜尋結果','Results')} · ${aa.length+ff.length}</h2><button data-cmd="clear">${t('清除','Clear')} ${icon('X',16)}</button></div>${aa.length?'<div class="group">'+aa.map(a=>link(a[0])).join('')+'</div>':''}${ff.length?'<h2>'+t('常見問題','FAQs')+'</h2>'+ff.map(faq).join(''):''}${!aa.length&&!ff.length?'<p>'+t('試試「錯題」、「語音」或 PDF。','Try “mistakes”, “audio” or “PDF”.')+'</p>':''}`
}


function screen(){
 const label=title(chapter)
 return `<div class="screen"><img width="390" height="714" alt="${esc(label)} · ${t('手機操作截圖','Phone screenshot')}" src="shots/${chapter}-${lang}.jpg">
 ${markPositions[lang][chapter].map(([x,y,w,h],i)=>`<span aria-hidden="true" data-highlight="${i}" style="left:${x/3.9}%;top:${y/7.14}%;width:${w/3.9}%;height:${h/7.14}%"><b>${i+1}</b></span>`).join('')}</div>`
}
const navArticle=(k,label,dir)=>`<a href="#${k}" class="${dir}">${dir==='left'?icon('ChevronLeft'):''}<span><small>${label}</small>${title(k)}</span>${dir==='right'?icon('ChevronRight'):''}</a>`
function article(){
 const k=chapter,a=articles[k],it=Hub21.by[direct[k]||k]
 const pool=idsFor(role).includes(k)?idsFor(role):Object.keys(articles),n=pool.indexOf(k)
 const qs=helpQuestions.filter(r=>r[0]===k)
 const action=['sets','teacher'].includes(k)?t('試用示例班級','Open sample class'):['voice','geo'].includes(k)?t('開啟 3D 示範','Open 3D example'):t('前往','Open ')+it[lang]
 const more=k==='pdf'?`<a class="secondary" href="${Hub21.link(Hub21.by.bank1,lang,'../')}">${t('卷一 PDF · 公開網站','Paper 1 PDF · live site')}${icon('SquareArrowOutUpRight',17)}</a>`:''
 $('#guide').innerHTML=`<nav class="crumb"><a href="#top">${icon('ChevronLeft',18)}${query?t('搜尋結果','Results'):t('使用指南','User guide')}</a><button data-cmd="tour">${icon('Sparkles',17)}${pair(roles[role])} · ${t('導覽','Tour')}</button></nav>
 <article><div class="copy"><p class="eyebrow">${t('圖解教學','ILLUSTRATED GUIDE')} &nbsp; ${String(n+1).padStart(2,'0')} / ${pool.length}</p><h1>${title(k)}</h1><p class="intro">${pair(a,3)}</p>
 <div class="steps">${[0,1,2].map(i=>`<button data-pin="${i}" aria-pressed="false"><b>${i+1}</b><span>${textStep(k,i)}</span></button>`).join('')}</div>
 <aside>${icon('StickyNote',18)}<div><strong>${t('小提示','Tip')}</strong> ${pair(a,11)}</div></aside>
 <div class="actions"><a class="primary" href="${actionURL(k)}">${action}${icon('ChevronRight',18)}</a>${more}</div></div>
 <figure><figcaption><span>${t('手機示例','Mobile example')}</span><button data-cmd="zoom">${icon('ZoomIn',17)}${t('放大截圖','Enlarge')}</button></figcaption>
 <button class="picture" data-cmd="zoom" aria-label="${t('放大標註截圖','Enlarge annotated screenshot')}">${screen()}</button>
 <small>${t('點選步驟可突出對應位置。圖中數據僅供示範。','Select a step to highlight it. Sample data shown.')}</small></figure></article>
 ${qs.length?'<h2>'+t('相關問題','Related questions')+'</h2>'+qs.map(faq).join(''):''}
 <nav class="turn">${n?navArticle(pool[n-1],t('上一篇','Previous'),'left'):'<span></span>'}${n+1<pool.length?navArticle(pool[n+1],t('下一篇','Next'),'right'):'<a class="right" href="#top">'+t('回到目錄','Contents')+icon('ChevronRight')+'</a>'}</nav>`
 highlight()
}
function highlight(){
 $$('[data-highlight]').forEach(e=>e.className=pin<0?'':Number(e.dataset.highlight)===pin?'current':'faded')
 $$('[data-pin]').forEach(e=>e.setAttribute('aria-pressed',Number(e.dataset.pin)===pin))
}
const viewer=$('#viewer')
function enlarge(){
 viewer.setAttribute('aria-label',title(chapter))
 viewer.innerHTML=`<div class="zoomtop"><button data-cmd="minus" aria-label="${t('縮小','Zoom out')}">${icon('Minus')}</button><output id="pct"></output><button data-cmd="plus" aria-label="${t('放大','Zoom in')}">${icon('Plus')}</button><button data-cmd="close">${t('關閉','Close')}${icon('X')}</button></div>
 <div class="pan">${screen()}</div><div class="zoomsteps">${[0,1,2].map(i=>`<button data-pin="${i}">${i+1}</button>`).join('')}<button data-pin="-1">${t('全部','All')}</button></div><div class="explain" aria-live="polite"></div>`
 viewer.showModal();zoom=1;showZoom()
}
function showZoom(){
 const p=$('.pan'),el=$('.pan .screen')
 const w=Math.min(p.clientWidth-16,Math.max(300,Math.min(p.clientHeight-24,858)*390/714))
 el.style.width=w*zoom+'px';$('#pct').textContent=Math.round(zoom*100)+'%'
 $('.explain').textContent=pin>=0?textStep(chapter,pin):t('選擇編號看解說。放大後可拖動查看細節。','Choose a number for instructions. Zoom in and pan to see details.')
 highlight()
 const target=pin>=0?markPositions[lang][chapter][pin]:[0,0,390,714]
 p.scrollTop=(target[1]+target[3]/2)*el.offsetWidth/390-p.clientHeight/2
 p.scrollLeft=(target[0]+target[2]/2)*el.offsetWidth/390-p.clientWidth/2
}
function render(move=true){
 const k=location.hash.slice(1)
 if(viewer.open)viewer.close()
 chapter=Object.hasOwn(articles,k)?k:''
 if(chapter){seen=[chapter,...seen.filter(a=>a!==chapter)].slice(0,5);write('math.guide.recent',seen.join(','))}
 baseBar()
 if(chapter)article();else index()
 if(move){if(k==='faq')$('#faq')?.scrollIntoView();else if(!chapter&&query)$('#results')?.scrollIntoView();else window.scrollTo(0,0)}
}
function language(){
 lang=t('en','zh');write('hub.lang',lang);addr()
 const opened=$$('details').map(d=>d.open)
 render(false);$$('details').forEach((d,i)=>{d.open=!!opened[i]})
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el||el.closest('#tour'))return
 const d=el.dataset
 if(d.role){role=d.role;routeNo=0;query='';addr();index();return}
 if(d.route!==undefined){routeNo=+d.route;route(routeNo);return}
 if(d.pin!==undefined){
  pin=pin===+d.pin?-1:+d.pin;highlight()
  if(viewer.open)showZoom()
  else if(matchMedia('(max-width:760px)').matches&&pin>=0)enlarge()
  return
 }
 switch(d.cmd){
  case 'language':language();break
  case 'tour':startTour();break
  case 'zoom':enlarge();break
  case 'close':viewer.close();break
  case 'plus':case 'minus':zoom=Math.max(1,Math.min(3,zoom+(d.cmd==='plus'?.5:-.5)));showZoom();break
  case 'clear':query='';$('#q').value='';find();$('#q').focus();break
 }
})
window.addEventListener('resize',()=>{if(viewer.open)showZoom()})
window.addEventListener('hashchange',()=>{pin=-1;render()})
let touch=null
document.addEventListener('touchstart',e=>{touch=chapter&&!$('dialog[open]')&&e.touches.length===1&&e.touches[0].clientX>25?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{
 if(!touch||!chapter||$('dialog[open]'))return
 const p=e.changedTouches[0],dx=p.clientX-touch.clientX
 if(Math.abs(dx)>85&&Math.abs(p.clientY-touch.clientY)<40)$('.turn .'+(dx<0?'right':'left'))?.click()
 touch=null
},{passive:true})
render()
