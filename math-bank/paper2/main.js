'use strict';
(() => {
const {items:Q,topics,tips,sample,assets}=DATA;
const byId=Object.fromEntries(Q.map(q=>[q.id,q])),years=[...new Set(Q.map(q=>q.y))].reverse();
const $=s=>document.querySelector(s),app=$('#app'),pop=$('#pop');
const key='wongsir.math.p2.v1'+(sample?'.demo':'');
let db={},volatile=false,damaged=false
const object22=x=>x&&typeof x==='object'&&!Array.isArray(x)
function read22(){
 const text=localStorage.getItem(key)
 const raw=text==null?{}:JSON.parse(text)
 if(!object22(raw)||(raw.sessions!=null&&!object22(raw.sessions))||
    (raw.log!=null&&(!object22(raw.log)||!Object.values(raw.log).every(object22)))||
    (raw.past!=null&&!Array.isArray(raw.past)))throw Error()
 for(const row of Object.values(raw.sessions||{})){
  if(!object22(row)||!Array.isArray(row.ids)||!row.ids.length||
     row.ids.some(id=>!Object.hasOwn(byId,id))||!object22(row.a)||!object22(row.flag)||
     !Number.isInteger(row.i)||row.i<0||row.i>=row.ids.length)throw Error()
 }
 return raw
}
try{db=read22()}catch{volatile=damaged=true}
db.log??={}; db.sessions??={};
// Reload marks from single-question practice. Never overwrite another tab's paper
// when this tab saves an answer, a timer tick or its reading position.
let saved22=JSON.stringify(db.sessions)
function syncMarks(){
 if(volatile)return
 try{
  const latest=read22()
  if(latest.log){db.log=latest.log;db.past=latest.past||[]}
 }catch{volatile=damaged=true}
}
window.addEventListener('storage',e=>{if(e.key===key)syncMarks()});
window.addEventListener('pageshow',e=>{if(e.persisted)syncMarks()});
let en=(new URLSearchParams(location.search).get('lang')||db.lang)==='en';
let mode='year',year=2026,level=0,topic=0,skill='',mock='mix',page='home',s=db.sessions[db.last];
const t=(a,b)=>en?b:a,lang=()=>t('ZH','EN'),name=i=>topics[i][+en],pad=n=>String(n).padStart(2,'0');
const btn=(a,label,c='',attr='')=>'<button type="button" data-do="'+a+'" class="'+c+'" '+attr+'>'+label+'</button>';
const icon=(key,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({
 year:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2m4 0h2M8 17h2',
 topic:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 mock:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 2h6m-3 3V2m0 12 4-4',
 wrong:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .8 7M9 14l2 2 5-6',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6M10 7v6',
 flag:'M5 22V3h14l-3 5 3 5H5',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 check:'m4 12 5 5L20 6',x:'M6 6l12 12M18 6 6 18'
})[key]+'"/></svg>';
function save(){
 db.lang=t('zh','en');
 if(!damaged)try{
  const latest=read22(),before=JSON.parse(saved22),other=latest.sessions||{}
  const current=JSON.stringify(db.sessions)
  for(const k of Object.keys(before)){
   if(!Object.hasOwn(db.sessions,k)&&JSON.stringify(before[k])===JSON.stringify(other[k]))delete other[k]
  }
  for(const [k,row] of Object.entries(db.sessions)){
   if(JSON.stringify(row)!==JSON.stringify(before[k]))other[k]=row
  }
  localStorage.setItem(key,JSON.stringify({...latest,...db,sessions:other}))
  saved22=current
 }catch{volatile=true}
 if(volatile)$('#alert').textContent=t('此瀏覽器無法儲存，離開頁面後進度或會遺失。','Storage unavailable. Progress may be lost when you leave.');
}
const art=`<svg viewBox="0 0 420 200" aria-hidden="true" class="art">
<defs><pattern id="mesh" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" stroke="#bfdeff" opacity=".28" fill="none"/></pattern></defs>
<rect width="420" height="200" fill="url(#mesh)"/><g fill="none" stroke-linejoin="round">
<path d="M20 133H400m-8-5 8 5-8 5M210 185V10l-5 8m5-8 5 8" stroke="#bddfff" stroke-width="1.8"/>
<path d="M80 133 210 38 322 133Z" fill="#80c7ff" fill-opacity=".15" stroke="#92deff" stroke-width="2.3"/>
<path d="M80 133 210 38 322 133" stroke="#c2e7ff" stroke-dasharray="5 5" stroke-width="2"/>
<path d="M50 20 Q193 298 359 21" stroke="#ffce54" stroke-width="4"/>
<circle cx="210" cy="133" r="95" stroke="#bde4ff" stroke-width="1.7"/>
<path d="M198 133v-12h12" stroke="#fff" stroke-width="2"/></g>
<g fill="#ffda67" stroke="#2144a8" stroke-width="2"><circle cx="80" cy="133" r="6"/><circle cx="210" cy="38" r="6"/><circle cx="322" cy="133" r="6"/></g>
<g fill="white" font-family="Georgia,serif" font-size="18" font-style="italic"><text x="62" y="155">A</text><text x="222" y="35">C</text><text x="330" y="155">B</text><text x="390" y="157">x</text><text x="191" y="19">y</text></g></svg>`;
function head(){
 document.documentElement.lang=t('zh-Hant','en');
 document.title=t('卷二互動練習','Paper 2 practice')+' · HKDSE Maths';
 $('header').innerHTML='<div class="wrap row">'+btn('hub','<b class="logo">Σ</b>'+t('DSE 數學題庫','DSE Maths'),'brand')+'<div class="row right">'+(page!=='home'?btn('home',icon('back',17)+t('練習首頁','Home'),'plain'):(!sample&&location.protocol!=='file:'?'<a href="https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang='+t('zh','en')+'">'+t('卷一','Paper 1')+'</a>':''))+(page==='home'?'<a href="../practice.html?paper=2&amp;lang='+t('zh','en')+'">'+t('逐題練習','Practice')+'</a>':'')+btn('lang',t('English','繁中'),'soft')+'</div></div>';
}
const log=q=>db.log[q.id],wrong=()=>Q.filter(q=>log(q)?.wrong);
const count=arr=>arr.filter(log).length,marks=arr=>arr.filter(q=>log(q)&&!log(q).wrong).length;
const meter=(a,b)=>'<div class="bar"><i style="width:'+100*a/(b||1)+'%"></i></div>';
const modes=()=>({year:t('逐年操卷','By year'),topic:t('課題練習','By topic'),mock:t('限時模擬','Timed mock'),wrong:t('錯題重溫','Mistakes')});
const levelText=()=>[t('全卷','Full paper'),'Level 2','Level 3','Level 4'];
const paths=()=>[t('逐題批改，可隨時跳題。','Instant feedback. Jump to any question.'),t('Q1–10　先練基本運算。','Q1–10 · Start with core calculations.'),t('Q11–30　集中應用及幾何。','Q11–30 · Practise applications and geometry.'),t('Q31–45　挑戰綜合題。','Q31–45 · Tackle mixed problems.')];
const group=()=>Q.filter(q=>q.y===year&&(!level||(level===1?q.n<=10:level===2?q.n>10&&q.n<=30:q.n>30)));
const topicQs=()=>Q.filter(q=>q.t===topic&&(!skill||q.ZH.label===skill)).sort((a,b)=>a.n-b.n||b.y-a.y);
const nQs=n=>t(n+' 題',n+(n===1?' question':' questions'));
function geometry(q){
 if(sample||location.protocol==='file:'||(q&&!["2012-40","2013-40","2013-43","2014-40","2015-42","2016-39","2017-39","2017-41","2018-41","2019-40","2019-41","2020-38","2020-40","2021-41","2022-40","2022-41","2023-40","2024-40","2024-41","2025-40","2025-41","2026-40"].includes(q.id)))return '';
 return '<a style="color:#1245ab;margin-top:12px" href="../geometry/?lang='+t('zh','en')+'&amp;q='+(q?q.id:'2022-41')+'" target="_blank" rel="noopener">'+t('3D 幾何研習室','3D Geometry Lab')+icon('arrow',17)+'</a>';
}
function home(){
 const pending=Object.values(db.sessions).filter(x=>!x.done).sort((a,b)=>b.time-a.time);
 const tried=count(Q),w=wrong().length;
 app.innerHTML=`<section class="banner"><div class="eyebrow">HKDSE MATHEMATICS　/　PAPER 2</div><h1>${t('卷二互動練習','Paper 2 practice')}</h1>
 <p>${sample?t('2026 試用版','2026 trial'):'2012 – 2026'}　·　${nQs(Q.length)}　·　${t('19 個課題','19 topics')}</p>${geometry()}${art}</section>
 ${pending.length?'<div class="resume row">'+icon('book')+'<div><b>'+t('繼續上次練習','Resume')+' · '+title(pending[0])+'</b><small>'+answered(pending[0])+' / '+pending[0].ids.length+t(' 已作答',' answered')+(pending[0].mode==='mock'?t(' · 計時中',' · Timer running'):'')+'</small></div>'+btn('resume:'+pending[0].key,t('繼續','Resume')+icon('arrow',17),'right primary')+'</div>':''}
 <nav>${Object.entries(modes()).map(([k,v])=>btn('mode:'+k,icon(k)+v+(k==='wrong'&&w?' ('+w+')':''),mode===k?'active':'','aria-pressed="'+(mode===k)+'"')).join('')}</nav>
 <div class="columns"><section class="card" id="picker"></section><aside class="card">
 <h2>${t('我的進度','My progress')}</h2><div class="stats"><div><strong>${tried}</strong> / ${Q.length}<small>${t('已練習','Attempted')}</small></div>
 <div><strong>${tried?Math.round(100*marks(Q)/tried)+'%':'—'}</strong><small>${t('最近一次答對率','Latest accuracy')}</small></div></div>
 ${meter(tried,Q.length)}<p class="fine">${t('按每題最後一次批改計算，紀錄儲存在此瀏覽器。','Based on the last marked attempt for each question. Saved in this browser.')}</p>
 ${btn('mode:wrong',icon('wrong')+t('重練錯題','Retry mistakes')+' · '+w,'full soft')}
 ${Object.keys(db.sessions).length?'<hr><h3>'+t('練習紀錄','Sessions')+'</h3>'+Object.values(db.sessions).sort((a,b)=>b.time-a.time).map(x=>btn('resume:'+x.key,'<span>'+title(x)+'</span><b>'+(x.done?x.ids.filter(id=>x.a[id]===byId[id].answer).length+'/'+x.ids.length+' · '+t('成績','Result'):answered(x)+'/'+x.ids.length)+'</b>','session')).join(''):''}
 </aside></div><footer>WONG SIR　 /　HKDSE MATHEMATICS　 ·　${t('個人溫習','Private study')}</footer>`;
 picker();
}
function picker(){
 let body='',qs=[];
 if(mode==='year'){
  qs=group();
  body=`<h2>${t('選擇年份','Choose a year')}</h2><div class="years">${years.map(y=>btn('year:'+y,y+(y===year?icon('check',16):''),year===y?'chosen':'')).join('')}</div>
  <h3>${t('練習範圍','Practice range')}</h3><div class="levels">${levelText().map((a,i)=>btn('level:'+i,a,level===i?'chosen':'')).join('')}</div>
  <p>${paths()[level]}</p><small>${t('按題號分段的溫習建議，並非官方分級。','Suggested question ranges, not official difficulty ratings.')}</small>`;
 }else if(mode==='topic'){
  qs=topicQs();
  const labs=[...new Map(Q.filter(q=>q.t===topic).map(q=>[q.ZH.label,q[lang()].label]))];
  body='<h2>'+t('選擇課題','Choose a topic')+'</h2><label>'+t('課題','Topic')+'<select id="topic">'+topics.map((_,i)=>'<option value="'+i+'" '+(topic===i?'selected':'')+'>'+pad(i+1)+'　'+name(i)+' ('+Q.filter(q=>q.t===i).length+')</option>').join('')+'</select></label><label>'+t('考點','Skill')+'<select id="skill"><option value="">'+t('全部考點','All skills')+'</option>'+labs.map(([z,v])=>'<option value="'+z+'" '+(skill===z?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>'+t('由較前題號開始，循序練習。','Start with earlier question numbers and work up.')+'</p>';
 }else if(mode==='mock'){
  qs=Q.slice(0,45);
  body='<h2>'+t('45 題限時模擬','45-question mock')+'</h2><label>'+t('試卷','Paper')+'<select id="mock">'+[['mix',t('混合年份 · 每個題號抽一題','Mixed years · one per question number')],...years.map(y=>[y,y])].filter(a=>!sample||a[0]!=='mix').map(([v,n])=>'<option value="'+v+'" '+(String(mock)===String(v)?'selected':'')+'>'+n+'</option>').join('')+'</select></label><h3>75 '+t('分鐘','minutes')+'</h3><p>'+t('可改答案、標記及跳題。交卷後才顯示詳解，未答計零分。離開頁面仍會計時，到時自動交卷。','Change answers, flag and skip. Solutions unlock after submission. Blanks score zero. The clock runs while away and submits at the deadline.')+'</p>';
 }else{
  qs=wrong();
  body='<h2>'+t('錯題重溫','Mistake review')+'</h2><p>'+(qs.length?t('重答正確後，該題會自動移出錯題簿。','A correct retry clears that question.'):t('暫時沒有錯題。完成練習後，答錯及交卷時未答的題目會在這裏出現。','No mistakes yet. Incorrect and submitted blank answers will appear here.'))+'</p>';
 }
 const existing=db.sessions[sessionKey()];
 const keep=existing&&!existing.done;
 $('#picker').innerHTML=body+(qs.length||keep?'<div class="start row"><div><strong>'+nQs(keep?existing.ids.length:qs.length)+'</strong><small>'+(keep?answered(existing)+' '+t('已作答','answered'):mode==='mock'?t('交卷後批改','Marked at the end'):t('逐題批改','Instant feedback'))+'</small></div>'+btn('start',(keep?t('繼續練習','Continue'):mode==='mock'?t('開始計時','Start timer'):t('開始練習','Start practice'))+icon('arrow',18),'primary right')+'</div>':btn('mode:year',t('選擇年份','Choose a year'),'primary'))+
 (mode==='wrong'?qs.map(q=>btn('retry:'+q.id,q.y+' Q'+q.n+' · '+q[lang()].label+icon('arrow',16),'session')).join(''):'');
 if(!sample&&qs.length&&(mode==='year'||mode==='topic')){
  $('#picker').insertAdjacentHTML('beforeend','<section class="pdfTools"><h3>'+t('匯出 PDF','Export PDF')+' · '+nQs(qs.length)+'</h3><small>'+
   t('學生版只含試題。教師版每題後附圖解及逐步詳解。','Student copies contain questions only. Teacher copies include worked solutions after each question.')+
   '</small><div>'+btn('pdf:student',t('學生版 PDF','Student PDF'),'soft')+btn('pdf:teacher',t('教師版 PDF','Teacher PDF'),'soft')+'</div></section>');
 }
}
async function exportPaper(teacher){
 if(pop.open)return;
 const items=mode==='year'?group():topicQs();
 if(!items.length)return;
 const scope=mode==='year'?year+(level?' · '+levelText()[level]:''):name(topic)+(skill?' · '+items[0][lang()].label:'');
 const range=mode==='year'?year+(level?'_Level'+(level+1):''):'Topic'+pad(topic+1)+(skill?'_Skill'+pad($('#skill').selectedIndex):'');
 const filename='HKDSE_Maths_P2_'+range+'_'+lang()+'_'+(teacher?'Teacher':'Student')+'.pdf';
 const job=new AbortController();
 const cancel=()=>job.abort();
 pop.className='confirm';pop.innerHTML='<h2>'+t('正在製作 PDF','Preparing PDF')+'</h2><p role="status"></p><progress></progress>'+btn('close',t('取消','Cancel'),'full');
 const status=pop.querySelector('p'),bar=pop.querySelector('progress');
 status.textContent=scope;bar.max=items.length;bar.value=0;
 pop.addEventListener('close',cancel,{once:true});pop.showModal();
 try{
  if(typeof Paper2PDF==='undefined'||!window.PDFLib?.PDFDocument)throw Error('PDF library unavailable');
  const bytes=await Paper2PDF.build({items,lang:lang(),teacher,scope,source:sheet,signal:job.signal,
   progress:(n,total)=>{bar.value=n;status.textContent=scope+' · '+n+' / '+total}});
  if(job.signal.aborted||!pop.open)return;
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  pop.innerHTML='<h2>'+t('PDF 已備妥','PDF ready')+'</h2><p></p><div class="row"><a class="primary">'+t('再次下載','Download again')+'</a>'+btn('close',t('完成','Done'),'right')+'</div>';
  pop.querySelector('p').textContent=filename;
  const link=pop.querySelector('a');link.href=url;link.download=filename;
  pop.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true});
  link.click();
 }catch(e){
  if(job.signal.aborted||!pop.open)return;
  console.error('Paper 2 export',e);
  pop.innerHTML='<h2>'+t('無法匯出 PDF','PDF export failed')+'</h2><p>'+
   t('請檢查網絡連線，重新整理頁面後再試。','Check your connection, refresh the page and try again.')+'</p>'+btn('close',t('關閉','Close'),'full');
 }
}
function sessionKey(){return mode==='year'?'y'+year+'-'+level:mode==='topic'?'t'+topic+'-'+(skill||'all'):mode}
function title(x){
 if(x.ids?.length===1&&x.mode==='year'){const q=byId[x.ids[0]];return q.y+' Q'+q.n}
 return x.mode==='year'?x.year+' · '+levelText()[x.level]:x.mode==='topic'?(x.skill?Q.find(q=>q.ZH.label===x.skill)[lang()].label:name(x.topic)):x.mode==='mock'?(x.mock==='mix'?t('混合','Mixed'):x.mock)+' · '+modes().mock:modes().wrong;
}
const answered=x=>Object.keys(x.a).length;
function start(one){
 const k=one?'r'+one:sessionKey();
 if(db.sessions[k]&&!db.sessions[k].done)return resume(k);
 let arr=one?[byId[one]]:mode==='year'?group():mode==='topic'?topicQs():mode==='wrong'?wrong():Array.from({length:45},(_,i)=>{
  const pool=Q.filter(q=>q.n===i+1&&(mock==='mix'||q.y===+mock));return pool[Math.floor(Math.random()*pool.length)]});
 if(!arr.length)return;
 if(db.sessions[k]?.done){const old=db.sessions[k]; old.key='history-'+old.time;db.sessions[old.key]=old;
 const archive=Object.values(db.sessions).filter(x=>x.key.startsWith('history-')).sort((a,b)=>b.time-a.time);
 for(const x of archive.slice(20))delete db.sessions[x.key];
 }
 s={key:k,mode,year,level,topic,skill,mock,ids:arr.map(q=>q.id),a:{},flag:{},i:0,time:Date.now(),done:false,until:mode==='mock'?Date.now()+75*60000:0};
 db.sessions[k]=s;resume(k);
}
function resume(k){
 s=db.sessions[k];db.last=k;mode=s.mode;year=s.year;level=s.level;topic=s.topic;skill=s.skill;mock=s.mock;
 page=s.done?'result':'quiz';if(!s.done)s.time=Date.now();save();render(true);
}
let timer8=null
function stopWatch8(){
 if(!timer8)return
 const {row,k,start}=timer8
 row.times??={}
 row.times[k]=(row.times[k]||0)+Math.max(0,Date.now()-start)
 timer8=null
}
function watch8(){
 stopWatch8()
 if(page==='quiz'&&s&&!s.done&&!document.hidden&&(s.mode==='mock'||!s.a[s.ids[s.i]]))timer8={row:s,k:s.ids[s.i],start:Date.now()}
}
document.addEventListener('visibilitychange',watch8)
window.addEventListener('pagehide',()=>{if(timer8){stopWatch8();save()}})
window.addEventListener('pageshow',watch8)
function mark(id,a,row=s){
 if(timer8?.row===row&&timer8.k===id)stopWatch8()
 const rec=MathRecords.mark(db,id,a,byId[id].answer)
 if(row?.times?.[id]>0)rec.seconds=Math.floor(row.times[id]/1000)
 return rec
}
function finish(x,expired=false){
 if(x.done)return;
 if(timer8?.row===x)stopWatch8();
 x.done=true;x.expired=expired;x.time=Date.now();
 if(!sample&&x.mode==='mock')for(const id of x.ids)if(x.flag[id])try{MathRecords.bookmark({id,p:2},true)}catch{volatile=true}
 x.ids.forEach(id=>{if(x.mode==='mock'||!x.a[id])mark(id,x.a[id],x)});
 save();
 if(x===s&&page==='quiz'){pop.close();page='result';render(true)}
 else if(page==='home')render();
}
function tick(){
 for(const x of Object.values(db.sessions)){
  if(x.done||!x.until)continue;
  const seconds=Math.ceil((x.until-Date.now())/1000);
  if(seconds<=0){finish(x,true);continue}
  if(x===s&&$('#time'))$('#time').textContent=pad(Math.floor(seconds/60))+':'+pad(seconds%60);
 }
}
const src=file=>assets[file]||'https://davidkamfu-star.github.io/ch6/math-bank/paper2/media/'+file;
const sheet=(q,key=false)=>'../exam-media/'+q.id+lang()+(key?'m':'')+'.webp';
function frame(q,what){
 const alt=what==='q'?t('題目及選項','Question and choices'):what==='diagram'?t('註解圖','Annotated diagram'):t('逐步詳解','Worked steps');
 const {w,h,top,file}=MathsMedia22.crop(q.id+lang(),what)
 return `<button data-do="zoom:${what}" class="frame ${what}" aria-label="${alt} · ${t('放大','Zoom')}" style="--ratio:${100*h/w}%;--width:${Math.round(w*.88)}px"><img draggable="false" alt="${q.y} Q${q.n} ${alt}" style="width:100%;left:0;top:${-100*top/h}%" src="../exam-media/${file}"></button>`
}
function explain(q){
 const tip=tips[q.tip],v=q[lang()],ok=s.a[q.id]===q.answer;
 return `<div id="feedback" tabindex="-1"><div class="verdict ${ok?'good':'bad'}">${icon(ok?'check':'x')}${ok?t('答對了','Correct'):s.a[q.id]?t('你選了 ','You chose ')+s.a[q.id]:t('未作答','Unanswered')}<b class="right">${t('答案','Answer')}　${q.answer}</b></div>
 <small>${t('考核概念','Concept')}　·　${name(q.t)}</small><h2>${v.label}</h2>${geometry(q)}
 <div class="tip"><b>${t('快捷方法','Shortcut')}</b><p>${tip[en?2:0]}</p></div>
 <h3>${t('圖解與步驟','Diagram and steps')}</h3><small>${t('按圖放大，可左右滑動閱讀。','Tap to enlarge, then swipe to read.')}</small>
 ${frame(q,'diagram')}${frame(q,'steps')}
 <div class="tip warning"><b>${t('常見錯誤','Common trap')}</b><p>${tip[en?3:1]}</p></div>
 ${q.note?'<details><summary>'+t('教材修訂紀錄','Source correction')+'</summary><p>'+q.note[en?1:2]+'</p></details>':''}
 </div>`;
}
function board(){
 return '<div class="grid">'+s.ids.map((id,i)=>btn('jump:'+i,(i+1)+(s.flag[id]?'⚑':''),(s.a[id]?'filled ':'')+(s.done?(s.a[id]===byId[id].answer?'yes':'no'):'')+(i===s.i?' here':''),'aria-label="'+byId[id].y+' Q'+byId[id].n+'"')).join('')+'</div>';
}
function openGrid(){
 // Opening and closing a long list must not displace the question underneath.
 pop.className='questionPicker';
 pop.innerHTML=`<div class="row"><h2>${t('選擇試題','Questions')}</h2>
  ${btn('close',icon('x'),'right plain','aria-label="'+t('關閉','Close')+'"')}</div>
  <p>${t('按練習次序跳題。⚑ 為已標記。','Jump by practice position. ⚑ marks flagged items.')}</p>${board()}`;
 const current=pop.querySelector('.here');
 current?.setAttribute('aria-current','step');
 current?.setAttribute('autofocus','');
 pop.showModal();
 if(current)pop.scrollTop=current.offsetTop-(pop.clientHeight-current.offsetHeight)/2
}
function quiz(){
 watch8()
 const id=s.ids[s.i],q=byId[id],a=s.a[id],timed=s.mode==='mock'&&!s.done,shown=s.done||(!timed&&a),v=q[lang()];
 const last=s.i===s.ids.length-1;
 app.innerHTML=`<div class="row summary"><b>${title(s)}</b>${timed?'<strong class="clock" id="time"></strong>':''}${btn(s.done?'results':'finish',s.done?t('成績','Results'):t('交卷','Submit paper'),'right soft')}</div>
 ${meter(answered(s),s.ids.length)}
 <div class="row toolbar">${btn('grid',icon('topic',18)+(s.i+1)+' / '+s.ids.length,'plain','aria-haspopup="dialog"')}<small>${answered(s)} ${t('已答','answered')}</small>
 ${btn('flag',icon('flag',18)+(s.flag[id]?t('已標記','Flagged'):t('標記','Flag')),s.flag[id]?'right gold':'right plain')}</div>
 <article class="card question"><div class="row"><h2>${q.y}　Q${q.n}</h2>${btn('scan',t('原卷','Original')+' p.'+v.p,'right plain')}${btn('zoom:q',icon('zoom',18)+t('放大','Zoom'),'plain','aria-label="'+t('放大題目','Zoom question')+'"')}</div>
 ${frame(q,'q')}
 <div class="choices">${['A','B','C','D'].map(c=>btn('pick:'+c,c,shown?(q.answer===c?'yes':a===c?'no':''):s.pick===c||timed&&a===c?'selected':'',(shown?'disabled ':'')+'aria-pressed="'+(c===(a||s.pick))+'"')).join('')}</div>
 ${shown?explain(q):timed?'<small>'+t('選擇即儲存，交卷前可更改。','Saved on selection. Change any time before submission.')+'</small>':''}
 </article>
 <div class="dock row">${btn('prev',icon('back',18)+t('上一題','Back'),'plain',s.i?'':'disabled')}
 ${!timed&&!shown?btn('next',t('跳過','Skip'),'plain')+btn('check',t('提交答案','Check answer'),'primary right',s.pick?'':'disabled'):btn('next',(last?(s.done?t('看成績','Results'):answered(s)<s.ids.length?t('檢查未答','Find blank'):t('交卷','Submit paper')):t('下一題','Next'))+icon('arrow',18),'primary right')}</div>`;
}
function results(){
 const right=s.ids.filter(id=>s.a[id]===byId[id].answer).length,n=s.ids.length;
 const errors=s.ids.filter(id=>s.a[id]!==byId[id].answer);
 app.innerHTML=`<section class="card result"><div class="eyebrow">${title(s)}</div><h1>${s.expired?t('時間到，已自動交卷','Time up · Auto-submitted'):t('練習成績','Your result')}</h1><div class="score">${right} / ${n}</div>
 <p>${t('答對','Correct')} ${right}　·　${t('答錯','Incorrect')} ${answered(s)-right}　·　${t('未答','Blank')} ${n-answered(s)}</p>
 <div class="row wrapline">${btn('jump:0',t('逐題看詳解','Review answers'),'primary')}${errors.length?btn('jump:'+s.ids.indexOf(errors[0]),t('首題失分','First error'),'soft'):''}${btn('home',t('返回首頁','Home'),'plain')}</div>
 <hr><h3>${t('選題查閱詳解','Select a question to review')}</h3><p>${t('綠色為答對，橙色為答錯或未答。','Green indicates correct. Orange indicates incorrect or blank.')}</p>${board()}
 ${errors.length?'<hr><h3>'+t('建議重溫','Review these skills')+'</h3>'+errors.map(id=>btn('jump:'+s.ids.indexOf(id),byId[id].y+' Q'+byId[id].n+' · '+byId[id][lang()].label+icon('arrow',16),'session')).join(''):''}
 </section>`;
}
function render(top=false){
 stopWatch8()
 head();app.className=page==='home'?'wrap':'wrap narrow';
 if(page==='home')home();else if(page==='quiz')quiz();else results();
 if(top)window.scrollTo(0,0);
}
function modal(kind){
 const q=byId[s.ids[s.i]],v=q[lang()],scan=kind==='scan';
 pop.className='visual';
 pop.innerHTML='<div class="row modalhead"><b>'+q.y+' Q'+q.n+'</b>'+btn('scale','＋ / −','right soft')+btn('close',icon('x'),'plain','aria-label="'+t('關閉','Close')+'"')+'</div><div class="pan"><div class="inside">'+(scan?'<img src="'+src(q.y+lang()+v.p+'.jpg')+'" alt="'+q.y+' Q'+q.n+'"><i style="top:'+v.top+'%;height:'+v.h+'%"></i>':frame(q,kind))+'</div></div>';
 if(scan){$('.inside img').onerror=({target:eventTarget})=>{
  if(!pop.open||!$('.inside')||!$('.inside').contains(eventTarget))return
  $('.inside').classList.add('fit')
  $('.inside').innerHTML='<p>'+t('原卷頁面暫時未能載入，以下是本題。','Original page unavailable. Showing the question instead.')+'</p>'+frame(q,'q')
 };$('.inside img').onload=()=>{if(pop.open&&$('.pan'))$('.pan').scrollTop=$('.inside').offsetHeight*v.top/100-25}}pop.showModal();const pane=$('.pan');pane.scrollTop=scan?$('.inside').offsetHeight*v.top/100-25:0;
}
function ask(){
 const blanks=s.ids.length-answered(s);
 pop.className='confirm';
 pop.innerHTML='<h2>'+t('確認交卷？','Submit paper?')+'</h2><p>'+t('已答 ','Answered ')+answered(s)+' / '+s.ids.length+(blanks?t('。尚有 '+blanks+' 題未答，會計零分。','. '+blanks+' blank answers will score zero.'):'')+'</p><div class="row wrapline">'+btn('close',t('繼續作答','Keep working'),'soft')+(blanks?btn('blank',t('找未答','Find blank'),'plain'):'')+btn('confirm',t('確認交卷','Submit'),'primary right')+'</div>';
 pop.showModal();
}
function go(i){
 const inQuiz=page==='quiz';
 const top=inQuiz?window.scrollY:0;
 s.i=i;delete s.pick;page='quiz';if(!s.done)s.time=Date.now();save();render(!inQuiz);tick();
 if(inQuiz){
  const card=$('.question'),target=Math.min(top,Math.max(0,window.scrollY+card.getBoundingClientRect().top-8));
  if(Math.abs(window.scrollY-target)>1)window.scrollTo({top:target,behavior:'instant'})
 }
}
function blank(){const i=s.ids.findIndex(id=>!s.a[id]);if(i>=0)go(i);else ask()}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]');if(!button||button.disabled)return;
 const [a,v]=button.dataset.do.split(':');
 if(page==='quiz'&&!s.done&&s.until&&Date.now()>=s.until){tick();return}
 if(a==='lang'){en=!en;save();render();tick();return}
 if(a==='hub'){location.href='../?lang='+t('zh','en');return}
 if(a==='home'){page='home';render(true);return}
 if(a==='mode'){mode=v;home();if(button.closest('aside'))$('nav').scrollIntoView();return}
 if(a==='year'||a==='level'){if(a==='year')year=+v;else level=+v;picker();return}
 if(a==='pdf')return exportPaper(v==='teacher');
 if(a==='start')return start();
 if(a==='retry')return start(v);
 if(a==='resume')return resume(v);
 if(a==='close')return pop.close();
 if(a==='scale'||(pop.open&&a==='zoom')){
  const pan=$('.pan'),f=$('.inside'),middle=(pan.scrollTop+pan.clientHeight/2)/f.offsetHeight;
  f.classList.toggle('fit');pan.scrollTop=f.offsetHeight*middle-pan.clientHeight/2;return
 }
 if(a==='scan'||a==='zoom')return modal(a==='scan'?a:v);
 if(a==='jump'){
  if(pop.open){pop.close();if(+v===s.i)return}
  return go(+v)
 }
 if(a==='results'){page='result';render(true);return}
 if(a==='finish')return ask();
 if(a==='confirm'){pop.close();finish(s);return}
 if(a==='blank'){pop.close();return blank()}
 const id=s.ids[s.i];
 if(a==='prev')return go(Math.max(0,s.i-1));
 if(a==='next'){
  if(s.i<s.ids.length-1)return go(s.i+1);
  if(s.done){page='result';render(true);return}
  if(!s.a[id]&&s.ids.every(x=>x===id||s.a[x]))return ask();
  return blank();
 }
 if(a==='grid')return openGrid();
 if(a==='flag'){
  s.flag[id]=!s.flag[id];
  if(!sample&&s.mode!=='mock'&&s.flag[id])try{MathRecords.bookmark({id,p:2},true)}catch{volatile=true}
 }
 if(a==='pick'&&!s.done){
  // Keep the question, image and focused choice mounted on every tap.
  if(s.until){
   s.a[id]=v;
   const count=answered(s);
   $('.bar i').style.width=100*count/s.ids.length+'%';
   $('.toolbar small').textContent=count+' '+t('已答','answered');
  }else{
   if(s.a[id])return;
   s.pick=v;$('.dock [data-do="check"]').disabled=false
  }
  for(const option of app.querySelectorAll('.choices button')){
   const selected=option===button;
   option.classList.toggle('selected',selected);
   option.setAttribute('aria-pressed',String(selected))
  }
  s.time=Date.now();save();tick();return
 }
 if(a==='check'&&!s.done&&!s.until&&s.pick&&!s.a[id]){
  s.a[id]=s.pick;mark(id,s.pick);delete s.pick;
 }
 if(!s.done)s.time=Date.now();save();quiz();tick();
 if(a==='check')$('#feedback')?.focus({preventScroll:true});
});
document.addEventListener('change',e=>{
 if(e.target.id==='topic'){topic=+e.target.value;skill=''}
 else if(e.target.id==='skill')skill=e.target.value;
 else if(e.target.id==='mock')mock=e.target.value;
 else return;
 picker();
});
document.addEventListener('visibilitychange',tick);
window.addEventListener('pageshow',tick);
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.matches('.inside>img'))$('#alert').textContent=t('未能載入題圖，請重新整理。','Image unavailable. Reload to retry.')},true);
if(sample)mock='2026';
const incoming=new URLSearchParams(location.search);
if(['year','topic','mock','wrong'].includes(incoming.get('mode')))mode=incoming.get('mode');
const item=incoming.get('item');
if(incoming.get('mode')==='mock'&&years.includes(Number(incoming.get('year'))))mock=incoming.get('year');
if(Object.hasOwn(byId,item)){mode='year';year=byId[item].y;start(item);history.replaceState(null,'','?lang='+t('zh','en')+'&resume=1')}
else if(incoming.has('resume')&&s&&!s.done)resume(db.last);
render();tick();setInterval(tick,500);
if(volatile)save();
})();
