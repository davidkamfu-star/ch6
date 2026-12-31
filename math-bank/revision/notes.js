'use strict'
const el = id => document.getElementById(id)
const svg = (key,size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">${svgPaths[key]}</svg>`
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]))
let en = new URLSearchParams(location.search).get('lang') === 'en'
let section = '', data, topics, lessons, banks
const T = (z,e) => en ? e : z
const current = () => topics.find(t => t.id === location.hash.substring(1)) || topics.find(t => t.id === 'A2-16')
const label = t => t.name[+en]
const variations = id => ['A1-9','A2-16'].includes(id)
function topicList(){
 const search = el('query').value.trim().toLowerCase()
 const active = current()
 const filtered = topics.filter(t => (!section || section === t.section) &&
  [t.section,...t.name,...t.focus,...data[t.id].flat(),...lessons[t.id].flat().map(v=>v[0])].some(s => s.toLowerCase().includes(search)))
 el('sections').innerHTML = ['', 'A1','A2','B'].map(s =>
  `<button type="button" data-section="${s}" aria-pressed="${section===s}">${s||T('全部','All')}</button>`).join('')
 el('topics').innerHTML = filtered.map(t =>
  `<a href="#${t.id}" ${active.id===t.id?'aria-current="page"':''}><span>${t.section}</span><div>${esc(label(t))}${t.focus[+en]?'<small>'+esc(t.focus[+en])+'</small>':''}</div>${'<b>PDF</b>'}</a>`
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
 <a href="https://davidkamfu-star.github.io/ch6/math-bank/revision/${file}.pdf" target="_blank" rel="noopener"><strong>${title}</strong><small>PDF · ${n}${T(' 頁',' pages')} ${svg('SquareArrowOutUpRight',13)}</small></a>
 <a href="https://davidkamfu-star.github.io/ch6/math-bank/revision/${file}.pdf" download aria-label="${T('下載','Download ')+title}" title="${T('下載','Download ')+title}">${svg('Download')}</a></div>`).join('')}</div></section>`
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
function mathText(s){
 return esc(s).replace(/\^\(([^()]+)\)/g,'<sup>$1</sup>')
 .replace(/(?<![\w./])(\d+)\/(\d+)(?![\w/.²³])/g,'<span class="ratio"><span>$1</span><span>$2</span></span>')
}
function diagram(id){
 const plots={
 'A1-10': ['2 < x ≤ 5','M20 69H300 M70 62V76 M130 62V76 M190 62V76 M250 62V76','M70 69H250',[[70,98,'2'],[130,98,'3'],[190,98,'4'],[250,98,'5']],'<circle cx="70" cy="69" r="6" fill="white" stroke="#1149ae" stroke-width="3"/><circle cx="250" cy="69" r="6" fill="#1149ae"/>'],
 'A1-12':['DE ∥ BC','M40 120L115 14L280 120Z','M65 84.67H225',[[29,127,'B'],[115,11,'A'],[293,127,'C'],[51,86,'D'],[240,86,'E'],[165,136,'9'],[77,46,'4'],[38,105,'2']]],
 'A1-15':['2, 4, 7, 10, 20','M34 49V85 M34 67H62 M146 67H286 M286 49V85','M62 43H146V91H62Z M104 43V91',[[34,112,'2'],[62,112,'4'],[104,112,'7'],[146,112,'10'],[286,112,'20']]],
 'A2-18':['y = (x − 1)(x − 5)','M12 34H305 M39 10V127 M159 34V110','M66 19Q159 201 252 19',[[73,22,'1'],[244,22,'5'],[159,131,'(3, −4)'],[307,50,'x'],[24,16,'y']]],
 'A2-19':['(x − 3)² + (y + 4)² = 25','M127 3V136 M54 25H265 M127 25L160 69H193V25','M215 69A55 55 0 1 0 105 69A55 55 0 1 0 215 69',[[102,20,'(0, 0)'],[218,20,'(6, 0)'],[158,89,'(3, −4)'],[138,54,'5']]],
 'A2-21':['A, B','M40 23V53 M40 38H100 M148 38H268 M268 23V53 M64 84V114 M64 99H88 M172 99H220 M220 84V114','M100 20H148V56H100Z M124 20V56 M88 81H172V117H88Z M136 81V117',[[14,43,'A'],[14,104,'B'],[40,17,'1'],[268,17,'20'],[64,133,'3'],[220,133,'16'],[100,73,'6'],[148,73,'10'],[88,133,'5'],[172,133,'12']]],
 'A2-23':['h = 12, r = 6','M160 10L105 120H215Z M160 10V120 M244 10V120 M240 10H248 M240 120H248','M141.67 46.67H178.33 M160 120H215',[[188,33,'4'],[263,72,'12'],[189,136,'6']]],
 'A2-36':['OA = 10, AB = 16','M160 8L80 68H240L160 8 M160 68V8 M160 60H168V68 M80 68A100 100 0 0 0 240 68','M80 68H240',[[147,14,'O'],[65,72,'A'],[255,72,'B'],[160,87,'M'],[105,34,'10'],[120,85,'8']]],
 'A2-37':['(20, 6) → (35, 3)','M36 8V115H300 M36 25H136V115 M36 70H211V115','M136 25L211 70L286 115',[[18,15,'km'],[21,31,'6'],[20,75,'3'],[136,134,'20'],[211,134,'35'],[286,134,'50'],[278,96,'min']]],
 'B-28':['x + y ≤ 6, 2x + y ≤ 8','M67 5V119H273 M67 29L157 119 M74.5 14L127 119','M67 119L127 119L97 59L67 29Z',[[49,31,'6'],[46,126,'0'],[127,136,'4'],[159,136,'6'],[135,56,'(2, 4)']]],
 'B-30':['OT = 12, OA = 5','M125 10V130H175Z M125 121H134V130','M125 10L175 130',[[113,16,'T'],[112,134,'O'],[188,134,'A'],[107,78,'12'],[148,121,'5'],[165,66,'13']]],
 'B-31':['PA × PB = PC × PD','M100 70A60 60 0 1 1 220 70A60 60 0 1 1 100 70 M100 70L196 22 M220 70L124 118','M100 70H220 M196 22L124 118',[[87,74,'A'],[231,74,'B'],[204,17,'C'],[116,133,'D'],[149,64,'P']]]
 }
 const a=plots[id]
 if(!a)return ''
 return '<svg class="figure" viewBox="0 -5 320 150" role="img" aria-label="'+esc(a[0])+'"><path d="'+a[1]+'" fill="none" stroke="#6885a8" stroke-width="1.6"/><path d="'+a[2]+'" fill="#1665ca14" stroke="#1755bd" stroke-width="2.6"/>'+a[3].map(([x,y,t])=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#12386b" font-size="14">'+t+'</text>').join('')+(a[4]||'')+'</svg>'
}
function draw(){
 const t=current(), id=t.id, title=label(t), lang=T('zh','en')
 const [formula,rule,example,caution,quiz,solution]=data[id][+en].map(mathText)
 const [first,second,test]=lessons[id][+en]
 const rows=banks[+en].questions.filter(q=>q.topic===id).sort((a,b)=>a.year-b.year||a.number-b.number)
 const practice='../practice.html?paper=1&lang='+lang+'&topic='+id
 const key=[]
 const task=(number,kind,q,a)=>{
  key.push([number,kind,a])
  return `<div class="task"><h4><b>${number}</b>${kind}</h4><p>${q}</p><details><summary>${T('查看解答','Show solution')}</summary><p>${a}</p></details><div class="lines">${'<i></i>'.repeat(number==='Q'||number==='R'?5:3)}</div></div>`
 }
 const course=(num,l,ix)=>{
  const [name,idea,question,steps,guided,answer]=l
  const secondPlot=['A1-12','A1-15','A2-18','A2-36','B-31'].includes(id)
  return `<section class="method" id="m${num}">
   <div class="label">${T('解題方法','Method')} 0${num}</div><h3>${esc(name)}</h3>
   <p>${mathText(idea)}</p>
   <div class="worked"><strong>${T('例題','Example')} ${num+1}</strong><p>${mathText(question)}</p>
   ${(num===2)===secondPlot?diagram(id):''}
   <ol>${steps.split(';').map(step=>'<li>'+mathText(step)+'</li>').join('')}</ol></div>
   ${task('G'+num,T('引導練習','Guided practice'),mathText(guided),mathText(answer))}
   ${task('P'+num,T('獨立練習','Independent practice'),mathText(test[ix]),mathText(test[ix+1]))}
   </section>`
 }
 const file='handouts/'+id+'-'+lang+'.pdf'
 document.title=title+' · '+el('heading').textContent
 el('note').innerHTML=`<div class="banner">
 <div><small>HKDSE　/　${T('卷一','Paper 1')}　/　${t.section}</small><h2>${esc(title)}</h2>
 ${t.focus[+en]?`<div class="focus">${esc(t.focus[+en])}</div>`:''}
 <div class="formula">${formula}</div></div>${variations(id)?graph(id):''}</div>
 <div class="body">
 <div class="jump"><a href="https://davidkamfu-star.github.io/ch6/math-bank/revision/${file}" download class="get">${svg('Download')}${T('下載五頁講義','5-page notes')} · PDF</a>
 ${[['m1',first[0]],['m2',second[0]],['exams',T('歷屆試題','Past papers')]].map(([k,v])=>'<button data-scroll="'+k+'">'+esc(v)+'</button>').join('')}</div>
 <section class="intro"><div class="label">${T('課前速讀','Quick review')}</div><h3>${T('概念重點','Key idea')}</h3><p>${rule}</p>
 <div class="worked"><strong>${T('例題','Example')} 1</strong><p>${example}</p></div>
 <div class="tip"><strong>${T('留意','Watch for')}</strong> ${caution}</div>
 ${task('Q',T('即時自測','Quick check'),quiz,solution)}<div class="outline"><h4>${T('本課學習次序','Lesson plan')}</h4><p>02　${esc(first[0])}<br>03　${esc(second[0])}<br>04　${T('歷屆試題與一週後重測','Past papers and one-week retest')}<br>05　${T('練習解答','Practice solutions')}</p></div></section>
 ${variations(id)?booklets():''}
 ${course(1,first,0)}${course(2,second,2)}
 <section id="exams"><div class="label">HKDSE · ${T('卷一','Paper 1')}</div>
 <h3>${T('歷屆試題索引','Past paper index')}</h3>
 <p>${T('按年份及題號查看考核內容。部分原卷未能在線顯示，請參閱完整講義。以上例題及練習均為自編。','Choose a year and question to see the skill tested. Use the full booklet for papers unavailable online. The examples and practice tasks are original exercises.')}</p>
 <div class="past">${rows.map(q=>`<a target="_blank" rel="noopener" href="${practice}&item=${encodeURIComponent(q.id)}" title="${esc(q.subtopic)}"><b>${q.year} · Q${q.number}</b><span>${q.marks} ${T('分','marks')}</span></a>`).join('')}</div>
 ${task('R',T('一週後重測','One-week retest'),mathText(test[4]),mathText(test[5]))}<div class="outline"><h4>${T('改正記錄','Correction log')}</h4><p>${T('年份及題號','Year and question')} __________　${T('得分','Score')} ____ / ____　${T('重做日期','Retry date')} __________</p><p>${T('寫下第一個出錯的步驟，再寫出正確做法。','Identify the first incorrect step and rewrite it correctly.')}</p><div class="lines"><i></i><i></i></div></div>
 </section>
 <section class="key"><div class="label">${T('自我批改','Self-marking')}</div><h3>${T('練習解答','Practice solutions')}</h3>
 ${key.map(([n,k,a])=>'<h4><b>'+n+'</b>'+k+'</h4><p>'+a+'</p>').join('')}
 <p class="tip">${T('若 G1 或 P1 答錯，重讀第 2 頁。若 G2 或 P2 答錯，重讀第 3 頁。隔日遮住步驟，再做一次。','Review page 2 for G1 or P1 and page 3 for G2 or P2. Cover the steps and retry the next day.')}</p></section>
 <div class="actions"><button type="button" id="print">${svg('Printer')}${T('列印筆記','Print notes')}</button>
 <a href="${practice}" id="practice">${T('本課題庫','Topic bank')} · ${rows.length}${T(' 題',rows.length===1?' question':' questions')}${svg('ChevronRight')}</a></div></div>`
 el('print').onclick=()=>window.print()
 for(const button of document.querySelectorAll('[data-scroll]'))button.onclick=()=>el(button.dataset.scroll).scrollIntoView()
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
 el('brand').href='../?lang='+lang;el('bank').href='https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang='+lang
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
 const [zh,eng,notes,more]=await Promise.all(['../bank.json','../bank-en.json','topics.json?v=1','lessons.json?v=2'].map(read))
 data=notes;lessons=more;banks=[zh,eng]
 topics=zh.topics.filter(t=>data[t.id]).map(t=>{
  const other=eng.topics.find(e=>e.id===t.id)
  return {id:t.id,section:t.section,name:[t.name,other.name],focus:[t.focus||'',other.focus||'']}
 })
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
