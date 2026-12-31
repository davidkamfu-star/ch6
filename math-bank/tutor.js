'use strict'
;(()=>{
 const T=Tutor14,R=MathRecords,$=id=>document.getElementById(id),url=new URL(location.href),arg=url.searchParams,demo=arg.get('demo')==='1'
 let l=+(arg.get('lang')==='en'),q=T.map.get(arg.get('item'))||T.map.get('2026-01'),lesson,run
 const t=(zh,en)=>l?en:zh,L=()=>t('zh','en'),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const btn=(key,name,cls='',attr='')=>`<button type="button" data-op="${key}" class="${cls}" ${attr}>${name}</button>`
 const link=(href,text,cls='light14')=>`<a class="${cls}" href="${esc(href)}">${text}</a>`
 const card=(id,label,items,v)=>`<label>${label}<select id="${id}">${items.map(([x,n])=>`<option value="${x}" ${x===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`
 const tag=x=>x.year+' Q'+x.n,pp=p=>p===1?t('卷一','Paper 1'):t('卷二','Paper 2')
 const problem=()=>T.all.filter(x=>x.year===q.year&&x.p===q.p)
 const fromReport=arg.get('report')==='1'
 const backScope=fromReport?'&report=1&days='+([0,7,14,30].includes(+arg.get('days'))?+arg.get('days'):30)+'&paper='+([1,2].includes(+arg.get('paper'))?+arg.get('paper'):0):''
 const prep=arg.get('prep')==='1'
 const rawWork=new URLSearchParams(location.hash.slice(1)).get('work')||''
 const work=/^\d{1,16},\d{1,6}(?:,[A-Za-z0-9-]{5,16}){1,20}$/.test(rawWork)?'#work='+rawWork:''
 const tutor=(x=q)=>'tutor.html?lang='+L()+'&item='+x.id+(demo?'&demo=1':'')+(planDay?'&planDay='+planDay:'')+(prep?'&prep=1':'')+backScope+work
 const planDay=/^\d{1,6}$/.test(arg.get('planDay')||'')?arg.get('planDay'):''
 const goPlan=()=>fromReport?link('report.html?lang='+L()+backScope+(demo?'&demo=1':''),icon('ChartNoAxesColumn',17)+t('返回學習報告','Back to report')):prep?link('prep.html?lang='+L()+'&tab=sprint'+(demo?'&demo=1':''),icon('Clock3',17)+t('返回備試中心','Back to exam prep')):work?link('classroom.html?lang='+L()+(demo?'&demo=1':'')+work,icon('ClipboardList',17)+t('返回功課','Back to homework')):link('planner.html?lang='+L()+'&day='+planDay+(demo?'&demo=1':''),icon('CalendarDays',17)+t('返回溫習計劃','Back to plan'))
 const zoom=$('zoom14')
 function images(mark){
  return T.sheet(q,l,mark).map(([f,w,h],i)=>`<img alt="${tag(q)} · ${mark?t('解答','Solution'):t('題目','Question')} ${i+1}" src="exam-media/${f}.webp" ${w?'width="'+w+'" height="'+h+'"':''}>`).join('')
 }
 function header(){
  const title=t('智能解題導師','Smart Tutor')
  document.title=title+' · '+pp(q.p)+' '+tag(q)+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  const nav=phone=>[['./','Home',t('首頁','Home')],['smart.html','PenLine',t('練習','Practice')],['#','GraduationCap',t('導師','Tutor')],['mistakes.html','BookMarked',t('錯題簿','Mistakes')],['progress.html','ChartNoAxesColumn',t('紀錄','Progress')]].map(([href,i,n])=>link(href==='#'?'#tutor':href+'?lang='+L(),(phone?icon(i):'')+n,href==='#'?'current':'')).join('')
  $('top').innerHTML=link('./?lang='+L(),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+nav(false)+'</nav><div class="toptools">'+btn('lang',icon('Globe',18)+t('EN','繁中'),'lang')+btn('help',icon('CircleHelp'),'square','aria-label="'+t('使用說明','Help')+'"')+'</div>'
  $('dock').innerHTML=nav(true)
  $('head14').innerHTML=`<h1>${title}</h1>${demo?'<b>'+t('示例 · 不儲存紀錄','Demo · No records saved')+'</b>':btn('help',icon('BookOpen',18)+t('使用說明','How it works'),'light14')}`
  if(planDay||work||prep||fromReport)$('return15').innerHTML=goPlan()
  $('picker14').innerHTML=card('paper14',t('試卷','Paper'),[[2,pp(2)],[1,pp(1)]],q.p)+card('year14',t('年份','Year'),Array.from({length:15},(_,i)=>[2026-i,2026-i]),q.year)+card('num14',t('選擇題目','Question'),problem().map(x=>[x.id,'Q'+x.n+' · '+x.name[l]]),q.id)
 }
 function start(x){
  q=x;run={pick:null,shown:0,wrong:false,answer:'',note:'',reason:null,score:null,start:Date.now(),submitted:false,logged:false}
  paint();window.scrollTo(0,0)
 }
 function paint(){
  history.replaceState(null,'',tutor())
  lesson=T.lesson(q,l);header()
  $('tag14').innerHTML=`<div class="flex14"><b>${pp(q.p)} · ${tag(q)}</b>${btn('zoom',icon('Expand',18)+t('放大','Enlarge'),'small14')}</div><h2>${esc(q.name[l])}</h2><small>${esc(q.labels[l])} · ${q.max}${t(' 分',q.max===1?' mark':' marks')}</small>`
  $('figure14').innerHTML=images(false)
  answer();guide();review()
  const rel=T.related(q),next=problem()[q.n]
  $('footer14').innerHTML=(rel?btn('related',icon('Layers',18)+t('同課題','Same topic')+' · '+tag(rel),'light14'):'')+(next?btn('next',t('下一題','Next question')+' · Q'+next.n,'light14'):'')+link(Daily.url(q.id,L()),icon('PenLine',18)+t('返回練習','Practice view'))
 }
 function answer(){
  const locked=run.submitted,disabled=locked?'disabled':''
  const input=q.p===2?`<div class="choices14">${[...'ABCD'].map(x=>btn('choice:'+x,x,'','aria-pressed="'+(run.answer===x)+'" '+disabled)).join('')}</div>`:
   `<label>${t('我的列式或答案','My working or answer')}<textarea id="note14" rows="3" maxlength="600" ${disabled} placeholder="${t('可先在紙上作答。','You can also work on paper.')}">${esc(run.note)}</textarea></label>`
  $('answer14').innerHTML=input+(locked?btn('review',icon('FileCheck2',18)+t('查看解答','View solution'),'primary14 stretch14'):'<div class="submit14">'+btn('guide',icon('GraduationCap',19)+t('看提示','Get hints'),'light14 mobile14')+btn('submit',q.p===2?t('核對答案','Check answer'):t('完成作答，開始自評','Finished · Self-mark'),'primary14',q.p===2&&!run.answer?'disabled':'')+'</div>')
 }
 function guide(){
  const a=lesson,passed=run.pick===a.good
  const type=a.type==='guided'?t('本題引導','Guided question'):a.type==='geometry'?t('幾何引導','Geometry guide'):t('課題溫習','Topic review')
  const intro=a.type==='guided'?t('先想一想','Think it through'):t('概念熱身','Concept warm-up')
  const open=run.shown,steps=a.steps.length
  const buttons=a.options.map((opt,i)=>btn('check:'+i,`<span>${i+1}</span><b>${esc(opt)}</b>${run.pick===i?icon(passed?'CircleCheck':'X',19):''}`,'opt14'+(run.pick===i?passed?' correct14':' wrong14':''),passed?'disabled':'')).join('')
  const content=a.steps.slice(0,open).map(([h,text,math],i)=>i===0&&a.type==='guided'&&run.pick!==null?'':`<article class="tip14 ${i===steps-1?'trap14':''}"><h3>${icon(i===steps-1?'ScanSearch':'NotebookPen',18)}${esc(h)}</h3><p>${esc(text)}</p>${math?'<div class="math14">'+esc(math)+'</div>':''}</article>`).join('')
  const actions=(a.lab?link('geometry/classroom.html?lang='+L()+'&q='+a.lab,icon('Cube',18)+t('3D 語音圖解','3D audio lesson')):'')+(a.concept?link('concepts.html?lang='+L()+'&lab='+a.concept,icon('Sigma',17)+t('公式實驗室','Formula Lab')):'')
  $('guide14').innerHTML=`<div class="blue14"><span>${icon('GraduationCap',26)}${type}</span><b>${open} / ${steps}</b></div>
  <div class="inner14"><div class="flex14"><strong>${intro}</strong>${btn('reset',icon('RotateCcw',16)+t('重試','Reset'),'small14')}</div>
  <h3>${esc(a.ask)}</h3>${buttons}
  <div role="status" id="reply14">${run.pick===null?'':`<div class="msg14 ${passed?'win14':''}"><strong>${passed?t('答對了','Correct'):t('再想一想','Try again')}</strong><p>${esc(a.why)}</p></div>`}</div>
  <div id="tips14">${content}</div>
  ${open<steps?btn('hint',icon('Sparkles',18)+(open?t('下一個提示','Next hint'):t('給我第一個提示','Show first hint')),'hint14 stretch14'):btn('back',icon('PenLine',17)+t('返回作答','Back to question'),'hint14 stretch14')}
  ${actions?'<div class="extra14">'+actions+'</div>':''}</div>`
 }
 function review(){
  const root=$('review14')
  root.hidden=!run.submitted
  if(!run.submitted){root.innerHTML='';return}
  const mc=q.p===2
  root.innerHTML=`<div class="flex14"><h2>${mc?t('核對與訂正','Check and correct'):t('評卷與訂正','Mark and correct')}</h2>${btn('scheme',icon('Expand',17)+t('放大','Enlarge'),'small14')}</div>
   <div id="result14"></div><details ${mc?'':'open'}><summary>${mc?t('逐步詳解','Worked solution'):t('評卷參考','Marking scheme')}</summary>${images(true)}</details>
   <div id="mark14"></div><div role="status" id="saved14"></div>`
  result()
 }
 function result(){
  const mc=q.p===2,ok=run.score===q.max
  $('result14').innerHTML=mc?`<div class="msg14 ${ok?'win14':''}"><strong>${ok?t('答對了','Correct'):t('再檢查這一步','Recheck this step')} · ${t('你的選擇','You chose')} ${run.answer} · ${t('正解','Answer')} ${q.answer}</strong><p>${esc(ok?lesson.steps[1][1]:lesson.steps.at(-1)[1])}</p></div>`:''
  const grade=mc?'':card('score14',t('我的得分','My marks'),[[null,t('選擇分數','Select marks')],...Array.from({length:q.max+1},(_,i)=>[i,i+' / '+q.max])],run.score)
  const why=run.score!==null&&!ok?card('cause14',t('我在哪裏出錯？','Where did I slip?'),[[null,t('選擇失分原因','Choose a cause')],...R.reasons[l].map((s,i)=>[i,s])],run.reason):''
  $('mark14').innerHTML=`<div class="grading14">${grade}${why}</div>
   ${why&&run.reason!==null?'<p class="advice14">'+esc(R.advice[l][run.reason])+'</p>':''}
   <div class="save14">${demo?'<small>'+t('示例模式不寫入學習紀錄。','Demo attempts stay separate.')+'</small>':run.logged?'<b>'+icon('CircleCheck',18)+t('已儲存','Saved')+'</b>':btn('save',icon('Save',18)+t('儲存至學習紀錄','Save to progress'),'primary14',run.score===null||(!ok&&run.reason===null)?'disabled':'')}
    ${run.logged&&!ok?link('mistakes.html?lang='+L()+'&item='+q.id,t('錯題簿','Mistakes')):''}${btn('retry',icon('RotateCcw',16)+t('重做本題','Retry question'),'light14')}</div>`
  if(planDay||work||prep||fromReport)$('mark14').querySelector('.save14').insertAdjacentHTML('beforeend',goPlan())
  if(run.logged)$('mark14').querySelectorAll('select').forEach(x=>x.disabled=true)
 }
 function info(){
  zoom.className='info14'
  zoom.innerHTML=`<div class="flex14"><h2>${t('使用說明','How it works')}</h2>${btn('close',icon('X'),'square','aria-label="'+t('關閉','Close')+'"')}</div>
   <p>${t('選擇卷別、年份和題號，先試答導師的小問題。答錯後可再試，或按需要逐步查看提示。','Choose a paper, year and question. Try the tutor’s prompt. Retry or reveal hints one at a time.')}</p>
   <p>${t('2026 年兩卷均有逐題引導。其他年份提供課題熱身或幾何引導。課題例子用作溫習，未必是原題的直接解法。','Both 2026 papers have individual prompts. Earlier papers offer topic warm-ups or geometry guidance. Topic examples practise related skills and may use a different method.')}</p>
   <p>${t('卷一可在紙上作答，再對照評卷參考自評。卷二揀選答案後按「核對答案」。失分時選擇原因，查看訂正建議。','For Paper 1, work on paper and self-mark against the scheme. For Paper 2, choose an option and check it. Select an error type for correction advice.')}</p>
   <p>${t('提示按題目及課題預先編寫。只有按下「儲存至學習紀錄」才會把結果寫入此瀏覽器。切換題目前請先儲存。','Prompts are prewritten. Only Save to progress records marks in this browser. Save before changing questions.')}</p>
   ${link('tutor.html?lang='+L()+'&item='+q.id+(demo?'':'&demo=1'),demo?t('退出示例','Exit demo'):t('試用示例','Try demo'),'primary14 stretch14')}`
  zoom.showModal()
 }
 function enlarge(mark){
  zoom.className='big14'
  zoom.innerHTML=`<div class="flex14"><b>${tag(q)}</b>${btn('close',icon('X')+t('關閉','Close'),'light14')}</div><div class="wide14">${images(mark)}</div>`
  zoom.showModal()
 }
 function view(id){$(id).scrollIntoView({block:'start'})}
 document.addEventListener('change',e=>{
  const v=e.target.value
  switch(e.target.id){
   case 'paper14':start(T.all.find(x=>x.p===+v&&x.year===q.year));break
   case 'year14':{const ys=T.all.filter(x=>x.year===+v&&x.p===q.p);start(ys.find(x=>x.n===q.n)||ys[0]);break}
   case 'num14':start(T.map.get(v));break
   case 'score14':run.score=v==='null'?null:+v;run.reason=null;result();break
   case 'cause14':run.reason=v==='null'?null:+v;result();break
  }
 })
 document.addEventListener('input',e=>{if(e.target.id==='note14')run.note=e.target.value})
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-op]');if(!el)return
  const [op,v]=el.dataset.op.split(':')
  switch(op){
   case 'help':info();break
   case 'close':zoom.close();break
   case 'zoom':case 'scheme':enlarge(op==='scheme');break
   case 'lang':l=1-l;paint();break
   case 'guide':view('guide14');break
   case 'back':view('source14');break
   case 'reset':run.shown=0;run.pick=null;run.wrong=false;guide();break
   case 'check':
    run.pick=+v;run.wrong||=run.pick!==lesson.good
    if(lesson.type==='guided')run.shown=Math.max(run.shown,1)
    guide();$('reply14').scrollIntoView({block:'nearest'});break
   case 'hint':run.shown=Math.min(lesson.steps.length,run.shown+1);guide();($('tips14').lastElementChild||$('reply14')).scrollIntoView({block:'nearest'});break
   case 'choice':
    if(run.submitted)return
    run.answer=v;$('answer14').querySelectorAll('.choices14 button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('answer14').querySelector('[data-op=submit]').disabled=false;break
   case 'submit':
    if(run.submitted||q.p===2&&!run.answer)return
    run.at=Date.now();run.seconds=Math.max(0,Math.round((run.at-run.start)/1000));run.submitted=true
    if(q.p===2)run.score=Number(run.answer===q.answer)
    answer();review();view('review14');break
   case 'review':view('review14');break
   case 'save':
    if(demo||run.logged)return
    try{T.log(q,run);result();$('saved14').textContent=t('練習紀錄已更新。','Practice record updated.')}
    catch{$('saved14').textContent=t('未能儲存，請檢查瀏覽器儲存空間。','Could not save. Check browser storage.')}break
   case 'next':start(problem()[q.n]);break
   case 'retry':start(q);break
   case 'related':start(T.related(q));break
  }
 })
 document.addEventListener('error',e=>{
  const img=e.target;if(img.tagName!=='IMG')return
  const retry=document.createElement('button');retry.className='light14';retry.textContent=t('圖片未載入，按此重試','Image unavailable. Retry')
  img.replaceWith(retry);retry.onclick=()=>{retry.replaceWith(img);img.src=img.src}
 },true)
 start(q)
})()
