'use strict'
const $=id=>document.getElementById(id),R=MathRecords,D=Daily,host='https://davidkamfu-star.github.io/ch6/math-bank/'
let en=0,s=D.prefs(),plan,marked,history7,state,weak,lab,navTime=Date.now(),warn=false
try{en=+((incoming.get('lang')||localStorage.getItem('hub.lang'))==='en');localStorage.setItem('hub.lang',en?'en':'zh')}catch{warn=true}
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),map=D.index(rows7,topics7)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const opt=(k,v,x)=>`<option value="${esc(k)}" ${String(x)===String(k)?'selected':''}>${esc(v)}</option>`
const a=(url,v,cl='',props='')=>`<a class="${cl}" href="${esc(url)}" ${props}>${v}</a>`
const btn=(action,v,cl='',props='')=>`<button type="button" data-action="${action}" class="${cl}" ${props}>${v}</button>`
const path=(file,extra='')=>file+'?lang='+L()+extra,prog=(extra='')=>path('progress.html',extra),labs=(extra='')=>path('geometry/index.html',extra)
const issue=q=>q.year+' Q'+q.n, paper=p=>p===1?t('卷一','Paper 1'):t('卷二','Paper 2'),minutes=n=>n+t(' 分鐘',' min'),goalnames=()=>t(['混合練習','選擇題練習','長題目練習','重點重溫'],['Mixed practice','MC practice','Long questions','Targeted review'])
const ref=q=>paper(q.p)+' · '+issue(q),labLink=k=>path('geometry/classroom.html','&q='+k),pts=q=>q.max+t(' 分',q.max===1?' mark':' marks')
const days=t(['一','二','三','四','五','六','日'],['M','T','W','T','F','S','S'])
const percent=(a,b)=>b?Math.round(a/b*100)+'%':'—'
const pad=(n)=>('0'+n).slice(-2)
const when=d=>new Date(d*86400000).toLocaleDateString(t('zh-HK','en-GB'),{month:'short',day:'numeric',weekday:'short',timeZone:'UTC'})
const title=(v,action='')=>`<div class="split"><h2>${v}</h2>${action}</div>`
Object.assign(paths,{Target:'<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-9m-4 4V4l3-3v4h4l-3 3z"/>',Bolt:'<path fill="currentColor" d="M13 2 4 14h6l-1 8 11-13h-8z"/>',Timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m0 8 3-3m3-4 2-2"/>',Lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>'})
function load(){
 s=D.prefs();let raw
 try{raw=R.snapshot(map);raw.attempts=raw.attempts.filter(x=>Number.isInteger(x.score)&&x.score>=0&&x.score<=map.get(x.id).max&&Number.isSafeInteger(x.at)&&x.at>0)}catch{warn=true;raw={attempts:[],bookmarks:[]}}
 history7=raw;state=R.analyse(raw,map,s.day);weak=D.insights(state)
 records.load();try{lab=journal6.read()}catch{lab={done:new Set(),retry:new Set()};warn=true}
 if(s.focus&&(!topics7[s.focus]||s.goal==='mc'&&s.focus.includes('-')||s.goal==='long'&&!s.focus.includes('-')))s.focus=''
 plan=D.active(s)
 if(s.mins!==75&&(!plan||!plan.ids.every(id=>map.has(id)))){plan=D.make(s,map,state);D.save(s,plan)}
 marked=D.graded(plan)
}
function timeTabs(){
 return `<div class="times" role="group" aria-label="${t('溫習時間','Study time')}">${D.durations.map(n=>btn('time:'+n,n===75?t('全卷','<span class="long22">Full paper</span><span class="abbr22">Mock</span>'):en?'<span>'+n+' <small>min</small></span>':minutes(n),'','aria-label="'+(n===75?t('全卷','Full paper'):minutes(n))+'" aria-pressed="'+(s.mins===n)+'"')).join('')}</div>`
}
const done=()=>plan&&marked.size===plan.ids.length
const nextKey=()=>plan?.ids.find(k=>!marked.has(k))
const planLink=id=>D.url(id,L(),true)
function summary(compact=false){
 const counts=[0,0];for(let id of plan.ids)counts[map.get(id).p-1]++
 if(compact&&!en)return counts.map((n,i)=>n?(i?'選擇題 ':'長題目 ')+n+' 題':'').filter(Boolean).reverse().join(' · ')
 return counts.map((n,i)=>!n?'':en?(n+' '+(i?n===1?'MCQ':'MCQs':n===1?'long question':'long questions')):(paper(i+1)+(i?'選擇題 ':'長題目 ')+n+' 題')).filter(Boolean).reverse().join(' · ')
}
function progressRate(){
 let denom=0,total=0
 for(let [id,x] of marked){denom+=map.get(id).max;total+=x.score}
 return total+' / '+denom+t(' 分',' marks')
}
function mockSession(){
 return D.get('math.exam.v12').session||null
}
function hero(){
 const mock=s.mins===75,now=mock&&mockSession(),finished=done(),n=plan?.ids.length
 let heading=mock?(now?t('考試中心','Exam centre'):t('卷二模擬試','Paper 2 mock')):finished?t('今日題單已完成','Practice complete'):s.focus?topics7[s.focus][en]:goalnames()[D.goals.indexOf(s.goal)]
 let sub=mock?(now?t('繼續未完成的考試或自評','Continue your exam or self-marking'):t('45 題選擇題　·　75 分鐘　·　交卷後評分','45 MCQs · 75 min · Marked on submission')):finished?progressRate()+'　·　'+t('已完成 '+n+' 題',n+' done'):summary(true)
 if(!mock&&!finished&&plan.minutes>s.mins)sub+='  ·  '+t('預計 '+minutes(plan.minutes),'Allow '+minutes(plan.minutes))
 let act=mock?a(path('exam.html','&paper=2'),icon('Timer',19)+(now?t('繼續模擬試','Resume mock'):t('選擇試卷','Choose paper')),'gold'):finished?btn('plan',icon('FileCheck2',19)+t('查看成果','See results'),'gold'):a(planLink(nextKey()),icon('Play',18)+(marked.size?t('繼續練習','Continue')+' '+marked.size+'/'+n:t('開始練習','Start practice')),'gold')
 $('mission').innerHTML=`<div class="daylabel">${icon('Bolt',18)}${mock?t('限時訓練','Exam training'):t('今日挑戰','Daily challenge')}<span></span><b>${mock?'HKDSE':s.mins+t(' 分鐘',' min')}</b></div>
 <h2 class="${heading.length>21?'long':''}">${esc(heading)}</h2><p>${sub}</p>
 ${timeTabs()}<div class="actions">${act}${mock?btn('settings',t('調整目標','Edit goal'),'ghost'):btn('plan',finished?t('重溫題目','Review'):t('查看題單','View plan'),'ghost')}</div>`
}
function weekly(){
 const first=s.day-(s.day+3)%7
 let week=new Map(),marks=0,max=0,seen=new Set()
 for(let r of history7.attempts){
  let day=R.day(r.at);if(day<first||day>s.day)continue
  seen.add(day);week.set(r.id,r)
 }
 for(let [id,row] of week){marks+=row.score;max+=map.get(id).max}
 let track=Array.from({length:7},(_,i)=>{
  let day=first+i,d=new Date(day*86400000),ok=seen.has(day)
  return `<div class="cal ${ok?'ok':''} ${day===s.day?'now':''}" aria-label="${when(day)+(ok?t(' 已作答',' practised'):'')}"><small>${days[i]}</small><b>${ok?icon('Check',17):d.getUTCDate()}</b></div>`
 }).join('')
 $('week').innerHTML=title(t('本週進度','This week'),a(path('diagnosis.html'),icon('ScanSearch',18)+t('學習診斷','Diagnostics'),'textbtn'))+`<div class="calendar">${track}</div>
 <div class="metrics">${[[week.size,t('已作答','Answered')],[percent(marks,max),t('得分率','Score')],[state.due.length,t('待重測','Due now')]].map(([x,v],i)=>a(i===2?path('mistakes.html','&show=due'):prog(),'<strong>'+x+'</strong><small>'+v+'</small>')).join('')}</div>
 <div class="weeknote">${icon(week.size?'CircleCheck':'Clock3',17)}${week.size?t('本週已練習 '+seen.size+' 天，按每題最近得分計算。','Active '+seen.size+'/7 days. Latest mark per question.'):t('完成第一題後，這裏會顯示得分率。','Submit a question to see your score.')}</div>`
}
function recent(){
 const list=[],two=D.get('wongsir.math.p2.v1'),last=two.sessions?.[two.last],one=D.get('dse-math-study-v1').run
 const exam=mockSession();if(exam?.ids?.length)list.push([exam.start,icon('Timer')+t('考試中心','Exam centre'),paper(exam.cfg.p)+' · '+(exam.status==='live'?t('繼續考試','Resume exam'):t('自評及報告','Review')),path('exam.html')])
 if(last&&!last.done&&Array.isArray(last.ids)&&map.has(last.ids[last.i]))list.push([last.time||0,icon('Timer')+t('繼續卷二','Resume Paper 2'),(last.mode==='mock'?t('模擬試','Mock'):t('練習','Practice'))+' · '+(last.i+1)+' / '+last.ids.length,path('paper2/index.html','&resume=1')])
 if(one&&!one.finished&&map.has(one.ids?.[one.pos]))list.push([one.start||0,icon('PenLine')+t('繼續卷一','Resume Paper 1'),issue(map.get(one.ids[one.pos])),host+path('bank.html','&study=train')])
 for(let page of [1,2]){
  let m=D.get('math.practice.v2.'+page),q=map.get(m.last),record=m.work?.[m.last]
  if(q&&q.p===page&&!(page===1?record?.graded:record?.submitted))list.push([m.lastAt||0,icon('History')+t('繼續上次練習','Continue'),ref(q)+' · '+q.name[en],plan?.ids.includes(q.id)?planLink(q.id):D.url(q.id,L())])
 }
 const key=records.last||(()=>{try{return localStorage.getItem('hub.geometry.last')}catch{}})(),item=BANK.find(x=>x.key===key),rec=records.row[key]
 if(item)list.push([rec?.lastAt||0,icon('Cube')+t('繼續幾何課','Continue lab'),key.replace('-',' Q')+' · '+(en?item.en:item.zh),labLink(key)+'&step='+Math.max(1,parseInt(rec?.step)||1)+(['practice','explore'].includes(rec?.mode)?'&mode='+rec.mode:'')])
 if(!list.length&&state.graded.length){let q=state.graded[0].q;list.push([0,icon('History')+t('最近作答','Last attempt'),ref(q)+' · '+q.name[en],D.url(q.id,L())])}
 $('resume').innerHTML=list.sort((a,b)=>b[0]-a[0]).slice(0,2).map(([d,c,v,url])=>a(url,'<b>'+c+'</b><span>'+esc(v)+'</span>','recent')).join('')
}
function resources(){
 const timer=`<svg viewBox="0 0 130 130" aria-hidden="true"><defs><linearGradient id="clock" x2=".8" y2="1"><stop stop-color="#ffda89"/><stop offset=".55" stop-color="#ffab34"/><stop offset="1" stop-color="#e47715"/></linearGradient></defs><g transform="rotate(17 66 68)"><rect x="53" y="4" width="25" height="12" rx="5" fill="#44588b"/><rect x="60" y="12" width="11" height="13" fill="#657da5"/><rect x="94" y="18" width="18" height="22" rx="5" transform="rotate(33 103 29)" fill="#7187ae"/><circle cx="67" cy="75" r="48" fill="#c67723"/><circle cx="64" cy="70" r="48" fill="url(#clock)"/><circle cx="63" cy="69" r="39" fill="#fff" stroke="#ee9631" stroke-width="3"/><path d="M63 37a32 32 0 0 1 31 40l-31-8Z" fill="#ffdda1"/><path d="M63 40v5M63 94v5M34 69h5M87 69h5" stroke="#728ab6" stroke-width="3" stroke-linecap="round"/><path d="M63 48v21l18 6" stroke="#284578" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="63" cy="69" r="5" fill="#ec9021"/></g></svg>`
 const items=[['p1',t('卷一長題目','Paper 1'),t('286 題 · 自評配分','286 long questions'),'sheet'],['p2',t('卷二選擇題','Paper 2'),t('675 題 · 即時批改','675 MCQs'),'mc'],['notes',t('分課題筆記','Topic notes'),t('38 個課題','38 topics'),'book'],['mock',t('考試中心','Exam centre'),t('模擬試及分析','Mocks & reports'),'time']]
 $('quick').innerHTML=title(t('練習與溫習','Practice & revision'),btn('search',icon('Search',17)+t('搜尋試題','Find a question'),'textbtn'))+`<div class="tiles">${items.map(([k,h,d,img])=>btn(k,`<span><strong>${h}</strong><small>${d}</small></span>${img==='time'?timer:'<img src="'+img+'.svg" alt="">'}`,'tile '+k)).join('')}</div>`
}
function labbox(){
 $('labtop').innerHTML=`<div class="labline">${icon('Cube',23)}<h2>${t('3D 幾何研習室','3D Geometry Lab')}</h2></div><p>${t('拖動模型，找出 PQ 與底面的夾角。','Rotate PQRS to find the angle of PQ to its base.')}</p>`
 $('reset').innerHTML=icon('RotateCcw',18);$('reset').setAttribute('aria-label',t('重設視角','Reset view'))
 $('labfoot').innerHTML=a(labLink('2025-40'),icon('Play',17)+t('跟着學 Q40','Learn Q40'),'gold')+a(labs(),t('全部 51 題','All 51 lessons'),'ghost')
}
function row(q,why,url,score){
 return a(url,`<i class="kind k${q.p}">${paper(q.p)}</i><div><strong>${esc(q.name[en])}</strong><small>${issue(q)}　·　${pts(q)}${why?'　·　'+why:''}</small></div>`+(score?`<span class="score ${score.score===q.max?'ok':'lost'}">${score.score} / ${q.max}</span>`:`<span class="start">${icon('Play',15)}</span>`),'qrow')
}
function planRows(limit=50){
 const reason=t(['到期重測','重做失分題','鞏固課題','收藏題','新題','再試一次','複習'],['Due','Retry','Focus','Saved','New','Retry','Review'])
 let ids=plan.ids.slice(0,limit)
 if(nextKey()&&!ids.includes(nextKey()))ids=[nextKey(),...ids.slice(0,limit-1)]
 return ids.map(id=>row(map.get(id),reason[plan.reasons?.[id]]||'',planLink(id),marked.get(id))).join('')
}
function planBox(){
 if(!plan){
  $('list').innerHTML=title(t('考試訓練','Exam practice'))+`<div class="space"><h3>${t('卷二全卷模擬試','Paper 2 mock exam')}</h3><p>${t('限時 75 分鐘完成 45 題。選一年真題或混合年份。可標記未確定的題目，交卷後查看詳解。','Answer 45 questions in 75 minutes. Choose one year or a mixed paper. Flag questions, then submit for explanations.')}</p>${a(path('exam.html','&paper=2'),t('開啟模擬試','Open mock'),'blue')}${btn('time:10',t('返回短練習','Short practice'),'textbtn')}</div>`
  return
 }
 $('list').innerHTML=title(t('今日題單','Today’s plan')+`<small class="total">${marked.size} / ${plan.ids.length}</small>`,btn('plan',t('查看全部','View all'),'textbtn'))+`<div class="rule"><span style="width:${marked.size/plan.ids.length*100}%"></span></div><div class="qrows">${planRows(4)}</div><div class="rowend">${btn('settings',icon('SlidersHorizontal',17)+t('調整練習','Customise'),'textbtn')}${btn('shuffle',icon('RefreshCw',16)+t('換一組','New set'),'textbtn')}</div>`
}
function guide(){
 const hint=t('同一課題做滿 3 道不同題目，並有至少 2 題最近失分，才會建議重溫。','A topic needs 3 distinct questions and at least 2 below full marks before it appears here.')
 let first=state.due[0]||state.wrong[0],q=first?.q
 let backup=state.graded.length?t('暫時沒有需要優先重溫的課題。','No topic needs priority review yet.'):t('先試幾題，找出需要重溫的課題。','Try a few questions to find topics to review.')
 $('weak').innerHTML=title(t('建議重溫','Recommended review'),a(path('diagnosis.html')+'&view=errors',t('失分分析','Error analysis'),'textbtn'))+
 (weak.length?weak.map(x=>btn('focus:'+x.topic,`<span>${paper(x.p)} · ${esc(x.labels[en])}<small>${x.items.length+t(' 題',' questions')} · ${x.earned} / ${x.total}${t(' 分',' marks')}</small></span><b>${percent(x.earned,x.total)}</b>`,'wrow')).join(''):`<p>${backup}</p>`)+
 (q?`<div class="review">${a(D.url(q.id,L())+'&review=1',icon('RotateCcw',17)+t('重做 ','Retry ')+ref(q),'blue')}${a(D.url(q.id,L())+'&mode=learn',t('重溫解法','See method'),'textbtn')}</div>`:'')+
 `<small class="hint">${hint}</small>${a(path('smart.html'),icon('WandSparkles',17)+t('智能練習','Smart practice'),'textbtn')}`
 $('tools').innerHTML=title(t('學習進度','Learning progress'))+'<div class="links">'+['progress','diagnosis','report','myfamily'].map(id=>{
  const x=Hub21.by[id];return a(HubNav.url(id),HubNav.glyph(x.icon)+t(x.zh,x.en))
 }).join('')+'</div>'
}
function footer21(){
 $('foot').innerHTML=`<span>${icon('Lock',16)}${t('學習紀錄只儲存在本瀏覽器','Progress stays in this browser')}</span><div>${a('guide/index.html?lang='+L()+'&role='+HubNav.role,icon('CircleHelp',17)+t('使用指南','User guide'))}${a(host+'guide/HKDSE_Maths_Hub_User_Guide_ZH.pdf',icon('Download',17)+t('原版 PDF','Original PDF (中文)'),'','target="_blank" rel="noopener"')}</div>`
}
function pop(name,body,wide=false){
 const m=$('modal')
 m.classList.toggle('wide',wide);$('panel').innerHTML=title(name,btn('close',icon('X',20),'square','aria-label="'+t('關閉','Close')+'"')).replace('<h2>','<h2 id="modalTitle">')+body
 if(!m.open)m.showModal()
 m.scrollTop=0
}
function hide(){if($('modal').open)$('modal').close()}
const cards=rows=>`<div class="choices">${rows.map(([type,c,h,d])=>{let txt=icon(c,22)+`<span><strong>${h}</strong><small>${d}</small></span>`;return type.startsWith('!')?btn(type.slice(1),txt):a(type,txt) }).join('')}</div>`
function presets(){
 let groups=t(['目標等級','溫習時間','練習重點','指定課題'],['Target level','Study time','Practice focus','Topic'])
 let opts=(name,rows,value)=>`<label>${groups[name]}<select name="f${name}">${rows.map(([k,h])=>opt(k,h,value)).join('')}</select></label>`
 pop(t('調整學習計劃','Study settings'),`<form id="settings">
 ${opts(0,D.targets.map((v,i)=>[i,'Level '+v+' · '+t(['基礎','進階','挑戰'],['Foundation','Core','Challenge'])[i]]),s.level)}
 ${opts(1,D.durations.map(n=>[n,n===75?t('卷二全卷 · 75 分鐘','Full Paper 2 · 75 min'):minutes(n)]),s.mins)}
 ${opts(2,D.goals.map((g,i)=>[g,goalnames()[i]]),s.goal)}
 ${opts(3,[],'')}
 <small id="explain"></small><button class="blue" type="submit">${t('套用計劃','Apply plan')}</button></form>`)
 const [level,time,objective,focus]=$('settings').querySelectorAll('select')
 function fill(init=false){
  const now=init?s.focus:focus.value,mock=+time.value===75
  level.disabled=objective.disabled=focus.disabled=mock
  let opts=opt('',t('自動選題','Automatic'),now)
  for(let p of [1,2])if(!(p===1&&objective.value==='mc'||p===2&&objective.value==='long')){
   opts+='<optgroup label="'+paper(p)+'">'+Object.entries(topics7).filter(([k])=>k.includes('-')===(p===1)).map(([k,x])=>opt(k,paper(p)+' · '+x[en],now)).join('')+'</optgroup>'
  }
  focus.innerHTML=opts
  $('explain').textContent=mock?t('模擬試涵蓋全卷。題數與時限固定，可在試卷頁選擇年份。','A mock covers the full paper. Choose the year on the exam page.'):t('按卷一分部和卷二題號選題。等級只用作練習目標。時間為估算，最少安排一題。','Question choices use paper sections and question numbers. The level is a goal. Duration is estimated, with at least one question.')
 }
 fill(true);time.onchange=objective.onchange=()=>fill()
 $('settings').onsubmit=e=>{
  e.preventDefault();s.level=+level.value;s.mins=+time.value;s.goal=objective.value;s.focus=focus.value
  D.save(s);hide();draw();window.scrollTo(0,0)
 }
}
function showPlan(){
 if(!plan)return openMenu('mock')
 const long=plan.minutes>s.mins
 let intro=done()?t('已完成 · ','Complete · ')+progressRate():summary()
 pop(t('今日題單','Today’s plan'),`<div class="planIntro"><b>${intro}</b>
 <p>${marked.size} / ${plan.ids.length} ${t('已完成','done')} · ${t('預計 ','About ')}${minutes(plan.minutes)}${long?t('（超出所選時間）',' (over budget)'):''}</p></div>
 <div class="qrows">${planRows()}</div>
 <p class="explanation">${t('卷二提交後計入進度，卷一完成自評才計入。失分題將於翌日安排重測。','Submit MC answers and self-mark long questions to count them. Missed questions are due for review the next day.')}</p>
 <div class="actions">${done()?a(prog(),t('查看學習紀錄','My progress'),'blue'):a(planLink(nextKey()),t('開始下一題','Next question'),'blue')}${btn('shuffle',icon('RefreshCw',17)+t('換一組','New set'),'textbtn')}</div>`)
}
function finder(filter=0){hide();HubNav.search(filter)}
function openMenu(k){
 if(k==='lab'){location.href=labs();return}
 if(k==='plan')return showPlan()
 if(k==='settings')return presets()
 if(k==='search')return finder()
 if(k==='notes'){location.href=path('revision/index.html');return}
 if(k==='practice'||k==='menu')return HubNav.menu()
 if(k==='mock'){location.href=path('exam.html');return}
 if(k==='p1'||k==='p2'){
  const p=k==='p1'?1:2,last=D.get('math.practice.v2.'+p).last,x=map.get(last),q=x?.p===p?x:map.get(p===1?'A1-2026-1':'2026-01')
  return pop(p===1?t('卷一長題目','Paper 1'):t('卷二選擇題','Paper 2'),cards([
    [D.url(q.id,L()),'PenLine',x?t('繼續上次練習','Continue'):t('試做一題','Try one'),issue(q)+' · '+esc(q.name[en])],
    ['!find:'+p,'Search',t('按年份或課題選題','Choose a question'),p===1?t('286 道長題目','286 long questions'):t('675 道選擇題','675 MCQs')],
    [p===1?host+path('bank.html'):path('paper2/index.html'),'Files',t('題庫及匯出 PDF','Bank & PDF export'),t('學生版及教師版','Student and teacher editions')+(p===1?t(' · 正式題庫',' · Live bank'):'')]]))
 }
}
let timer7
function notify7(v){$('toast').textContent=v;clearTimeout(timer7);timer7=setTimeout(()=>$('toast').textContent='',3200)}
document.addEventListener('click',e=>{
 if(e.target===$('modal'))return hide()
 const b=e.target.closest('[data-action]');if(!b)return
 let [act,v]=b.dataset.action.split(':')
 if(act==='lang'){const u=new URL(location.href);u.searchParams.set('lang',en?'zh':'en');u.searchParams.delete('panel');location.href=u.href;return}
 if(act==='close')return hide()
 if(act==='find')return finder(+v)
 if(act==='time'){s.mins=+v;D.save(s);hide();draw();document.querySelector('[data-action="time:'+v+'"]').focus({preventScroll:true});return}
 if(act==='focus'){s.focus=v;s.goal=v.includes('-')?'long':'mc';if(s.mins===75)s.mins=10;D.save(s);hide();draw();window.scrollTo(0,0);showPlan();return}
 if(act==='shuffle'){
  let p=D.make(s,map,state,(plan.seed||0)+1)
  if(!p||p.ids.join()===plan.ids.join()){hide();notify7(t('此範圍沒有其他組合，請調整練習設定。','No other set here. Try a different topic.'));return}
  if(marked.size&&!done()&&!$('confirmNew'))return pop(t('換一組題目？','Replace this set?'),`<p>${t('已評分的作答和草稿會保留。新題單會重新計算進度。','Marks and drafts are kept. Progress starts again for the new set.')}</p><div id="confirmNew" class="actions">${btn('shuffle',t('換一組','New set'),'blue')}${btn('close',t('保留題單','Keep set'),'textbtn')}</div>`)
  D.save(s,p);hide();draw();showPlan();return
 }
 openMenu(act)
})
window.addEventListener('pageshow',e=>{if(e.persisted)draw()})
window.addEventListener('storage',e=>{if(e.key!=='hub.lang'&&!$('modal').open)draw()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('modal').open)draw()})
draw()
let initial=incoming.get('panel')
if(initial){history.replaceState(null,'','?lang='+L());if(['stats','wrong','teacher'].includes(initial))location.replace(initial==='teacher'?path('teacher.html'):initial==='wrong'?path('mistakes.html'):prog());else if(!HubNav.teacher||!['plan','settings'].includes(initial))openMenu(initial)}
