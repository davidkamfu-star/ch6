'use strict';
(()=>{
const D=Daily,X=Diagnosis,R=MathRecords,map=D.index(rows7,topics7),$=id=>document.getElementById(id),args=new URLSearchParams(location.search)
let en=+(args.get('lang')==='en'||(!args.has('lang')&&savedLang()==='en')),demo=args.get('demo')==='1'
function savedLang(){try{return localStorage.getItem('hub.lang')}catch{return''}}
let scope=[1,2].includes(+args.get('paper'))?+args.get('paper'):0,days=[7,30].includes(+args.get('days'))?+args.get('days'):0
let view=['topics','trends','errors'].includes(args.get('view'))?args.get('view'):'topics',mode='all',picked=null,metric='now',limit=7,reason='all',data,raw,run,grades,fail,timeout
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pct=(s,m)=>m?Math.round(100*s/m)+'%':'—',rate=x=>pct(x.score,x.max),first=x=>pct(x.initial,x.n),duration=v=>!v?'—':Math.floor(v/60)+':'+String(v%60).padStart(2,'0')
const name=k=>topics7[k][en],ref=q=>paper(q.p)+' · '+q.year+' Q'+q.n,paper=p=>t('卷'+['','一','二'][p],'Paper '+p)
const label=i=>X.groups[i][en],longLabel=i=>t(['數與應用','代數','函數、圖像與坐標','幾何與量度','三角學','統計與概率'],['Numbers & applications','Algebra','Functions & coordinates','Geometry & measures','Trigonometry','Statistics & probability'])[i]
const link=(url,body,cl='',attrs='')=>`<a href="${esc(url)}" class="${cl}" ${attrs}>${body}</a>`,b=(cmd,body,cl='',attrs='')=>`<button type="button" data-cmd="${esc(cmd)}" class="${cl}" ${attrs}>${body}</button>`
const soft=(cmd,txt,img)=>b(cmd,(img?icon(img,18):'')+txt,'soft8'),pressed=x=>'aria-pressed="'+!!x+'"'
const tabs=(options,v,prefix)=>`<div class="switch">${options.map(([val,str])=>b(prefix+':'+val,str,'',pressed(val===v))).join('')}</div>`
const selector=(cmd,lab,options,v)=>`<select data-choice="${cmd}" aria-label="${lab}">${options.map(([val,str])=>`<option value="${esc(val)}" ${''+val===''+v?'selected':''}>${esc(str)}</option>`).join('')}</select>`
const progress=()=> 'progress.html?lang='+L(),home=()=> './?lang='+L()
const measure=x=>metric==='now'?rate(x):first(x)
const percent=x=>metric==='now'?x.rate:x.n?x.initial/x.n:null
const monthDay=d=>R.date(d).slice(5).replace('-','/')
const reasons=()=>R.reasons[en], bandLabel=i=>t(['基礎','進階','挑戰'],['Foundation','Core','Challenge'])[i]
const drill=(id,p)=>D.url(id,L())+'&test='+p.uid
const qlink=(q,mode='')=>D.url(q.id,L())+mode+'&diagnosis=1'

function notify(v){$('toast').textContent=v;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',3200)}
function load(){
 fail=false
 try{raw=demo?X.example(map):R.snapshot(map)}catch{raw={attempts:[]};fail=true}
 data=X.dataset(map,raw,R.day(),scope,days)
 if(picked===null)picked=data.active
 run=demo?null:X.activeRun()
 if(run&&!run.ids.every(k=>map.has(k)))run=null
 grades=run?D.graded(run):new Map()
}
function stateurl(){
 const p=new URLSearchParams({lang:L()});if(demo)p.set('demo','1');if(scope)p.set('paper',scope);if(days)p.set('days',days);if(view!=='topics')p.set('view',view)
 history.replaceState(null,'','?'+p)
}
function heading(){
 document.documentElement.lang=t('zh-Hant-HK','en');const title=t('學習診斷中心','Diagnostic Centre')
 document.title=title+' · DSE Maths Hub'
 const nav=phone=>[[home(),t('首頁','Home'),'Home'],[home()+'&panel=practice',t('練習','Practice'),'PenLine'],['geometry/index.html?lang='+L(),phone?t('3D 幾何','3D Lab'):t('3D 研習室','3D Lab'),'Cube'],['',phone?t('診斷','Insights'):t('學習診斷','Diagnostics'),'ScanSearch'],['mistakes.html?lang='+L()+(demo?'&demo=1':''),t('錯題簿','Mistakes'),'BookMarked'],[progress(),phone?t('紀錄','Progress'):t('學習紀錄','Progress'),'ChartNoAxesColumn']].filter((x,i)=>!phone||i!==4).map(([url,v,i])=>link(url||'#centre',(phone?icon(i):'')+v,url?'':'current',url?'':'aria-current="page"')).join('')
 $('top').innerHTML=link(home(),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+nav(false)+'</nav><div class="toptools">'+b('lang',icon('Globe',18)+t('EN','繁中'),'lang')+b('help',icon('CircleHelp'),'square','aria-label="'+t('計算方法','How scores work')+'"')+'</div>'
 $('dock').innerHTML=nav(true)
 $('heading').innerHTML=`<h1>${title}</h1><div class="act8">${soft('demo',demo?t('返回我的紀錄','My results'):t('查看示例','See example'),demo?'History':'Eye')}${b('print',icon('Printer',18)+'<span>'+t('列印報告','Print report')+'</span>','soft8 print8','aria-label="'+t('列印報告','Print report')+'"')}</div>`
 $('selection').innerHTML=tabs([[0,t('兩卷','Both')],[1,paper(1)],[2,paper(2)]],scope,'scope')+selector('days',t('統計時段','Date range'),[[0,t('所有紀錄','All time')],[30,t('近 30 天','Last 30 days')],[7,t('近 7 天','Last 7 days')]],days)
 $('status8').innerHTML=demo?`<div class="demo">${icon('Eye',19)}${t('示例報告 · 虛構成績不會加入個人紀錄。','Sample marks only. Your record stays unchanged.')}${b('demo',t('退出示例','Exit example'))}</div>`:fail?`<p class="demo">${t('暫時無法讀取紀錄。請檢查瀏覽器儲存權限，已有紀錄維持不變。','Check your browser storage. No records were changed.')}</p>`:''
 $('foot').innerHTML=`<span>${icon('History',17)}${t('香港時間 · 紀錄只儲存在此瀏覽器','Hong Kong time · Saved in this browser')}</span><div>${link(progress(),t('學習紀錄及備份','Progress & backup'))}${b('help',t('計算方法','Scoring guide'))}</div>`
}
function radar(){
 const v=data.axes,cx=210,cy=144,rr=97
 const coord=(k,r)=>[cx+Math.sin(k*Math.PI/3)*r,cy-Math.cos(k*Math.PI/3)*r].map(t=>+t.toFixed(2))
 const points=f=>v.map((x,i)=>coord(i,rr*f(x)).join(',')).join(' ')
 const entire=v.every(x=>x.n)
 let g=`<svg viewBox="0 0 420 288" class="web" aria-hidden="true"><defs><linearGradient id="hue" x2=".7" y2="1"><stop stop-color="#62fff4" stop-opacity=".63"/><stop offset="1" stop-color="#639eff" stop-opacity=".52"/></linearGradient></defs>`
 g+=[1,.75,.5,.25].map(n=>`<polygon points="${points(()=>n)}" stroke="#99c6ff" stroke-opacity=".52" stroke-width="1" fill="#c1e4ff" fill-opacity=".04"/>`).join('')
 g+=v.map((x,i)=>`<line x1="${cx}" y1="${cy}" x2="${coord(i,rr)[0]}" y2="${coord(i,rr)[1]}" stroke="#c3dbff" stroke-opacity=".46" stroke-dasharray="4 4"/>`).join('')
 if(entire)g+=`<polygon points="${points(percent)}" fill="url(#hue)" stroke="#82fff6" stroke-linejoin="round" stroke-width="2.7"/>`
 for(const [i,x] of v.entries()){
  const [ex,ey]=coord(i,rr),[x1,y1]=coord(i,rr*(percent(x)||0))
  if(x.n)g+=`<line x1="210" y1="144" x2="${x1}" y2="${y1}" stroke="#77eceb" opacity=".73" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="${i===picked?6:4.3}" fill="${i===picked?'#ffdb59':'#d9ffff'}" stroke="#083e91" stroke-width="2"/>`
  else g+=`<circle cx="${ex}" cy="${ey}" r="5" stroke="#c6e2ff" stroke-width="2" fill="#194390"/>`
 }
 if(!data.n)g+='<circle cx="210" cy="144" r="22" fill="#1548b4" stroke="#bce3ff"/><path d="M199 144h22m-11-11v22" stroke="#e9f4ff" stroke-width="2" />'
 g+='</svg>'
 const positions=[[50,4],[85.5,30],[85.5,70],[50,96],[14.5,70],[14.5,30]]
 const btns=v.map((x,i)=>b('axis:'+i,`<span>${label(i)}</span><strong>${measure(x)}</strong>`,'point','style="left:'+positions[i][0]+'%;top:'+positions[i][1]+'%" '+pressed(picked===i)+' aria-label="'+longLabel(i)+' '+(x.n?measure(x):t('資料不足','No data'))+'"')).join('')
 $('radar').innerHTML=`<div class="split"><h2>${t('能力雷達圖','Skills radar')}</h2>${b('metric',icon('RefreshCw',15)+(metric==='now'?t('最近得分率','Latest score'):t('首次答對率','First try')),'scale')}</div><div class="chart8">${g}${btns}</div><p>${t('點選範疇查看細節','Select an area to explore')}　·　${entire?t('外圈代表 100%','Outer ring = 100%'):t('— 資料不足','— No data')}</p>`
}
function recommendation(){
 const s=data.axes[picked],u=data.priority.find(x=>x.axis===picked),next=run?.ids.find(id=>!grades.has(id))
 let title='',body='',actions='',sub='',extra=''
 const newRun=b('quick',icon('Play',16)+t('開始 6 題短測','Start 6 MCQs'),'blue')
 const classified=!!s.n
 if(!classified){
  title=!data.n?t('先了解自己的起點','Find your starting point'):longLabel(picked)
  body=!data.n?t('每個範疇一題，完成後可在雷達圖查看初步表現。','Try one question per area to get a first reading of your skills.'):t('此範疇尚未有已評分題目。','No graded questions in this area yet.')
  if(scope||days)body=t('所選範圍未有這個範疇的紀錄。','No results for this area in the selected range.')
  sub= !data.n&&!scope?t('卷二選擇題 · 約 12 分鐘','Paper 2 · About 12 minutes'):t('現有 ','Available · ')+s.pool.length+t(' 題',' questions')
 }else{
  title=longLabel(picked)
  const strong=s.wrong.length===0
  body=u?t('優先重溫「'+name(u.name)+'」，'+u.n+' 題中有 '+u.wrong.length+' 題未獲滿分。','Review '+name(u.name)+'. You lost marks on '+u.wrong.length+' of '+u.n+' questions.'):s.n<3?t('先多做不同題目，才有足夠資料判斷弱項。','Try more distinct questions before drawing conclusions.'):strong?t('最近每題均得滿分，可嘗試其他未做課題。','All latest attempts earned full marks. Try a new topic.'):t('先重做失分題，檢查哪一步需要改善。','Retry a missed question and check the step that cost marks.')
  sub=metric==='first'?`<div class="focusScore"><strong>${first(s)}</strong><span>${t('首次答對 '+s.initial+' / '+s.n+' 題',s.initial+' / '+s.n+' correct on first try')}</span></div>`:`<div class="focusScore"><strong>${rate(s)}</strong><span>${s.score} / ${s.max} ${t('分','marks')}　·　${s.n}${t(' 題',s.n===1?' question':' questions')}</span></div>`
 }
 if(!demo){
  const areaAction=soft('area:'+picked,t('練習此範疇','Practise area'),'PenLine')
  if(!data.n)actions=(!scope?newRun:b('area:'+picked,t('練習','Practise ')+label(picked),'blue'))+(scope||days?soft('clear',t('所有紀錄','All results')):soft('area:'+picked,label(picked)+' '+t('練習','practice')))
  else actions=(u?b('topic:'+u.name,t('查看弱項','Review topic')+icon('ChevronRight',17),'blue'):b('area:'+picked,t('練習此範疇','Practise area')+icon('ChevronRight',17),'blue'))+(!next&&scope!==1?soft('quick',t('6 題短測','6 MCQs'),'PenLine'):'')
  if(next)actions=link(drill(next,run),icon('Play',17)+t('繼續練習','Resume')+' '+grades.size+' / '+run.ids.length,'blue')+soft('run',t('查看題單','View set'),'ClipboardList')+(data.n?areaAction:'')
  else if(run)extra=b('run',icon('CircleCheck',18)+t('上次題單已完成，查看結果','Last set complete · See results'),'textbtn')
 }else actions=b('axisTopics',t('查看範疇課題','Explore topics')+icon('ChevronRight',17),'blue')+soft('trends',t('查看趨勢','See trends'),'ChartNoAxesColumn')
 actions+=link('smart.html?lang='+L()+'&area='+picked+'&paper='+scope+(demo?'&demo=1':''),icon('WandSparkles',17)+t('智能練習','Smart practice'),'soft8')
 const n=data.axes.filter(x=>x.n>0).length
 $('plan8').innerHTML=`<div class="split"><div class="eyebrow">${icon('ScanSearch',19)}${u?t('優先重溫','Priority review'):classified?t('範疇分析','Area summary'):t('診斷練習','Quick check')}</div>${b('help',icon('CircleHelp',18),'square','aria-label="'+t('評分說明','Scoring guide')+'"')}</div>
 <h2>${esc(title)}</h2>${classified?sub:''}<p>${esc(body)}</p>
 ${classified?'':'<strong class="est">'+sub+'</strong>'}<div class="act8">${actions}</div>${extra}
 <div class="coverage"><div>${t('已作答範疇','Areas attempted')}<b>${n} / 6</b></div><div class="steps8">${data.axes.map(x=>'<i class="'+(x.n?'on':'')+'"></i>').join('')}</div></div>`
}
function metrics(){
 const v=data
 $('metrics8').innerHTML=[[t('已評題目','Graded'),v.n,'FileCheck2','topics'],[t('首次答對率','First try'),first(v),'CheckCheck','topics'],[t('最近得分率','Latest score'),rate(v),'ChartNoAxesColumn','trends'],[t('平均每題','Avg. time'),duration(v.avg),'Clock3','trends'],[t('重複失分','Repeat misses'),v.repeated.length,'RotateCcw','errors']].map(([label,num,i,tab],j)=>b('stat:'+j,icon(i,22)+'<span><strong>'+num+'</strong>'+label+'</span>','stat s'+j)).join('')
}

const bar=(v,cl='')=>`<div class="track8 ${cl}"><i style="width:${Math.max(0,Math.min(100,100*(v||0)))}%"></i></div>`
function table(print=false){
 const pr=data.priority.filter(x=>print||mode==='all'||mode==='seen'||mode==='weak'||mode==='axis'&&x.axis===picked).slice(0,3)
 const arr=data.topics.filter(x=>print?x.n:mode==='all'||mode==='new'&&!x.n||mode==='weak'&&x.priority||mode==='seen'&&x.n||mode==='axis'&&x.axis===picked)
 arr.sort((a,b)=>Number(b.priority)-Number(a.priority)||Number(!!b.n)-Number(!!a.n)||(a.rate??2)-(b.rate??2)||b.n-a.n)
 const chips=pr.map(x=>b('topic:'+x.name,esc(name(x.name))+' · '+rate(x)+icon('ChevronRight',15),'priority')).join('')
 const countNew=data.topics.filter(x=>!x.n).length
 const filters=[['all',t('全部課題','All topics')+' · '+data.topics.length],['axis',longLabel(picked)],['weak',t('優先重溫','Priority')+' · '+data.priority.length],['seen',t('已作答','Attempted')+' · '+(data.topics.length-countNew)],['new',t('未作答','Unattempted')+' · '+countNew]]
 const controls=selector('mode',t('課題篩選','Topic filter'),filters,mode)
 const label=t('課題掌握情況','Topic performance')
 const body=arr.slice(0,print?999:limit).map(x=>{
  let paperId=x.pool[0].p
  const inner=`<span class="topicName"><i class="p8 p${paperId}">${paper(paperId)}</i><span>${esc(name(x.name))}<small>${x.n?(x.n+t(' 題 · ',' graded · ')+x.score+' / '+x.max+t(' 分',' marks')):t('未作答','Unattempted')}</small></span></span>
  <span class="metricCell"><em>${t('首次答對','First try')}</em>${first(x)}</span><span class="metricCell"><em>${t('最近全對','Latest full')}</em>${pct(x.full,x.n)}</span><span class="metricCell barCell"><em>${t('得分率','Score')}</em>${bar(x.rate,x.priority?'amber':'')}<b>${rate(x)}</b></span>${icon('ChevronRight',18)}`
  return b('topic:'+x.name,inner,'topicrow')
 }).join('')
 return `<section class="paper section8"><div class="boxHead"><h2>${label}</h2>${print?'':controls}</div>
 ${pr.length?'<div class="priorityList"><b>'+t('優先重溫','Start with')+'</b>'+chips+'</div>':'<p class="fine">'+t('同一課題做滿 3 道不同題目，當中至少 2 題最近失分，才列為優先重溫。','Priority review needs at least three different questions and two latest results below full marks.')+'</p>'}
 ${body?`<div class="topicrow colhead"><span>${t('課題','Topic')}</span><span>${t('首次答對率','First try')}</span><span>${t('最近全對率','Latest full marks')}</span><span>${t('最近得分率','Latest score')}</span></div>${body}`:'<p class="empty8">'+t('所選範圍沒有符合條件的課題。','No topics in this filter.')+'</p>'}
 ${!print&&arr.length>limit?b('more',t('顯示更多','Show more')+' · '+limit+' / '+arr.length+icon('ChevronDown',17),'textbtn more8'):''}</section>`
}
function trends(){
 const bars=data.periods.map((x,i)=>b('period:'+i,`<strong>${rate(x)}</strong><span class="colbar"><i style="height:${100*(x.rate??0)}%"></i></span><small>${monthDay(x.start)}</small>`,'col8',`aria-label="${monthDay(x.start)} – ${monthDay(x.to)}, ${rate(x)}"`)).join('')
 const bands=data.bands.map((x,i)=>b('band:'+i,`<span>${bandLabel(i)}<small>${scope!==2?['A1','A2','B'][i]:''}${scope?'':' · '}${scope!==1?['Q1–10','Q11–30','Q31–45'][i]:''}</small></span><span>${bar(x.rate)}<small>${x.n+t(' 題',' graded')} · ${duration(x.avg)}</small></span><b>${rate(x)}</b>`,'band8')).join('')
 return `<div class="split8"><section class="paper section8"><div class="boxHead"><h2>${t('近期得分率','Recent scores')}</h2><small>${t('按香港日期','Hong Kong time')}</small></div>
 <div class="cols8">${bars}</div><p class="fine">${t('橫軸為每段首日，點選看題目。','Select a start date to see questions. ')}${days===0?t(' 只顯示近 28 天，每段 7 天。','Last 28 days, grouped by 7 days.'):days===30?t('每段 5 天。','Groups of 5 days.'):t('每日一欄。','One bar per day.')}</p></section>
 <section class="paper section8"><div class="boxHead"><h2>${t('難度與用時','Difficulty & time')}</h2>${b('timed',t('逐題用時','View times'),'textbtn')}</div>
 ${bands}<p class="fine">${t('按分部及題號估算難度。平均用時只計有記錄的最近作答，共 '+data.nTime+' 題（分︰秒）。','Bands use paper sections and question numbers. Average based on '+data.nTime+' latest attempts with timing (min:sec).')}</p></section></div>`
}
function errors(print=false){
 const errors=data.errors,why=reasons(),missed=data.repeated
 const list=errors.filter(r=>print||reason==='all'||(reason==='repeat'?missed.includes(r):reason==='open'?r.last.score<r.q.max:reason==='blank'?r.miss.reason==null:r.miss.reason===+reason))
 const hist=why.concat(t('未分類','Unclassified')).map((v,i)=>({v,i,n:errors.filter(x=>(x.miss.reason??why.length)===i).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n)
 const opts=[['all',t('曾經失分','All misses')+' · '+errors.length],['open',t('尚未改正','Still missed')+' · '+data.wrong.length],['repeat',t('重複失分','Repeated')+' · '+missed.length],...hist.map(x=>[x.i===why.length?'blank':String(x.i),x.v+' · '+x.n])]
 return `<div class="split8"><section class="paper section8"><div class="boxHead"><h2>${t('失分原因','Error types')}</h2>${b('help',icon('CircleHelp',18),'square','aria-label="'+t('分類方法','How to classify')+'"')}</div>
 ${link('mistakes.html?lang='+L()+(demo?'&demo=1':''),icon('BookMarked',16)+t('智能錯題簿','Mistake notebook'),'textbtn')}
 <p class="fine">${t('按每題最近失分的一次統計。可點選原因篩選，或打開題目自行確認。','One latest miss per question. Select a bar to filter or open a question to confirm its cause.')}</p>
 ${hist.map(x=>b('reason:'+(x.i===why.length?'blank':x.i),'<span>'+x.v+'</span>'+bar(x.n/errors.length,'amber')+'<b>'+x.n+'</b>','hist8')).join('')||'<p class="empty8">'+t('暫無失分紀錄。','No missed questions here.')+'</p>'}
 </section><section class="paper section8"><div class="boxHead"><h2>${t('逐題跟進','Review errors')}</h2>${print?'':selector('reason',t('篩選失分題','Filter errors'),opts,reason)}</div>
 ${list.slice(0,print?list.length:limit).map(r=>b('miss:'+r.q.id,`<span><small>${ref(r.q)} · ${r.errors+t(' 次失分',' misses')}</small>${esc(r.q.name[en])}<small>${why[r.miss.reason]||t('未分類','Unclassified')} · ${r.last.score===r.q.max?t('已改正','Corrected'):t('待重做','Retry')}</small></span>${icon('ChevronRight',18)}`,'errorrow')).join('')||'<p class="empty8">'+t('這個篩選沒有題目。','No matches for this filter.')+'</p>'}
 ${list.length>limit&&!print?b('more',t('顯示更多','Show more'),'textbtn more8'):''}</section></div>`
}
function report(){
 const tabs8=[['topics',t('課題分析','Topics'),'Layers'],['trends',t('趨勢與難度','Trends'),'ChartNoAxesColumn'],['errors',t('失分分析','Errors'),'BookMarked']]
 $('tabs8').innerHTML=tabs8.map(([key,s,i])=>b('view:'+key,icon(i,18)+s,'',pressed(view===key))).join('')
 $('report').innerHTML=view==='topics'?table():view==='trends'?trends():errors()
}
function pop(title,body,wide=false){
 const m=$('modal')
 m.classList.toggle('wide',wide);$('panel').innerHTML=`<div class="split"><h2 id="modalTitle">${esc(title)}</h2>${b('close',icon('X',20),'square','aria-label="'+t('關閉','Close')+'"')}</div>${body}`
 if(!m.open)m.showModal()
 m.scrollTop=0
}
function mini(x){
 return `<div class="mini8">${[[t('已評題目','Graded'),x.n],[t('首次答對','First try'),first(x)],[t('得分率','Score'),rate(x)],[t('每題平均','Avg. time'),duration(x.avg)]].map(([l,v])=>'<span><b>'+v+'</b>'+l+'</span>').join('')}</div>`
}
let openItems=[]
function rows(list){
 openItems=list
 return list.map(r=>b('inspect:'+r.q.id,`<span><small>${ref(r.q)}　·　${monthDay(R.day(r.last.at))}</small>${esc(r.q.name[en])}<small>${t('首次','First')} ${r.first.score}/${r.q.max}　→　${t('最近','Latest')} ${r.last.score}/${r.q.max}</small></span><b>${duration(r.last.seconds)}</b>${icon('ChevronRight',17)}`,'errorrow'+(r.last.score<r.q.max?' lost':''))).join('')||'<p class="empty8">'+t('未有已評分的題目。','No graded questions yet.')+'</p>'
}
function inspect(r){
 selectedMiss=r
 const q=r.q,key=q.year+'-'+String(q.n).padStart(2,'0'),hasGeo=BANK.some(x=>x.key===key&&x.paper===q.p)
 let opts=reasons().map((lab,i)=>[i,lab]);if(q.p===2||r.miss?.reason==null)opts.unshift(['',t('未分類','Unclassified')])
 const control=!r.miss?'':`<div class="edit8"><strong>${t('最近失分原因','Latest error type')} · ${R.date(R.day(r.miss.at))}</strong>
 ${demo?'<p>'+esc(reasons()[r.miss.reason]||t('未分類','Unclassified'))+'</p>':selector('cause',t('確認失分原因','Confirm cause'),opts,r.miss.reason??'')+b('confirm:'+q.id,t('儲存分類','Save reason'),'blue')}
 <p id="advice8">${esc(R.advice[en][r.miss.reason]||t('按實際情況選擇失分原因。','Choose the reason that fits your work.'))}</p></div>`
 const buttons=demo?'<p class="demo">'+t('示例不會寫入紀錄。','Example data is read-only.')+'</p>':`<div class="act8">${link(qlink(q,'&review=1'),icon('RotateCcw',16)+t('重做此題','Retry'),'blue')}${link(qlink(q,'&mode=learn'),t('查看解法','See solution'),'soft8')}${hasGeo?link('geometry/classroom.html?lang='+L()+'&q='+key,icon('Cube',17)+t('3D 解說','3D lesson'),'soft8'):''}</div>`
 pop(ref(q),`<h3>${esc(q.name[en])}</h3><p>${esc(q.labels[en])}</p>${control}${buttons}
 <div class="history8">${r.history.slice().reverse().map(x=>`<div><span>${new Date(x.at+28800000).toISOString().slice(0,16).replace('T',' ')}</span><b>${x.score} / ${q.max}</b><span>${duration(x.seconds)}</span></div>`).join('')}</div>`)
}
function topic(k){
 const topic=data.topics.find(x=>String(x.name)===k);if(!topic)return
 const q=topic.pool[0],available=Math.min(3,topic.pool.length)
 let tools=demo?'<p class="demo">'+t('示例只供查看，請回到個人紀錄開始練習。','Exit the example to practise using your record.')+'</p>':`<div class="act8">${b('train:'+k,icon('Play',16)+t('練習 '+available+' 題','Practise · '+available),'blue')}${q.p===1?link('revision/index.html?lang='+L()+'#'+k,t('課題筆記','Topic notes'),'soft8'):''}</div>`
 tools+=link('smart.html?lang='+L()+'&topic='+encodeURIComponent(k)+(demo?'&demo=1':''),icon('WandSparkles',17)+t('按此課題組卷','Build a topic set'),'textbtn')
 pop(name(k),`<p>${paper(q.p)} · ${longLabel(topic.axis)}</p>${mini(topic)}${tools}${rows(topic.items)}`,true)
}
function runPanel(){
 if(!run)return
 const done=grades.size===run.ids.length
 let earned=0,max=0
 for(let [id,x] of grades){earned+=x.score;max+=map.get(id).max}
 pop(done?t('練習結果','Set results'):t('診斷題單','Diagnostic set'),`<p>${grades.size} / ${run.ids.length} ${t('已完成','complete')} · ${max?earned+' / '+max+t(' 分',' marks'):t('未有分數','No marks yet')}</p>
 ${run.ids.map(k=>{
  let q=map.get(k),r=grades.get(k)
  return link(drill(k,run),'<span><small>'+ref(q)+' · '+label(X.axis(q.topic))+'</small>'+esc(q.name[en])+'</span><b>'+(r?r.score+' / '+q.max:icon('Play',16))+'</b>','errorrow')
 }).join('')}<div class="act8">${done?b('close',t('查看分析','View analysis'),'blue'):link(drill(run.ids.find(k=>!grades.has(k)),run),t('繼續作答','Continue'),'blue')}</div>`)
}
let selectedMiss,queue
function propose(kind,key){
 if(demo)return
 const ids=X.choose(map,raw.attempts,kind==='quick'?6:3,kind==='train'?key:null,kind==='area'?+key:null,scope)
 if(!ids.length)return
 queue={ids,kind}
 const items=ids.map(k=>map.get(k)),unfinished=run&&grades.size<run.ids.length
 const minutes=items.reduce((n,q)=>n+q.cost,0)
 pop(kind==='quick'?t('6 題診斷短測','6-question check'):t('針對練習','Targeted practice'),`<p>${t('預計 '+minutes+' 分鐘。每題提交或自評後計入學習紀錄。','About '+minutes+' minutes. Submissions and self-marks count towards your record.')}</p>
 ${unfinished?'<p class="demo">'+t('開始新題單將取代未完成的診斷題單，保留已儲存的成績。','A new set replaces the unfinished check. Your saved scores remain.')+'</p>':''}
 <ol class="prep8">${items.map(q=>'<li><b>'+esc(q.name[en])+'</b><small>'+ref(q)+' · '+longLabel(X.axis(q.topic))+'</small></li>').join('')}</ol>
 <div class="act8">${b('start',icon('Play',16)+t('開始作答','Start now'),'blue')}${unfinished?soft('run',t('繼續原題單','Resume previous')):soft('close',t('取消','Cancel'))}</div>`)
}

function help(){
 const items=t([
 ['紀錄範圍','以香港日期篩選已提交的卷二答案及卷一自評。每題只計範圍內最近一次，漏答而交卷計零分。首答則追溯這批題目最早的已存紀錄。'],
 ['得分率與答對率','得分率為總得分除以總滿分。卷一可得部分分數，只有滿分才算答對。答對率按題數計。重做後仍可比較首答。'],
 ['雷達圖','依題庫主課題分六組。切換最近得分率或首次答對率。六組均有作答才連成面積。少於三題僅屬初步結果，「—」代表沒有可用紀錄。'],
 ['弱項及重複失分','每個課題須有三題已評，至少兩題最近失分才列為優先重溫。重複失分指同題期內至少兩次失分，且最近仍未滿分。'],
 ['難度與計時','卷一按 A1、A2、B，卷二按 Q1–10、11–30、31–45 粗分三組，並非官方等級。用時只計有正數秒數的最近作答，缺失資料不當作零秒。'],
 ['題單與私隱','短測獨立於每日題單，已提交的同題成績會同步。紀錄儲存在本瀏覽器，請在「學習紀錄」備份。示例為虛構紀錄。']
 ],[
 ['Records','Use Hong Kong dates. Only submitted MCQs and self-marked long questions count. A submitted blank earns zero. Each question uses its latest result in the period. First try looks back to the earliest saved attempt at those questions.'],
 ['Score and accuracy','Score equals marks earned divided by possible marks. A full-mark answer counts as correct for accuracy. Partial marks still count towards the score.'],
 ['Skills radar','Each question belongs to one main topic. Switch between first try and latest score. The chart joins all six areas only when each has a record. Fewer than three questions give an early indication only. A dash means no data.'],
 ['Priority review','A topic needs three different graded questions and at least two latest misses. A repeat miss means two or more misses in the period with the latest still below full marks.'],
 ['Difficulty and timing','Paper 1 sections A1, A2, B and Paper 2 numbers 1–10, 11–30, 31–45 are rough bands, not official grades. Averages use positive times on latest attempts only.'],
 ['Practice and privacy','The test is independent of the daily plan. Submitted marks for shared questions count in both. Records stay in this browser. Back up under Progress. Examples use fictional data.']
 ])
 pop(t('計算方法','Scoring guide'),items.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join(''),true)
}
function render(){
 load();stateurl();heading();radar();recommendation();metrics();report()
}
function viewTab(k,jump=false){
 view=k;limit=7;stateurl();report()
 if(jump)$('tabs8').scrollIntoView({block:'start'})
}
function changeFilter(){mode=reason='all';picked=null;limit=7;render()}
function remember(){try{localStorage.setItem('hub.lang',L())}catch{}}
document.addEventListener('click',e=>{
 if(e.target===$('modal'))return $('modal').close()
 const node=e.target.closest('[data-cmd]');if(!node)return
 const [key,v]=node.dataset.cmd.split(':')
 const focus=()=>document.querySelector('[data-cmd="'+node.dataset.cmd+'"]')?.focus({preventScroll:true})
 if(key==='lang'){en=1-en;remember();render();focus()}
 else if(key==='demo'){demo=!demo;view='topics';scope=days=0;metric='now';changeFilter();window.scrollTo(0,0)}
 else if(key==='print')window.print()
 else if(key==='help')help()
 else if(key==='clear'){days=scope=0;changeFilter()}
 else if(key==='scope'){scope=+v;changeFilter();focus()}
 else if(key==='axis'){picked=+v;mode='axis';radar();recommendation();viewTab('topics');focus()}
 else if(key==='metric'){metric=metric==='now'?'first':'now';radar();recommendation();focus()}
 else if(key==='trends')viewTab('trends',true)
 else if(key==='axisTopics'){mode='axis';viewTab('topics',true)}
 else if(key==='view'){viewTab(v);focus()}
 else if(key==='stat'){
  if(+v===3)return pop(t('逐題用時','Question times'),rows(data.items.slice().sort((a,b)=>(b.last.seconds||0)-(a.last.seconds||0))),true)
  if(+v===1||+v===2){metric=+v===1?'first':'now';radar();recommendation()}
  if(+v===4)reason='repeat';else mode='seen'
  viewTab(+v===4?'errors':+v===2?'trends':'topics',true)
 }
 else if(key==='more'){limit+=12;report()}
 else if(key==='topic')topic(v)
 else if(key==='inspect'||key==='miss'){const r=(key==='inspect'?openItems:data.items).find(r=>r.q.id===v);if(r)inspect(r)}
 else if(key==='run')runPanel()
 else if(key==='close')$('modal').close()
 else if(key==='reason'){reason=reason===v?'all':v;limit=7;report();if(innerWidth<790)$('report').lastElementChild.lastElementChild.scrollIntoView({block:'start'})}
 else if(key==='period'||key==='band'){
  const x=(key==='period'?data.periods:data.bands)[+v]
  pop(key==='period'?R.date(x.start)+' – '+R.date(x.to):bandLabel(+v),mini(x)+rows(x.items),true)
 }
 else if(key==='timed')pop(t('逐題用時','Question times'),rows(data.items.slice().sort((a,b)=>(b.last.seconds||0)-(a.last.seconds||0))),true)
 else if(['quick','area','train'].includes(key))propose(key,v)
 else if(key==='start'&&queue&&!demo){
  const p=X.start(queue.ids,queue.kind)
  if(p){location.href=drill(p.ids[0],p)}else{pop(t('無法儲存','Storage unavailable'),'<p>'+t('請啟用瀏覽器本機儲存，或直接進入練習。','Enable local storage or practise without a diagnostic set.')+'</p>'+link(D.url(queue.ids[0],L()),t('開啟首題','First question'),'textbtn'))}
 }
 else if(key==='confirm'&&!demo){
  const r=selectedMiss,val=$('panel').querySelector('select').value
  try{
   if(!r?.miss||r.q.id!==v||(!val&&r.q.p===1))throw Error()
   R.setReason(r.miss,val===''?null:+val,map)
   $('modal').close();reason='all';render();notify(t('已更新失分原因','Reason saved'))
  }catch{notify(t('未能儲存，請重新整理。','Could not save. Reload and try again.'));$('modal').close()}
 }
})
document.addEventListener('change',e=>{
 const k=e.target.dataset.choice,v=e.target.value
 if(k==='days'){days=+v;changeFilter()}
 if(k==='mode'||k==='reason'){if(k==='mode')mode=v;else reason=v;limit=7;report()}
 if(k==='cause')$('advice8').textContent=R.advice[en][v]||t('可稍後補上分類。','You can classify it later.')
 if(k!=='cause'&&k)document.querySelector('[data-choice="'+k+'"]')?.focus({preventScroll:true})
})
window.addEventListener('beforeprint',()=>{ $('printMore').innerHTML='<p>'+[scope?paper(scope):t('兩卷','Both papers'),days?t('近 '+days+' 天','Last '+days+' days'):t('所有紀錄','All time'),R.date(data.today)].join(' · ')+'</p>'+table(true)+trends()+errors(true) })
window.addEventListener('afterprint',()=>{$('printMore').innerHTML=''})
window.addEventListener('pageshow',e=>{if(e.persisted)render()})
window.addEventListener('storage',e=>{if(e.key!=='hub.lang'&&!$('modal').open)render()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('modal').open)render()})
render()
if(!demo&&run&&args.get('result')===run.uid)runPanel()
})();
