'use strict'
;(()=>{
 const E=Exam12,R=MathRecords,M=E.map,$=id=>document.getElementById(id),arg=new URLSearchParams(location.search)
 const demo=arg.get('demo')==='1'
 let en=+(arg.get('lang')==='en'),db=E.empty(),s=null,screen='home',filter='all',set=[],saved=true,blocked=false,stale=false
 let cfg={p:arg.get('paper')==='1'?1:2,mode:demo?'mix':'year',year:2026,topic:'',count:3,mins:demo?5:arg.get('paper')==='1'?135:75}
 const preset=Number(arg.get('year'))
 if(Number.isInteger(preset)&&preset>=2012&&preset<=2026){
  cfg.mode='year';cfg.year=preset;cfg.mins=cfg.p===1?135:75
 }
 const prepLink=()=>a(link('prep.html',(demo?'&demo=1':'')+'&tab='+(s?.status==='done'?'analysis&paper='+s.cfg.p:'map')),ico('ChartNoAxesColumn',17)+t('備試中心','Exam prep'),'soft12')
 const t=(z,e)=>en?e:z,L=()=>t('zh','en'),paper=p=>p===1?t('卷一','Paper 1'):t('卷二','Paper 2'),name=()=>t('模擬考試訓練中心','Exam Training Centre')
 const modes=()=>({year:t('歷屆全卷','Full paper'),topic:t('指定課題','By topic'),mix:t('混合課題','Mixed'),weak:t('個人弱項','Weak areas')})
 const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const ico=(n,z=19)=>icon(n,z),b=(act,text,cl='',att='')=>`<button data-act="${act}" type="button" class="${cl}" ${att}>${text}</button>`
 const a=(url,body,cl='')=>`<a href="${esc(url)}" class="${cl}">${body}</a>`
 const link=(url,query='')=>url+'?lang='+L()+query,main=()=>'./?lang='+L()
 const value=(v,n)=>v===n?'selected':'',is=x=>'aria-pressed="'+!!x+'"'
 const choice=(k,caption,opts,v)=>`<label>${caption}<span class="select12"><select data-field="${k}">${opts.map(([i,txt])=>`<option value="${esc(i)}" ${value(i,v)}>${esc(txt)}</option>`).join('')}</select>${ico('ChevronDown',17)}</span></label>`
 const nn=n=>n+t(' 題',n===1?' question':' questions'),mm=n=>n+t(' 分鐘',' min'),pts=n=>n+t(' 分',n===1?' mark':' marks')
 const tag=q=>q.year+' Q'+q.n,fmt=n=>String(n).padStart(2,'0'),time=n=>(n>=3600?Math.floor(n/3600)+':':'')+fmt(Math.floor(n/60)%60)+':'+fmt(n%60)
 const attemptCount=x=>x.ids.filter(id=>E.answered(x,id)).length
 const title=c=>paper(c.p)+' · '+(c.mode==='year'?c.year:c.mode==='topic'?topics7[c.topic][en]:modes()[c.mode])
 const which=()=>M.get(s.ids[s.i]),stamp=d=>R.date(R.day(d)),close=()=>{if($('modal12').open)$('modal12').close()}
 function warn(){
  const el=$('warning12')
  if(stale)$('app12').inert=true
  el.hidden=!stale&&!blocked&&saved&&!(s?.status==='done'&&!s.logged&&!demo)
  el.innerHTML=stale?t('另一個分頁已更新這份試卷。請重新載入最新進度。','This paper changed in another tab. Reload the latest version.')+b('refresh',t('重新載入','Reload'),'soft12'):
   blocked?t('未能讀取本機考試紀錄，暫停寫入。可使用示例試做。','Local exam data is unavailable. Saving is disabled. Try the demo.'):
   !saved?t('本機空間或權限不足。請勿離開，此頁仍保留答案。','Could not save. Keep this page open to retain your answers.')+b('save',t('重試','Retry'),'soft12'):
   t('成績尚未寫入學習紀錄。','Scores have not synced to your study record.')+b('sync',t('重試','Retry'),'soft12')
 }
 function save(){
  if(demo||blocked||stale)return
  try{E.save(db);saved=true}catch{saved=false;try{if(E.read().rev!==db.rev)stale=true}catch{}}
  warn()
  if($('saved12'))$('saved12').textContent=saved?t('已自動儲存','Autosaved'):t('未儲存','Not saved')
 }
 function log(){
  if(demo){db.history=[s,...db.history].slice(0,10);db.session=null;return}
  if(stale||blocked)return
  save()
  if(stale)return
  try{E.log(s);if(E.archive(db))save()}catch{warn()}
 }
 function header(){
  const sitting=screen==='live'||screen==='mark',lang=b('lang',ico('Globe')+t('EN','繁中'),'lang')
  const logo='<b>Σ</b><span>DSE Maths <em>Hub</em></span>'
  const nav=phone=>[[main(),t('首頁','Home'),'Home'],[link('smart.html'),t('練習','Practice'),'PenLine'],['#centre',t('考試','Exams'),'Timer'],[link('mistakes.html'),t('錯題簿','Mistakes'),'BookMarked'],[link('progress.html'),t('紀錄','Progress'),'ChartNoAxesColumn']].map(([url,x,i])=>a(url,(phone?ico(i==='Timer'?'Clock3':i):'')+x,i==='Timer'?'current':'')).join('')
  $('top').innerHTML=(sitting?b('leave',logo,'brand'):a(main(),logo,'brand'))+(sitting?'':'<nav>'+nav(false)+'</nav>')+'<div class="toptools">'+lang+(sitting?b('leave',t('離開','Exit'),'soft12'):b('help',ico('CircleHelp',21),'square','aria-label="'+t('說明','Help')+'"'))+'</div>'
  $('dock').hidden=sitting;$('dock').innerHTML=sitting?'':nav(true)
  document.title=name()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  document.body.classList.toggle('taking12',sitting)
 }
 function showModal(heading,body,large=false){
  const d=$('modal12')
  d.className=large?'large12':''
  d.innerHTML=`<div class="pair12"><h2 id="dialog-title">${heading}</h2>${b('close',ico('X'),'square','aria-label="'+t('關閉','Close')+'"')}</div>${body}`
  if(!d.open)d.showModal()
 }
 function sample(){return {bookmarks:[],attempts:['2026-01','2025-03','2025-40','A1-2026-1','A1-2025-4','B-2026-17'].map(id=>({id,at:Date.now()-86400000,score:0}))}}
 function generate(){
  let raw={attempts:[],bookmarks:[]}
  if(cfg.mode==='weak')try{raw=demo?sample():R.snapshot(M)}catch{saved=false}
  if(!E.all(cfg.p).some(x=>String(x.topic)===cfg.topic))cfg.topic=String(E.all(cfg.p)[0].topic)
  set=E.pool(cfg,raw)
 }
 const demoBar=()=>demo?`<div class="demo12">${ico('Eye')}${t('示例模式 · 不會儲存或更改學習紀錄','Demo · No changes to your records')}${a(link('exam.html'),t('退出示例','Exit demo'))}</div>`:''
 function home(){
  const c=cfg,x=db.session,locked=x?.status==='live',active=x?.status==='mark',full=c.mode==='year'
  const topics=[...new Map(E.all(c.p).map(q=>[String(q.topic),q.labels[en]]))].sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}))
  const nums=c.p===1?[1,3,5,10,15,19]:[3,5,10,15,20,30,45]
  const controls=(full?choice('year',t('試卷年份','Year'),Array.from({length:15},(_,i)=>[2026-i,2026-i]),c.year):
    (c.mode==='topic'?choice('topic',t('選擇課題','Topic'),topics,c.topic):'')+choice('count',t('目標題數','Target size'),nums.map(n=>[n,nn(n)]),c.count))+
    choice('mins',t('作答時間','Time limit'),[5,10,15,20,25,30,45,60,75,90,105,120,135,150].map(n=>[n,mm(n)+(n===25?t(' · 專注',' · Focus'):'')]),c.mins)
  const qs=x?x.ids.map(id=>M.get(id)):set,conf=x?.cfg||c
  const head=x?(locked?t('繼續考試','Resume exam'):active?t('繼續自評','Resume marking'):t('查看成績','View report')):t('開始考試','Start exam')
  const banner=`<section class="hero12"><div><div class="eyebrow12">${ico('Clock3')} HKDSE · ${t('限時訓練','Timed practice')}</div><h2>${title(conf)}</h2><p>${nn(qs.length)}　·　${pts(E.total(qs,q=>q.max))}　·　${mm(conf.mins)}</p></div>
   <div class="seal12"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff45" stroke-width="4"/><circle cx="50" cy="50" r="45" stroke="#ffda68" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="${locked?282*E.left(x)/(conf.mins*60):211} 283" transform="rotate(-90 50 50)"/></svg><strong ${locked?'id="clock12"':''}>${locked?time(E.left(x)):conf.mins}</strong><small>${locked?t('剩餘','left'):t('分鐘','min')}</small></div></section>`
  const options=x?`<div class="resume12"><h2>${head}</h2><p>${locked?t('計時仍在繼續。','The timer is running.'):active?t('請對照評卷參考完成自評。','Use the marking scheme to finish scoring.'):''} ${active?x.ids.filter(id=>graded(x,id)).length:attemptCount(x)} / ${qs.length}</p>${b('resume',head,'blue12')}</div>`:
  `<div class="pair12"><h2>${t('設定試卷','Build a paper')}</h2>${a(link('smart.html'),ico('BookOpen',17)+t('學習模式','Learning mode'),'quiet12')}</div>
  <div class="toggle12">${[1,2].map(p=>b('paper:'+p,ico(p===1?'FileText':'SquareCheckBig')+paper(p)+t(p===1?' · 長題目':' · 選擇題',p===1?' · Written':' · MC'),' ',is(c.p===p))).join('')}</div>
  <div class="modes12">${Object.entries(modes()).map(([k,v])=>b('mode:'+k,ico(({year:'CalendarDays',topic:'Layers',mix:'Combine',weak:'Target'})[k],18)+v,'',is(c.mode===k))).join('')}</div>
  <div class="settings12">${controls}</div>
  <p class="note12">${full?t('按原卷次序排列。時限可自行調整。','Original question order. You can adjust the time limit.'):c.mode==='weak'?t('優先重測到期錯題，再從失分課題挑選練習。','Due retests come first, followed by practice in weak topics.'):t('題目來自不同年份，按題號或分部排列。','Questions from different years are arranged by number or section.')} ${!full&&qs.length<c.count?(qs.length?t('此範圍只有 '+nn(qs.length)+'。','Only '+nn(qs.length)+' available.'):t('暫無弱項紀錄，請先試做混合卷。','No weak topics yet. Try a mixed set first.')):''}</p>
  <div class="start12">${b('start',ico('Play')+head,'blue12',qs.length&&!blocked?'':'disabled')}${!full&&qs.length?b('shuffle',ico('RefreshCw',16)+t('換一組','Shuffle'),'soft12'):''}</div>`
  const recent=locked?t('交卷後可翻閱最近的報告。','Previous reports unlock after submission.'):db.history.map((r,i)=>b('history:'+i,'<span>'+title(r.cfg)+'<small>'+stamp(r.finish)+' · '+mm(r.cfg.mins)+'</small></span><strong>'+E.results(r).got+' / '+E.results(r).max+'</strong>','record12')).join('')
  return `<div class="pair12 head12"><h1>${name()}</h1>${demo?'':a(link('exam.html','&demo=1'),ico('Eye',17)+t('試做','Try demo'),'soft12')}</div>${demoBar()}
  <div class="grid12"><div>${banner}<section class="paper build12">${options}</section></div>
  <aside><section class="paper"><div class="pair12"><h2>${t('考試模式','Exam mode')}</h2>${prepLink()}</div>
   ${[['Clock3',t('倒數計時','Countdown'),demo?t('離開示例頁面會清除答案。','Leaving this demo clears your answers.'):t('答案自動存於此瀏覽器。離開後仍會計時，到時自動交卷。','Answers save in this browser. Time continues away from the page. The paper submits at zero.')],['Bookmark',t('標記及覆查','Flag and review'),t('可跳題或更改答案，交卷前不顯示提示及解答。','Skip or edit answers. Hints and solutions stay hidden until submission.')],['ChartNoAxesColumn',t('考後分析','After the exam'),t('卷一對照評卷參考自評，卷二自動批改。查看失分課題及用時。','Self-mark Paper 1 with the scheme. Paper 2 is auto-marked. Review lost marks and time.')]].map(([ic,h,desc])=>`<div class="info12"><i>${ico(ic,21)}</i><div><b>${h}</b><p>${desc}</p></div></div>`).join('')}
  </section><section class="paper"><h2>${t('最近考試','Recent exams')}</h2>${recent||'<p class="note12">'+t('完成考試後，可在這裏重溫最近 10 份報告。','Your last 10 completed reports will appear here.')+'</p>'}</section></aside></div>`
 }
 function confirmStart(){
  showModal(t('準備開始？','Ready to begin?'),`<p>${title(cfg)} · ${nn(set.length)} · ${mm(cfg.mins)}</p><p>${t('按下開始後不設暫停。未答題目計零分。','No pause after starting. Unanswered questions score zero.')} ${cfg.p===1?t('如在紙上作答，請逐題勾選「已在紙上作答」。','If writing on paper, mark each question as answered on paper.'):''}</p><div class="pair12">${b('close',t('返回設定','Back'),'soft12')+b('begin',t('開始計時','Start timer'),'blue12')}</div>`)
 }
 function image12(q,sol=false){
  const id=q.id+L().toUpperCase(),src='exam-media/'
  const files=q.p===1?ExamSheets[id][+sol]:[[id+(sol?'m':'')]]
  return `<div class="source12 ${sol?'solution12':''}">${files.map(([file,w,h],i)=>`<img draggable="false" alt="${tag(q)} · ${sol?t('評卷參考','Solution'):t('題目','Question')} ${i+1}" src="${src+file}.webp" ${w?'width="'+w+'" height="'+h+'"':''}>`).join('')}</div>`
 }
 const graded=(x,id)=>Number.isInteger(x.grades[id])&&(x.grades[id]===M.get(id).max||x.causes[id]!=null)
 function navGrid(){
  const mark=screen==='mark',answered=id=>mark?graded(s,id):E.answered(s,id)
  const answeredN=s.ids.filter(answered).length,flags=s.ids.filter(id=>s.flags[id]).length
  const filters=[['all',t('全部','All'),s.ids.length],['blank',mark?t('未評','Unmarked'):t('未答','Blank'),s.ids.length-answeredN],['flag',t('標記','Flags'),flags]]
  return `<h2>${mark?t('自評進度','Marking progress'):t('答題進度','Progress')} <small>${answeredN} / ${s.ids.length}</small></h2><progress max="${s.ids.length}" value="${answeredN}"></progress>
   <div class="filters12">${filters.map(([k,n,c])=>b('filter:'+k,n+' '+c,'',is(filter===k))).join('')}</div>
   <div class="numbers12">${s.ids.map((id,i)=>filter==='blank'&&answered(id)||filter==='flag'&&!s.flags[id]?'':b('jump:'+i,String(i+1)+(s.flags[id]?'<i></i>':''),answered(id)?'filled12':'','aria-label="'+t('第 ','Question ')+(i+1)+t(' 題','')+' · '+(answered(id)?t('已完成','Done'):t('未完成','Pending'))+(s.flags[id]?' · '+t('已標記','Flagged'):'')+'" '+(s.i===i?'aria-current="step"':''))).join('')||'<small>'+t('沒有符合的題目','No matches')+'</small>'}</div>`
 }
 function response(q){
  if(q.p===2)return `<div class="choices12">${['A','B','C','D'].map(x=>b('choose:'+x,x,'',is(s.answers[q.id]===x))).join('')}</div>`
  return `<label class="manual12"><input type="checkbox" id="manual12" ${s.manual[q.id]?'checked':''}>${t('已在紙上作答','Answered on paper')}</label><textarea id="work12" rows="4" maxlength="4000" placeholder="${t('在此輸入答案及步驟，或在紙上作答。','Type your working or answer on paper.')}" aria-label="${t('答案及步驟','Answer and working')}">${esc(s.answers[q.id])}</textarea>`
 }
 function grade(q){
  let g=s.grades[q.id],ok=E.answered(s,q.id)
  return `<h3>${t('我的答案','My answer')}</h3><p class="written12">${esc(s.answers[q.id])}${s.manual[q.id]?' '+t('（紙上作答）','(on paper)'):''}${ok?'':t('未作答 · 0 分','Blank · 0 marks')}</p>
   <div class="pair12"><h3>${t('評卷參考','Marking scheme')}</h3>${b('solution',ico('ZoomIn')+t('放大','Zoom'),'quiet12')}</div>${image12(q,true)}
   <div class="settings12">${choice('grade',t('自評分數','My mark'),[['',t('選擇分數','Select marks')],...Array.from({length:ok?q.max+1:1},(_,n)=>[n,n+' / '+q.max])],g??'')}
   ${Number.isInteger(g)&&g<q.max?choice('cause',t('失分原因','Error type'),[['',t('請選擇','Select')],...R.reasons[en].map((n,i)=>[i,n])],s.causes[q.id]??''):''}</div><p id="gradeMsg" role="status"></p>`
 }
 function seat(){
  const q=which(),mark=screen==='mark',live=!mark,flag=s.flags[q.id]
  return `<div class="examhead12"><div><b>${demo?t('示例 · ','Demo · '):''}${paper(q.p)} · ${mark?t('交卷後自評','Self-marking'):t('考試模式','Exam mode')}</b><small id="saved12">${demo?t('示例不儲存','Demo only'):t('已自動儲存','Autosaved')}</small></div>
   ${mark?'<strong>'+t('已交卷','Submitted')+'</strong>':'<strong>'+ico('Clock3',21)+'<span id="clock12">'+time(E.left(s))+'</span></strong>'}
   ${b('grid',ico('Grid')+(s.i+1)+' / '+s.ids.length,'soft12 gridBtn12')+b(mark?'finish':'submit',mark?t('完成自評','Finish'):t('交卷','Submit'),'gold12')}</div>
   <div class="grid12 seat12"><section class="paper"><div class="pair12"><h2>${t('第 '+(s.i+1)+' 題','Question '+(s.i+1))}<small>　${tag(q)} · ${pts(q.max)}</small></h2>
   <div class="actions12">${live?b('flag',ico('Bookmark')+'<span>'+t('標記','Flag')+'</span>','flag12',is(flag)+' aria-label="'+t('標記','Flag')+'"'):''}${b('zoom',ico('ZoomIn')+'<span>'+t('放大','Zoom')+'</span>','soft12','aria-label="'+t('放大題目','Zoom question')+'"')}</div></div>
   ${image12(q)}${live?response(q):grade(q)}
   <div class="pair12 pager12">${b('prev',t('上一題','Previous'),'soft12',!s.i?'disabled':'')}${live&&q.p===2?b('clear',t('清除選擇','Clear'),'quiet12'):''}
    ${mark?b('mark',t('儲存並繼續','Save & next'),'blue12'):s.i+1===s.ids.length?b('submit',t('覆查及交卷','Review & submit'),'blue12'):b('next',t('下一題','Next'),'blue12')}</div>
   </section><aside class="paper" id="numbers12">${navGrid()}</aside></div>`
 }
 function confirmEnd(){
  showModal(t('覆查及交卷','Review & submit'),`<p>${t('未答題目計零分。交卷後不能改動答案。','Blanks score zero. You cannot edit answers after submission.')}</p>
  <div id="confirmGrid">${navGrid()}</div><div class="pair12">${b('close',t('繼續作答','Continue'),'soft12')+b('submitNow',t('確認交卷','Confirm submission'),'blue12')}</div>`)
 }

 function report(){
  const r=E.results(s),miss=r.miss,rate=Math.round(100*r.got/r.max),weak=r.groups.filter(x=>x.score<x.max)
  const tabs=[['all',t('全部','All'),r.qs],['miss',t('失分','Missed'),miss],['blank',t('未答','Blank'),r.blank],['flag',t('標記','Flags'),r.flags]]
  const selected=tabs.find(x=>x[0]===filter)||tabs[0],secs=q=>time(Math.round((s.ms[q.id]||0)/1000))
  const slow=r.qs.slice().sort((a,b)=>(s.ms[b.id]||0)-(s.ms[a.id]||0))[0]
  return `<div class="pair12 head12"><h1>${t('考試報告','Exam report')}</h1>${b('home',t('考試中心','Exam centre'),'soft12')}</div>${demoBar()}<div style="margin-bottom:12px">${prepLink()}</div>
  <div class="grid12"><div><section class="hero12"><div><div class="eyebrow12">${title(s.cfg)} · ${stamp(s.finish)}</div><h2>${r.got} / ${r.max} ${t('分','marks')}</h2><p>${s.timeout?t('時間到，自動交卷','Time up · Auto-submitted'):t('已交卷','Submitted')} · ${time(Math.floor((s.finish-s.start)/1000))} / ${mm(s.cfg.mins)}</p></div>
   <div class="seal12"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff45" stroke-width="5"/><circle cx="50" cy="50" r="45" stroke="#ffda68" stroke-width="5" fill="none" stroke-dasharray="${rate*2.8274} 283" transform="rotate(-90 50 50)"/></svg><strong>${rate}%</strong><small>${t('得分率','Score')}</small></div></section>
   <section class="paper"><h2>${t('逐題覆查','Question review')}</h2>
    <div class="filters12">${tabs.map(([k,n,qs])=>b('filter:'+k,n+' '+qs.length,'',is(selected[0]===k))).join('')}</div>
    <div class="reviews12">${selected[2].map(q=>b('review:'+s.ids.indexOf(q.id),`<span>${s.flags[q.id]?ico('Bookmark',16):''}${tag(q)} · ${esc(q.name[en])}<small>${secs(q)} · ${!E.answered(s,q.id)?t('未作答','Blank'):q.p===2?t('選擇 ','Chose ')+s.answers[q.id]+t(' ／ 正解 ',' / Key ')+q.answer:t('自行評分','Self-marked')}</small></span><strong>${s.grades[q.id]} / ${q.max}</strong>${ico('ZoomIn',16)}`,'record12 '+(s.grades[q.id]<q.max?'lost12':''))).join('')||'<p>'+t('此分類沒有題目。','No questions in this view.')+'</p>'}</div>
    <p class="note12">${t('選題查看答案和評卷參考。每題用時包括離開頁面期間。','Select a question to review the solution. Time per item includes time away.')}</p>
   </section></div>
   <aside><section class="paper"><h2>${t('溫習計劃','Revision plan')}</h2>
    <p class="note12">${weak.length?t('先從失分最多的課題開始，重溫錯題後再做同類練習。','Start where you lost most marks. Review mistakes, then practise similar questions.'):t('全部答對。可再試混合卷，檢查其他課題。','Full marks. Try a mixed set to check other topics.')}</p>
    ${weak.slice(0,3).map(o=>{
     const q=o.items.find(x=>miss.includes(x)),concept=conceptForQuestion(q.id)
     return `<article class="focus12"><b>${esc(o.labels[en])}</b><small>${t('失去 ','Lost ')+pts(o.max-o.score)}</small><div>${b('review:'+s.ids.indexOf(q.id),tag(q),'soft12')+(demo?'':a(link('smart.html','&count=3&mode=base&paper='+q.p+'&topic='+q.topic),t('補底練習','Drills'),'quiet12'))+(concept?a(link('concepts.html','&lab='+concept),t('公式實驗室','Formula Lab'),'quiet12'):'')}</div></article>`
    }).join('')}
    ${!demo&&s.logged&&miss.length?a(link('mistakes.html','&item='+miss[0].id),ico('BookMarked')+t('改正及安排重測','Review & retest'),'blue12'):''}
    <p class="note12">${t('用時最長','Longest time')} · ${tag(slow)} · ${secs(slow)}</p>
   </section><section class="paper"><h2>${t('分課題得分','Topic breakdown')}</h2>
   ${r.groups.map(o=>`<div class="topic12"><div class="pair12"><span>${esc(o.labels[en])}</span><b>${o.score}/${o.max}</b></div><progress max="${o.max}" value="${o.score}"></progress></div>`).join('')}</section></aside></div>`
 }
 function review(i){
  const q=M.get(s.ids[i])
  showModal(tag(q)+' · '+s.grades[q.id]+' / '+q.max,`<p class="written12">${t('我的答案','My answer')} · ${esc(s.answers[q.id]||'')+(s.manual[q.id]?t('（紙上作答）',' (on paper)'):'')||t('未答','Blank')}${q.p===2?t('　正確答案 ','　Answer ')+q.answer:''}</p>
  ${image12(q)}<h3>${t('評卷參考','Solution')}</h3>${image12(q,true)}<div class="pair12">${b('close',t('返回報告','Back to report'),'soft12')}${s.logged&&s.grades[q.id]<q.max?a(link('mistakes.html','&item='+q.id),t('改正筆記','Add correction'),'blue12'):''}</div>`,true)
 }
 function draw(top=false){
  close();header()
  $('app12').innerHTML=screen==='home'?home():screen==='done'?report():seat()
  warn();clock()
  if(top)window.scrollTo({top:0,behavior:'instant'})
 }
 function jump(i){
  if(!s.ids[i])return
  if(screen==='live')E.tick(s)
  s.i=i;save();draw(true)
 }
 function finish(){
  if(s.status!=='live'||stale)return
  E.submit(s)
  if(s.status==='mark'){
   for(let id of s.ids)if(!E.answered(s,id)){s.grades[id]=0;if(s.timeout)s.causes[id]=5}
   s.i=Math.max(0,s.ids.findIndex(id=>E.answered(s,id)))
   save()
  }else log()
  screen=s.status;filter='all';draw(true)
 }
 function archiveGrades(){
  const pending=s.ids.findIndex(id=>!Number.isInteger(s.grades[id])||(s.grades[id]<M.get(id).max&&s.causes[id]==null))
  if(pending!==-1){jump(pending);$('gradeMsg').textContent=t('請選擇分數及適用的失分原因。','Select marks and an error type where needed.');$('gradeMsg').scrollIntoView({block:'center'});return}
  showModal(t('確認自評？','Finish marking?'),`<p>${t('你已評分全部題目。未答題目計零分，可返回修改失分原因。','All questions are marked. Blanks score zero. You can still edit the reasons.')}</p><h2>${E.results(s).got} / ${E.results(s).max}</h2><div class="pair12">${b('close',t('返回','Back'),'soft12')+b('final',t('確認成績','Confirm marks'),'blue12')}</div>`)
 }
 function expired(){
  if(stale||!db.session||db.session.status!=='live'||E.left(db.session))return false
  s=db.session;finish();return true
 }
 function clock(){
  const x=db.session
  if(x?.status!=='live'||stale)return
  const el=$('clock12'),left=E.left(x)
  if(el){el.textContent=time(left);el.parentNode.classList.toggle('urgent12',left<120)}
  if(!left)expired()
 }
 function updateGrid(){
  if($('numbers12'))$('numbers12').innerHTML=navGrid()
  if($('confirmGrid'))$('confirmGrid').innerHTML=navGrid()
 }
 function configure(){
  generate();draw()
 }
 function help(){showModal(name(),`<p>${t('選擇卷別、出題方式和時限。25 分鐘適合集中練習。選擇「學習模式」可使用提示。','Choose a paper, question source and time. Try 25 minutes for focused practice. Use learning mode for hints.')}</p><p>${t('考試期間可標記及修改答案。關閉頁面不會暫停計時，若離開期間到時，再開啟考試中心便會按原定時間交卷。','Flag and edit answers during the exam. Closing the page does not pause the clock. If it expires while away, reopening submits at the original deadline.')}</p><p>${t('此瀏覽器保留最近 10 份考試報告。請在同一分頁作答，切勿清除網站資料。示例不會改動個人紀錄。','This browser keeps the last 10 reports. Use one tab and keep site data. The demo never changes your records.')}</p>${b('close',t('知道了','Got it'),'blue12')}`)}
 document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-act]');if(!el)return
  const [op,v]=el.dataset.act.split(':'),n=Number(v)
  if(op==='refresh'){location.reload();return}
  if(op==='close'){close();return}
  if(stale||expired())return
  const id=s?.ids[s.i]
  switch(op){
   case 'help':help();break
   case 'lang':en=1-en;{const url=new URL(location.href);url.searchParams.set('lang',L());history.replaceState(null,'',url)}draw();break
   case 'paper':cfg.p=n;cfg.mins=cfg.mode==='year'?(n===1?135:75):n===1?25:10;cfg.count=n===1?3:5;cfg.topic='';configure();break
   case 'mode':cfg.mode=v;cfg.mins=v==='year'?(cfg.p===1?135:75):cfg.p===1?25:10;configure();break
   case 'shuffle':configure();break
   case 'start':if(set.length&&!db.session&&!blocked)confirmStart();break
   case 'begin':if(db.session||blocked||!set.length)break;s=db.session=E.create(cfg,set);s.demo=demo;screen='live';filter='all';save();draw(true);break
   case 'resume':s=db.session;screen=s.status;filter='all';if(screen==='done')log();draw(true);break
   case 'home':screen='home';s=db.session;filter='all';configure();window.scrollTo(0,0);break
   case 'leave':showModal(t('返回考試中心？','Return to exam centre?'),'<p>'+(screen==='live'?t('計時仍會繼續。','The timer will keep running.'):t('未完成的自評會保留。','You can continue marking later.'))+'</p><div class="pair12">'+b('close',t('取消','Cancel'),'soft12')+b('home',t('返回考試中心','Exam centre'),'blue12')+'</div>');break
   case 'flag':s.flags[id]=!s.flags[id];el.setAttribute('aria-pressed',s.flags[id]);updateGrid();save();break
   case 'choose':case 'clear':
    s.answers[id]=v||'';document.querySelectorAll('.choices12 button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.act==='choose:'+v))
    updateGrid();save();break
   case 'grid':showModal(t('題號表','Question map'),'<div id="confirmGrid">'+navGrid()+'</div>');break
   case 'jump':jump(n);break
   case 'prev':jump(s.i-1);break
   case 'next':jump(s.i+1);break
   case 'filter':filter=v;if(screen==='done')draw();else updateGrid();break
   case 'submit':filter='all';confirmEnd();break
   case 'submitNow':finish();break
   case 'mark':{
    if(!Number.isInteger(s.grades[id])||s.grades[id]<which().max&&s.causes[id]==null){$('gradeMsg').textContent=t('請選擇分數及適用的失分原因。','Select marks and an error type where needed.');return}
    const next=s.ids.findIndex((k,i)=>i>s.i&&(!Number.isInteger(s.grades[k])||s.grades[k]<M.get(k).max&&s.causes[k]==null))
    if(next<0)archiveGrades();else jump(next)
    break}
   case 'finish':archiveGrades();break
   case 'final':screen=s.status='done';log();filter='all';draw(true);break
   case 'sync':log();warn();break
   case 'save':save();break
   case 'zoom':case 'solution':showModal(tag(which()),'<div class="zoom12">'+image12(which(),op==='solution')+'</div>',true);break
   case 'history':s=db.history[n];screen='done';filter='all';draw(true);break
   case 'review':review(n);break
  }
 })
 document.addEventListener('input',ev=>{
  if(ev.target.id!=='work12'||expired()||stale)return
  s.answers[which().id]=ev.target.value;updateGrid();save()
 })
 document.addEventListener('change',ev=>{
  const el=ev.target,k=el.dataset.field
  if(stale||expired())return
  if(k==='grade'||k==='cause'){
   const id=which().id,obj=k==='grade'?s.grades:s.causes
   if(el.value==='')delete obj[id];else obj[id]=Number(el.value)
   if(k==='grade'&&(s.grades[id]===which().max||el.value===''))delete s.causes[id]
   save();if(k==='grade'){const y=scrollY;draw();window.scrollTo(0,y)}else updateGrid()
  }else if(el.id==='manual12'){s.manual[which().id]=el.checked;updateGrid();save()}
  else if(k){cfg[k]=k==='topic'?el.value:Number(el.value);if(k==='mins')draw();else configure()}
 })
 document.addEventListener('error',ev=>{
  const img=ev.target
  if(img.tagName!=='IMG'||!img.closest('.source12'))return
  const retry=document.createElement('button')
  retry.className='soft12';retry.textContent=t('未能載入，按此重試','Unable to load. Retry')
  img.replaceWith(retry);retry.onclick=()=>{retry.replaceWith(img);img.src=img.src}
 },true)
 function syncTab(){
  if(!demo&&!blocked)try{if(E.read().rev!==db.rev){stale=true;warn()}}catch{blocked=true;warn()}
  clock()
 }
 window.addEventListener('storage',e=>{if(e.key===E.key||e.key===null)syncTab()})
 window.addEventListener('pageshow',syncTab)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncTab()})
 if(!demo)try{db=E.read();s=db.session;if(!arg.has('lang'))en=+(localStorage.getItem('hub.lang')==='en')}catch{blocked=true}
 if(!s&&!demo&&arg.has('report')){
  const report=db.history.find(x=>x.start===Number(arg.get('report')))
  if(report){s=report;screen='done'}
 }
 generate()
 if(screen==='done')draw()
 else if(!expired()){if(s?.status==='done'){screen='done';log()}draw()}
 setInterval(clock,500)
})()
