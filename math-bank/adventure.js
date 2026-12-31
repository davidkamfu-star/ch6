'use strict'
;(()=>{
 const T=Trail13,R=MathRecords,$=x=>document.getElementById(x),url=new URL(location.href),demo=url.searchParams.get('demo')==='1'
 const modal=$('quest'),t=(a,b)=>en?b:a,lang=()=>t('zh','en')
 let en=+(url.searchParams.get('lang')==='en'),sample=demo?T.example():null,state,selected,paper=2,run,bad=false
 const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const btn=(key,name,style='',attrs='')=>`<button type="button" data-do="${key}" class="${style}" ${attrs}>${name}</button>`
 Object.assign(paths,{
  Compass:'<circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
  Peak:'<path d="m2 20 7-14 4 8 3-5 6 11zM6 12l3 2 3-2M9 6V2h5l-1 1.5L14 5H9"/>',
  Crown:'<path d="m3 7 5 4 4-7 4 7 5-4-2 11H5zM6 21h12"/>',
  Gem:'<path d="M2 9 7 3h10l5 6-10 12zM2 9h20M8 9l4-6 4 6-4 12z"/>',
  Medal:'<path d="M8 12 5 22l7-3 7 3-3-10"/><circle cx="12" cy="8" r="6"/><path d="m10 8 1.5 1.5L14 7"/>',
  Flag:'<path d="M5 22V3c4-4 10 4 15 0v10c-5 4-11-4-15 0"/>'
 })
 const names=()=>[t('數與應用','Numbers'),t('代數','Algebra'),t('圖像與坐標','Graphs'),t('幾何與量度','Geometry'),t('三角學','Trigonometry'),t('統計與概率','Data & probability')]
 const badgeInfo=()=>[
  ['Compass',t('初次啟航','First voyage'),t('答對首題','Get one right')],
  ['Flag',t('登陸成功','Landfall'),t('通過一關','Clear a stage')],
  ['RotateCcw',t('知錯能改','Comeback'),t('重做一題並取滿分','Correct a mistake')],
  ['PenLine',t('步步有據','Full marks'),t('卷一一題滿分','Ace a Paper 1 question')],
  ['CalendarDays',t('持之以恆','Steady pace'),t('累積三天答對題目','Get answers right on 3 days')],
  ['Crown',t('全島探險家','Island explorer'),t('通過六關','Clear all six stages')]
 ]
 const goals=[3,2,1],coords=[[19,74],[35,52],[51,67],[66,52],[49,29],[79,29]]
 const tasks=()=>[t('答對 3 道不同題目','Get 3 different questions right'),t('在 2 個範疇各答對一題','Get one right in 2 areas'),state.due.length?t('重測一題到期錯題並答對','Pass one due retest'):t('答對一題','Solve one in ')+names()[state.focus]]
 function read(){
  bad=false
  try{state=T.stats(sample||R.snapshot(T.M))}
  catch{bad=true;state=T.stats({attempts:[]})}
  if(selected==null)selected=state.first
 }
 function nav(){
  const title=t('學習冒險','Learning Adventure')
  document.title=title+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  const links=mobile=>[['./','Home',t('首頁','Home')],['smart.html','PenLine',t('練習','Practice')],['#','Compass',t('冒險','Adventure')],['mistakes.html','BookMarked',t('錯題簿','Mistakes')],['progress.html','ChartNoAxesColumn',t('紀錄','Progress')]].map(([u,i,n])=>`<a href="${u==='#'?'#trail':u+'?lang='+lang()}" ${u==='#'?'class="current" aria-current="page"':''}>${mobile?icon(i):''}${n}</a>`).join('')
  $('top').innerHTML=`<a class="brand" href="./?lang=${lang()}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${links(false)}</nav><div class="toptools">${btn('lang',icon('Globe',18)+t('EN','繁中'),'lang')}${btn('help',icon('CircleHelp'),'square','aria-label="'+t('玩法','How to play')+'"')}</div>`
  $('dock').innerHTML=links(true)
 }
 function paint(){
  const s=state,keys=names(),bs=badgeInfo(),done=s.count[selected]>=3,unlocked=s.goals.filter((n,i)=>s.badges[i]>=n).length
  $('alerts').innerHTML=bad?`<div>${t('未能讀取學習紀錄。請先檢查儲存權限。','Cannot read progress. Check browser storage.')}<a href="?demo=1&lang=${lang()}">${t('試用示例','Try demo')}</a></div>`:demo?`<div>${t('示例模式 · 進度只保留至重新整理','Demo · Progress resets on reload')}<a href="?lang=${lang()}">${t('退出示例','Exit demo')}</a></div>`:''
  const line='M19 74 C28 74 24 52 35 52 S40 67 51 67 S59 52 66 52 C72 46 50 45 49 29 C49 15 66 37 79 29'
  const map=`<div class="sea"><img src="island13.png" alt="" width="1672" height="941"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${line}" stroke="#73462390" stroke-width="8"/><path d="${line}" stroke="#fffade" stroke-width="5" stroke-dasharray="6 10"/></svg>${coords.map(([x,y],i)=>btn('pick:'+i,`<b>${s.count[i]>=3?icon('Check',22):i+1}</b>`,'pin'+(s.count[i]>=3?' cleared':''),'style="left:'+x+'%;top:'+y+'%" aria-label="'+(i+1)+' '+keys[i]+' '+Math.min(3,s.count[i])+'/3" aria-pressed="'+(i===selected)+'"')).join('')}</div>`
  const level=`<div class="level13"><div class="rank">${icon('Peak',29)}</div><div><div class="between"><strong>Lv. ${s.level}</strong><b>${s.xp} XP</b></div><progress value="${s.next?s.xp-s.base:1}" max="${s.next?s.next-s.base:1}" aria-label="XP"></progress><small>${s.next?t('再取 '+(s.next-s.xp)+' XP 升級',(s.next-s.xp)+' XP to level up'):t('已達最高等級','Top level')}</small></div></div>`
  const stage=`<div class="stage13"><div class="between"><div><small>${t('第 '+(selected+1)+' 關','Stage '+(selected+1))} · ${done?t('已過關','Cleared'):t('答對 3 題過關','Get 3 right to clear')}</small><h2>${keys[selected]}</h2></div><div class="gems" aria-label="${Math.min(3,s.count[selected])}/3">${[1,2,3].map(n=>'<span class="'+(s.count[selected]>=n?'shine':'')+'">'+icon('Gem',23)+'</span>').join('')}</div></div>
  <div class="actions13"><div class="switch13">${[2,1].map(p=>btn('paper:'+p,p===2?t('卷二 MC','Paper 2'):t('卷一長題','Paper 1'),'','aria-pressed="'+(p===paper)+'"')).join('')}</div>${btn('start',icon('Play',17)+(done?t('繼續挑戰','Play again'):t('開始挑戰','Start challenge')),'primary13',bad?'disabled':'')}</div></div>`
  $('world').innerHTML=`<div class="lead13 between"><h1>${t('學習冒險','Learning Adventure')}</h1>${btn('help',icon('BookOpen',17)+t('玩法說明','How to play'),'plain13')}</div>
   <div class="layout13"><section class="card13"><div class="between mhead"><h2>${icon('Compass',22)}${t('數學探險島','Maths Island')}</h2><strong>${icon('Flag',17)} ${s.clears} / 6 ${t('關','cleared')}</strong></div>${map}${stage}</section>
   <aside>${level}<section class="card13 tasks13"><div class="between"><h2>${t('每日任務','Daily quests')}</h2><b>${goals.filter((g,i)=>s.missions[i]>=g).length} / 3</b></div>
   ${tasks().map((name,i)=>{let ok=s.missions[i]===goals[i];return btn('task:'+i,`<span>${icon(['SquareCheckBig','Layers',s.due.length?'RotateCcw':'Sparkles'][i],22)}</span><div>${name}<progress value="${s.missions[i]}" max="${goals[i]}" aria-label="${name}"></progress></div><b>${ok?icon('CircleCheck',22):s.missions[i]+'/'+goals[i]}</b>`,ok?'complete':'',ok||bad?'disabled':'')}).join('')}
   <small>${icon('Clock3',16)}${t('香港時間每日午夜更新','Resets at midnight in Hong Kong')}</small></section>
   <section class="card13 badges13"><div class="between"><h2>${t('成就徽章','Badges')}</h2><b>${unlocked} / 6</b></div><div>${bs.map(([i,n],j)=>btn('badge:'+j,icon(i,24),'token13 b'+j+(s.badges[j]>=s.goals[j]?' got':''),'aria-label="'+n+'" title="'+n+'"')).join('')}</div></section></aside></div>
   <p class="note13">${t('點選地圖上的關卡，或直接選擇每日任務。每題首次滿分可獲經驗值，卷二 10 XP，卷一 20 XP。','Pick a map pin or a daily quest. Earn XP once per question for full marks. Paper 2 earns 10 XP and Paper 1 earns 20 XP.')}</p>`
 }
 function pop(title,body,wide=false){
  modal.className=wide?'wide13':''
  modal.innerHTML=`<div class="between qhead"><h2 id="qtitle">${title}</h2>${btn('close',icon('X'),'square','aria-label="'+t('關閉','Close')+'"')}</div>${body}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  modal.querySelector('button').focus({preventScroll:true})
 }
 function help(){
  pop(t('玩法說明','How to play'),`<div class="instructions"><p>${t('六關可自由選擇。在同一範疇累積三題不同的滿分題目，就會點亮三顆寶石。已過關仍可繼續練習。','Choose any of six stages. Get full marks on three distinct questions in the same area to light its gems. Keep practising after clearing it.')}</p>
  <p>${t('卷二選擇答案後確認。卷一先在紙上作答，再對照評卷參考逐題自評。失分題會加入錯題簿。','Confirm your choice for Paper 2. For Paper 1, work on paper and score against the marking scheme. Missed questions go to your notebook.')}</p>
  <p>${t('首次滿分獲得經驗值，卷二 10 XP，卷一 20 XP。重做可完成每日任務，經驗值只計一次。點選徽章可查看條件。','First full marks earn 10 XP on Paper 2 or 20 XP on Paper 1. Repeats count for daily quests only. Tap a badge to see its goal.')}</p>
  <p>${t('進度來自此瀏覽器的練習和考試紀錄。示例使用獨立紀錄，重新整理後重設。','Progress uses practice and exam records in this browser. The demo uses separate records that reset on reload.')}</p></div>
  <a class="primary13 stretch13" href="?lang=${lang()}${demo?'':'&demo=1'}">${demo?t('使用我的紀錄','Use my progress'):t('試用示例','Try demo')}</a>`)
 }
 function images(q,key){
  const id=q.id+lang().toUpperCase()
  const files=q.p===1?ExamSheets[id][key]:[[id+(key?'m':'')]]
  return files.map(([f,w,h],i)=>`<img src="exam-media/${f}.webp" alt="${q.year} Q${q.n} · ${key?t('解答','Solution'):t('題目','Question')} ${i+1}" ${w?'width="'+w+'" height="'+h+'"':''}>`).join('')
 }
 function ask(kind,seen=[]){
  read()
  if(bad){modal.close();paint();return}
  const q=T.pick(state,kind,selected,paper,seen)
  if(!q){modal.close();paint();return}
  run={kind,seen,q,start:Date.now(),ans:'',locked:false}
  const long=q.p===1,choice=long?`<p>${t('請先在紙上寫出完整步驟。','Write your working on paper first.')}</p>${btn('scheme',t('已作答，查看評卷參考','Finished · Show marking scheme'),'primary13 stretch13')}`:`<div class="options13">${['A','B','C','D'].map(a=>btn('choose:'+a,a,'','aria-pressed="false"')).join('')}</div>${btn('commit',t('確認答案','Check answer'),'primary13 stretch13','disabled')}`
  pop((kind==='stage'?names()[selected]:t('每日任務','Daily quest'))+' · '+q.year+' Q'+q.n,`<div class="qbox"><div class="between qmeta"><b>${long?t('卷一','Paper 1'):t('卷二','Paper 2')} · ${q.labels[en]}</b><span>${state.won.has(q.id)?t('重溫','Revision'):'+'+T.points(q)+' XP'}</span></div>
   <div class="sheet">${images(q,0)}</div><div id="response13">${choice}</div><div role="alert" id="err13"></div></div>`,true)
 }
 function scheme(){
  const q=run.q
  run.seconds=Math.round((Date.now()-run.start)/1000)
  $('response13').innerHTML=`<h3>${t('評卷參考','Marking scheme')}</h3>${images(q,1)}<div class="grading"><label>${t('我的得分','Marks earned')}<select id="score13"><option value="">${t('選擇分數','Select marks')}</option>${Array.from({length:q.max+1},(_,n)=>'<option value="'+n+'">'+n+' / '+q.max+'</option>').join('')}</select></label>
   <label id="reasonLabel" hidden>${t('失分原因','Reason')}<select id="cause13"><option value="">${t('選擇原因','Choose reason')}</option>${R.reasons[en].map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')}</select></label></div>${btn('commit',t('確認自評','Confirm marks'),'primary13 stretch13','disabled')}`
  $('response13').scrollIntoView({block:'nearest'})
 }
 function grade(){
  const {q,ans,kind,seen}=run,long=q.p===1
  if(run.locked||(!long&&!ans))return
  if(long&&(!$('score13').value||(+$('score13').value<q.max&&!$('cause13').value)))return
  run.locked=true
  let row
  try{
   read();if(bad)throw Error()
   row=T.save(q,ans,long?+$('score13').value:null,long?+$('cause13').value:null,run.seconds??Math.round((Date.now()-run.start)/1000),sample)
  }catch{
   run.locked=false
   $('err13').textContent=t('未能儲存。請檢查瀏覽器的儲存空間，或關閉本題後使用示例。','Could not save. Check your browser storage or close this question and try demo mode.');return
  }
  let prev=state;read()
  const pass=row.score===q.max,area=T.axis(q),gain=pass&&!prev.won.has(q.id)?T.points(q):0
  const stageWon=prev.count[area]<3&&state.count[area]>=3
  const highlights=[]
  if(stageWon)highlights.push(names()[area]+t('過關！',' cleared!'))
  if(state.level>prev.level)highlights.push(t('升級至 ','Level up · ')+'Lv. '+state.level)
  for(let i=0;i<6;i++)if(prev.badges[i]<state.goals[i]&&state.badges[i]>=state.goals[i])highlights.push(t('新徽章 · ','Badge · ')+badgeInfo()[i][1])
  const questDone=kind!=='stage'&&state.missions[kind]===goals[kind]
  if(questDone)highlights.push(t('任務完成','Quest complete'))
  const summary=long?row.score+' / '+q.max:t('你的答案 ','Your choice ')+ans+' · '+t('正確答案 ','Answer ')+q.answer
  const next=!questDone&&!!T.pick(state,kind,selected,paper,seen.concat(q.id))
  $('response13').innerHTML=`<div tabindex="-1" class="result13 ${pass?'yes13':''}" role="status"><div class="between"><strong>${pass?t('答對了！','Correct!'):t('對照解答，找出失分位置','Check your working')}</strong><b>${gain?'+'+gain+' XP':pass?t('已獲取 XP','XP earned before'):''}</b></div><p>${summary}</p>
  ${!pass?'<p>'+(demo?t('示例不會寫入錯題簿。','Demo answers stay separate.'):t('已加入錯題簿，明天再試。','Saved to Mistakes. Try again tomorrow.'))+'</p>':''}
  ${highlights.map(x=>'<b class="reward">'+icon('Medal',18)+x+'</b>').join('')}</div>
  <div class="next13">${btn('close',t('返回地圖','Back to map'),'plain13')}${stageWon&&state.clears<6&&kind==='stage'?btn('advance',t('前往下一關','Next stage'),'primary13'):next?btn('next',t('下一題','Next question'),'primary13'):''}</div>
  <h3>${t('完整解答','Worked solution')}</h3>${images(q,1)}`
  paint()
  const out=modal.querySelector('.result13')
  out.focus({preventScroll:true});out.scrollIntoView({block:'nearest'})
 }
 modal.addEventListener('change',()=>{
  const score=$('score13').value,miss=score!==''&&+score<run.q.max
  $('reasonLabel').hidden=!miss
  modal.querySelector('[data-do=commit]').disabled=score===''||miss&&!$('cause13').value
 })
 modal.addEventListener('error',e=>{
  const pic=e.target;if(pic.tagName!=='IMG')return
  const retry=document.createElement('button');retry.textContent=t('圖片未載入，按此重試','Image unavailable. Retry');retry.className='plain13'
  pic.replaceWith(retry);retry.onclick=()=>{retry.replaceWith(pic);pic.src=pic.src}
 },true)
 function selectStage(i){
  selected=i;paint()
  $('world').querySelectorAll('.pin')[i].focus({preventScroll:true})
  $('world').querySelector('.stage13').scrollIntoView({block:'nearest'})
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el)return
  const [op,v]=el.dataset.do.split(':'),n=Number(v)
  switch(op){
   case 'lang':en=1-en;url.searchParams.set('lang',lang());history.replaceState(null,'',url);nav();paint();break
   case 'help':help();break
   case 'badge':{
    const [i,name,goal]=badgeInfo()[n],a=state.badges[n],g=state.goals[n]
    pop(t('成就徽章','Achievements'),`<div class="rewardbox"><div class="token13 b${n} ${a>=g?'got':''}">${icon(i,48)}</div><h2>${name}</h2><p>${goal}</p><strong>${a>=g?t('已獲得','Unlocked'):a+' / '+g}</strong></div>`);break}
   case 'close':modal.close();break
   case 'pick':selectStage(n);break
   case 'paper':paper=n;paint();document.querySelector('[data-do="paper:'+v+'"]').focus({preventScroll:true});break
   case 'task':ask(n);break
   case 'start':ask('stage');break
   case 'scheme':scheme();break
   case 'choose':run.ans=v;modal.querySelectorAll('.options13 button').forEach(x=>x.setAttribute('aria-pressed',x===el));modal.querySelector('[data-do=commit]').disabled=false;break
   case 'commit':grade();break
   case 'next':ask(run.kind,run.seen.concat(run.q.id));break
   case 'advance':modal.close();selectStage(state.first);break
  }
 })
 modal.addEventListener('close',()=>{
  if(!run)return
  const target=run.kind==='stage'?'start':'task:'+run.kind
  read();paint();run=null
  const back=document.querySelector('[data-do="'+target+'"]')
  if(back&&!back.disabled)back.focus({preventScroll:true})
  else document.querySelector('.pin[aria-pressed=true]').focus({preventScroll:true})
 })
 function refresh(){if(!modal.open){read();paint()}}
 window.addEventListener('storage',refresh)
 window.addEventListener('pageshow',refresh)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 setInterval(()=>{if(state.today!==R.day())refresh()},30000)
 read();nav();paint()
})()
