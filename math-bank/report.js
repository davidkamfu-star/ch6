'use strict'
;(()=>{
const R=MathRecords,B=Report19,E=Exam12,C=Class16,M=E.map,H=Prep18
const $=s=>document.getElementById(s),main=$('performance'),modal=$('panel19')
const arg=new URLSearchParams(location.search),demo=arg.get('demo')==='1',teacher=arg.has('student')
const nat=(key,allowed,def)=>arg.has(key)&&allowed.includes(Number(arg.get(key)))?Number(arg.get(key)):def
const index=Number(arg.get('student')),rev=Number(arg.get('rev'))
let days=nat('days',B.daysList,30),paper=nat('paper',[0,1,2],0),en=Number(arg.get('lang')==='en')
let today,v,raw,db,person,issue=false,warn=false,notes='',name='',axis=-1,busy=false
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),title=()=>t('智能學習分析報告','Performance report')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const i=(k,w=18)=>k?icon(k,w):''
const btn=(op,label,k='',cl='soft19',attr='')=>`<button type="button" data-r="${op}" class="${cl}" ${attr}>${i(k)}${esc(label)}</button>`
const link=(href,label,k='',cl='soft19')=>`<a class="${cl}" href="${esc(href)}">${i(k)}${esc(label)}</a>`
const url=file=>file+'.html?lang='+L()+(demo?'&demo=1':'')
const scope=()=> '&days='+days+'&paper='+paper
const who=()=>teacher?'&student='+index+'&rev='+rev:''
const self=()=>url('report')+scope()+who()
const tutor=q=>'tutor.html?lang='+L()+'&item='+q.id+((demo||teacher)?'&demo=1':'')+(!teacher?'&report=1'+scope():'')
const pct=n=>n==null?'—':Math.round(n*100)+'%'
const part=p=>[t('兩卷合計','Both papers'),t('卷一','Paper 1'),t('卷二','Paper 2')][p]
const ref=q=>part(q.p)+' · '+q.year+' Q'+q.n
const num=n=>n+t(' 題',n===1?' question':' questions')
const marks=n=>n+t(' 分',n===1?' mark':' marks')
const date=d=>R.date(d).slice(5).replace('-','/')
const period=n=>n?t('近 '+n+' 天','Last '+n+' days'):t('全部紀錄','All time')
const range=()=>R.date(v.from)+' – '+R.date(today)
const score=x=>x.n?x.score+' / '+x.max:'—'
const reason=c=>c===-1?t('未記錄原因','Unclassified'):R.reasons[en][c]
const advice=code=>R.advice[en][code]||t('先不看答案重做，核對後記下失分原因。','Retry without the solution. Check your working and note the cause.')
const why=k=>({loss:t('重做失分題','Retry'),due:t('到期重測','Retest'),new:t('新題挑戰','New'),review:t('重溫','Review')})[k]
const note=()=>t('得分率按期內每題最後一次得分加總，再除以這些題目的總分。卷一包含自評。','Scores use the last mark for each question in the period, divided in total by available marks. Paper 1 includes self-marking.')
const change=()=>v.diff==null?t('未有可比較的紀錄','No comparable period'):t('較上期 ','Vs previous ')+(v.diff>0?'+':'')+v.diff+t(' 個百分點',' pp')
const field=x=>x.labels[en]
const focusText=()=>v.focus?part(v.focus.p)+' · '+field(v.focus):v.n?t('鞏固已學課題','Consolidate your skills'):t('先試三題','Try three questions')
const focusDesc=()=>v.focus?t(num(v.focus.n)+' 共失去 '+marks(v.focus.lost)+'。'+(v.focus.n<3?'樣本較少，先多做兩題確認。':'先重做失分最多的一題。'),marks(v.focus.lost)+' lost across '+num(v.focus.n)+'. '+(v.focus.n<3?'Small sample. Try two more to check.':'Start with the question that cost the most marks.')):v.n?t('期內每題最近一次均獲滿分，試做新題檢查應用能力。','Full marks on the latest attempts. Check your skills with a fresh question.'):t('完成練習並評分後，這裏會顯示你的表現。','Finish and mark a question to start your report.')
const strength=()=>v.strength?field(v.strength)+' · '+pct(v.strength.rate)+' · '+num(v.strength.n):t('暫無範疇達到參考條件','No area meets the reference criteria yet')
const keyCause=()=>v.causes.find(x=>x.code>=0)
const action=x=>x.why==='new'?t('獨立完成，再核對每一步。','Work independently, then check each step.'):x.why==='due'?t('合上筆記重做，檢查能否記起方法。','Retry from memory with your notes closed.'):advice(x.reason)
const whoLabel=()=>person?(person.name.startsWith(person.group+' · ')?person.name:person.group+' · '+person.name):demo?t('模擬數據','Sample data'):t('我的報告','My report')
const previous=()=>v.prior?.n?t('上期 ','Previous ')+pct(v.prior.rate)+' · '+num(v.prior.n):''
const meth=()=>t('比較上一個等長時段，題目組合或會不同。每個圖點按該段內的最後得分獨立計算。','The preceding period has the same length, but questions can differ. Each point uses the last score per question within its own interval.')
const toggle=()=>teacher?link(url('classroom'),t('返回班級','Back to class'),'ChevronLeft','plain19'):link('report.html?lang='+L()+scope()+(demo?'':'&demo=1'),demo?t('我的報告','My report'):t('試用示例','Try demo'),demo?'FolderOpen':'Eye','plain19')
function pop(label,body,wide=false){
 modal.className=wide?'pages19':''
 modal.innerHTML=`<div class="bar19 cap19"><h2 id="label19">${esc(label)}</h2>${btn('close','','X','square','aria-label="'+t('關閉','Close')+'"')}</div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function header(){
 document.title=title()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
 const home='./?lang='+L()
 $('top').innerHTML=`<a class="brand" href="${home}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${link(home,t('首頁','Home'),'','')}${link(self(),t('學習報告','Reports'),'','current')}${teacher?link(url('classroom'),t('教師管理','Teacher'),'',''):link(url('prep'),t('備試中心','Exam prep'),'','')}${link(url(teacher?'assignments':'diagnosis'),teacher?t('功課','Homework'):t('學習診斷','Diagnostics'),'','')}</nav><div class="toptools">${btn('lang',t('EN','繁中'),'Globe','lang')}${btn('guide','','CircleHelp','square','aria-label="'+t('指標說明','Guide')+'"')}</div>`
}
function load(){
 today=R.day();issue=false;warn=false;person=null;db=null;v=null
 try{
  if(teacher){
   if(!arg.get('student')||!arg.get('rev'))throw Error('Missing reference')
   person=B.roster(demo?sessionStorage:localStorage,demo,index,rev,today);raw=person
  }else if(demo)({db,raw}=H.example(today))
  else{raw=R.snapshot(M);try{db=E.read()}catch{warn=true}}
 }catch{issue=true}
 draw()
}
function trend(){
 const data=v.series
 const points=data.map((x,j)=>({x:36+(data.length===1?209:j*418/(data.length-1)),y:148-106*x.rate,r:x.rate}))
 return `<svg viewBox="0 0 490 187" class="trend19" role="img" aria-label="${t('各時段得分率','Scores by interval')}"><defs><linearGradient id="fade19" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffda73" stop-opacity=".32"/><stop offset="1" stop-color="#ffda73" stop-opacity=".015"/></linearGradient></defs>
 ${[42,95,148].map(y=>`<path d="M16 ${y}H474" stroke="#ffffff42" stroke-dasharray="4 5"/>`).join('')}
 ${points.map((b,j)=>{const a=points[j-1];return a&&a.r!=null&&b.r!=null?`<path d="M${a.x} 148 V${a.y} L${b.x} ${b.y} V148Z" fill="url(#fade19)"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#ffdb73" stroke-width="4" stroke-linecap="round"/>`:''}).join('')}
 ${points.map(({x,y,r},j)=>`<g text-anchor="middle" fill="white" font-size="17"><text x="${x}" y="${y-15}" font-weight="700">${pct(r)}</text>${r!=null?`<circle cx="${x}" cy="${y}" r="5.5" fill="#ffdb73" stroke="#163989" stroke-width="2"/>`:''}<text x="${x}" y="176" fill="#e3eeff" font-size="16">${date(data[j].to)}</text></g>`).join('')}</svg>`
}
function hero(){
 const stats=[[v.n,t('已評題數','Graded')],[v.days,t('練習天數','Active days')],[v.recovered.length,t('曾失分後滿分','Recovered')],[v.due.length,t('到期重測','Due now')]]
 return `<section class="hero19"><div class="total19"><span>${part(paper)} · ${t('得分率','Score')}</span>
 <div class="big19"><strong>${pct(v.rate)}</strong><span>${v.n?score(v)+t(' 分',' marks'):t('未有評分','No marks yet')}</span></div>
 ${days&&v.n?`<div class="delta19">${change()}</div>${previous()?'<small class="prev19">'+previous()+'</small>':''}`:''}
 ${v.n?`<div class="parts19">${v.byPaper.map(x=>`<div>${part(x.p)} <b>${pct(x.rate)}</b><small>${score(x)}</small></div>`).join('')}</div>`:`<p>${focusDesc()}</p>`}</div>
 <div class="plot19"><div class="bar19"><b>${t('得分走勢','Score trend')}</b>${btn('trend',t('數據','Data'),'ChartNoAxesColumn','glass19')}</div>
 ${v.n?trend():`<div class="empty19">${i('ChartNoAxesColumn',38)}<p>${t('有評分後顯示走勢。','Scores will appear here.')}</p></div>`}</div>
 <div class="metrics19">${stats.map(([n,s])=>`<div><b>${n}</b><span>${s}</span></div>`).join('')}</div></section>`
}
function areas(){
 return `<section class="box19"><div class="bar19"><h2>${t('六大範疇','Six skill areas')}</h2>${btn('areas',t('全部課題','All topics'),'List','plain19')}</div>
 <p class="sub19">${t('選擇範疇，查看各課題得分及原題。','Select an area to explore topics and questions.')}</p>
 <div class="areas19">${v.areas.map(x=>`<button data-r="areas:${x.k}" ${x.n?'':'disabled'}><span>${field(x)}</span><div class="meter19"><i style="width:${100*x.rate}%"></i></div><b>${pct(x.rate)}</b><small>${num(x.n)}</small>${i('ChevronRight',15)}</button>`).join('')}</div></section>`
}
function recommendations(){
 return `<section class="box19"><div class="bar19"><h2>${t('下一步練習','Next practice')}</h2><span class="chip19">${i('Clock3',16)} ${v.picks.reduce((n,x)=>n+x.q.cost,0)}${t(' 分鐘',' min')}</span></div>
 <div class="focus19"><b>${esc(focusText())}</b><p>${focusDesc()}</p></div>
 ${v.picks.map((x,j)=>`<a class="task19" href="${esc(tutor(x.q))}"><span>${j+1}</span><div><small>${ref(x.q)} · ${why(x.why)}</small><b>${esc(x.q.name[en])}</b></div>${i('ChevronRight',18)}</a>`).join('')}
 ${teacher||demo?`<p class="sub19">${t('題目只供預覽，不會寫入成績。','Questions open in preview mode. Scores are not saved.')}</p>`:''}</section>`
}
function causes(){
 const lead=keyCause()
 return `<section class="box19"><div class="bar19"><h2>${t('失分原因','Why marks were lost')}</h2>${btn('errors',t('失分題目','Review'),'NotebookPen','plain19',v.lost?'':'disabled')}</div>
 <p class="sub19">${t('按最近一次仍失去的分數排列。','Ranked by marks lost on the latest attempts.')}</p>
 ${v.causes.map(x=>`<div class="why19"><span>${reason(x.code)}</span><small>${num(x.n)}</small><b>${marks(x.lost)}</b></div>`).join('')||`<p class="sub19">${v.n?t('期內最近作答均獲滿分。','All latest attempts earned full marks.'):t('暫無紀錄。','No data yet.')}</p>`}
 ${v.lost?`<div class="focus19"><b>${lead?reason(lead.code):t('記錄錯因','Log a cause')}</b><p>${advice(lead?.code)}</p></div>`:''}</section>`
}
function contextRows(){
 if(person){
  const j=v.jobs
  return [[t('已完成','Complete'),j.complete+' / '+j.n],[t('依時完成','On time'),j.onTime],[t('逾期未完成','Overdue'),j.late]]
 }
 return v.byPaper.map(({p})=>{
  const x=v.mocks.find(m=>m.p===p)
  return [part(p),x?x.year+' · '+x.got+' / '+x.max+' · '+pct(x.got/x.max):'—']
 })
}
const contextLabel=()=>person?t('功課進度','Homework'):t('最近全卷成績','Latest full papers')
const contextNote=()=>person?t('涵蓋截至今天所有已派功課，按已匯入的作答計算。','All homework assigned to date, based on imported attempts.'):warn?t('無法讀取模擬試資料。','Exam history unavailable.'):t('只列期內已完成評分的全卷，分題練習另計。','Only full papers graded in this period appear here.')
function context(){
 return `<section class="box19"><div class="bar19"><h2>${contextLabel()}</h2>${link(url(person?'assignments':'prep'),person?t('功課中心','Homework'):t('備試中心','Exam prep'),'ChevronRight','plain19')}</div>
 <p class="sub19">${contextNote()}</p>${contextRows().map(([k,val])=>`<div class="why19"><span>${k}</span><b>${val}</b></div>`).join('')}
 <div class="focus19 good19"><b>${t('表現較佳','Strength')} · ${strength()}</b><p>${t('只列出至少練習 3 題、得分率達 70% 的最高分範疇。','The highest scoring area with at least three graded questions and 70% of marks.')}</p></div>
 <div class="bar19">${btn('due',t('重測清單','Retests')+' ('+v.due.length+')','Clock3','soft19',v.due.length?'':'disabled')}${btn('recovered',t('已取回滿分','Recovered')+' ('+v.recovered.length+')','CheckCheck','soft19',v.recovered.length?'':'disabled')}</div></section>`
}
function draw(){
 header()
 if(issue){
  main.innerHTML=`<section class="box19"><h2>${t('暫時無法讀取報告','Report unavailable')}</h2><p>${teacher?t('名單已更新或不在這部裝置。請從教師管理中心重新選擇學生。','The class list changed or is not on this device. Select a student again in the teacher dashboard.'):t('請檢查瀏覽器的儲存權限及紀錄。','Check your browser storage and records.')}</p>${toggle()}</section>`;return
 }
 v=B.analyse(raw,{today,days,paper,db,person})
 history.replaceState(null,'',self())
 main.innerHTML=`<div class="bar19 head19"><div><div class="badge19">${i(demo?'Eye':'GraduationCap',17)}${demo?t('示例','Demo'):t('本機紀錄','Local records')} · ${esc(whoLabel())}</div><h1>${title()}</h1></div>
 <div class="actions19">${toggle()}${link(url('family')+(teacher?who():'&mine=1'),t('家長月報','Parent report'),'NotebookPen','soft19')}${btn('export',t('預覽及匯出 PDF','Preview & export PDF'),'FileText','primary19')}</div></div>
 <div class="bar19 options19"><div class="actions19"><div class="switch19">${[0,1,2].map(n=>btn('paper:'+n,part(n),'','','aria-pressed="'+(n===paper)+'"')).join('')}</div>
 <select id="period19" aria-label="${t('報告時段','Period')}">${B.daysList.map(n=>`<option value="${n}" ${n===days?'selected':''}>${period(n)}</option>`).join('')}</select></div>
 <small>${i('CalendarDays',16)} ${range()} · ${t('香港時間','HKT')}</small></div>
 ${hero()}
 <div class="grid19">${areas()}${recommendations()}${causes()}${context()}</div>
 <div class="bar19 foot19"><p>${note()}</p>${btn('guide',t('指標說明','Guide'),'CircleHelp','plain19')}</div>`
}
function details(k){
 axis=k
 const list=v.topics.filter(x=>k<0||x.axis===k)
 pop(k>=0?field(v.areas[k]):t('所有已練習課題','All practised topics'),`<p class="sub19">${t('按失分由多至少排列。選擇課題查看題目。','Sorted by marks lost. Select a topic to see its questions.')}</p>
 ${list.map(x=>`<button class="task19" data-r="topic:${v.topics.indexOf(x)}"><div><small>${part(x.p)} · ${num(x.n)} · ${score(x)}</small><b>${esc(field(x))}</b></div><b>${pct(x.rate)}</b>${i('ChevronRight')}</button>`).join('')||t('期內未有紀錄。','No graded questions in this period.') }`)
}
function items(label,list,back=false){
 pop(label,`${back?btn('areas:'+axis,t('返回課題','Back to topics'),'ChevronLeft','plain19'):''}<p class="sub19">${num(list.length)} · ${teacher||demo?t('選題預覽，不儲存成績。','Preview only. Scores are not saved.'):t('選擇題目開始練習。','Choose a question to practise.')}</p>
 ${list.map(r=>`<a class="task19" href="${esc(tutor(r.q))}"><div><small>${ref(r.q)} · ${date(R.day(r.last.at))}</small><b>${esc(r.q.name[en])}</b>${r.last.score<r.q.max?`<small>${reason(r.last.reason??-1)}</small>`:''}</div><b>${r.last.score}/${r.q.max}</b>${i('ChevronRight')}</a>`).join('')}`)
}
function guide(){
 pop(t('指標說明','Reading your report'),`<h3>${t('得分與比較','Scores and comparisons')}</h3><p>${note()} ${meth()} ${t('破折號表示沒有紀錄。此報告不預測公開試等級。','A dash means no data. Scores do not predict an exam grade.')}</p>
 <h3>${t('重測及取回滿分','Retests and recovery')}</h3><p>${t('只看期內做過的題目。曾失分後滿分代表以前曾失分，最近一次取得滿分。到期重測按完整紀錄及 1、3、7、14 天間隔安排，兩者可重疊。','Only questions attempted in this period count. Recovered means the latest attempt earned full marks after an earlier loss. Due retests use full history and 1, 3, 7 and 14 day intervals, so both groups can overlap.')}</p>
 <h3>${t('建議練習','Practice suggestions')}</h3><p>${t('優先選擇已做至少三題且失分最多的課題，再安排到期重測和新題。未填寫的錯因歸入「未記錄原因」。','Priorities start with the largest mark loss among topics with at least three questions where available. Retests and fresh practice follow. Missing causes stay unclassified.')}</p>
 <h3>${t('私隱','Privacy')}</h3><p>${t('報告由此瀏覽器的紀錄產生，沒有跨裝置同步。匯出預設不顯示姓名。評語只保留到離開頁面。','Reports use this browser’s data. Devices do not sync. Exports omit names by default. Comments clear when you leave the page.')}</p>`)
}
function exportForm(){
 pop(t('製作 A4 報告','Prepare A4 report'),`<p>${period(days)} · ${part(paper)} · ${num(v.n)}</p>
 <form id="form19"><label>${t('學生代號或姓名（選填）','Student ID or name (optional)')}<input id="student19" maxlength="36" autocomplete="off" value="${esc(name)}" placeholder="${t('留空以匿名匯出','Leave blank for anonymous export')}"></label>
 <label>${t('教師評語或學習反思（選填）','Teacher comment or reflection (optional)')}<textarea id="notes19" rows="4" maxlength="140">${esc(notes)}</textarea></label>
 <p class="sub19">${t('代號及評語只用於本次報告。匯出前可先檢查兩頁內容。','Details are used for this report only. Check both pages before exporting.')}</p>
 <div class="actions19">${btn('close',t('取消','Cancel'))}<button class="primary19" type="submit">${i('Eye')}${t('預覽兩頁報告','Preview both pages')}</button></div></form>`)
 $('form19').onsubmit=e=>{e.preventDefault();notes=$('notes19').value.trim();name=$('student19').value.trim();preview()}
}
// The preview, print layout and PDF share the same two high-resolution A4 canvases.
function page(n){
 const el=document.createElement('canvas'),g=el.getContext('2d')
 el.width=1588;el.height=2246;g.scale(2,2)
 el.setAttribute('aria-label',t('報告第 '+n+' 頁','Report page '+n))
 const ink='#10264d',blue='#174cd0',muted='#506884',soft='#eff5ff',green='#006956',gold='#ffda70',white='#fff'
 const font=(s,b)=>g.font=(b?'bold ':'')+s+'px "Segoe UI",Arial,"PingFang HK","Microsoft JhengHei",sans-serif'
 function text(str,x,y,w,s=17,col=ink,b=false,align='left'){
  g.fillStyle=col;g.textAlign=align;font(s,b);g.fillText(String(str),x,y,w)
 }
 function rect(x,y,w,h,color){
  g.fillStyle=color;g.fillRect(x,y,w,h)
 }
 function lines(str,x,y,w,s=16,limit=2,col=muted,b=false){
  const parts=String(str).trim().replace(/\s+/g,' ').match(/[A-Za-z0-9]{1,25}[.,%]?|./gu)||[]
  let rows
  do{
   rows=[''];font(s,b)
   for(const bit of parts){
    if(g.measureText(rows.at(-1)+bit).width>w&&rows.at(-1))rows.push('')
    rows[rows.length-1]+=rows.at(-1)||bit!==' '?bit:''
   }
   if(rows.length<=limit||s===12)break
   s--
  }while(true)
  if(rows.length>limit)throw Error('Text too long')
  rows.forEach((r,j)=>text(r,x,y+j*(s+5),w,s,col,b))
 }
 const h=(y,str)=>{rect(42,y-17,5,20,blue);text(str,58,y,680,21,ink,true)}
 const rule=y=>rect(42,y,710,1,'#d6e0ef')
 rect(0,0,794,1123,white);rect(0,0,794,133,ink);rect(0,0,794,7,gold)
 text('Σ   DSE Maths Hub',42,39,420,18,gold,true)
 text(demo?t('示例數據','SAMPLE DATA'):t('個人學習紀錄','PERSONAL RECORD'),750,39,295,15,white,true,'right')
 text(n===1?title():t('失分分析與練習建議','Review and practice plan'),42,80,714,31,white,true)
 text(part(paper)+'   /   '+range()+'  HK',42,113,334,16,white)
 text(name||t('匿名','Anonymous'),750,113,358,16,white,true,'right')
 if(n===1){
  const stats=[[t('得分率','Score'),pct(v.rate)],[t('已評題數','Graded'),v.n],[t('練習天數','Active days'),v.days],[t('到期重測','Due now'),v.due.length]]
  stats.forEach(([k,a],j)=>{const x=42+180*j;rect(x,156,170,83,soft);text(k,x+14,182,142,16,muted);text(a,x+14,222,142,30,blue,true)})
  text(t('總分 ','Marks ')+score(v)+'     '+(days?change()+'     '+previous():'')+'     '+t('曾失分後滿分 ','Recovered ')+v.recovered.length,42,268,710,17,ink,true)
  v.byPaper.forEach((r,j)=>text(part(r.p)+'    '+score(r)+'     '+pct(r.rate),42+360*j,300,340,18,blue,true))
  h(349,t('各時段得分率','Score by interval'))
  const step=710/v.series.length
  v.series.forEach((r,j)=>{
   const x=42+(j+.5)*step,b=90*r.rate
   rect(x-25,389,50,90,soft);rect(x-25,479-b,50,b,blue)
   text(pct(r.rate),x,379,step-4,17,ink,true,'center')
   text(date(r.to),x,503,step-4,15,muted,false,'center')
  })
  text(t('圖下日期為各段最後一天（月／日），破折號表示未有資料。','Labels show interval end dates (MM/DD). A dash means no data.'),42,532,706,15,muted)
  h(576,t('六大範疇','Six skill areas'))
  v.areas.forEach((a,j)=>{
   const y=614+j*39;text(field(a),42,y,146,17,ink,true);rect(195,y-11,282,10,soft);rect(195,y-11,282*a.rate,10,blue)
   text(pct(a.rate),548,y,65,17,blue,true,'right');text(num(a.n),655,y,100,15,muted,false,'right');text(score(a),751,y,90,15,ink,true,'right')
  })
  rule(835);h(875,contextLabel())
  contextRows().forEach(([k,s],j)=>{const w=person?235:352;text(k+'    '+s,42+j*w,911,w-10,17,ink,true)})
  text(contextNote(),42,941,708,15,muted)
  rect(42,966,710,87,soft);lines(note()+' '+t('報告不推算公開試等級。','This is not an exam grade prediction.'),56,992,674,16,3)
 }else{
  h(177,t('表現較佳及優先跟進範疇','Strength and priority'))
  text(strength(),42,210,710,18,green,true)
  text(focusText(),42,244,710,18,blue,true)
  lines(focusDesc(),42,272,701,16)
  h(343,t('失分原因（首三項）','Top three causes of lost marks'))
  v.causes.slice(0,3).forEach((a,j)=>{
   const y=381+j*35;text(reason(a.code),42,y,375,17,ink,true)
   text(num(a.n),543,y,140,16,muted,false,'right');text(marks(a.lost),750,y,176,17,ink,true,'right')
  })
  if(!v.causes.length)text(t('沒有失分紀錄。','No lost marks recorded.'),42,391,704)
  if(v.lost)lines(advice(keyCause()?.code),42,486,710,16,2,blue)
  h(551,t('下一步練習','Next practice'))
  v.picks.forEach((a,j)=>{
   const y=575+j*111;rect(42,y,710,102,soft)
   text((j+1)+'    '+ref(a.q)+'    /    '+why(a.why)+'    /    '+a.q.cost+t(' 分鐘',' min'),56,y+24,676,16,blue,true)
   text(a.q.name[en],56,y+51,678,17,ink,true)
   lines(action(a),56,y+76,675,15,2)
  })
  h(941,t('教師評語或學習反思','Teacher comment or reflection'))
  if(notes)lines(notes,42,975,705,17,4,ink)
  else [981,1020,1059].forEach(rule)
 }
 rule(1075);text('DSE Maths Hub    /    '+R.date(today),42,1100,490,14,muted);text(n+'  /  2',750,1100,107,15,blue,true,'right')
 return el
}
function preview(){
 try{
  const pages=[page(1),page(2)]
  pop(t('A4 報告預覽','A4 preview'),`<div class="actions19 controls19">${btn('export',t('修改','Edit'),'PenLine') }${btn('print',t('列印','Print'),'Printer') }${btn('download',t('下載 PDF','Download PDF'),'Download','primary19')}</div><div id="notice19" role="status"></div><div id="sheets19"></div>`,true)
  $('sheets19').append(...pages)
 }catch{pop(t('未能產生預覽','Preview unavailable'),`<p>${t('請縮短評語或重新載入。','Shorten the comment or reload.')}</p>${btn('export',t('修改','Edit'))}`)}
}
async function makePdf(pages){
 if(!window.PDFLib){
  await new Promise((ok,fail)=>{const tag=document.createElement('script');tag.onload=ok;tag.onerror=fail;tag.src='pdf-lib.min.js';document.head.append(tag)})
 }
 const doc=await PDFLib.PDFDocument.create()
 doc.setTitle('DSE Maths Hub | Performance report')
 for(const canvas of pages){
  const img=await doc.embedJpg(canvas.toDataURL('image/jpeg',.96))
  doc.addPage([595.28,841.89]).drawImage(img,{x:0,y:0,width:595.28,height:841.89})
 }
 return doc.save()
}
async function download(el){
 if(busy)return
 const status=$('notice19'),file='DSE-Maths-'+(demo?'Demo-':'')+'Report-'+L()+'-P'+(paper||'All')+'-'+R.date(today)+'.pdf'
 const pages=[...$('sheets19').children]
 busy=true;el.disabled=true;status.textContent=t('正在製作 PDF…','Preparing PDF…')
 try{
  const bytes=await makePdf(pages),u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
  const a=document.createElement('a');a.href=u;a.download=file;a.textContent=t('再次下載','Download again');a.className='plain19'
  status.textContent=file+'  ';status.append(a)
  if(status.isConnected)a.click()
  setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},180000)
 }catch{status.textContent=t('未能製作 PDF，請用列印功能另存。','PDF unavailable. Use Print to save a copy.')}
 finally{el.disabled=false;busy=false}
}
document.addEventListener('change',e=>{if(e.target.id==='period19'){days=+e.target.value;draw()}})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-r]');if(!el)return
 const [op,val]=el.dataset.r.split(':'),k=+val
 switch(op){
  case 'lang':en=1-en;draw();break
  case 'paper':paper=k;draw();break
  case 'guide':guide();break
  case 'close':modal.close();break
  case 'areas':details(val===undefined?-1:k);break
  case 'topic':{const x=v.topics[k];items(field(x),x.items,true);break}
  case 'errors':items(t('失分題目','Questions with lost marks'),v.topics.flatMap(x=>x.items.filter(r=>r.last.score<r.q.max)));break
  case 'due':case 'recovered':items(op==='due'?t('到期重測','Due now'):t('曾失分後滿分','Recovered'),v[op]);break
  case 'trend':pop(t('得分走勢','Score trend'),`<p>${meth()}</p><p class="sub19">${t('日期以月／日顯示。','Dates use MM/DD.')}</p>${[...(v.prior?[v.prior]:[]),...v.series].map(x=>`<div class="why19"><span>${x===v.prior?t('上期 ','Prior '):''}${date(x.from)}${x.from!==x.to?' – '+date(x.to):''}<br><small>${num(x.n)}</small></span><small>${score(x)}</small><b>${pct(x.rate)}</b></div>`).join('')}`);break
  case 'export':exportForm();break
  case 'download':download(el);break
  case 'print':window.print();break
 }
})
window.addEventListener('beforeprint',()=>{
 const sheets=$('sheets19')
 if(sheets&&modal.open)document.body.append(sheets)
})
window.addEventListener('afterprint',()=>{
 const sheets=$('sheets19')
 if(sheets&&modal.open)modal.append(sheets)
 else if(sheets)sheets.remove()
})
modal.addEventListener('close',()=>{if(!modal.open){modal.replaceChildren();modal.className=''}})
window.addEventListener('pageshow',e=>{if(e.persisted)load()})
window.addEventListener('storage',e=>{
 if(demo||!(e.key===null||(teacher?e.key===C.key:['dse-math-study-v1','wongsir.math.p2.v1',E.key].includes(e.key))))return
 if(modal.open)modal.close()
 load()
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&today!==R.day())load()})
load()
})()
