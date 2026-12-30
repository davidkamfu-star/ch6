'use strict'
const $=s=>document.getElementById(s),args=new URLSearchParams(location.search)
let en=args.get('lang')==='en',t=(z,e)=>en?e:z,lang=()=>en?'en':'zh',cat=['0','1'].includes(args.get('cat'))?Number(args.get('cat')):-1
const url5=(key,rest='')=>'classroom.html?lang='+lang()+'&q='+key+rest
const label5=x=>x.key.replace('-',' Q')+'  ·  '+(en?'P'+x.paper:(x.paper===1?'卷一':'卷二'))
function repaint(){
 $('hub').href=$('logo').href='../?lang='+lang()
 document.documentElement.lang=t('zh-Hant-HK','en');$('title').textContent=document.title=t('3D 幾何研習室','3D Geometry Lab');$('lang').textContent=t('English','繁中')
 $('intro').innerHTML=`<div class="eyebrow">2025 · PAPER 2 · Q40</div><h1>${t('線面角在哪裏？','Which angle?')}</h1><p>${t('轉動正四面體，畫出投影，<br>再抽出直角三角形。','Rotate the tetrahedron, project an edge and extract a right triangle.')}</p><a class="start" href="q40.html?lang=${lang()}&build=1">${icon5('play')}${t('跟着畫一次','Build it step by step')}</a>`
 $('centIntro').innerHTML=`<h2>${t('三角形四心實驗室','Triangle centres')}</h2><p>${t('拖動頂點，比較四心位置。','Drag a vertex to compare all four centres.')}</p><a href="centres.html?lang=${lang()}">${t('自由探索','Explore')}${icon5('arrow')}</a>`
 $('head').textContent=t('互動題庫','Question library')
 $('search').placeholder=t('搜尋年份、題號或名稱','Search year, question or title');$('search').setAttribute('aria-label',$('search').placeholder)
 function sel(id,h,rows){return `<select id="${id}" aria-label="${h}"><option value="">${h}</option>${rows.map(([val,txt])=>`<option value="${val}">${txt}</option>`).join('')}</select>`}
 const before=['year','paper','topic','lvl','status','sort'].map(k=>$(k)?.value||'')
 $('filter').innerHTML=`<div id="tabs">${[t('全部','All')+' 51',t('立體三角','3D trig')+' 27',t('三角形的心','Centres')+' 24'].map((n,i)=>`<button data-cat="${i-1}">${n}</button>`).join('')}</div>
 <div class="sels">${sel('year',t('年份','Year'),Array.from({length:15},(_,i)=>[2026-i,2026-i]))+sel('paper',t('試卷','Paper'),[[1,t('卷一','Paper 1')],[2,t('卷二','Paper 2')]])+sel('topic',t('細分課題','Subtopic'),Object.entries(names5).map(([k,a])=>[k,a[+en]]))+sel('lvl',t('難度','Level'),[1,2,3].map(i=>[i,level5[i][+en]]))+sel('status',t('學習狀態','Status'),[['stars',t('已收藏','Saved')],['built',t('已完成作圖','Constructed')],['retry',t('待重溫','To review')],['wrong',t('曾答錯','Missed')],['tried',t('已嘗試','Attempted')]])+sel('sort',t('按年份排列','Newest first'),[['route',t('由淺入深','Easy first')]])}<button id="reset">${t('重設','Reset')}</button></div>`
 document.querySelectorAll('select').forEach((e,i)=>{e.value=before[i];e.onchange=show})
 $('reset').onclick=()=>{document.querySelectorAll('select').forEach(e=>e.value='');cat=-1;$('search').value='';show()}
 $('search').oninput=show
 document.querySelectorAll('[data-cat]').forEach(e=>e.onclick=()=>{cat=+e.dataset.cat;$('topic').value='';show()})
 show()
}
function show(){
 const journal=journal6.read();progress6(journal);if(args.get("progress")==="1")return
 const q=records.last,prev=records.row[q],last=BANK.find(x=>x.key===q)
 $('resume').innerHTML=last?`<a href="${url5(q,'&step='+prev.step+'&mode='+(prev.mode==='exam'?'guide':prev.mode))}">${icon5('again')}${t('繼續學習','Continue')} · ${q.replace('-',' Q')}　${last[lang()]}${icon5('arrow')}</a>`:''
 const search=$('search').value.trim().toLowerCase().replace(/[\s-]/g,''),langKey=lang()
 let rows=BANK.filter(x=>{
  let k=x.key,r=records.row[k]||{}
  return (cat===-1||x.cat===cat)&&['year','paper','topic','lvl'].every((f,i)=>!$(f).value||$(f).value==[k.slice(0,4),x.paper,x.topic,x.lvl][i])&&(!search||(k.replace('-','q')+k.replace('-','')+x.zh+x.en+names5[x.topic].join('')).replace(/\s/g,'').toLowerCase().includes(search))&&(!$('status').value||({stars:records.starred(k),retry:journal.retry.has(k),wrong:r.missed||journal.miss.has(k),built:r.constructed,tried:r.attempted||journal.tried.has(k)})[$('status').value])
 }).sort((a,b)=>($('sort').value==='route'?a.lvl-b.lvl:0)||b.key.localeCompare(a.key))
 document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',cat==b.dataset.cat))
 $('count').textContent=rows.length+' / 51'
 $('list').innerHTML=rows.map(x=>{
  const r=records.row[x.key]||{},saved=records.starred(x.key)
  return `<article><a href="${url5(x.key)}"><i class="badge type${x.cat}">${icon5(x.cat?'tri':'cube')}</i><div><small>${label5(x)}</small><b>${x[langKey]}</b></div></a>
  <button data-star="${x.key}" aria-pressed="${saved}" aria-label="${(saved?t('取消收藏','Unsave '):t('收藏','Save '))+x.key}">${icon5('save')}</button>
  <div class="meta"><span>${names5[x.topic][+en]}</span><span>${level5[x.lvl][+en]}</span>${r.constructed?`<em>✓ ${t('已作圖','Built')}</em>`:''}</div>
  <div class="links"><a href="${url5(x.key)}">${icon5('sound')}${t('逐步教學','Learn')}</a><a href="${url5(x.key,'&mode=practice')}">${icon5('practice')}${t('圖上練習','Construct')}</a><a href="${url5(x.key,'&mode=exam')}">${t('考試','Exam')}</a></div></article>`
 }).join('')||`<p>${t('找不到相符的題目。請重設篩選。','No matches. Reset the filters to try again.')}</p>`
 $('local').textContent=records.local?t('收藏及作答紀錄只保存在這個瀏覽器。','Bookmarks and progress stay in this browser.'):t('目前未能儲存進度。','Progress is unavailable in this browser.')
}
$('find').insertAdjacentHTML('afterbegin',icon5('search'))
$('list').onclick=e=>{let b=e.target.closest('[data-star]');if(!b)return;records.star(b.dataset.star);show()}
$('lang').onclick=()=>{en=!en;repaint();try{const u=new URL(location.href);u.searchParams.set('lang',lang());history.replaceState(null,'',u)}catch{}}
window.addEventListener('pageshow',()=>{records.load();show()});repaint()
