'use strict'
;(()=>{
 const P=Planner15,R=MathRecords,D=Daily,X=Diagnosis,$=id=>document.getElementById(id),url=new URL(location.href),args=url.searchParams,demo=args.get('demo')==='1'
 const modal=$('modal15'),storeKey=demo?P.demoKey:P.key
 let lang=+(args.get('lang')==='en'),today=R.day(),selected=today,plan,data,issue=false,store,notice=''
 const t=(zh,en)=>lang?en:zh,L=()=>t('zh','en'),title=()=>t('個人化溫習計劃','Revision planner')
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const btn=(k,s,cls='',attrs='')=>`<button type="button" class="${cls}" data-p="${k}" ${attrs}>${s}</button>`
 const link=(u,text,cls='soft15')=>`<a href="${esc(u)}" class="${cls}">${text}</a>`
 const page=d=>'planner.html?lang='+L()+(demo?'&demo=1':'')+'&day='+d
 const lesson=(id,d)=>'tutor.html?lang='+L()+'&item='+id+'&planDay='+d+(demo?'&demo=1':'')
 const dayName=(d,short=false)=>t(['一','二','三','四','五','六','日'],short?['M','T','W','T','F','S','S']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])[P.weekday(d)]
 const dt=(d,year=false)=>new Date(d*86400000).toLocaleDateString(t('zh-HK','en-GB'),{month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'})
 const dateLabel=d=>dt(d)+' · '+t('星期','')+dayName(d)
 const mins=n=>n+t(' 分鐘',' min'),cnt=n=>n+t(' 題',n===1?' question':' questions')
 const paper=p=>[t('兩卷混合','Mixed papers'),t('卷一','Paper 1'),t('卷二','Paper 2')][p]
 const reasons=()=>({due:t('到期重測','Retest'),carry:t('補做','Catch-up'),focus:t('自選重點','Focus'),weak:t('鞏固弱項','Weak area'),mix:t('綜合練習','Mixed'),review:t('重溫','Revision'),new:t('新題','New'),saved:t('收藏','Saved')})
 const area=n=>n===-1?t('自動選題','Automatic'):X.groups[n][lang]
 const range=days=>dt(days[0].day)+' – '+dt(days.at(-1).day)
 const stamp=()=>data.attempts.length+'-'+(data.attempts.at(-1)?.at||0)
 const nextDay=()=>plan.days.find(d=>d.day>=today&&d.items.some(x=>!P.hit(x)))
 const pickDay=d=>Math.max(plan.start,Math.min(d,plan.cfg.end))
 function save(){
  if(issue)return false
  try{P.write(store,plan,storeKey);return true}catch{issue=true;return false}
 }
 function load(initial=false){
  today=R.day()
  try{
   data=P.source(demo?X.example(P.M,today):R.snapshot(P.M),today)
  }catch{data=P.source({attempts:[],bookmarks:[]},today);issue=true}
  let previous
  if(!issue)try{
   store=demo?window.sessionStorage:window.localStorage
   previous=P.read(store,storeKey)
  }catch{issue=true}
  if(!issue||!plan)plan=previous
  if(!plan){
   const cfg=P.defaults(today,demo?1:D.prefs().level)
   if(demo){cfg.focus=4;cfg.mins=20}
   plan=P.create(cfg,today,data)
   if(demo)plan.days[0].items[0].manual=true
   save()
  }else if(!issue){
   const changed=P.reconcile(plan,data,today)
   if(plan.asOf!==today||plan.stamp!==stamp()){
    plan=P.create(plan.cfg,today,data,plan,'refresh')
    save()
   }else if(changed)save()
  }
  if(initial&&args.has('day')&&Number.isInteger(Number(args.get('day'))))selected=Number(args.get('day'))
  selected=pickDay(selected)
 }
 function header(){
  document.title=title()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  const nav=mobile=>[['./','Home',t('首頁','Home')],['smart.html','PenLine',t('練習','Practice')],['#','CalendarDays',t('計劃','Plan')],['mistakes.html','BookMarked',t('錯題簿','Mistakes')],['progress.html','ChartNoAxesColumn',t('紀錄','Progress')]].map(([u,i,n])=>link(u==='#'?'#planner':u+'?lang='+L(),(mobile?icon(i):'')+n,u==='#'?'current':'')).join('')
  $('top').innerHTML=link('./?lang='+L(),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+nav(false)+'</nav><div class="toptools">'+btn('lang',icon('Globe',18)+t('EN','繁中'),'lang')+btn('help',icon('CircleHelp'),'square','aria-label="'+t('說明','Help')+'"')+'</div>'
  $('dock').innerHTML=nav(true)
 }
 function alerts(){
  $('status15').innerHTML=(issue?`<div class="alert15">${t('未能讀取或儲存紀錄。暫時只供瀏覽，請檢查儲存權限後重新載入。','Storage unavailable or changed in another tab. Viewing only. Check storage and reload.')}${btn('reload',t('重新載入','Reload'))}</div>`:'')+
  (demo?`<div class="alert15">${t('示例計劃 · 用模擬紀錄試排，不影響個人進度。','Demo plan · Sample activity only. Your own progress stays separate.')}${link('planner.html?lang='+L(),t('退出示例','Exit demo'),'')}</div>`:'')+
  (notice?'<div class="good15">'+icon('CircleCheck',18)+esc(notice)+'</div>':'')
 }
 function intro(){
  const c=plan.cfg,left=c.end-today,end=left<0,full=P.total(plan.days),next=nextDay()
  const action=end?btn('settings',icon('CalendarDays',18)+t('建立新計劃','New plan'),'yellow15'):
   next?next.day===today?link(lesson(next.items.find(x=>!P.hit(x)).id,today),icon('Play',18)+(next.items.some(P.hit)?t('繼續今日練習','Resume today'):t('開始今日練習','Start today')),'yellow15'):
   btn('select:'+next.day,icon('CalendarDays',18)+t('查看下次練習','Next session'),'yellow15'):btn('settings',t('調整計劃','Edit plan'),'yellow15')
  const label=end?t('計劃已結束','Plan ended'):left===0?t('今天是最後溫習日','Final study day'):t('距離目標日還有 '+left+' 天',left+(left===1?' day':' days')+' to your goal')
  const rate=full.count?Math.round(full.done*100/full.count):0
  $('intro15').innerHTML=`<div class="line15 title15"><h1>${title()}</h1>${btn('settings',icon('SlidersHorizontal',18)+t('計劃設定','Edit plan'),'soft15')}</div>
   <div class="hero15"><div class="copy15">
   <div class="meta15"><b>Level ${D.targets[c.level]}</b><span>${paper(c.paper)} · ${mins(c.mins)}${t('／日',' / day')}</span></div>
   <h2>${label}</h2>
   <p>${icon('CalendarDays',17)}${t('最後溫習日','Last study day')} · ${dt(c.end,true)}</p>
   <div class="actions15">${action}${btn('print',icon('Printer',18)+t('列印本週','Print week'),'glass15')}</div></div>
   <div class="total15"><div class="ring15"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="#ffffff36"/><circle cx="60" cy="60" r="52" stroke="#ffda70" pathLength="100" stroke-dasharray="${rate} 100" transform="rotate(-90 60 60)"/></svg><div><strong>${rate}%</strong><span>${t('總進度','Overall')}</span></div></div><b>${full.done} / ${full.count}${t(" 題","")}</b></div></div>`
 }
 function calendar(){
  const week=P.week(plan,selected),n=Math.floor((selected-plan.start)/7)+1,w=P.total(week),a=week[0].day,b=week.at(-1).day
  $('calendar15').innerHTML=`<div class="line15 week15"><div><h2>${t('第 '+n+' 週','Week '+n)}<small>${range(week)}</small></h2></div>
  <div class="moves15">${btn('select:'+(a-7),icon('ChevronLeft',20),'soft15','aria-label="'+t('上一週','Previous week')+'" '+(a===plan.start?'disabled':''))}
  ${btn('select:'+pickDay(today),t('今天','Today'),'soft15',today>plan.cfg.end?'disabled':'')}
  ${btn('select:'+(a+7),icon('ChevronRight',20),'soft15','aria-label="'+t('下一週','Next week')+'" '+(b===plan.cfg.end?'disabled':''))}</div></div>
  <div class="track15">${week.map(d=>{
   const z=P.total([d]),off=!z.count,done=!off&&z.done===z.count
   const txt=off?t('休息','Rest'):done?t('完成','Done'):mins(z.minutes)
   return btn('select:'+d.day,`<span>${d.day===today?t('今天','Today'):dayName(d.day)}</span><strong>${Number(R.date(d.day).slice(-2))}</strong><small>${off?t('休','Rest'):done?icon('Check',15):z.minutes+'m'}</small><i><i style="width:${off?0:100*z.done/z.count}%"></i></i>`,'day15'+(off?' off15':'')+(done?' done15':'')+(d.day===today?' now15':''),'aria-label="'+dateLabel(d.day)+' · '+txt+'" aria-pressed="'+(selected===d.day)+'"')
  }).join('')}</div>`
 }
 function tasks(){
  const day=plan.days[selected-plan.start],tot=P.total([day]),list=day.items,all=tot.done===tot.count
  const header=`<div class="line15"><h2>${selected===today?t('今日題單','Today’s tasks'):t('每日題單','Daily tasks')}</h2><b class="count15">${tot.done} / ${tot.count}</b></div><p class="sub15">${dateLabel(selected)} · ${mins(tot.minutes)}</p>`
  const empty=`<div class="empty15">${icon('CalendarDays',34)}<h3>${t('今天休息','Rest day')}</h3><p>${t('這天沒有安排練習。你可以選擇其他日期，或調整每週溫習日。','No tasks scheduled. Choose another day or edit your study days.')}</p>${btn('settings',t('計劃設定','Edit plan'),'soft15')}</div>`
  $('task15').innerHTML=header+(!list.length?empty:`<div class="progress15"><div style="width:${100*tot.done/tot.count}%"></div></div>
  ${selected>today?'<p class="ahead15">'+t('這是預排題單，會隨新成績調整。可預覽題目，當日起才計入進度。','This forecast adapts to new results. Preview now. Credit starts on the scheduled day.')+'</p>':all?'<p class="good15">'+icon('CircleCheck')+t('這天的題單已完成。','All tasks for this day are complete.')+'</p>':''}
  ${list.map((x,i)=>{
    const q=P.M.get(x.id),complete=P.hit(x),scored=x.done!=null,short=paper(q.p)+' · '+q.year+' Q'+q.n
    const text=selected>today?t('預覽','Preview'):complete?t('重溫','Review'):t('作答','Solve')
    const label=scored?t('已評分','Scored'):complete?t('取消完成','Undo completion'):t('標示完成','Mark complete')
    return `<div class="row15 ${complete?'checked15':''}">
    ${btn('tick:'+i,complete?icon('CircleCheck',23):'<span></span>','check15','aria-label="'+label+' · '+short+'" aria-pressed="'+!!complete+'" '+(issue||scored||selected>today?'disabled':''))}
    <div class="desc15"><div><span class="label15 ${x.reason}15">${reasons()[x.reason]}</span><small>${short}</small></div>
    <strong>${esc(q.name[lang])}</strong><small>${mins(q.cost)} · ${scored?x.done+' / '+q.max+t(' 分',' marks'):complete?t('自行完成','Manually completed'):esc(q.labels[lang])}</small></div>
    ${link(lesson(q.id,selected),text,'soft15')}</div>`
  }).join('')}
  <p class="fine15">${t('在導師頁儲存成績可自動更新進度。紙上完成的題目可自行勾選，不會改動分數。','Save marks in Smart Tutor to update progress. Tick paper-based work manually without changing your scores.')}</p>`)
 }
 function side(){
  const c=plan.cfg,z=P.total(P.week(plan,selected)),weak=data.weak
  const due=data.state.due.length
  $('side15').innerHTML=`<section class="box15"><h2>${t('本週進度','Week overview')}</h2>
   <div class="stats15"><div><strong>${z.done}/${z.count}</strong><small>${t('已完成題目','Completed')}</small></div><div><strong>${z.minutes}</strong><small>${t('預計分鐘','Planned min')}</small></div><div><strong>${z.days}</strong><small>${t('溫習日','Study days')}</small></div></div>
   <div class="focus15">${icon('SlidersHorizontal',18)}<span>${t('優先範疇','Focus')} · ${area(c.focus)}</span></div>
   <div class="focus15">${icon('CalendarDays',18)}<span>${c.days.map(x=>t('週','')+dayName(x+4)).join(' · ')}</span></div></section>
   <section class="box15"><div class="line15"><h2>${t('選題依據','Why these tasks?')}</h2>${btn('help',icon('CircleHelp',20),'icon15','aria-label="'+t('選題說明','Selection guide')+'"')}</div>
   <p class="due15">${icon('RotateCcw',19)}${t('有 '+due+' 題到期重測',due+(due===1?' retest due':' retests due'))}</p>
   ${weak.length?weak.map(x=>`<div class="weak15"><div class="line15"><b>${esc(x.labels[lang])}</b><strong>${Math.round(x.rate*100)}%</strong></div><small>${paper(x.p)} · ${cnt(x.items.length)} · ${t('最近得分率','Latest marks')}</small><div class="progress15"><div style="width:${x.rate*100}%"></div></div></div>`).join(''):'<p>'+t('暫未有足夠的弱項紀錄。先按目標等級及所選範疇安排練習。','No weak areas identified yet. Your target and focus guide the initial selection.')+'</p>'}
   <p class="fine15">${t('以上分析涵蓋兩卷。題單會按你所選的試卷和時間安排。','Figures cover both papers. Your paper and time settings determine which tasks fit.')}</p>
   ${demo?btn('reset',icon('RotateCcw',17)+t('重設示例','Reset demo'),'soft15 stretch15'):link('diagnosis.html?lang='+L(),icon('ScanSearch',18)+t('查看學習診斷','View diagnostics'),'soft15 stretch15')}</section>
   <div class="below15">${demo?'':link('planner.html?lang='+L()+'&demo=1',t('試用示例計劃','Try demo plan'),'')}${btn('help',t('使用說明','How it works'))}</div>`
 }
 function paperCopy(){
  const days=P.week(plan,selected),c=plan.cfg
  $('print15').innerHTML=`<h1>DSE Maths Hub · ${title()}</h1><h2>${range(days)} · Level ${D.targets[c.level]}</h2>
   <p>${paper(c.paper)} · ${mins(c.mins)} · ${t('目標日','Goal')} ${dt(c.end,true)}${demo?t(' · 示例',' · Demo'):''}</p>
   ${days.map(d=>`<h3>${dateLabel(d.day)} · ${d.items.length?mins(P.sum(d.items)):t('休息','Rest')}</h3>${d.items.map(x=>{
    const q=P.M.get(x.id)
    return `<div>${P.hit(x)?'☑':'☐'} ${link(lesson(x.id,d.day),paper(q.p)+' · '+q.year+' Q'+q.n,'')} · ${esc(q.name[lang])} · ${reasons()[x.reason]} · ${mins(q.cost)}</div>`
   }).join('')}`).join('')}`
 }
 function render(){
  history.replaceState(null,'',page(selected));header();alerts();intro();calendar();tasks();side();paperCopy()
 }
 function pop(name,html){
  modal.innerHTML=`<div class="line15 head15"><h2 id="heading15">${name}</h2>${btn('close',icon('X',20),'icon15','aria-label="'+t('關閉','Close')+'"')}</div>${html}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 const select=(id,label,arr,sel)=>`<label>${label}<select name="${id}">${arr.map(([k,x])=>`<option value="${k}" ${k===sel?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
 function settings(){
  const expired=plan.cfg.end<today,old=plan.cfg,c=expired?{...old,end:today+27}:old,begin=expired?today:plan.start
  pop(t('計劃設定','Plan settings'),`<form id="setup15">
  <div class="grid15">${select('level',t('目標等級','Target'),D.targets.map((x,i)=>[i,'Level '+x]),c.level)}${select('mins',t('每日時間上限','Daily limit'),P.minutes.map(n=>[n,mins(n)]),c.mins)}
  <label class="span15">${t('最後溫習日（包括當日）','Last study day (inclusive)')}<input type="date" name="end" value="${R.date(c.end)}" required min="${R.date(today)}" max="${R.date(begin+365)}"></label>
  ${select('paper',t('試卷','Paper'),[0,1,2].map(n=>[n,paper(n)]),c.paper)}
  ${select('focus',t('優先範疇','Focus area'),[-1,0,1,2,3,4,5].map(n=>[n,area(n)]),c.focus)}</div>
  <fieldset><legend>${t('每週溫習日','Study days')}</legend><div class="days15">${Array.from({length:7},(_,k)=>`<label><input type="checkbox" name="days" value="${k}" ${c.days.includes(k)?'checked':''}><span>${dayName(k+4)}</span></label>`).join('')}</div></fieldset>
  <p id="forecast15" role="status"></p><p>${expired?t('建立新計劃會取代已結束的題單，已儲存的成績會保留。','A new plan replaces the ended schedule and keeps your saved marks.'):t('重新排題會保留過去的題單和今天已完成的題目。已完成部分計入今天的時間。','Rescheduling keeps earlier days and today’s completed tasks. Those tasks count towards today’s limit.')}</p>
  <div class="actions15">${btn('close',t('取消','Cancel'),'soft15')}<button class="primary15" id="apply15" type="submit">${demo?t('更新示例','Update demo'):t('儲存計劃','Save plan')}</button></div></form>`)
  const form=$('setup15')
  function preview(){
   const a=new FormData(form)
   const n=k=>Number(a.get(k))
   const next={level:n('level'),mins:n('mins'),paper:n('paper'),focus:n('focus'),end:Date.parse(a.get('end'))/86400000,days:a.getAll('days').map(Number)}
   let count=0
   if(P.valid(next,begin))for(let day=today;day<=next.end;day++)if(next.days.includes(P.weekday(day)))count++
   $('forecast15').textContent=count?t('餘下 '+count+' 個溫習日，合共最多 '+count*next.mins+' 分鐘。',count+' study days remaining, up to '+count*next.mins+' min.'):t('請在日期範圍內選擇至少一個溫習日。','Choose at least one study day within the date range.')
   $('apply15').disabled=!count||issue
   return count?next:null
  }
  preview();form.onchange=preview;form.oninput=preview
  form.onsubmit=e=>{
   e.preventDefault()
   const cfg=preview();if(!cfg||issue)return
   modal.close()
   plan=P.create(cfg,today,data,plan,'edit')
   if(save())notice=demo?t('示例題單已更新。','Demo updated.'):t('計劃已儲存在此瀏覽器。','Plan saved in this browser.')
   selected=today;render();window.scrollTo(0,0)
  }
 }
 function help(){
  pop(t('如何安排溫習？','How planning works'),`<div class="help15">
  <h3>${t('設定備試時間','Set your study time')}</h3>
  <p>${t('預設由今天起四週，以香港日期計算。請把最後溫習日改為你自己的日期。每週由計劃首日開始，時間為估算。','The default is four weeks from today in Hong Kong. Choose your own last study day. Weeks start on the first day of your plan. Times are estimates.')}</p>
  <h3>${t('按紀錄選題','Choose questions from your history')}</h3>
  <p>${t('先排到期重測和有待補做的題目，再兼顧所選範疇、弱項和新題。同課題至少做過三題、其中至少兩題最近失分，才會列為弱項。等級按卷一分部及卷二題號估計難度。','Due retests and missed work take priority, followed by focus areas, weak topics and fresh questions. A weak topic needs three distinct questions with at least two below full marks on the latest attempt. Paper 1 sections and Paper 2 question numbers estimate difficulty.')}</p>
  <h3>${t('完成與重排','Complete and adapt')}</h3>
  <p>${t('點選「作答」，在導師頁核對後儲存成績。紙上練習可勾選完成。已評分的題目按紀錄更新。新成績會調整明日及以後的題單，逾期工作會按時間重新安排。','Choose Solve, then save your marks in Smart Tutor. You can tick off work done on paper. Scored tasks follow your records. New results update future days, and missed work is rescheduled as time allows.')}</p>
  <p>${t('個人計劃和練習紀錄只儲存在此瀏覽器。示例只在目前分頁暫存。','Personal plans and attempts stay in this browser. Demo changes last only in this tab.')}</p>
  ${btn('settings',t('計劃設定','Plan settings'),'primary15 stretch15')}</div>`)
 }
 function refresh(){
  if(modal.open||issue)return
  const day=today;load();if(day!==today)selected=pickDay(today);render()
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-p]');if(!el)return
  const [op,v]=el.dataset.p.split(':'),n=Number(v);notice=''
  switch(op){
   case 'close':modal.close();break
   case 'lang':lang=1-lang;render();break
   case 'help':help();break
   case 'settings':settings();break
   case 'reload':location.reload();break
   case 'select':selected=pickDay(n);render();break
   case 'tick':{
    const item=plan.days[selected-plan.start].items[n]
    if(!item||item.done!=null||selected>today||issue)return
    item.manual=!item.manual
    if(!save())item.manual=!item.manual
    render();const dest=$('task15').querySelectorAll('.check15')[n]
    dest?.focus({preventScroll:true});break}
   case 'print':paperCopy();window.print();break
   case 'reset':if(demo&&!issue){store.removeItem(storeKey);plan=null;load();selected=today;render()}break
  }
 })
 window.addEventListener('storage',e=>{if(!demo&&[storeKey,'dse-math-study-v1','wongsir.math.p2.v1',null].includes(e.key))refresh()})
 window.addEventListener('pageshow',ev=>{if(ev.persisted)refresh()})
 window.addEventListener('beforeprint',paperCopy)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 setInterval(()=>{if(today!==R.day())refresh()},30000)
 load(true);render()
})()
