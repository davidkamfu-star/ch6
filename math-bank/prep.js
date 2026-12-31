'use strict'
;(()=>{
 const H=Prep18,E=Exam12,P=Planner15,R=MathRecords,D=Daily,M=E.map
 const $=id=>document.getElementById(id),arg=new URLSearchParams(location.search),demo=arg.get('demo')==='1',modal=$('modal18'),key=demo?H.demoKey:H.key
 const tabs=['home','map','analysis','sprint']
 let en=+(arg.get('lang')==='en'),tab=tabs.includes(arg.get('tab'))?arg.get('tab'):'home',today=R.day(),focus=0,filter='all',p=arg.get('paper')==='2'?2:1,day=0,db,profile,storage,v,issue=false,flash=''
 const t=(z,e)=>en?e:z,L=()=>t('zh','en'),title=()=>t('智能備試中心','Exam preparation')
 const html=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const icon18=(k,s=18)=>k?icon(k,s):''
 const btn=(op,label,img='',cl='soft18',attrs='')=>`<button type="button" data-op="${op}" class="${cl}" ${attrs}>${icon18(img)}${html(label)}</button>`
 const link=(u,label,img='',cl='soft18')=>`<a href="${html(u)}" class="${cl}">${icon18(img)}${html(label)}</a>`
 const url=(file,extra='')=>file+'.html?lang='+L()+(demo?'&demo=1':'')+extra
 const exam=(paper,year)=>url('exam',paper?'&paper='+paper+(year?'&year='+year:''):'')
 const tutor=q=>url('tutor','&item='+q.id+'&prep=1')
 const paper=n=>n===1?t('卷一','Paper 1'):t('卷二','Paper 2')
 const pct=x=>x==null?'—':Math.round(100*x)+'%'
 const num=n=>n+t(' 題',n===1?' question':' questions')
 const pts=n=>n+t(' 分',n===1?' mark':' marks')
 const secs=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
 const date=(d,full=false)=>new Date(d*864e5).toLocaleDateString(t('zh-HK','en-GB'),{year:full?'numeric':undefined,month:'short',day:'numeric',timeZone:'UTC'})
 const meter=(value,target=null)=>`<div class="meter18"><i style="width:${100*(value||0)}%"></i>${target?'<b style="left:'+target+'%"></b>':''}</div>`
 const section=(label,other='')=>`<div class="between18"><h2>${html(label)}</h2>${other}</div>`
 const demoToggle=()=>link('?lang='+L()+(demo?'':'&demo=1')+'&tab='+tab,demo?t('我的備試','My progress'):t('試用示例','Try demo'),demo?'FolderOpen':'Eye','plain18')
 const timeTable=()=>`<a class="plain18" href="https://www.hkeaa.edu.hk/DocLibrary/Circulars/HKDSE/HKDSE_Exam_Circular_No8_2027_Examination_Timetable_and_Date_of_Release_of_Results_${t('C','E')}.pdf#page=3" target="_blank" rel="noopener noreferrer">${t('考評局時間表','HKEAA timetable')}${icon('SquareArrowOutUpRight',15)}</a>`
 const empty=(s,extra='')=>`<div class="empty18">${icon('ClipboardList',30)}<p>${s}</p>${extra}</div>`
 const ref=q=>paper(q.p)+' · '+q.year+' Q'+q.n
 const todayPlan=()=>profile.plan?.days[0]
 const resume=()=>link(exam(),v.session?.status==='mark'?t('繼續自評','Resume marking'):v.session?.status==='done'?t('查看報告','View report'):t('繼續考試','Resume exam'),'Play','primary18')
 function load(){
  today=R.day();issue=false
  let raw
  try{
   if(demo)({db,raw}=H.example(today))
   else{db=E.read();raw=R.snapshot(M)}
   v=H.analyse(db,raw,today)
  }catch{issue=true;db=E.empty();v=H.analyse(db,{attempts:[],bookmarks:[]},today)}
  const level=demo?1:D.prefs().level
  try{storage=demo?sessionStorage:localStorage;profile=H.read(storage,key,level)}
  catch{issue=true;profile={cfg:H.settings(level),plan:null,rev:0}}
  const before=JSON.stringify(profile.plan)
  profile.plan=H.sprint(profile.cfg,v.data,today,profile.plan)
  if(!issue&&before!==JSON.stringify(profile.plan))try{H.write(storage,key,profile)}catch{issue=true}
  if(!profile.plan?.days[day])day=0
  render()
 }
 function header(){
  document.title=title()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  $('top').innerHTML=`<a class="brand" href="./?lang=${L()}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${link('./?lang='+L(),t('首頁','Home'),'','')}${link(url('prep'),t('備試','Exam prep'),'','current')}${link(exam(),t('模擬考試','Exams'),'','')}${link(url('planner'),t('溫習計劃','Planner'),'','')}</nav><div class="toptools">${btn('lang',t('EN','繁中'),'Globe','lang')}${btn('help','','CircleHelp','square','aria-label="'+t('使用說明','Guide')+'"')}</div>`
  $('notice18').innerHTML=(issue?`<div class="alert18">${t('本機紀錄無法讀取或儲存，暫時只供瀏覽，數據可能不完整。','Storage is unavailable. Read-only view, some results may be missing.') }${btn('reload',t('重新載入','Reload'))}</div>`:'')+(flash?'<div class="flash18">'+html(flash)+'</div>':'')
  $('heading18').innerHTML=`<div class="between18"><div><span class="eyebrow18">${icon(demo?'Eye':'GraduationCap',17)} ${demo?t('示例 · 模擬成績','Demo · Sample scores'):t('數學必修部分 · 本機紀錄','Compulsory Maths · Local records')}</span><h1>${title()}</h1></div><div class="buttons18">${demoToggle()}${link(url('report'),t('學習報告','Report'),'ChartNoAxesColumn','plain18')}${btn('settings',t('備試設定','Settings'),'SlidersHorizontal','outline18')}</div></div>`
  const labels=[t('總覽','Overview'),t('歷屆試卷','Papers'),t('模擬試分析','Analysis'),t('考前衝刺','Sprint')]
  $('tabs18').innerHTML=tabs.map((k,j)=>btn('tab:'+k,labels[j],['Grid','FileStack','ChartNoAxesColumn','Sparkles'][j],'','aria-pressed="'+(tab===k)+'"')).join('')
  $('foot18').innerHTML=`<div class="buttons18">${link(exam(),t('模擬考試中心','Exam centre'),'Clock3','plain18')}${link(url('planner'),t('溫習計劃','Planner'),'CalendarDays','plain18')}${btn('help',t('使用說明','Guide'),'CircleHelp','plain18')}</div>${timeTable()}`
 }
 function render(){
  history.replaceState(null,'',url('prep','&tab='+tab+(tab==='analysis'?'&paper='+p:'')))
  header()
  $('view18').innerHTML=(v.session?`<div class="alert18">${t('有一份試卷尚待處理，請先完成再開新卷。','Finish the current exam or marking before starting another paper.')}${resume()}</div>`:'')+({home:home,map:paperMap,analysis,sprint})[tab]()
 }
 function pop(label,content){
  modal.innerHTML=`<div class="between18 cap18"><h2 id="caption18">${html(label)}</h2>${btn('close','','X','square','aria-label="'+t('關閉','Close')+'"')}</div>${content}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function target(n){
  const latest=v.latest[n],goal=profile.cfg.targets[n],score=latest?.result
  const gap=score?Math.max(0,Math.ceil(score.max*goal/100)-score.got):null
  const caption=score?(gap?t('距目標差 '+gap+' 分',gap+(gap===1?' mark to target':' marks to target')):t('已達目標','Target met')):t('未有全卷成績','No full paper yet')
  return `<div class="target18"><div class="between18"><b>${paper(n)} · ${t('目標','Target')} ${goal}%</b><strong>${pct(latest?.rate)}</strong></div>
  ${meter(latest?.rate,goal)}<div class="between18"><small>${score?latest.year+' · '+score.got+' / '+score.max:'—'}</small><small class="${gap===0?'green18':''}">${caption}</small></div></div>`
 }
 function home(){
  const cfg=profile.cfg,n=cfg.date-today,official=cfg.date===H.official,stats=P.total(todayPlan()?[todayPlan()]:[])
  const next=todayPlan()?.items.find(x=>!P.hit(x))
  const call=v.session?resume():n<=0?btn('settings',t('設定新日期','Set a new date'),'CalendarDays','gold18'):next?link(tutor(M.get(next.id)),t('開始今日練習','Practise now'),'Play','gold18'):btn('tab:sprint',t('查看練習計劃','See sprint'),'CheckCheck','gold18')
  const label=n<0?t('考試日期已過','Exam date passed'):n===0?t('今天考試','Exam day'):t('距離考試還有','Days to the exam')
  const total=v.state.graded.length
  return `<div class="hero18"><div><div class="meta18"><b>Level ${D.targets[cfg.level]}</b><span>${official?'HKDSE 2027':t('自訂考試','Custom exam')}</span></div>
  <h2>${label} ${n>0?'<span class="remaining18"><strong>'+n+'</strong>'+t(' 天','')+'</span>':''}</h2>
  <p>${icon('CalendarDays',17)} ${date(cfg.date,true)}${official?t(' · 上午',' · AM'):''}</p>
  <div class="buttons18">${call}${btn('tab:map',t('選擇試卷','Choose paper'),'FileStack','glass18')}</div></div>
  <div class="donut18"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="62" stroke="#ffffff35"/><circle cx="70" cy="70" r="62" stroke="#ffdc77" pathLength="30" stroke-dasharray="${v.count} 30" transform="rotate(-90 70 70)"/></svg><div><strong>${v.count}<span> / 30</span></strong>${t('已完成全卷','Full papers')}</div></div></div>
  <div class="grid18"><section class="card18">${section(t('目標進度','Personal targets'),btn('tab:analysis',t('分析','Analysis'),'ChartNoAxesColumn','plain18'))}
  ${target(1)}${target(2)}<p class="note18">${t('按各卷最近一次全卷成績比較。百分比是自訂練習目標，並非官方等級分界。','Uses your latest full paper for each part. Targets are personal practice goals, not official grade boundaries.')}</p></section>
  <section class="card18">${section(t('今日題單','Today’s practice'),btn('tab:sprint',t('衝刺計劃','Sprint'),'ChevronRight','plain18'))}
  ${todayPlan()?`<div class="today18"><strong>${stats.done} / ${num(stats.count)}</strong><span>${icon('Clock3',16)} ${stats.minutes}${t(' 分鐘',' min')}</span></div>${meter(stats.count?stats.done/stats.count:0)}
  ${todayPlan().items.slice(0,3).map(x=>{const q=M.get(x.id);return `<a class="mini18" href="${tutor(q)}"><div><small>${ref(q)} · ${reason(x.reason)}</small><b>${html(q.name[en])}</b></div>${icon(P.hit(x)?'CircleCheck':'ChevronRight',19)}</a>`}).join('')}`:empty(t('考試日及之後不再安排新題。','No new questions are scheduled on or after exam day.'),btn('settings',t('更改日期','Change date')))}</section></div>
  <section class="card18">${section(t('歷屆試卷概況','Past paper coverage'),btn('tab:map',t('全部 30 份','All 30 papers'),'ChevronRight','plain18'))}
  <div class="coverage18">${[1,2].map(n=>`<button data-op="paper:${n}"><span>${icon(n===1?'FileText':'SquareCheckBig')} ${paper(n)}</span><strong>${v.map.filter(x=>x.p===n&&x.result).length} / 15</strong></button>`).join('')}<button data-op="tab:map"><span>${icon('CheckCheck')} ${t('已評題數','Graded')}</span><strong>${total} / ${M.size}</strong></button></div></section>`
 }
 function paperMap(){
  const labels=[t('全部','Both'),paper(1),paper(2)],status={all:t('全部狀態','All statuses'),fresh:t('未開始','Not started'),partial:t('分題練習','Practice'),done:t('已完成全卷','Completed'),active:t('進行中','In progress')}
  const visible=v.map.filter(x=>(!focus||x.p===focus)&&(filter==='all'||x.status===filter))
  return `<section class="card18"><div class="between18 wrap18"><h2>${t('歷屆試卷地圖','Paper map')} · 2012–2026</h2><div class="buttons18">${labels.map((s,i)=>btn('paper:'+i,s,'','pill18','aria-pressed="'+(focus===i)+'"')).join('')}</div></div>
  <div class="filters18">${Object.entries(status).map(([k,s])=>btn('filter:'+k,s,'','pill18','aria-pressed="'+(filter===k)+'"')).join('')}</div>
  <p class="note18">${t('每格顯示全卷得分率或已評題數。分題練習不計作完成全卷。按年份查看詳情。','Each tile shows a full-paper score or graded question count. Individual practice does not count as a full paper. Select a year for details.')}</p>
  ${[1,2].map(n=>{
   const list=visible.filter(x=>x.p===n)
   if(!list.length)return ''
   return `<div class="mapHead18"><h3>${paper(n)} · ${n===1?t('長題目','Written'):t('選擇題','MC')}</h3><small>${v.map.filter(x=>x.p===n&&x.result).length} / 15 ${t('全卷完成','complete')}</small></div>
   <div class="tiles18">${list.map(x=>`<button class="${x.status}" data-op="year:${x.k}"><span><strong>${x.year}</strong>${icon18(({fresh:'FileText',partial:'PenLine',active:'Clock3',done:'CircleCheck'})[x.status],17)}</span><b>${x.current?status.active:x.result?pct(x.rate):x.graded.length?x.graded.length+' / '+x.qs.length:status.fresh}</b></button>`).join('')}</div>`
  }).join('')||empty(t('沒有符合條件的試卷。','No matching papers.'),btn('clear',t('重設篩選','Reset filters')))}</section>`
 }
 function paperInfo(x){
  const r=x.result,q=x.unseen[0]||x.mistakes[0]||x.qs[0]
  pop(x.year+' · '+paper(x.p),`<div class="facts18"><div><b>${x.qs.length}</b>${t('題目','Questions')}</div><div><b>${E.total(x.qs,q=>q.max)}</b>${t('總分','Marks')}</div><div><b>${x.p===1?135:75}</b>${t('分鐘','Minutes')}</div></div>
  <h3>${t('最近全卷','Latest full paper')}</h3><p>${r?date(R.day(r.finish),true)+' · '+r.got+' / '+r.max+' · '+pct(x.rate)+' · '+t('漏答 ','Blanks ')+r.blank:t('未有全卷紀錄。','No full paper recorded.')}</p>
  <h3>${t('練習覆蓋','Practice coverage')}</h3><p>${x.graded.length} / ${num(x.qs.length)} · ${t('仍有失分 ','Below full marks ')}${x.mistakes.length}</p>${meter(x.graded.length/x.qs.length)}
  <div class="buttons18">${v.session?resume():link(exam(x.p,x.year),r?t('重做全卷','Retake paper'):t('限時全卷','Timed paper'),'Clock3','primary18')}
  ${!v.session?link(tutor(q),t('練習 ','Practise ')+'Q'+q.n,'PenLine'):''}</div>
  <p class="note18">${t('全卷以考試中心完成並已評分的紀錄為準。選擇「限時全卷」後仍需確認才開始計時。','Only graded full papers from the exam centre count. The timer starts after confirmation.')}</p>`)
 }

 const modeName=x=>x.mode==='year'?x.year+' · '+paper(x.p):paper(x.p)+' · '+({topic:t('課題','Topic'),mix:t('混合','Mixed'),weak:t('弱項','Weak topics')})[x.mode]
 function analysis(){
  const tr=H.trend(v.records,p),rows=tr.rows,goal=profile.cfg.targets[p],latest=rows.at(-1),list=v.records.filter(x=>x.p===p)
  const action=()=>v.session?resume():btn('paper:'+p,t('選擇試卷','Choose paper'),'FileStack','primary18')
  return `<section class="card18"><div class="between18 wrap18"><h2>${t('模擬試分析','Mock exam analysis')}</h2><div class="buttons18">${[1,2].map(n=>btn('analysis:'+n,paper(n),'','pill18','aria-pressed="'+(p===n)+'"')).join('')}</div></div>
  <p class="note18">${t('詳細報告保留最近 10 次考試，涵蓋兩卷及所有模式。趨勢和課題失分只計當中已評分的歷屆全卷。','Detailed reports cover the last 10 exams across both papers and all modes. Trends and topic losses use only graded full papers in that history.')}</p></section>
  <div class="grid18"><section class="card18"><h2>${t('全卷得分率','Full paper scores')}</h2>
  ${!latest?empty(t('未有近期全卷報告。','No recent full papers.'),action()):`<div class="today18"><strong>${pct(latest.rate)}</strong><span>${tr.change==null?t('首份全卷','First result'):t('較上次 ','Vs last ')+(tr.change>0?'+':'')+tr.change+t(' 個百分點',' pp')}</span></div>
  <div class="plot18"><div class="chart18" style="min-width:${rows.length*50}px"><div class="goalLine18" style="bottom:${goal}%"></div>
  ${rows.map(x=>`<button data-op="report:${v.records.indexOf(x)}" aria-label="${modeName(x)} · ${date(R.day(x.finish),true)} · ${pct(x.rate)}"><i style="height:${Math.max(1,x.rate*100)}%"><b>${pct(x.rate)}</b></i><small>${x.year}</small></button>`).join('')}</div></div>
  <p class="note18">${t('虛線為目標 ','Dashed target ')}${goal}% · ${t('左舊右新，按圖柱查看報告。','Oldest first. Select a bar to review.')}</p>`}</section>
  <section class="card18"><h2>${t('失分最多的課題','Most marks lost')}</h2>
  ${tr.topics.map(g=>`<div class="loss18"><b>${html(g.labels[en])}</b><p>${num(g.n)} · ${t('失去 ','Lost ')}${g.lost} / ${pts(g.max)}</p>${meter(g.lost/g.max)}</div>`).join('')||empty(latest?t('全部滿分。','Full marks throughout.'):t('完成全卷後查看各課題失分。','Complete a full paper to see lost marks.'))}</section></div>
  <section class="card18"><h2>${t('近期報告','Recent reports')} · ${paper(p)}</h2>
  ${list.map(x=>`<button data-op="report:${v.records.indexOf(x)}" class="mini18"><div><small>${date(R.day(x.finish),true)}</small><b>${modeName(x)}</b></div><span>${x.got} / ${x.max} ${icon('ChevronRight',16)}</span></button>`).join('')||empty(t('未有詳細報告。','No detailed reports yet.'))}</section>`
 }
 function report(x){
  const slow=x.qs.slice().sort((a,b)=>(x.s.ms[b.id]||0)-(x.s.ms[a.id]||0))[0]
  pop(modeName(x),`<p>${date(R.day(x.finish),true)} · ${x.got} / ${pts(x.max)} · ${pct(x.rate)}</p>
  <div class="facts18"><div><b>${secs(x.seconds)}</b>${t('用時（分秒）','Time (m:s)')}</div><div><b>${x.blank.length}</b>${t('漏答','Blank')}</div><div><b>${x.miss.length}</b>${t('未滿分','Below full')}</div></div>
  ${x.s.ms[slow.id]?`<p>${t('用時最長','Most time spent')} · ${ref(slow)} · ${secs(Math.round(x.s.ms[slow.id]/1000))}</p>`:''}
  <h3>${t('優先重做','Retry first')}</h3>
  ${x.groups.filter(g=>g.max>g.score).slice(0,3).map(g=>{
   const q=g.items.find(q=>x.miss.includes(q))
   return `<a class="mini18" href="${tutor(q)}"><div><small>${ref(q)} · ${x.s.grades[q.id]} / ${q.max}</small><b>${html(q.name[en])}</b></div>${icon('ChevronRight',18)}</a>`
  }).join('')||t('全部滿分。','Full marks.')}
  <div class="buttons18">${!demo&&!v.session?link(url('exam','&report='+x.s.start),t('逐題覆查','Review answers'),'FileText','primary18'):''}${btn('tab:sprint',t('衝刺計劃','See sprint'),'CalendarDays')}</div>`)
 }
 function reason(k){return ({due:t('到期重測','Retest'),weak:t('鞏固弱項','Weak topic'),review:t('重溫','Review'),saved:t('收藏題','Saved'),carry:t('補做','Catch-up'),focus:t('重點','Focus'),mix:t('綜合題','Mixed'),new:t('新題','New')})[k]}
 function sprint(){
  if(!profile.plan)return `<section class="card18">${empty(t('已到考試日或考試已過。選擇下一個考試日期以編排題單。','Choose a future exam date to schedule practice.'),btn('settings',t('更改日期','Change date')))}</section>`
  const days=profile.plan.days,cur=days[day],stats=P.total([cur]),remain=profile.cfg.date-cur.day
  return `<section class="card18">${section(t('考前衝刺','Exam sprint'),btn('settings',profile.cfg.mins+t(' 分鐘',' min'),'Clock3','plain18'))}
  <p>${t('每天更新未來七天題單，最遲排至考試前一天。優先安排到期重測和弱項。','A rolling seven-day plan up to the day before the exam. Due retests and weak topics come first.')}</p>
  <div class="days18">${days.map((d,i)=>`<button data-op="day:${i}" aria-pressed="${i===day}"><small>${!i?t('今天','Today'):t('一二三四五六日'[P.weekday(d.day)],['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][P.weekday(d.day)])}</small><b>${R.date(d.day).slice(-2)}</b><small>${P.sum(d.items)}${t('分','m')}</small></button>`).join('')}</div>
  <p class="tip18">${remain<=1?t('明天考試，先重看錯題和公式，預留時間休息。','Exam tomorrow. Review mistakes and formulae, then rest.'):remain<=7?t('最後一週，重做失分題，留意單位及取近似值的要求。','Final week. Retry lost marks and check units and rounding instructions.'):t('先計時獨立作答，再核對解題步驟，記下失分原因。','Time your first attempt, check the working, then note why you lost marks.')}</p></section>
  <section class="card18">${section(date(cur.day)+' · '+t('題單','Practice'),'<b>'+stats.done+' / '+num(stats.count)+'</b>')}
  ${meter(stats.count?stats.done/stats.count:0)}<p class="note18">${day?t('日後題單只供預覽，可能因應練習進度調整。','Upcoming lists are provisional and may adapt to your progress.'):demo?t('示例可手動勾選，作答成績不會儲存。','Tick items to try the demo. Practice scores are not saved.'):t('線上評分後自動完成。紙筆練習可自行勾選，不會加入分數。','Scored work is checked automatically. Tick offline work manually without adding a score.')}</p>
  ${cur.items.map((x,j)=>{
   const q=M.get(x.id),done=P.hit(x)
   return `<div class="task18">${btn('tick:'+j,'',done?'CircleCheck':'SquareCheckBig',done?'checked18':'check18','aria-pressed="'+!!done+'" aria-label="'+t('完成 ','Complete ')+ref(q)+'" '+(day!==0||issue||x.done!=null?'disabled':''))}
   <div><small>${ref(q)} · ${reason(x.reason)}</small><b>${html(q.name[en])}</b><small>${q.cost}${t(' 分鐘',' min')} · ${x.done!=null?x.done+' / '+pts(q.max):html(q.labels[en])}</small></div>
   ${link(tutor(q),day?t('預覽','Preview'):done?t('重溫','Review'):t('作答','Solve'))}</div>`
  }).join('')}</section><div>${link(url('planner'),t('長期溫習計劃','Revision planner'),'CalendarDays')}</div>`
 }
 function settings(){
  const c=profile.cfg
  pop(t('備試設定','Exam settings'),`<form id="settings18"><label>${t('考試日期（香港）','Exam date (Hong Kong)')}<input type="date" id="date18" required min="${R.date(today)}" max="${R.date(today+1095)}" value="${R.date(c.date)}"></label>
  <div class="between18 wrap18">${today<=H.official?btn('official',t('使用 2027 DSE 日期','Use 2027 DSE date'),'','plain18'):''}${timeTable()}</div>
  <div class="pair18"><label>${t('目標等級','Target level')}<select id="level18">${D.targets.map((x,i)=>`<option value="${i}" ${c.level===i?'selected':''}>Level ${x}</option>`).join('')}</select></label>
  <label>${t('每日時間','Daily time')}<select id="mins18">${[10,15,20,30,45,60].map(x=>`<option value="${x}" ${c.mins===x?'selected':''}>${x}${t(' 分鐘',' min')}</option>`).join('')}</select></label>
  ${[1,2].map(n=>`<label>${paper(n)} ${t('目標 (%)','goal (%)')}<input type="number" required min="1" max="100" inputmode="numeric" id="goal${n}" value="${c.targets[n]}"></label>`).join('')}</div>
  <p class="note18">${t('等級影響選題難度。得分率是個人目標，並非考評局等級分界。更改每日時間或等級會重排未完成的題目。','Your level guides difficulty. Scores are personal goals, not official cutoffs. Changing time or level reschedules unfinished tasks.')}</p>
  <div class="buttons18">${btn('close',t('取消','Cancel'))}<button class="primary18" type="submit" ${issue?'disabled':''}>${t('儲存設定','Save settings')}</button></div></form>`)
  $('settings18').onsubmit=e=>{
   e.preventDefault()
   const cfg={level:+$('level18').value,date:Date.parse($('date18').value)/864e5,targets:[null,+$('goal1').value,+$('goal2').value],mins:+$('mins18').value}
   if(!H.valid(cfg))return
   const next={...profile,cfg,plan:H.sprint(cfg,v.data,today,profile.plan)}
   modal.close()
   try{H.write(storage,key,next);profile=next;day=0;flash=t('設定已儲存。','Settings saved.')}catch{issue=true}
   render()
  }
 }
 function guide(){
  pop(t('使用說明','Quick guide'),`<h3>${t('先訂目標','Set a goal')}</h3><p>${t('設定考試日期、每日時間及兩卷目標得分率。從今日題單開始，或到歷屆試卷選擇年份。','Set a date, daily time and goals for each paper. Start today’s list or choose a year from Papers.')}</p>
  <h3>${t('完成模擬試','Finish a mock')}</h3><p>${t('卷一須完成自評，卷二自動評分。同一年同一卷重考只計一份，顯示最新成績。逐題練習另計。','Self-mark Paper 1. Paper 2 is auto-marked. A retake updates that paper’s latest score and counts once. Individual practice is tracked separately.')}</p>
  <h3>${t('本機紀錄','Local data')}</h3><p>${t('成績只存於本瀏覽器。詳細報告保留最近十次。舊版已刪除的報告無法還原。現有進度匯出檔不包括備試設定和全卷摘要。示例獨立運作。','This browser keeps the last ten detailed reports. Reports already discarded by earlier versions cannot be recovered. Progress exports exclude prep settings and paper summaries. Demo data is separate.')}</p>
  <div class="buttons18">${demoToggle()}${btn('close',t('明白','Got it'),'','primary18')}</div>`)
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-op]');if(!el)return
  const [op,k]=el.dataset.op.split(':'),n=+k;flash=''
  switch(op){
   case 'reload':location.reload();return
   case 'lang':en=1-en;break
   case 'help':guide();return
   case 'close':modal.close();return
   case 'settings':settings();return
   case 'official':$('date18').value=R.date(H.official);return
   case 'tab':modal.close();tab=k;break
   case 'paper':tab='map';focus=n;filter='all';break
   case 'filter':filter=k;break
   case 'clear':filter='all';focus=0;break
   case 'year':paperInfo(v.map.find(x=>x.k===k));return
   case 'analysis':p=n;break
   case 'report':report(v.records[n]);return
   case 'day':day=n;break
   case 'tick':{
    const x=todayPlan().items[n];if(x.done!=null||day||issue)return
    x.manual=!x.manual
    try{H.write(storage,key,profile)}catch{x.manual=!x.manual;issue=true}
    render();document.querySelector('[data-op="tick:'+n+'"]')?.focus({preventScroll:true});return
   }
   default:return
  }
  render()
  if(['tab','paper'].includes(op))$('tabs18').scrollIntoView({block:'nearest'})
 })
 function refresh(){if(!modal.open){if(today!==R.day())day=0;load()}}
 addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 addEventListener('storage',e=>{if([key,E.key,'dse-math-study-v1','wongsir.math.p2.v1',null].includes(e.key))refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 setInterval(()=>{if(today!==R.day())refresh()},30000)
 load()
})()
