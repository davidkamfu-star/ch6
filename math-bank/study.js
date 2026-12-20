'use strict'
// Accounts are not required. Only explicitly exported records leave this browser.
const Study=(()=>{
 const storageKey='dse-math-study-v1', intervals=[1,3,7,14], dayMs=86400000
 const day=t=>Math.floor(((t??Date.now())+8*3600000)/dayMs)
 const date=d=>new Date(d*dayMs).toISOString().slice(0,10)
 const time=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,'0')).join(':')
 const reasonList=()=>[T('概念未清','Concept'),T('計算失誤','Calculation'),T('方法不當','Method'),T('看錯題目','Misreading'),T('漏寫步驟','Missing steps'),T('時間不足','Time')]
 const advice=()=>[T('寫出所用定義和適用條件，再做一次。','State the definition and when it applies.'),T('保留中間值，代回原式驗算。','Keep intermediate values and substitute to check.'),T('由所求的量倒推，先寫出第一條關係式。','Work backwards from the unknown and write the first relation.'),T('圈出所求、單位及限制，重述題意。','Mark the target, units and restrictions.'),T('逐行對照評分準則，補回缺少的算式或理由。','Compare each line with the scheme and add the missing reason.'),T('按分數分配時間，先寫出能得方法分的步驟。','Budget by marks and write the method first.')]
 let data={attempts:[],run:null,alias:''},loaded=false,timer=null,sub='train',topic='',source='all',qty=3,limit=15,errFilter='open',reasonFilter='',range=0,reviewSource=null
 const recs=()=>reviewSource?.attempts||data.attempts
 function read(){
  if(loaded)return
  loaded=true
  try{const raw=JSON.parse(localStorage.getItem(storageKey))
   if(raw?.attempts&&Array.isArray(raw.attempts)){
    data=raw
    if(data.run&&!data.run.ids.every(x=>map.has(x)))data.run=null
   }
  }catch{}
 }
 function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(data))}
  catch{toast(T('本機儲存失敗，請匯出學習紀錄。','Local save failed. Export your record.'))}
 }
 function analyse(attempts,today=day()){
  const state=new Map()
  for(const a of attempts){
   const q=map.get(a.id);if(!q)continue
   const entry=state.get(a.id)||{q,n:0,due:null,step:0}
   entry.n++;entry.last=a
   if(a.score<q.marks){
    entry.mistake=a;entry.step=0;entry.due=day(a.at)+1
   }else if(entry.due!==null&&day(a.at)>=entry.due){
    entry.step++;entry.due=entry.step===4?null:day(a.at)+intervals[entry.step]
   }
   state.set(a.id,entry)
  }
  const all=[...state.values()],wrong=all.filter(x=>x.mistake).sort((a,b)=>(a.due??Infinity)-(b.due??Infinity))
  const pending=wrong.filter(x=>x.due!==null),due=pending.filter(x=>x.due<=today)
  const topics=bank.topics.map(t=>{
   const rows=all.filter(x=>x.q.topic===t.id),max=sum(rows.map(x=>x.q)),got=rows.reduce((n,x)=>n+x.last.score,0)
   return {...t,rows,max,got,rate:max?got/max:null,total:bank.questions.filter(q=>q.topic===t.id).length}
  }).filter(t=>t.max).sort((a,b)=>a.rate-b.rate||b.max-a.max)
  return {all,wrong,pending,due,topics,got:all.reduce((n,x)=>n+x.last.score,0),max:sum(all.map(x=>x.q))}
 }
 const percent=(n,d)=>d?Math.round(100*n/d)+'%':'—'
 const pill=(n,l)=>'<div><b>'+n+'</b><small>'+l+'</small></div>'
 const menu=(name,label,k)=>btn('studyPage',label,k,sub===name?'active':'',name)
 const select=(id,l,items,v)=>'<label>'+l+'<select id="'+id+'">'+opt(items,v)+'</select></label>'
 const title=q=>q.section+' · '+q.year+' Q'+q.number+' · '+q.topicName
 function panel(){
  read()
  const s=analyse(data.attempts)
  if(sub==='run'&&data.run)return session()
  if(sub==='finish'&&data.run)return finish()
  if(sub==='run'||sub==='finish')sub='train'
  return '<div class="learn"><div class="learnNav">'+menu('train',T('限時練習','Practice'),'Clock3')+menu('mistakes',T('錯題簿','Mistakes')+(s.due.length?' · '+s.due.length:''),'NotebookPen')+menu('stats',T('學習分析','Progress'),'ChartNoAxesColumn')+menu('plan',T('溫習計劃','Planner'),'CalendarDays')+'</div>'+
  (sub==='train'?home(s):sub==='mistakes'?mistakes(s):sub==='stats'?progress():plan())+'</div>'
 }
 function sourceRows(){
  const src=source==='chosen'?chosen():source==='fav'?bank.questions.filter(q=>favs.includes(q.id)):source==='filtered'?bank.questions.filter(q=>matches(q)):bank.questions
  return src.filter(q=>!topic||q.topic===topic||q.section===topic)
 }
 function home(s){
  const pool=sourceRows()
  const sessions=data.attempts.slice(-4).reverse()
  return hero(T('今天練哪一課？','What will you practise?'),T('先獨立作答，再按評卷參考自評，最後重做失分題。','Attempt, self-mark and revisit missed marks.')+revisionLink())+
  (data.run?'<div class="panel resume row wrap"><b>'+T('上次練習','Last session')+' · '+count(data.run.pos)+' / '+data.run.ids.length+'</b>'+btn('resumeStudy',data.run.finished?T('查看結果','View results'):T('繼續練習','Resume'),'History','primary end')+'</div>':'')+
  '<div class="columns"><section class="panel form"><h2>'+T('設定練習','Practice settings')+'</h2><div class="inputs">'+
  select('learnSource',T('題目來源','Source'),[['all',T('全部題庫','All questions')],['filtered',T('題庫篩選結果','Filtered bank')],['chosen',T('已選試卷','Current paper')],['fav',T('我的收藏','Bookmarks')]],source)+
  select('learnTopic',T('分部或課題','Section or topic'),[['',T('不限課題','Any topic')],...secs,...bank.topics.map(t=>[t.id,t.section+' · '+t.name])],topic)+
  field('learnCount',T('題數','Questions'),qty,'number','min="1" max="'+bank.questions.length+'"')+field('learnLimit',T('限時（分鐘，0 代表不限時）','Minutes (0 for untimed)'),limit,'number','min="0" max="999"')+'</div>'+
  '<div class="quick">'+[5,10,15,30,45,70].map(t=>btn('studyLimit',minutes(t),'',t===limit?'on':'',t)).join('')+'</div><p class="muted" id="poolSize">'+count(pool.length)+T(' 可供選擇。試卷按已選次序，其餘隨機抽題。',' available. Papers keep their order. Other sources are shuffled.')+'</p>'+
  btn('beginStudy',T('開始練習','Start practice'),'PenLine','primary full','',pool.length?'':'disabled')+'<p class="muted">'+T('在紙上列式，可在畫面記下答案。自評時暫停計時，到時會停止作答，保留已寫的答案。','Show working on paper. The timer pauses for self-marking and locks answers when time runs out.')+'</p></section>'+
  '<aside class="panel form"><h2>'+T('今日重測','Due today')+'</h2><div class="stats">'+pill(s.due.length,T('到期','Due'))+pill(s.pending.length,T('待鞏固','Review'))+pill(s.all.length,T('已練題數','Tried'))+'</div>'+
  (s.due.length?btn('studyDue',T('重做今日錯題','Retest due items'),'RotateCcw','primary full'):'<p class="muted">'+T('暫無到期錯題。失分題將於翌日安排重測。','No retests due. Missed marks are reviewed the next day.')+'</p>')+
  btn('studyPage',T('查看錯題簿','Review mistakes'),'NotebookPen','outline full','mistakes')+
  '<h4>'+T('最近練習','Recent attempts')+'</h4>'+(sessions.map(a=>'<div class="historyRow">'+esc(title(map.get(a.id)))+'<b>'+a.score+' / '+map.get(a.id).marks+'</b></div>').join('')||'<small>'+T('完成首題後，這裡會顯示自評分數。','Scores appear after your first attempt.')+'</small>')+'</aside></div>'
 }
 function remaining(r){
  return r.left===null?null:Math.max(0,r.left-(r.start===null?0:Math.max(0,Date.now()-r.start)))
 }
 function freeze(r){r.left=remaining(r);r.start=null}
 function start(ids,minutesAllowed=0){
  if(!ids.length)return
  if(data.run&&!data.run.finished&&!confirm(T('結束上次練習並開始新一輪？已評分的紀錄會保留。','End the current practice? Graded attempts will be kept.')))return
  data.run={ids:[...new Set(ids)],left:minutesAllowed?minutesAllowed*60000:null,pos:0,start:null,limit:minutesAllowed,phase:'answer',answer:'',score:'',reason:'',note:'',index:0,zoom:100,attempts:[],elapsed:0,finished:false}
  activate()
 }
 function activate(){
  const r=data.run
  if(!r.finished&&r.phase==='answer'&&r.start===null)r.start=Date.now()
  save();go(r.finished?'finish':'run')
 }
 function stop(){
  clearInterval(timer);timer=null
  if(loaded&&data.run?.start!=null){const r=data.run; r.elapsed+=Math.max(0,Date.now()-r.start);freeze(r);save()}
 }
 function go(where){if(sub==='run'&&where!=='run')stop();sub=where;nav('study')}
 function question(){return map.get(data.run.ids[data.run.pos])}
 function reveal(){
  const r=data.run
  if(r.phase!=='answer')return
  stop();r.phase='grade';r.tab='marking';r.index=0;r.zoom=100;save();go('run')
 }
 function session(){
  const r=data.run,q=question(),grading=r.phase==='grade',seg=q[grading?r.tab:'student']
  const scoreChoices=Array.from({length:q.marks+1},(_,i)=>[i,i+' / '+q.marks])
  return '<div class="learn"><div class="sessionHead row wrap">'+btn('pauseStudy',T('暫存離開','Save & exit'),'History','outline')+'<b>'+T('第 ','Question ')+(r.pos+1)+' / '+r.ids.length+'</b><div class="timer end">'+icon('Clock3')+'<span id="learnTimer"></span></div></div>'+
  '<progress max="'+r.ids.length+'" value="'+r.pos+'"></progress><div class="workGrid"><section class="panel questionStage"><div class="row wrap">'+qref(q)+'<b>'+esc(q.topicName)+'</b><small class="end">'+marks(q.marks)+'</small></div>'+
  (grading?'<div class="row">'+btn('learnTab',T('題目','Question'),'BookOpen',r.tab==='student'?'soft':'','student')+btn('learnTab',T('評卷參考','Marking'),'FileCheck2',r.tab==='marking'?'soft':'','marking')+'</div>':'')+
  '<div class="studyControls">'+ib('studyZoom',T('縮小','Zoom out'),'ZoomOut',-25)+btn('studyZoom',r.zoom+'%','','text',0)+ib('studyZoom',T('放大','Zoom in'),'ZoomIn',25)+ib('studyTurn',T('上一頁','Previous page'),'ChevronLeft',-1)+'<b>'+(r.index+1)+' / '+seg.length+'</b>'+ib('studyTurn',T('下一頁','Next page'),'ChevronRight',1)+'</div>'+
  '<div class="studySheet"><div id="sheet"></div></div>'+
  (grading&&r.tab==='marking'&&q.examReview?'<details><summary>'+T('評分重點及考生表現','Marking notes')+'</summary><p>'+esc(q.examReview.marking)+'</p><p>'+esc(q.examReview.performance)+'</p></details>':'')+'</section>'+
  '<aside class="panel form answerBox">'+(grading?
  '<h2>'+T('對照評卷參考自評','Self-mark')+'</h2><p class="muted">'+(r.left===0?T('時間到，評分後結束。','Time is up. Grade this question to finish.'):T('自評期間已暫停計時。','Timer paused while marking.'))+'</p><div class="written">'+esc(r.answer||T('紙上作答','Answered on paper'))+'</div>'+
  select('learnScore',T('自評分數','Your score'),[['',T('選擇分數','Select score')],...scoreChoices],r.score)+
  '<div id="loss" '+(r.score===''||+r.score===q.marks?'hidden':'')+'>'+select('learnReason',T('主要失分原因','Main error'),[['',T('請選擇','Choose')],...reasonList().map((n,i)=>[i,n])],r.reason)+'<p id="advice" class="muted">'+(r.reason!==''?advice()[r.reason]:'')+'</p></div>'+
  '<label>'+T('下次要注意（選填）','Correction note (optional)')+'<textarea id="learnNote" maxlength="600">'+esc(r.note)+'</textarea></label>'+
  '<p id="learnError" role="alert"></p>'+btn('gradeStudy',r.pos+1===r.ids.length||r.left===0?T('儲存並查看結果','Save & finish'):T('儲存並做下一題','Save & continue'),'Check','primary full'):
  '<h2>'+T('獨立作答','Your attempt')+'</h2><p class="muted">'+T('先在紙上列式，再核對評分步驟。','Show your steps on paper before checking the scheme.')+'</p><label>'+T('答案或計算記錄（選填）','Answer or working (optional)')+'<textarea id="learnAnswer" maxlength="3000">'+esc(r.answer)+'</textarea></label>'+btn('revealStudy',T('完成作答，查看評卷','Check marking scheme'),'Eye','primary full'))+
  btn('endStudy',T('提早結束','End session'),'','text full')+'</aside></div></div>'
 }
 function after(){
  clearInterval(timer);timer=null
  const r=data.run
  if(view!=='study'||sub!=='run'||!r||r.finished)return
  const q=question(),seg=q[r.phase==='grade'?r.tab:'student']
  displayPage(seg,r.index,r.zoom)
  function tick(){
   const t=remaining(r),clock=$('learnTimer');if(!clock)return
   clock.textContent=t===null?T('不限時','Untimed'):time(Math.ceil(t/1000))
   if(t===0&&r.phase==='answer')reveal()
  }
  timer=setInterval(tick,500);tick()
 }
 function grade(){
  const r=data.run,q=question()
  if(r.phase!=='grade')return
  if(r.score===''||+r.score<q.marks&&r.reason===''){
   $('learnError').textContent=T('請選擇分數，失分時須選原因。','Select your score and a reason for missed marks.');return
  }
  const a={id:q.id,at:Date.now(),score:+r.score,reason:+r.score<q.marks?+r.reason:null,note:r.note,seconds:Math.round(r.elapsed/1000)}
  data.attempts.push(a);r.attempts.push(a)
  if(!completed.includes(q.id))completed.push(q.id)
  r.pos++
  Object.assign(r,{answer:'',note:'',reason:'',score:'',index:0,zoom:100,phase:'answer',elapsed:0})
  r.finished=r.left===0||r.pos===r.ids.length
  activate()
 }
 function finish(){
  const r=data.run,rows=r.attempts,total=sum(rows.map(a=>map.get(a.id))),got=rows.reduce((s,a)=>s+a.score,0)
  return '<div class="learn">'+hero(T('本次練習結果','Practice summary'),T('只計已自評的題目。','Only graded attempts count.'))+'<section class="panel form"><div class="stats">'+pill(rows.length+' / '+r.ids.length,T('已自評','Graded'))+pill(got+' / '+total,T('得分','Score'))+pill(percent(got,total),T('得分率','Rate'))+'</div>'+
  rows.map(a=>'<div class="historyRow"><span>'+esc(title(map.get(a.id)))+'<small>'+(a.reason===null?T('滿分','Full marks'):reasonList()[a.reason])+'</small></span><b>'+a.score+' / '+map.get(a.id).marks+'</b></div>').join('')+
  '<div class="row wrap actions">'+btn('studyPage',T('查看錯題簿','Mistakes'),'NotebookPen','primary','mistakes')+btn('studyPage',T('學習分析','Progress'),'ChartNoAxesColumn','outline','stats')+btn('studyPage',T('新練習','Start again'),'Plus','outline','train')+'</div></section></div>'
 }

 function mistakes(s){
  const rows=s.wrong.filter(x=>(errFilter==='all'||(errFilter==='due'?s.due.includes(x):errFilter==='closed'?x.due===null:x.due!==null))&&(reasonFilter===''||x.mistake.reason===Number(reasonFilter)))
  return hero(T('錯題簿','Mistake book'),T('失分後翌日重測。到期取得滿分後，再隔 3、7、14 日重做。','Retry tomorrow. Full marks when due unlock 3, 7 and 14 day intervals.'))+
  '<div class="panel form"><div class="row wrap toolsLearn">'+select('errorState',T('狀態','Status'),[['open',T('待鞏固','Pending')],['due',T('今日到期','Due now')],['closed',T('已掌握','Mastered')],['all',T('全部','All')]],errFilter)+
  select('errorType',T('失分原因','Reason'),[['',T('所有原因','All reasons')],...reasonList().map((t,i)=>[i,t])],reasonFilter)+btn('studyDue',T('重測全部到期題','Retest all due')+' · '+s.due.length,'RotateCcw','primary end','',s.due.length?'':'disabled')+'</div>'+
  '<p class="muted">'+T('提前重做取得滿分不會跳過重測。再次失分則由翌日重新開始。日期以香港時間計算。','Early full marks do not skip a retest. A new error resets the schedule. Dates use Hong Kong time.')+'</p>'+
  (rows.map(x=>'<article class="mistake"><div class="row wrap">'+qref(x.q)+'<b>'+esc(x.q.topicName)+'</b><span class="tag">'+reasonList()[x.mistake.reason]+'</span><b class="end">'+x.last.score+' / '+x.q.marks+'</b></div><p>'+advice()[x.mistake.reason]+'</p>'+
  (x.mistake.note?'<p class="written">'+esc(x.mistake.note)+'</p>':'')+
  '<div class="row wrap"><small>'+T('滿分重測 ','Full retests ')+x.step+' / 4 · '+(x.due===null?T('已掌握','Mastered'):T('重測 ','Due ')+date(x.due))+'</small>'+btn('studyReview',T('重溫','Review'),'Eye','text end',x.q.id)+btn('singleStudy',T('重做','Retry'),'RotateCcw','soft',x.q.id)+'</div></article>').join('')||'<p class="blank">'+T('目前沒有符合條件的錯題。','No matching mistakes.')+'</p>')+'</div>'
 }
 function recent(rows){return range?rows.filter(a=>day(a.at)>=day()-range+1):rows}
 function report(rows){
  const s=analyse(rows),rate=percent(s.got,s.max)
  const errors=reasonList().map((label,i)=>({label,n:rows.filter(a=>a.reason===i).length})).filter(r=>r.n).sort((a,b)=>b.n-a.n)
  const totalErr=errors.reduce((n,e)=>e.n+n,0)
  const delta=s.all.filter(x=>x.n>1).map(x=>x.last.score-rows.find(a=>a.id===x.q.id).score)
  return '<div class="stats">'+pill(s.all.length+' / '+bank.questions.length,T('已練題數','Questions'))+pill(rate,T('最近自評得分率','Latest scores'))+pill(rows.length,T('作答次數','Attempts'))+pill(s.topics.length+' / '+bank.topics.length,T('已練課題','Topics'))+'</div>'+
  '<p class="muted">'+T('各題取所選時段內最後一次自評，按分數加權。失分原因則統計每次失分。','Each question uses its latest self-assessment in this period, weighted by marks. Error counts include every attempt.')+'</p>'+
  (rows.length?'<div class="reportGrid"><div><h3>'+T('分課題得分','Topic scores')+'</h3>'+s.topics.map(t=>'<div class="topicRate"><div class="row"><b>'+t.section+' · '+esc(t.name)+'</b><small class="end">'+t.got+' / '+t.max+'</small></div><div class="row"><meter value="'+t.got+'" min="0" max="'+t.max+'"></meter><b>'+percent(t.got,t.max)+'</b></div><small>'+count(t.rows.length)+' · '+T('題庫共 ','Bank ')+count(t.total)+(t.rows.length<3?T(' · 樣本較少',' · Limited sample'):'')+'</small></div>').join('')+'</div>'+
  '<div><h3>'+T('失分原因','Error patterns')+'</h3>'+
  (errors.map(o=>'<div class="historyRow">'+o.label+'<b>'+o.n+' · '+percent(o.n,totalErr)+'</b></div>').join('')||'<p>'+T('暫無失分。','No lost marks.')+'</p>')+
  '<h4>'+T('重做進度','Repeat attempts')+'</h4><p>'+(delta.length?T('有進步的題目 ','Improved questions ')+delta.filter(d=>d>0).length+' / '+delta.length:T('同一題完成兩次自評後，會比較首次及最近得分。','Try the same question twice to compare first and latest scores.'))+'</p><h4>'+T('建議下一步','Next step')+'</h4><p>'+
  (errors.length?advice()[reasonList().indexOf(errors[0].label)]:T('嘗試未練習的題目。','Try a new question.'))+'</p></div></div>':
  '<p class="blank">'+T('這段時間尚未有自評紀錄。','No graded attempts in this period.')+'</p>')
 }
 function progress(){
  return hero(T('學習分析','Progress'),T('只顯示本機的自評紀錄。','Based on your self-assessed work on this device.'))+
  '<div class="panel form"><div class="row wrap toolsLearn">'+select('learnRange',T('統計時段','Period'),[[0,T('全部紀錄','All attempts')],[7,T('近 7 天','Last 7 days')],[30,T('近 30 天','Last 30 days')]],range)+btn('studyPage',T('制定溫習計劃','Plan revision'),'CalendarDays','primary end','plan')+'</div>'+
  report(recent(data.attempts))+'</div>'
 }
 // Imported records are kept separate from the learner's attempts.
 function validate(raw){
  if(raw?.type!=='dse-maths-learning'||raw.version!==1||!Array.isArray(raw.attempts)||raw.attempts.length>50000||typeof raw.alias!=='string')throw Error()
  return {alias:raw.alias.slice(0,40),attempts:raw.attempts.map(a=>{
   const q=map.get(a.id)
   if(!q||!Number.isInteger(a.at)||a.at<0||a.at>Date.now()+86400000||!Number.isInteger(a.score)||a.score<0||a.score>q.marks||!(a.score===q.marks?a.reason===null:Number.isInteger(a.reason)&&a.reason>=0&&a.reason<6)||typeof a.note!=='string'||!Number.isInteger(a.seconds)||a.seconds<0)throw Error()
   return {id:q.id,at:a.at,score:a.score,reason:a.reason,note:a.note.slice(0,600),seconds:a.seconds}
  }).sort((a,b)=>a.at-b.at)}
 }
 let profiles=[],profileLoaded=false
 function getProfiles(){
  if(profileLoaded)return
  profileLoaded=true
  try{profiles=JSON.parse(localStorage.getItem(storageKey+'-profiles')||'[]').map(validate)}catch{profiles=[]}
 }
 function saveProfiles(){
  try{localStorage.setItem(storageKey+'-profiles',JSON.stringify(profiles.map(p=>record(p))))}
  catch{toast(T('未能儲存在本機，請保留匯入檔。','Storage full. Keep the import file.'))}
 }
 function record(p){return {type:'dse-maths-learning',version:1,alias:p.alias||'',attempts:p.attempts}}
 async function importRecord(file){
  try{
   if(file.size>12000000)throw Error()
   const p=validate(JSON.parse(await file.text()))
   if(!p.attempts.length)throw Error()
   if(!p.alias.trim())p.alias=T('未命名學生','Unnamed student')+' '+(profiles.length+1)
   if(profiles.some(x=>x.alias===p.alias)){
    if(!confirm(T('以此檔案更新同名學生的匯入紀錄？不會更改自己的紀錄。','Replace the imported record with this alias? Your own attempts are unaffected.')))return
    profiles=profiles.filter(x=>x.alias!==p.alias)
   }
   reviewSource=p;profiles.unshift(p);saveProfiles();planTopic='';go('plan')
  }catch{toast(T('請選擇有效的學習紀錄 JSON，須包含已評分題目。','Choose a valid learning JSON with graded attempts.'))}
 }
 let planTopic='',paperCount=5,budget=15
 function weakRows(s){
  const weak=s.topics.filter(t=>t.rate<1)
  const ids=planTopic?[planTopic]:weak.slice(0,3).map(t=>t.id)
  const attempted=new Set(s.all.map(x=>x.q.id))
  const rows=s.pending.filter(x=>ids.includes(x.q.topic)).map(x=>x.q)
  const fresh=bank.questions.filter(q=>ids.includes(q.topic)&&!attempted.has(q.id)).sort((a,b)=>a.marks-b.marks||b.year-a.year)
  for(let i=0;i<fresh.length;i++)for(const id of ids){
   const q=fresh.filter(q=>q.topic===id)[i];if(q)rows.push(q)
  }
  for(const t of s.topics.filter(t=>ids.includes(t.id)))for(const x of t.rows)if(!rows.includes(x.q))rows.push(x.q)
  return rows.slice(0,paperCount)
 }
 function calendar(s){
  const today=day(),assigned=new Set(s.pending.map(x=>x.q.id))
  const ranks=s.topics.filter(t=>t.rate<1).map(t=>t.id)
  const pool=bank.questions.filter(q=>!s.all.some(x=>x.q.id===q.id)&&(!ranks.length||ranks.includes(q.topic)))
  pool.sort((a,b)=>ranks.indexOf(a.topic)-ranks.indexOf(b.topic)||a.marks-b.marks||b.year-a.year)
  return Array.from({length:7},(_,i)=>{
   const d=today+i
   const items=s.pending.filter(x=>i?x.due===d:x.due<=d).map(x=>x.q)
   const n=items.length
   for(const q of pool){
    if(assigned.has(q.id)||Math.ceil((sum(items)+q.marks)*1.5)>budget)continue
    items.push(q);assigned.add(q.id)
    if(items.length>=6)break
   }
   return {d,items,n}
  })
 }
 function planList(s){
  return calendar(s).map(({d,items,n},i)=>'<div class="dayCard"><div><b>'+date(d)+(i===0?T(' · 今天',' · Today'):'')+'</b><small>'+count(items.length)+' · '+minutes(Math.ceil(sum(items)*1.5))+(n?T(' · 重測 ',' · Retest ')+n:'')+'</small><p>'+
  (items.length?items.map(q=>esc(title(q))).join('　'):T('整理錯題筆記或調高每日時間。','Review notes or raise the time budget.'))+'</p></div>'+
  (items.length?btn(reviewSource?'planPaper':'planStart',reviewSource?T('出卷','Build'):T('練習','Practise'),reviewSource?'FileText':'PenLine','soft',i):'')+'</div>').join('')
 }
 function plan(){
  getProfiles()
  const s=analyse(recs()),rows=weakRows(s)
  return hero(T('溫習計劃與導師跟進','Revision & tutor follow-up'),T('按作答紀錄安排七日練習，優先重做失分題。','Seven days of practice, starting with missed marks.'))+
  '<section class="panel form"><div class="row wrap toolsLearn">'+select('learnerChoice',T('查看紀錄','View record'),[['',T('我的紀錄','My attempts')],...profiles.map((p,i)=>[i,p.alias])],reviewSource?profiles.indexOf(reviewSource):'')+
  (reviewSource?btn('dropStudent',T('移除匯入紀錄','Remove import'),'Trash2','outline'):field('studentAlias',T('學生代號（選填）','Student alias (optional)'),data.alias,'text','maxlength="40"'))+
  '<div class="end wrap">'+btn('exportStudy',T('匯出紀錄','Export JSON'),'Download','outline')+btn('importStudy',T('匯入紀錄','Import JSON'),'Upload','outline')+btn('printStudy',T('報告 PDF','PDF report'),'Printer','primary')+'</div></div>'+
  '<input type="file" id="studyFile" accept=".json,application/json" hidden><p class="muted">'+T('紀錄只存在此瀏覽器。學生可將 JSON 交給導師，檔案包含自評分數、失分原因及改正筆記。匯入的紀錄會分開保存。','Records stay in this browser. Share the JSON with your tutor to include scores, errors and correction notes. Imports stay separate.')+'</p>'+
  (reviewSource?'<details open><summary>'+esc(reviewSource.alias)+' · '+T('學生分析','Learner report')+'</summary>'+report(recs())+'</details>':'')+'</section>'+
  '<div class="columns planCols"><section class="panel form"><h2>'+T('未來七天','Next seven days')+'</h2>'+select('dailyBudget',T('每日目標時間','Daily target'),[10,15,20,30,45,70].map(m=>[m,minutes(m)]),budget)+
  '<p class="muted">'+T('優先安排到期重測，再按較低得分率的課題補充新題。到期題會全數列出，時間可能超出目標。','Due retests come first, then new questions in lower-scoring topics. Due items may exceed the target.')+'</p>'+planList(s)+'</section>'+
  '<section class="panel form"><h2>'+T('按弱項組卷','Targeted worksheet')+'</h2>'+select('weakTopic',T('已練課題','Attempted topics'),[['',T('自動選取最低分的三個失分課題','Up to three lowest-scoring topics')],...s.topics.map(t=>[t.id,t.section+' · '+t.name+' · '+percent(t.got,t.max)])],planTopic)+
  select('weakCount',T('目標題數','Question target'),[3,5,8,10,15],paperCount)+
  (rows.length?'<p>'+count(rows.length)+' · '+marks(sum(rows))+' · '+minutes(Math.ceil(sum(rows)*1.5))+'</p>'+rows.map(q=>'<div class="historyRow">'+esc(title(q))+'<b>'+marks(q.marks)+'</b></div>').join('')+btn('weakPaper',T('送到試卷編排','Open in builder'),'FilePenLine','primary full'):
  '<p class="muted">'+T('尚無失分課題。完成練習後再查看，或指定一個已練課題。','No weak topics recorded yet. Practise first or choose a previously tried topic.')+'</p>')+
  '<p class="muted">'+T('每題採用最近一次自評。樣本少時，請先查看題目再決定是否用作診斷。','Based on latest scores. Review small samples before drawing conclusions.')+'</p></section></div>'
 }
 function makePaper(rows){
  if(!rows.length)return
  replace({selected:rows.map(q=>q.id),options:{title:T('數學卷一 · 針對練習','Paper 1 · Targeted practice'),mode:'pair',duration:Math.ceil(sum(rows)*1.5)}})
 }
 function action(a,v){
  read()
  const r=data.run
  switch(a){
   case 'studyPage':go(v);break
   case 'resumeStudy':activate();break
   case 'pauseStudy':go('train');break
   case 'endStudy':
    if(confirm(T('結束本次練習？未評分的答案不會計入。','Finish now? Ungraded work will not count.'))){stop();r.finished=true;save();go('finish')}break
   case 'studyLimit':limit=+v;$('learnLimit').value=limit;document.querySelectorAll('[data-a="studyLimit"]').forEach(b=>b.classList.toggle('on',+b.dataset.v===limit));break
   case 'beginStudy':{
    const rows=sourceRows()
    if(!$('learnCount').reportValidity()||!$('learnLimit').reportValidity())break
    qty=Number($('learnCount').value);limit=Number($('learnLimit').value)
    if(!qty){toast(T('請輸入題數。','Enter a question count.'));return}
    if(qty>rows.length&&!confirm(T('只有 '+rows.length+' 題符合條件，使用全部？','Only '+rows.length+' questions match. Use all?')))break
    if(source!=='chosen')for(let i=rows.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
    start(rows.slice(0,qty).map(q=>q.id),limit);break
   }
   case 'singleStudy':start([v],0);break
   case 'studyDue':start(analyse(data.attempts).due.map(x=>x.q.id));break
   case 'studyReview':reader={id:v,ids:[v],tab:'marking',index:0,zoom:100};drawReader();break
   case 'revealStudy':reveal();break
   case 'gradeStudy':grade();break
   case 'studyTurn':case 'studyZoom':case 'learnTab':{
    const q=question()
    if(a==='learnTab'){r.tab=v;r.index=0}
    if(a==='studyTurn'){const pages=q[r.phase==='answer'?'student':r.tab];r.index=Math.max(0,Math.min(pages.length-1,r.index+Number(v)))}
    if(a==='studyZoom')r.zoom=Number(v)===0?100:Math.max(50,Math.min(350,r.zoom+Number(v)))
    save();redraw();break
   }
   case 'planStart':case 'planPaper':{
    const rows=calendar(analyse(recs()))[Number(v)].items
    if(a==='planPaper')makePaper(rows);else start(rows.map(q=>q.id),Math.max(budget,Math.ceil(sum(rows)*1.5)))
    break
   }
   case 'weakPaper':makePaper(weakRows(analyse(recs())));break
   case 'importStudy':$('studyFile').click();break
   case 'dropStudent':if(confirm(T('從本機移除此學生的匯入紀錄？','Remove this imported record from this browser?'))){profiles=profiles.filter(p=>p!==reviewSource);reviewSource=null;planTopic='';saveProfiles();redraw()}break
   case 'exportStudy':if(!recs().length)toast(T('請先完成至少一題自評。','Grade at least one question first.'));else download(JSON.stringify(record(reviewSource||data),null,2),'DSE-Maths-'+date(day())+'.json','application/json');break
   case 'printStudy':makeReport();break
  }
 }
 async function makeReport(){
  if(busy)return
  const s=analyse(recs()),name=reviewSource?.alias||data.alias||T('我的紀錄','My record')
  const pages=[],W=595,H=842
  let ctx,y=0
  function page(){
   const c=document.createElement('canvas');c.width=W*2;c.height=H*2;ctx=c.getContext('2d');pages.push(c);ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)
   ctx.fillStyle='#184dc0';ctx.fillRect(0,0,W,6)
   put('HKDSE  /  MATHEMATICS     +     PAPER 1',35,34,10,'#184dc0',true)
   put(date(day()),463,34,11);put(name,35,815,10);put(String(pages.length),530,815,10)
   y=64
  }
  function put(t,x,top,size,color='#142f53',strong=false,width=x===35?430:561-x){
   ctx.font=(strong?'bold ':'')+size+'px "Noto Sans TC","Microsoft JhengHei",sans-serif';ctx.fillStyle=color;ctx.fillText(String(t),x,top,width)
  }
  function space(h){if(!ctx||y+h>785)page()}
  function heading(t){space(75);y+=10;put(t,35,y,16,'#1546a4',true);y+=25}
  function textLine(t,weight=false){
   ctx.font='12px "Noto Sans TC","Microsoft JhengHei",sans-serif'
   let line=''
   for(const word of String(t).split(/(\s+|[\u3000-\u9fff])/u)){
    if(line&&ctx.measureText(line+word).width>500){space(19);put(line,36,y,12,'#213d60',weight);y+=19;line=''}
    line+=word
   }
   if(line){space(19);put(line,36,y,12,'#213d60',weight);y+=19}
  }
  async function build(){
   busy=true
   try{
    modal(T('正在製作學習報告','Preparing report'),'<p>PDF…</p>','loading')
    page();put(T('數學卷一 · 個人學習報告','Paper 1 · Learning report'),35,y,23,'#122b58',true);y+=28;textLine(name)
    textLine(T('自評紀錄，每題取最後一次得分。','Self-assessed, using the latest score for each question.'))
    textLine(count(s.all.length)+'   /   '+s.got+' / '+s.max+T(' 分',' marks')+'   /   '+percent(s.got,s.max)+'   /   '+recs().length+T(' 次作答',' attempts'))
    heading(T('各課題表現','Topic results'))
    if(!s.topics.length)textLine(T('尚無自評紀錄。','No scores yet.'))
    for(const t of s.topics){space(35);put(t.section+'   '+t.name,35,y,11,'#142f53',false,260);put(count(t.rows.length),306,y,10,'#142f53',false,80);put(t.got+' / '+t.max,393,y,11);put(percent(t.got,t.max),495,y,11,'#1952c6',true)
     ctx.fillStyle='#edf2fa';ctx.fillRect(35,y+6,520,4);ctx.fillStyle='#2664d7';ctx.fillRect(35,y+6,520*t.rate,4);y+=29}
    heading(T('失分原因與到期重測','Errors and scheduled retests'))
    reasonList().forEach((label,i)=>{const n=recs().filter(a=>a.reason===i).length;if(n)textLine(label+' × '+n+'   '+advice()[i])})
    if(!s.pending.length)textLine(T('沒有待重測題目。','No pending retests.'))
    for(const x of s.pending){
     space(70);y+=6;textLine(title(x.q)+'    '+x.last.score+' / '+x.q.marks+'    '+date(x.due),true)
     textLine(reasonList()[x.mistake.reason]+'    '+x.mistake.note)
    }
    heading(T('七日溫習計劃','Seven-day plan')+' · '+minutes(budget))
    for(const d of calendar(s)){space(66);textLine(date(d.d)+'    '+minutes(Math.ceil(sum(d.items)*1.5))+'    '+T('重測 ','Retest ')+d.n,true);textLine(d.items.map(q=>title(q)).join('   /   ')||T('整理錯題筆記','Review notes'));y+=10}
    heading(T('導師跟進','Tutor follow-up'))
    const rows=weakRows(s)
    textLine(rows.map(q=>title(q)).join('   /   ')||T('先完成自評，再按失分課題組卷。','Grade a practice session to identify targets.'))
    const doc=await PDFLib.PDFDocument.create()
    for(const c of pages){const png=await doc.embedPng(c.toDataURL());doc.addPage([W,H]).drawImage(png,{x:0,y:0,width:W,height:H})}
    const bytes=await doc.save();download(bytes,'DSE-Maths-Report-'+date(day())+'.pdf')
    busy=false;closeDialog();toast(T('已產生學習報告','Report ready'))
   }catch(e){busy=false;closeDialog();toast(T('報告未能產生，請重試。','Report failed. Please retry.'))}
  }
  await build()
 }
 function input(el){
  const k=el.id,r=data.run,v=el.value
  if(k==='studentAlias'){data.alias=v;save()}
  if(k==='learnCount')qty=+v
  if(k==='learnLimit')limit=+v
  if(k==='learnAnswer'||k==='learnNote'){r[k==='learnAnswer'?'answer':'note']=v;save()}
 }
 function changeField(el){
  const k=el.id,r=data.run,v=el.value
  if(k==='learnScore'){r.score=v;$('loss').hidden=v===''||+v===question().marks;save();return}
  if(k==='learnReason'){r.reason=v;$('advice').textContent=advice()[v]||'';save();return}
  if(k==='learnTopic')topic=v
  else if(k==='learnSource')source=v
  else if(k==='errorState')errFilter=v
  else if(k==='errorType')reasonFilter=v
  else if(k==='learnRange')range=+v
  else if(k==='learnerChoice'){reviewSource=v===''?null:profiles[+v];planTopic=''}
  else if(k==='weakTopic')planTopic=v
  else if(k==='weakCount')paperCount=+v
  else if(k==='dailyBudget')budget=+v
  else if(k==='studyFile'){if(el.files[0])importRecord(el.files[0]);el.value='';return}
  else return
  redraw()
 }
 return {panel,action,input,changeField,stop,after,analyse,day,validate,calendar,weakRows,remaining,read}
})()

