'use strict'
const el = id => document.getElementById(id)
const svg = (key,size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">${svgPaths[key]}</svg>`
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]))
let en = new URLSearchParams(location.search).get('lang') === 'en'
let section = '', data, topics, counts
const T = (z,e) => en ? e : z
const current = () => topics.find(t => t.id === location.hash.substring(1)) || topics.find(t => t.id === 'A2-16')
const label = t => t.name[+en]
const variations = id => ['A1-9','A2-16'].includes(id)
function topicList(){
 const search = el('query').value.trim().toLowerCase()
 const active = current()
 const filtered = topics.filter(t => (!section || section === t.section) &&
  [t.section,...t.name,...t.focus,...data[t.id].flat()].some(s => s.toLowerCase().includes(search)))
 el('sections').innerHTML = ['', 'A1','A2','B'].map(s =>
  `<button type="button" data-section="${s}" aria-pressed="${section===s}">${s||T('全部','All')}</button>`).join('')
 el('topics').innerHTML = filtered.map(t =>
  `<a href="#${t.id}" ${active.id===t.id?'aria-current="page"':''}><span>${t.section}</span><div>${esc(label(t))}${t.focus[+en]?'<small>'+esc(t.focus[+en])+'</small>':''}</div>${variations(t.id)?'<b>PDF</b>':''}</a>`
 ).join('') || `<p>${T('找不到課題。','No matching topics.')}</p><button id="reset">${T('清除篩選','Clear filters')}</button>`
}
function positionTopic(){
 const target=el('topics').querySelector('[aria-current]')
 if(target)el('topics').scrollTop=Math.max(0,target.offsetTop-el('topics').clientHeight/2)
}
function booklets(){
 const lang=T('ZH','EN')
 const files=[
  [T('兩頁速讀','Quick review'),2,`Ch15_${lang}_Quick_Review`],
  [T('正變與反變','Direct and inverse'),8,`Variations_8p_${lang}_Student`],
  [T('完整學生版','Full student book'),41,`Ch15_${lang}_Student`]
 ]
 return `<section class="booklets">
 <h3>${svg('BookOpen',21)}${T('第 15 章・變分講義','Chapter 15 · Variations')}</h3>
 <div class="shelf">${files.map(([title,n,file])=>`<div class="file">
 <a href="${file}.pdf" target="_blank" rel="noopener"><strong>${title}</strong><small>PDF · ${n}${T(' 頁',' pages')} ${svg('SquareArrowOutUpRight',13)}</small></a>
 <a href="${file}.pdf" download aria-label="${T('下載','Download ')+title}" title="${T('下載','Download ')+title}">${svg('Download')}</a></div>`).join('')}</div></section>`
}
function graph(id){
 const partial = id==='A2-16'
 const X=x=>30+x*(partial?36:6), Y=y=>140-4.85*y
 const points=partial ? [[1,7],[3,23]] : [[9,20],[25,12]]
 const path=Array.from({length:161},(_,i)=>{
  const x=partial?3.25*i/160:5.4+27.6*i/160
  return (i?'L':'M')+X(x).toFixed(2)+' '+Y(partial?5+2*x*x:60/Math.sqrt(x)).toFixed(2)
 }).join('')
 return `<svg class="graph" viewBox="0 0 255 166" role="img" aria-label="${partial?'y = 5 + 2x²':'y = 60/√x'}">
 <path d="M30 8V140H241" stroke="#a9c5ff" fill="none"/>
 <text x="13" y="17">y</text><text x="242" y="154">x</text><text x="13" y="156">0</text>
 <path d="${path}" stroke="#73f2d9" fill="none" stroke-width="3"/>
 ${points.map(([x,y])=>`<path d="M30 ${Y(y)}H${X(x)}V140" fill="none" stroke="#bbd8ff" stroke-dasharray="4 4"/>
 <circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#ffda86"/>
 <text x="${X(x)+9}" y="${Y(y)+(partial?10:-9)}">(${x}, ${y})</text>`).join('')}
 <text x="${partial?158:148}" y="${partial?85:35}">${partial?'y = 5 + 2x²':'y = 60/√x'}</text>${partial?'<text x="158" y="102">x ≥ 0</text>':''}</svg>`
}
function draw(){
 const t=current(), title=label(t), count=counts[t.id]
 const [formula,rule,example,caution,quiz,solution]=data[t.id][+en].map(esc)
 const lang=T('zh','en')
 const practice=`../?lang=${lang}&practice=${t.id}`
 document.title=title+' · '+el('heading').textContent
 el('note').innerHTML=`<div class="banner">
 <div><small>HKDSE　/　${T('卷一','Paper 1')}　/　${t.section}</small><h2>${esc(title)}</h2>
 ${t.focus[+en]?`<div class="focus">${esc(t.focus[+en])}</div>`:''}
 <div class="formula">${formula}</div></div>${variations(t.id)?graph(t.id):''}</div>
 <div class="body">
 <section class="idea"><h3>${svg('BookMarked',21)}${T('概念重點','Key idea')}</h3><p>${rule}</p></section>
 ${variations(t.id)?booklets():''}
 <section class="example"><h3>${svg('PenLine',21)}${T('例題解說','Worked example')}</h3><p>${example}</p>
 <div class="tip"><strong>${T('留意','Watch for')}</strong> ${caution}</div></section>
 <section class="quiz"><h3>${svg('CircleHelp',21)}${T('即時自測','Quick check')}</h3><p>${quiz}</p>
 <details><summary>${T('查看解答','Show solution')}</summary><p>${solution}</p></details></section>
 <div class="actions"><button type="button" id="print">${svg('Printer')}${T('列印筆記','Print note')}</button>
 <a href="${practice}" id="practice">${T('練習本課','Practise topic')} · ${count}${T(' 題',count===1?' question':' questions')}${svg('ChevronRight')}</a></div>
 </div>`
 el('print').onclick=()=>window.print()
}
function toggleMenu(open){
 el('sidebar').classList.toggle('open',open)
 el('browse').setAttribute('aria-expanded',String(open))
 if(open)positionTopic()
}
function render(){
 const lang=T('zh','en')
 document.documentElement.lang=T('zh-Hant','en')
 el('heading').textContent=T('分課題溫習筆記','Topic revision notes')
 el('counter').textContent=topics.length+T(' 個課題',' topics')
 el('brand').innerHTML=`<b>${svg('Sigma',23)}</b>${T('DSE 數學題庫','DSE Maths')}`
 el('brand').href=el('bank').href='../?lang='+lang
 el('bank').innerHTML=svg('ChevronLeft',16)+T('返回題庫','Question bank')
 el('lang').innerHTML=svg('Globe')+T('English','繁中')
 el('browse').innerHTML=svg('List')+T('選擇課題','Choose topic')+svg('ChevronDown')
 el('query').placeholder=T('搜尋課題或公式','Search topics or formulae')
 el('find').innerHTML=svg('Search')+`<span>${T('搜尋','Search')}</span>`
 el('topics').ariaLabel=T('課題','Topics')
 topicList();positionTopic();draw()
}
async function read(url){
 const r=await fetch(url)
 if(!r.ok)throw new Error(url)
 return r.json()
}
async function init(){
 const [zh,eng,notes]=await Promise.all(['../bank.json','../bank-en.json','topics.json?v=1'].map(read))
 data=notes
 topics=zh.topics.filter(t=>data[t.id]).map(t=>{
  const other=eng.topics.find(e=>e.id===t.id)
  return {id:t.id,section:t.section,name:[t.name,other.name],focus:[t.focus||'',other.focus||'']}
 })
 counts=Object.fromEntries(topics.map(t=>[t.id,zh.questions.filter(q=>q.topic===t.id).length]))
 render()
 el('lang').onclick=()=>{
  en=!en
  const url=new URL(location.href)
  url.searchParams.set('lang',T('zh','en'))
  history.replaceState(null,'',url)
  render()
 }
 el('query').oninput=topicList
 el('sections').onclick=e=>{
  if(!e.target.hasAttribute('data-section'))return
  section=e.target.dataset.section
  for(const b of el('sections').children)b.setAttribute('aria-pressed',String(b.dataset.section===section))
  topicList()
  el('sections').querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
 el('browse').onclick=()=>toggleMenu(!el('sidebar').classList.contains('open'))
 el('topics').onclick=e=>{
  if(e.target.id==='reset'){el('query').value='';section='';topicList();el('query').focus();return}
  const a=e.target.closest('a')
  if(a&&!e.ctrlKey&&!e.metaKey){toggleMenu(false);if(a.hash===location.hash)el('note').focus({preventScroll:true})}
 }
 window.addEventListener('hashchange',()=>{
  toggleMenu(false);topicList();positionTopic();draw()
  el('note').focus({preventScroll:true});window.scrollTo(0,0)
 })
}
init().catch(err=>{
 console.error(err)
 el('note').innerHTML='<p>筆記未能載入。 / Unable to load notes.</p><button>重試 / Retry</button>'
 el('note').querySelector('button').onclick=()=>location.reload()
})
