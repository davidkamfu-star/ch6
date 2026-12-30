'use strict';
const $=s=>document.getElementById(s), read=k=>{try{return localStorage.getItem(k)}catch{}}, data=k=>{try{return JSON.parse(read(k))||{}}catch{return {}}};
const en=(incoming.get('lang')||read('hub.lang'))==='en', t=(a,b)=>en?b:a, lang=t('zh','en'), p1='bank.html?lang='+lang,p2='paper2/index.html?lang='+lang,lab='geometry/classroom.html?lang='+lang+'&q=',notes='revision/index.html?lang='+lang;
document.documentElement.lang=t('zh-Hant','en');
try{localStorage.setItem('hub.lang',lang)}catch{}
const paths={Home:'<path d="m3 10 9-8 9 8v10q0 2-2 2h-5v-8h-4v8H5q-2 0-2-2z"/>',Cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',Play:'<path fill="currentColor" d="m6 3 14 9-14 9z"/>',Pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',Headphones:'<path d="M3 14v-2a9 9 0 1 1 18 0v2"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',Grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',X:'<path d="m5 5 14 14M5 19 19 5"/>',Hand:'<path d="M7 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 10-11 9-14 4L2 13c-1-2 1-3 2-2l3 3z"/>'};
const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]||svgPaths[name]}</svg>`;
const home=t('首頁','Home'),practice=t('練習','Practice'),geo=t('3D 研習室','3D Lab'),errors=t('錯題簿','Mistakes'),stats=t('學習紀錄','Progress'),teacher=t('教師工具','Teacher tools'),search=t('搜尋試題','Search'),all=t('全部','All'),labTitle=t('3D 幾何研習室','3D Geometry Lab'),one=t('卷一','Paper 1'),two=t('卷二','Paper 2'),topics=[t('立體三角學','3D trigonometry'),t('三角形的心','Triangle centres')];
const tab=(key,name,i)=>`<button data-open="${key}">${i?icon(i):''}${name}</button>`;
$('top').innerHTML=`<div class="frame bar"><a class="brand" href="?lang=${lang}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a>
<nav><a aria-current="page" href="?lang=${lang}">${home}</a>${tab('practice',practice)}${tab('lab',geo)}${tab('stats',stats)}${tab('teacher',teacher)}</nav>
<div class="actions"><button data-open="search" class="find" aria-label="${search}">${icon('Search',20)}<span>${search}</span><kbd>/</kbd></button>
<a class="lang" href="?lang=${t('en','zh')}">${icon('Globe',19)}${t('EN','繁中')}</a><button class="menu" aria-label="${teacher}" data-open="teacher">${icon('Menu',23)}</button></div></div>`;
$('dock').innerHTML=`<a href="?lang=${lang}" aria-current="page">${icon('Home')}${home}</a>${tab('practice',practice,'BookOpen')}${tab('lab',t('3D 幾何','3D Lab'),'Cube')}${tab('wrong',errors,'BookMarked')}${tab('stats',t('紀錄','Progress'),'ChartNoAxesColumn')}`;
$('copy').innerHTML=`<div class="eyebrow">${icon('Headphones',18)} ${t('廣東話及英語講解','Cantonese & English')}<i></i>${t('同步圖解','Live diagrams')}</div>
<h1><strong>3D</strong> ${t('幾何研習室','Geometry Lab')}</h1>
<p>${t('轉動正四面體，找出斜線 PQ 與底面 QRS 的夾角。','Rotate the tetrahedron to find the angle between edge PQ and the base QRS.')}</p>
<div class="mini">${t('PQ 與底面 QRS 的夾角在哪裏？','Find the angle of PQ to plane QRS.')}</div><div class="ctas"><a class="gold" href="${lab}2025-40">${icon('Play',17)}${t('開始解題','Start lesson')}</a><a href="geometry/index.html?lang=${lang}">${icon('Grid',18)}${t('全部 51 題','All 51 lessons')}</a></div>`;
$('controls').innerHTML=`<span><b>${two} · </b>2025 Q40</span><span class="drag">${icon('Hand',16)}${t('拖動旋轉','Drag to rotate')}</span><button id="motion"></button><button id="reset" aria-label="${t('重設視角','Reset view')}">${icon('RotateCcw',17)}</button>`;
const room=i=>'practice.html?paper='+i+'&lang='+lang;
const papers=[
[room(1),t('卷一長題目','Long questions'),t('286 題 · 逐步評分','286 questions · Mark schemes'),'PAPER 1','sheet'],
[room(2),t('卷二選擇題','Multiple choice'),t('675 題 · 即時批改','675 MCQs · Instant feedback'),'PAPER 2','mc'],
[notes,t('分課題筆記','Topic notes'),t('38 個課題 · 重點例題','38 topics · Worked examples'),'REVISION','book']];
const options={
practice:[...papers.map(([l,n,d],i)=>[l,n,d,['PenLine','SquareCheckBig','BookOpen'][i]]),[p1+'&study=train',t('卷一計時練習','Timed Paper 1 practice'),t('選擇課題、題數及時限','Choose topics, length and time limit'),'Clock3'],[p2+'&mode=mock',t('卷二模擬試','Paper 2 mock'),t('45 題 · 75 分鐘','45 questions · 75 minutes'),'ClipboardList']],
wrong:[[p1+'&study=mistakes',one,t('重做失分題，記錄錯誤原因','Retry questions and review errors'),'NotebookPen'],[p2+'&mode=wrong',two,t('重做答錯的選擇題','Revisit missed MC questions'),'SquareCheckBig']],
teacher:[[p1+'&view=smart',t('智能出卷','Generate a paper'),t('卷一 · 按課題和分數組卷','Paper 1 · Choose topics and marks'),'WandSparkles'],[p1+'&view=saved',t('我的試卷','Saved papers'),t('卷一 · 開啟已儲存的試卷','Paper 1 · Open a saved paper'),'FolderOpen'],[p1,t('卷一 PDF','Paper 1 PDF'),t('選題後製作學生版及教師版','Select questions and build both editions'),'FileText'],[p2,t('卷二 PDF','Paper 2 PDF'),t('按年份或課題匯出兩個版本','Export both editions by year or topic'),'Printer']]};
$('practice').innerHTML=`<div class="sectionhead"><h2>${t('練習與溫習','Practice & revision')}</h2><span><b>HKDSE &nbsp;</b>2012–2026</span></div><div class="cards">${papers.map(([link,title,body,type,art])=>`<a class="card ${art}" href="${link}"><div><small>${type}</small><h3>${title}</h3><p>${body}</p></div><img src="${art}.svg" alt=""></a>`).join('')}</div>`;
const tools=[['mock','Clock3',t('限時模擬試','Timed mock'),t('卷二 · 75 分鐘','Paper 2 · 75 min')],['wrong','BookMarked',errors,t('重做失分題','Retry questions')],['stats','ChartNoAxesColumn',stats,t('查看練習表現','Review your work')],['teacher','GraduationCap',teacher,t('出卷及匯出 PDF','Papers & PDFs')]];
$('tools').innerHTML=`<h2>${t('常用工具','Quick tools')}</h2><div class="quick">${tools.map(([key,i,n,d])=>`<button data-open="${key}"><b>${icon(i,24)}</b><span>${n}<small>${d}</small></span></button>`).join('')}</div>`;
const readHistory=()=>{
 const a=data('dse-math-study-v1'),b=data('wongsir.math.p2.v1'),g=read('hub.geometry.last'),r=b.sessions?.[b.last],links=[];
 for(const p of [1,2]){const id=data('math.practice.v2.'+p).last;if(catalog.some(x=>x[0]===p&&x[1]===id))links.push([room(p)+'&item='+id,(p===1?one:two)+' · '+id.split('-').slice(-2).join(' Q')])}
 if(catalog.some(q=>q[0]===3&&q[1]===g))links.push([lab+g,geo+' · '+g.replace('-',' Q')]);
 if(a.run?.ids?.length&&!a.run.finished)links.push([p1+'&study=train',one]);
 if(r?.ids?.length&&!r.done)links.push([p2+'&resume=1',two]);
 options.stats=[[p1+'&study=stats',one,(a.attempts?.length||0)+t(' 次作答 · 查看分析',' attempts · Review performance'),'ChartNoAxesColumn'],[p2,t('卷二練習紀錄','Paper 2 history'),Object.keys(b.log||{}).length+t(' 題已作答 · 查看練習',' questions answered · Open practice'),'History'],[p1+'&study=plan',t('卷一溫習計劃','Paper 1 study plan'),t('按練習紀錄安排溫習','Plan revision from recent work'),'CalendarDays']];
 $('recent').innerHTML=links.length?`<div class="resume">${icon('History',19)}${t('最近開啟','Recent')}${links.map(([l,n])=>`<a href="${l}">${n}</a>`).join('')}</div>`:'';
};
readHistory();window.addEventListener('pageshow',readHistory);
const panel=$('panel'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function show(key){
 if(key==='teacher'){location.href='teacher.html?lang='+lang;return}
 if(key==='stats'||key==='wrong'){location.href='progress.html?lang='+lang+(key==='wrong'?'#mistakes':'');return}
 if(key==='mock'){location.href=p2+'&mode=mock';return}
 const title={practice,teacher,lab:labTitle,wrong:errors,stats,search}[key],isLab=key==='lab';
 $('inside').innerHTML=`<div class="panelhead"><h2 id="panelTitle">${title}</h2><button id="close" aria-label="${t('關閉','Close')}">${icon('X')}</button></div>`;
 $('close').onclick=()=>panel.close();
 if(options[key]){
 $('inside').insertAdjacentHTML('beforeend',`<div class="choices">${options[key].map(([url,n,d,i])=>`<a href="${url}">${icon(i,24)}<span>${n}<small>${d}</small></span></a>`).join('')}</div>`);
 }else{
 const filters=isLab?[all+' 51',topics[0]+' 27',topics[1]+' 24']:[all,one,two,geo];
 $('inside').insertAdjacentHTML('beforeend',`<div class="input">${icon('Search')}<input type="search" id="term" autocomplete="off" aria-label="${search}" placeholder="${t('輸入年份、題號或課題，如 2025 Q40','Year, number or topic, e.g. 2025 Q40')}"></div><div class="filters">${filters.map((f,i)=>`<button value="${i}">${f}</button>`).join('')}</div><div id="found" role="status"></div><div id="results"></div>`);
 let filter=0;
 const sorted=isLab?catalog.slice(0,51):[...catalog].sort((a,b)=>b[1].split('-').at(-2)-a[1].split('-').at(-2)||a[0]-b[0]||a[1].split('-').at(-1)-b[1].split('-').at(-1));
 function list(){
 panel.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',+b.value===filter));
 const words=$('term').value.toLowerCase().normalize('NFKC').replace(/(20\d\d)\s*[-年]?\s*(?:q|第)?\s*(\d{1,2})題?/g,'$1 q$2').replace(/第\s*(\d+)題/g,'q$1').trim().split(/\s+/);
 const matches=sorted.filter(([p,id,zh,eng,k,z,e])=>{
 if(filter&&(isLab?k+1!==filter:p!==filter))return false;
 const [yr,num]=id.split('-').slice(-2);
 const text=[yr,'q'+Number(num),zh,eng,z,e,p===3?['3d 幾何 geometry',k?'三角形的心 三角形四心 triangle centres centers':'立體三角學 trigonometry'].join(' '):p===1?'卷一 paper 1 '+id.split('-')[0]:'卷二 paper 2'].join(' ').toLowerCase();
 return words.every(w=>/^q\d+$/.test(w)?'q'+Number(w.slice(1))==='q'+Number(num):text.includes(w));
 });
 $('found').textContent=matches.length+t(' 個結果',' results');
 $('results').innerHTML=matches.map(([p,id,zh,eng,k,z,e])=>{
 const [yr,num]=id.split('-').slice(-2),url=p===3?lab+id:room(p)+'&item='+id;
 return `<a href="${url}"><span class="tag t${p}">${[null,one,two,'3D'][p]}</span><span><b>${esc(t(zh,eng)||t(z,e))}</b><small>${yr} Q${+num} · ${esc(p===3?topics[k]:p===1?t(z,e):two)}</small></span></a>`;
 }).join('')||`<p>${t('找不到試題。請試試其他年份或課題。','Try a different year or topic.')}</p>`;
 $('results').scrollTop=0;
 }
 $('term').oninput=list;panel.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{filter=+b.value;list()});list();
 }
 panel.showModal();if(!isLab&&$('term'))$('term').focus();
}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-open]');if(b)show(b.dataset.open);if(ev.target===panel)panel.close()});
document.addEventListener('keydown',ev=>{if(ev.key==='/'&&!panel.open&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();show('search')}});


if(['stats','lab','wrong','practice','teacher'].includes(incoming.get('panel'))){show(incoming.get('panel'));history.replaceState(null,'','?lang='+lang)}
