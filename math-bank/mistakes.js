'use strict';
(()=>{
const N=Notebook,R=MathRecords,S=Smart,D=Daily,$=k=>document.getElementById(k),args=new URLSearchParams(location.search)
const demo=args.get('demo')==='1',example=demo?N.sample():null
let en=+(args.get('lang')==='en'),state,current,limit=8,fail=false,timer,change=false,editing=false
if(!args.has('lang'))try{en=+(localStorage.getItem('hub.lang')==='en')}catch{}
if(demo&&en)example.corrections={'2025-40':'Mark the projection on the base before identifying the required angle.','A2-2026-13':'Start with length ratio k. Use k² for area and k³ for volume.'}
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const a=(url,label,cl='',attrs='')=>`<a class="${cl}" href="${esc(url)}" ${attrs}>${label}</a>`
const b=(op,label,cl='',attrs='')=>`<button data-op="${esc(op)}" type="button" class="${cl}" ${attrs}>${label}</button>`
const select=(key,label,options,value)=>`<select aria-label="${label}" data-select="${key}">${options.map(([k,s])=>`<option value="${esc(k)}" ${String(k)===String(value)?'selected':''}>${esc(s)}</option>`).join('')}</select>`
const split=(title,other='')=>`<div class="split"><h2>${title}</h2>${other}</div>`
const labels=()=>t(['全部','到期重測','重複失分','待改正','已改正','已掌握','未分類','有筆記'],['All','Due','Repeated','To correct','Corrected','Mastered','Unclassified','With notes'])
const label=k=>labels()[N.states.indexOf(k)]
const paper=p=>t(p===1?'卷一':'卷二','Paper '+p),ref=q=>paper(q.p)+' · '+q.year+' Q'+q.n
const name=q=>esc(q.name[en]),topic=q=>esc(q.labels[en]),cause=i=>R.reasons[en][i]||label('blank')
const qty=n=>n+t(' 題',n===1?' question':' questions'),times=n=>t('失分 '+n+' 次',n+(n===1?' miss':' misses'))
const count=k=>state.items.filter(x=>N.matches(x,k)).length
const home=()=>'./?lang='+L(),progress=()=>'progress.html?lang='+L(),smart=()=> 'smart.html?lang='+L()+(demo?'&demo=1':''),diagnosis=()=> 'diagnosis.html?lang='+L()+(demo?'&demo=1':'')
const when=x=>x.mastered?label('mastered'):x.due<=state.today?t('今日重測','Due now'):x.due===state.today+1?t('明日重測','Tomorrow'):R.date(x.due).slice(5).replace('-','/')
const question=(x,learn=false)=>D.url(x.q.id,L())+'&book=1'+(learn?'&mode=learn':'&review=1')
const blank=()=>({kind:'all',paper:'',topic:'',reason:'',search:''})
let f=blank()
if(N.states.includes(args.get('show')))f.kind=args.get('show')
function load(){
 try{state=N.build(demo?example:R.snapshot(S.map));fail=false}catch{state=N.build({attempts:[]});fail=true}
}
function notify(msg){$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3000)}
function header(){
 const title=t('智能錯題簿','Mistake notebook')
 document.title=title+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
 const nav=phone=>[[home(),t('首頁','Home'),'Home'],[smart(),phone?t('練習','Practice'):t('智能練習','Smart practice'),'WandSparkles'],['geometry/index.html?lang='+L(),t('3D 研習室','3D Lab'),'Cube'],[diagnosis(),phone?t('診斷','Insights'):t('學習診斷','Diagnostics'),'ScanSearch'],['#notebook',t('錯題簿','Mistakes'),'BookMarked'],[progress(),phone?t('紀錄','Progress'):t('學習紀錄','Progress'),'ChartNoAxesColumn']].filter((x,i)=>!phone||i!==2).map(([url,v,i])=>a(url,(phone?icon(i):'')+v,i==='BookMarked'?'current':'',i==='BookMarked'?'aria-current="page"':'')).join('')
 $('top').innerHTML=a(home(),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+nav(false)+'</nav><div class="toptools">'+b('lang',icon('Globe',18)+t('EN','繁中'),'lang')+b('help',icon('CircleHelp'),'square','aria-label="'+t('使用說明','Help')+'"')+'</div>'
 $('dock').innerHTML=nav(true)
 $('head').innerHTML=`<h1>${title}</h1><div>${demo?a('mistakes.html?lang='+L(),t('退出示例','Exit example'),'quiet10'):a('mistakes.html?lang='+L()+'&demo=1',icon('Eye',17)+t('示例','Example'),'quiet10')+a(progress()+'&backup=1',icon('FolderOpen',17)+'<span>'+t('備份與匯入','Backup')+'</span>','quiet10 backup10','aria-label="'+t('備份與匯入','Backup')+'"')}</div>`
 $('demo10').innerHTML=demo?'<div>'+icon('Eye',18)+t('示例使用虛構成績。試改錯因和筆記，離開後不會保留。','Sample results. Edits here are temporary and do not change your records.')+'</div>':''
 $('alert').hidden=!fail
 if(fail)$('alert').textContent=t('未能讀取學習紀錄，請檢查儲存權限。','Unable to read your results. Check browser permissions.')
 $('foot').innerHTML=`<span>${icon('History',17)}${t('香港時間 · 紀錄只存於此瀏覽器','Hong Kong time · Saved in this browser')}</span><div>${b('help',t('掌握標準','Mastery rules'),'textbtn')}${!demo?a(progress()+'#mistakes',t('原版錯題清單','Classic list'),'textbtn'):''}</div>`
}
function lead(){
 const x=state.items[0],open=x&&!x.mastered,n=state.items.length,passed=count('mastered'),due=count('due')
 let title='',desc='',actions=''
 if(!open){
  title=n?t('已完成全部重測','All retests passed'):t('先做一組練習','Try a practice set')
  desc=n?t('每道錯題都已通過四次到期重測。','Every question has passed four scheduled retests.'):t('卷一自評失分或卷二答錯後，可在這裏記下錯因及安排重測。','After a missed MCQ or lost Paper 1 marks, record the reason here and schedule a retest.')
  actions=a(smart(),icon('Play',17)+t('智能練習','Start practice'),'gold')+a(diagnosis(),t('學習診斷','Diagnostics'),'ghost')
 }else{
  const q=x.q
  title=name(q)
  desc=ref(q)+' · '+times(x.misses.length)+' · '+cause(x.cause)
  actions=demo?b('view:'+q.id,icon('NotebookPen',18)+t('試寫改正筆記','Try a note'),'gold'):a(question(x),icon('Play',17)+(due?t('立即重測','Retest now'):t('再試一次','Retry')),'gold')
  actions+=b('drill:'+q.id,icon('Layers',17)+t('補底練習','Skill drills'),'ghost')
 }
 $('focus10').innerHTML=`<div class="plane"></div><img src="book10.svg" alt=""><div class="heroCopy">
 <div class="eyeline10">${icon('BookMarked',18)}${open?(due?t('今日優先重測','First retest today'):x.wrong?t('優先改正','Review first'):t('下次重測','Up next')+' · '+when(x)):t('溫習建議','Next steps')}</div>
 <h2>${title}</h2><p>${esc(desc)}</p></div><div class="actions10">${actions}</div>`
 const pct=n?Math.round(100*passed/n):0
 $('progress10').innerHTML=split(t('掌握進度','Mastery'),b('help',icon('CircleHelp',19),'square','aria-label="'+t('掌握標準','Mastery rules')+'"'))+
 `<div class="summary10"><div class="ring10" style="--pct:${pct}%"><div><strong>${passed} / ${n}</strong><span>${label('mastered')}</span></div></div>
 <div class="counts10">${['due','repeat','wrong'].map((k,i)=>b('pick:'+k,icon(['CalendarDays','RotateCcw','NotebookPen'][i],18)+'<span>'+label(k)+'</span><b>'+count(k)+'</b>','kind'+i,'aria-pressed="'+(f.kind===k)+'"')).join('')}</div></div>`
}
function side(){
 const chart=N.breakdown(state.items)
 const n=state.items.length
 $('causes10').innerHTML=split(t('失分原因','Error types'),n?b('causes',t('全部','All'),'textbtn'):'')+
 `<p class="hint10">${t('每題只計最近一次失分原因。','One latest error per question.')}</p>${chart.slice(0,5).map(([v,k])=>b('cause:'+v,`<span>${cause(v)}</span><i><i style="width:${100*k/n}%"></i></i><b>${k}</b>`,'bar10','aria-pressed="'+(f.reason===v)+'"')).join('')||'<p>'+t('有失分紀錄後會在此顯示。','Error types appear here after a miss.')+'</p>'}`
 const days=[...new Set(state.s.pending.map(x=>Math.max(x.due,state.today)))].slice(0,4)
 $('agenda10').innerHTML=split(t('重測安排','Retest schedule'),icon('CalendarDays',21))+
 `<div class="cal10">${days.map(d=>{
 const count=state.s.pending.filter(x=>Math.max(x.due,state.today)===d).length
 return `<div><span>${d===state.today?t('今日到期或逾期','Due or overdue'):R.date(d)}</span><strong>${qty(count)}</strong></div>`
 }).join('')||'<p>'+t('暫無待重測題目。','No retests pending.')+'</p>'}</div><div class="steps10">${[1,3,7,14].map(n=>'<span>+'+n+t(' 天','d')+'</span>').join('<i></i>')}</div><p class="hint10">${t('到期重測取得滿分，才進入下一階段。','Pass a due retest with full marks to advance.')}</p>
 ${count('due')?a(smart()+'&mode=due&count=20',icon('RefreshCw',16)+t('建立重測題單','Build retest set'),'textbtn'):''}`
}
function filters(){
 const opts=N.breakdown(state.items).map(([k,n])=>[k,cause(k)+' ('+n+')'])
 const topics=new Map(state.items.filter(x=>!f.paper||x.q.p===+f.paper).map(({q})=>[String(q.topic),paper(q.p)+' · '+q.labels[en]]))
 if(!topics.has(f.topic))f.topic=''
 if(f.reason&&!opts.some(x=>x[0]===f.reason))f.reason=''
 $('tools10').innerHTML=split(t('我的錯題','My questions'),b('reset',icon('RotateCcw',15)+t('重設','Reset'),'textbtn'))+
 `<div class="chips10">${['all','due','repeat','wrong','corrected','mastered'].map(k=>b('pick:'+k,label(k),'','aria-pressed="'+(f.kind===k)+'"')).join('')}</div>
 <div class="filters10"><label>${icon('Search',17)}<input id="find10" type="search" value="${esc(f.search)}" placeholder="${t('年份、題號、課題或筆記','Year, Q number, topic or note')}" aria-label="${t('搜尋錯題','Search questions')}"></label>
 ${select('paper',t('試卷','Paper'),[['',t('兩卷','Both papers')],[1,paper(1)],[2,paper(2)]],f.paper)}
 ${select('kind',t('狀態','Status'),N.states.map(k=>[k,label(k)]),f.kind)}
 ${select('topic',t('課題','Topic'),[['',t('全部課題','All topics')],...topics],f.topic)}
 ${select('reason',t('失分原因','Error type'),[['',t('全部錯因','All errors')],...opts],f.reason)}</div>`
}
const steps=x=>`<div class="level10" aria-label="${label('mastered')} ${x.level}/4">${[1,2,3,4].map(k=>'<i class="'+(x.level>=k?'pass10':'')+'"></i>').join('')}<small>${x.level}/4</small></div>`
function rows(){
 const items=N.filter(state.items,f)
 $('matched10').textContent=t('顯示 '+items.length+' / '+state.items.length+' 題',items.length+' of '+state.items.length+' questions')
 $('rows10').innerHTML=items.slice(0,limit).map(x=>{
  const q=x.q
  return `<article class="row10"><div class="rowMeta"><strong>${ref(q)}</strong>${x.repeat?'<span class="warn10">'+icon('RotateCcw',15)+times(x.misses.length)+'</span>':''}${x.notes?icon('NotebookPen',17):''}</div>
  <div class="rowContent"><div><h3>${name(q)}</h3><p>${topic(q)} · ${cause(x.cause)}</p></div>
  <div class="result10"><b class="${N.due(x)?'now10':x.mastered?'green10':''}">${when(x)}</b>${steps(x)}</div></div>
  <div class="buttons10"><small>${t('最近得分 ','Latest ')}<strong>${x.last.score} / ${q.max}</strong></small>
  ${b('view:'+q.id,icon('NotebookPen',16)+t('改正筆記','Review'),'quiet10') }
  ${demo?b('drill:'+q.id,t('補底練習','Skill drills'),'textbtn'):a(question(x),N.due(x)?t('重測','Retest'):t('重做','Retry'),'textbtn')}</div></article>`
 }).join('')+(items.length>limit?b('more',t('顯示更多','Show more'),'textbtn more10'):items.length?'':`<div class="none10">${icon('BookOpen',36)}<h3>${state.items.length?t('找不到符合條件的錯題','No matching questions'):t('暫無錯題','No mistakes yet')}</h3>${state.items.length?b('reset',t('清除篩選','Clear filters'),'textbtn'):a('mistakes.html?lang='+L()+'&demo=1',t('先看示例','View example'),'textbtn')}</div>`)
}
function draw(){
 load();header();filters();lead();side();rows()
}

function pop(title,body,wide=false){
 $('modal').className=wide?'wide':''
 $('panel').innerHTML=split(title,b('close',icon('X'),'square','aria-label="'+t('關閉','Close')+'"'))+body
 $('panel').querySelector('h2').id='modalTitle'
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
function close(){
 if(editing&&change&&!confirm(t('尚未儲存改正筆記。放棄這次修改？','Discard unsaved changes?')))return false
 $('modal').close();current=null;editing=false;change=false;return true
}
function view(x){
 current=x;editing=true;change=false
 const q=x.q,k=x.cause,reasonOpts=R.reasons[en].map((v,i)=>[i,v])
 if(q.p===2)reasonOpts.unshift(['na',label('blank')])
 const slug=q.year+'-'+String(q.n).padStart(2,'0'),lab=BANK.some(v=>v.key===slug&&v.paper===q.p)
 const tools=demo?'':a(question(x,true),icon('BookOpen',16)+t('詳解','Solution'),'textbtn')+(lab?a('geometry/index.html?lang='+L()+'&q='+slug,icon('Cube',16)+t('3D 講解','3D lesson'),'textbtn'):'')+(q.p===1?a('revision/index.html?lang='+L()+'#'+q.topic,t('課題筆記','Topic notes'),'textbtn'):'')
 const concept=conceptForQuestion(q.id)
 const experiment=concept?a('concepts.html?lang='+L()+'&lab='+concept,icon('Sigma',16)+t('公式實驗室','Formula Lab'),'textbtn'):''
 pop(ref(q),`<h3>${name(q)}</h3><p>${topic(q)} · ${times(x.misses.length)} · ${when(x)}</p>
 <div class="edit10">
 <label>${t('最近一次失分原因','Latest error type')}${select('cause',t('最近一次失分原因','Latest error type'),reasonOpts,k)}</label>
 <div class="tip10" id="advice10"></div>
 <label>${t('我的改正筆記','My correction')}<textarea id="note10" maxlength="600" rows="3" placeholder="${t('我在哪一步出錯？下次應怎樣檢查？','Where did I go wrong? What should I check next time?')}">${esc(x.notes)}</textarea></label>
 <div class="split"><small id="len10">${x.notes.length} / 600</small>${b('save',icon('Check',17)+(demo?t('試存示例','Save in demo'):t('儲存改正','Save correction')),'blue')}</div>
 <p class="hint10" id="status10" role="status">${demo?t('示例修改只在此頁生效。','Changes last only on this example page.'):''}</p></div>
 <div class="buttons10">${b('drill:'+q.id,icon('WandSparkles',17)+t('補底練習','Skill drills'),'quiet10')}${tools}${experiment}</div>
 <div class="track10">${split(t('重測進度','Retest progress'),steps(x))}<p>${x.mastered?t('已通過四次到期重測。','All four retests passed.'):t('下次重測日期','Next due')+' · '+R.date(x.due)}</p></div>
 <h3>${t('作答歷程','Attempt history')}</h3>
 ${x.history.slice().reverse().map(v=>`<div class="attempt10"><div class="split"><span>${new Date(v.at+28800000).toISOString().slice(0,16).replace('T',' ')}</span><strong class="${v.score===q.max?'green10':'now10'}">${v.score} / ${q.max}</strong></div>
 ${q.p===2?'<small>'+t('選項 ','Choice ')+esc(v.answer||'—')+'</small>':v.note?'<p>'+esc(v.note)+'</p>':''}
 ${v.score===q.max?'':'<small class="'+(v.at===x.error.at?'lastReason10':'')+'">'+cause(v.reason??'na')+'</small>'}</div>`).join('')}`,true)
 advice()
}
function advice(){
 const v=$('panel').querySelector('select').value
 $('advice10').textContent=R.advice[en][v]||t('先選擇最符合實際情況的錯因。','Choose the reason that best describes this mistake.')
}
function save(){
 const x=current,k=$('panel').querySelector('select').value,reason=k==='na'?null:+k,note=$('note10').value.trim()
 try{
  if(demo){x.error.reason=reason;example.corrections[x.q.id]=note}
  else{
   const latest=N.build(R.snapshot(S.map)).byId.get(x.q.id)
   if(!latest||latest.error.at!==x.error.at||latest.cause!==x.cause||latest.notes!==x.notes){
    $('status10').textContent=t('此題紀錄已更新。請複製筆記，關閉後再開啟此題。','This record changed elsewhere. Copy your note and reopen the question.');return
   }
   R.setReason(x.error,reason,S.map,note)
  }
  change=false;draw();current=state.byId.get(x.q.id)
  $('note10').value=note;$('len10').textContent=note.length+' / 600'
  $('status10').textContent=demo?t('已更新示例，離開後不會保留。','Sample updated for this page only.'):t('已儲存改正筆記及錯因。','Correction and error type saved.')
  const tag=$('panel').querySelector('.lastReason10')
  if(tag)tag.textContent=cause(k)
 }catch{$('status10').textContent=t('儲存失敗，請檢查瀏覽器權限及空間。','Could not save. Check storage and permissions.')}
}
function drill(x){
 if(editing&&change){$('status10').textContent=t('請先儲存修改，再開始練習。','Save changes before starting a drill.');$('status10').scrollIntoView({block:'nearest'});return}
 current=x;editing=false
 const q=x.q,plan=N.plan(state,x),due=N.due(x),active=demo?null:S.read(),resume=active&&S.left(active).length>0
 const suggestions=plan.ids.map(id=>S.map.get(id))
 const coach=R.advice[en][x.cause]||t('先找出已知條件和所求，做完後再核對答案。','List the givens and the target. Check the answer after working independently.')
 pop(t('補底練習','Skill drills'),`<h3>${name(q)}</h3><p>${ref(q)} · ${cause(x.cause)}</p><div class="tip10">${coach}</div>
 <p>${t('由同課題或相關基礎概念開始，優先選取未做題目。','Start with the same topic or a related skill. Unseen questions come first.')}</p>
 ${suggestions.map(v=>`<div class="drill10"><span><small>${ref(v)} · ${state.s.byId.get(v.id)?.last?t('重溫','Review'):t('新題','New')}</small><strong>${name(v)}</strong></span><b>${v.cost}${t(' 分鐘',' min')}</b></div>`).join('')||'<p>'+t('相關題目均在等候重測。','Related questions are already awaiting retests.')+'</p>'}
 <p class="hint10">${t('完成補底練習不會改變原題的重測進度。','These drills do not advance the original question’s retest schedule.')}</p>
 ${demo?'<div class="tip10">'+t('示例只供預覽。請退出示例，使用自己的紀錄練習。','Preview only. Exit the example to practise with your own results.')+'</div>':`<div class="actions10">${suggestions.length?b('begin',icon('Play',16)+t('開始練習','Start drill')+' · '+suggestions.length,'blue'):''}${a(question(x),due?t('重測原題','Retest original'):t('重做原題','Retry original'),'quiet10')}</div>
 ${resume?a(smart(),t('繼續現有題單','Resume current set'),'textbtn'):''}`}
 ${b('view:'+q.id,t('查看改正筆記','Open correction'),'textbtn')}`,true)
}
let swapUid=''
function begin(replace){
 if(demo||!current)return
 const active=S.read(),x=current
 if(active&&S.left(active).length&&(!replace||active.uid!==swapUid)){
  swapUid=active.uid
  pop(t('替換未完成的智能題單？','Replace your unfinished set?'),`<p>${t('開始補底練習會取代現有題單和未提交的草稿。已儲存的作答及改正筆記會保留。','This replaces the active set and its unsubmitted drafts. Graded work and corrections are kept.')}</p><div class="actions10">${b('replace',t('替換並開始','Replace and start'),'blue')+b('close',t('取消','Cancel'),'quiet10')}</div>`)
  return
 }
 const plan=N.plan(state,x),run=S.start(plan)
 if(run)location.assign(S.url(run,run.ids[0],L()))
 else pop(t('未能開始練習','Unable to start'),'<p>'+t('請檢查儲存權限或重新整理。','Check storage or refresh the page.')+'</p>')
}
function help(){
 pop(t('錯題與掌握標準','How the notebook works'),`<h3>${t('何時加入錯題簿？','What is recorded?')}</h3>
 <p>${t('卷一自評未滿分、卷二答錯或交卷漏答會自動加入。同一題的多次作答合併顯示。錯因由你確認，圖表只計每題最近一次失分。','Partial Paper 1 marks and incorrect or blank submitted MCQs are grouped by question. You choose the cause. Charts count the last miss for each question.')}</p>
 <h3>${label('repeat')}</h3><p>${t('同題曾失分兩次或以上，並未完成四次重測，會顯示提示。「待改正」表示最近未滿分，數字可以重疊。','A repeat warning means two or more misses on a question with unfinished retests. “To correct” means the latest mark was below full marks. Counts can overlap.')}</p>
 <h3>${t('已改正與已掌握','Correction and mastery')}</h3>
 <p>${t('最近獲滿分屬已改正。失分翌日開始重測，每次到期取得滿分，再依次相隔 3、7、14 天重測。通過四次才標為已掌握。提前答對不會跳級，再失分則由翌日重新開始。','Full marks indicate a correction. Retest the next day, then 3, 7 and 14 days after each scheduled pass. Four passes earn mastery. Early passes do not advance the schedule. A new miss resets it.')}</p>
 <p>${t('只計本瀏覽器的紀錄，日期按香港時間。','Dates use Hong Kong time. Records stay in this browser.')}</p>`)
}
function refresh(scroll=false){
 limit=8;filters();lead();side();rows()
 if(scroll)$('items10').scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();return}
 if(e.target.closest('a')&&editing&&change&&!close()){e.preventDefault();return}
 const el=e.target.closest('[data-op]');if(!el)return
 const [op,k]=el.dataset.op.split(':')
 if(op==='close'){if(close())draw();return}
 if(op==='help')return help()
 if(op==='view')return view(state.byId.get(k))
 if(op==='save')return save()
 if(op==='drill')return drill(state.byId.get(k))
 if(op==='begin'||op==='replace')return begin(op==='replace')
 if(op==='causes')return pop(t('失分原因','Error types'),'<p>'+t('按原因查看相關題目。','Select a cause to see the questions.')+'</p>'+N.breakdown(state.items).map(([key,n])=>b('cause:'+key,cause(key)+'<strong>'+qty(n)+'</strong>','causeRow10')).join(''))
 if(op==='more'){limit+=8;rows();return}
 if(op==='lang'){
  en=1-en
  if(!demo)try{localStorage.setItem('hub.lang',L())}catch{}
  const params=new URLSearchParams(location.search);params.set('lang',L());history.replaceState(null,'','?'+params)
  draw();return
 }
 if(op==='reset')f=blank()
 if(op==='pick'){
  if(el.closest('#progress10'))f=blank()
  f.kind=k
 }
 if(op==='cause'){if($('modal').open)close();f={...blank(),reason:f.reason===k?'':k}}
 refresh(op==='cause'||!!el.closest('#progress10'))
})
document.addEventListener('input',e=>{
 if(e.target.id==='find10'){f.search=e.target.value;limit=8;rows()}
 if(e.target.id==='note10'){change=true;$('len10').textContent=e.target.value.length+' / 600';$('status10').textContent=''}
})
document.addEventListener('change',e=>{
 const k=e.target.dataset.select;if(!k)return
 if(k==='cause'){change=true;advice();$('status10').textContent='';return}
 f[k]=e.target.value
 refresh()
 document.querySelector('[data-select="'+k+'"]').focus({preventScroll:true})
})
$('modal').addEventListener('cancel',e=>{e.preventDefault();close()})
window.addEventListener('pageshow',e=>{if(e.persisted){if($('modal').open&&!change)close();draw()}})
window.addEventListener('storage',()=>{if(!demo&&!$('modal').open)draw()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('modal').open&&state.today!==R.day())draw()})
draw()
const item=state.byId.get(args.get('item'))
if(item)view(item)
})()
