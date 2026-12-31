'use strict';
(()=>{
const S=Smart,D=Daily,R=MathRecords,X=Diagnosis,$=k=>document.getElementById(k),params=new URLSearchParams(location.search)
let en=+(params.get('lang')==='en'||(!params.has('lang')&&document.documentElement.lang==='en')),demo=params.get('demo')==='1'
if(!params.has('lang'))try{en=+(localStorage.getItem('hub.lang')==='en')}catch{}
let cfg=S.config(Object.fromEntries(params)),seed=Number(params.get('seed'))>>>0,state,active,plan,canSave=true
let building=demo||['area','topic','paper','mode','count','new'].some(k=>params.has(k))
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,v,cls='',other='')=>`<a href="${esc(url)}" class="${cls}" ${other}>${v}</a>`
const btn=(id,v,cls='',a='')=>`<button type="button" data-do="${id}" class="${cls}" ${a}>${v}</button>`
const diag=()=> 'diagnosis.html?lang='+L()+(demo?'&demo=1':''),progress=()=> 'progress.html?lang='+L(),home=()=> './?lang='+L()
const modes=()=>t(['自動調節','基礎鞏固','進階挑戰','錯題重測'],['Adaptive','Foundation','Challenge','Retest'])
const band=n=>t(['基礎','進階','挑戰'],['Foundation','Core','Challenge'])[n]
const paper=n=>t(['兩卷','卷一','卷二'],['Both','Paper 1','Paper 2'])[n]
const topicName=q=>q.labels[en],ref=q=>paper(q.p)+' · '+q.year+' Q'+q.n
const qty=n=>n+t(' 題',n===1?' question':' questions'),minutes=n=>n+t(' 分鐘',' min'),pts=n=>n+t(' 分',n===1?' mark':' marks')
const why=k=>({due:t('到期重測','Due'),weak:t('弱項鞏固','Priority'),again:t('重溫','Revision'),saved:t('收藏','Saved'),new:t('新題','New')})[k]||''
const date=d=>R.date(d).slice(5).replace('-','/'),when=d=>d<=state.today?t('今日','Today'):d===state.today+1?t('明日','Tomorrow'):date(d)
const split=(h,a='')=>`<div class="line"><h2>${h}</h2>${a}</div>`
function pop(h,body){
 $('panel').innerHTML=split(h,btn('close',icon('X'),'square','aria-label="'+t('關閉','Close')+'"'))+body
 $('panel').querySelector('h2').id='modalTitle';$('modal').showModal()
}
const warn=()=>{$('alert').hidden=false;$('alert').textContent=t('無法讀寫此瀏覽器的學習紀錄。請檢查儲存空間及權限，再重新整理。','Could not access progress. Check browser storage and permissions, then reload.')}
function header(){
 const title=t('智能練習','Smart practice')
 document.documentElement.lang=t('zh-Hant-HK','en');document.title=title+' · DSE Maths Hub'
 const nav=phone=>[[home(),t('首頁','Home'),'Home'],['#smart',phone?t('智能練習','Smart'):title,'WandSparkles'],['geometry/index.html?lang='+L(),phone?t('3D 幾何','3D Lab'):t('3D 研習室','3D Lab'),'Cube'],[diag(),phone?t('診斷','Insights'):t('學習診斷','Diagnostics'),'ScanSearch'],['mistakes.html?lang='+L()+(demo?'&demo=1':''),t('錯題簿','Mistakes'),'BookMarked'],[progress(),phone?t('紀錄','Progress'):t('學習紀錄','Progress'),'ChartNoAxesColumn']].filter((x,i)=>!phone||i!==4).map(([url,v,i])=>link(url,(phone?icon(i):'')+v,i==='WandSparkles'?'current':'',i==='WandSparkles'?'aria-current="page"':'')).join('')
 $('top').innerHTML=link(home(),'<b>Σ</b><span>DSE Maths <em>Hub</em></span>','brand')+'<nav>'+nav(false)+'</nav><div class="toptools">'+btn('lang',icon('Globe',18)+t('EN','繁中'),'lang')+btn('help',icon('CircleHelp'),'square','aria-label="'+t('如何選題','Selection rules')+'"')+'</div>'
 $('dock').innerHTML=nav(true)
 $('head').innerHTML='<h1>'+title+'</h1><div>'+link(diag(),icon('ScanSearch',18)+t('學習診斷','Diagnostics'),'quiet')+(demo?'':link('smart.html?lang='+L()+'&demo=1',icon('Eye',18)+t('示例','Example'),'quiet'))+'</div>'
 $('example').innerHTML=demo?`<div>${t('示例使用虛構紀錄，調整設定不會影響你的題單。','Sample results only. Changes here do not affect your set.')}${link('smart.html?lang='+L(),t('退出示例','Exit example'))}</div>`:''
 $('foot').innerHTML=`<span>${icon('History',17)}${t('香港時間 · 紀錄只儲存在此瀏覽器','Hong Kong time · Saved in this browser')}</span>${btn('help',t('如何選題及重測','How selection & retests work'),'textbtn')}`
}
function hero(){
 const r=S.result(plan),qs=plan.ids.map(id=>S.map.get(id)),n=qs.length,c=plan.c,remain=S.left(plan),done=!building&&!remain.length
 const target=c.topic?topics7[c.topic][en]:c.area?X.groups[+c.area][en]:''
 const focus=qs.find(q=>state.weak.has(q.topic)&&plan.why[q.id]==='weak')
 const due=qs.filter(q=>plan.why[q.id]==='due').length
 const total=qs.reduce((a,q)=>a+q.max,0),mins=qs.reduce((a,q)=>a+q.cost,0)
 const title=done?t('完成本組練習','Set complete'):!n?t('暫無合適題目','No questions available'):target||(!building?t('繼續本組練習','Resume this set'):c.mode==='due'?t('重測到期錯題','Revisit missed questions'):c.mode==='base'?t('打穩基礎','Build your foundation'):c.mode==='stretch'?t('挑戰進階題','Take on a challenge'):focus?t('加強'+topicName(focus), 'Focus on '+topicName(focus)):due?t('先重測，再練新題','Retest and practise'):t('從 '+qty(n)+'開始','Start with '+qty(n)))
 let note=done?t(qty(r.full)+'取得滿分。'+(r.full<n?'失分題會按作答日期安排重測。':'可挑戰其他課題。'),r.full+' of '+n+' at full marks. '+(r.full<n?'Missed questions follow the retest schedule.':'Try a new topic next.')):!n?t('可調整課題或轉用其他模式。未到期的錯題會留待重測。','Try another topic or mode. Scheduled questions are held until due.'):!building?t('本組以首次提交的分數計算，重做會另存至學習紀錄。','Your first mark here counts for this set. Retries update your progress separately.'):due?t('先重做 '+qty(due)+'到期錯題'+(n>due?'，再按所選範圍練習。':'。'),'Start with '+due+' due '+(due===1?'retest.':'retests.')):focus?t('此課題最近有 '+qty(state.topics.get(focus.topic).wrong.length)+'失分，已加入同課題練習。','Recent misses in this topic put it on your review list.'):c.mode==='auto'?t('答題後，系統會按表現調整未做題目的難度。','Your answers guide the difficulty of upcoming questions.'):t('優先選取所選難度的未做題目，題數不足時會加入其他難度。','New questions at your target level come first. Other levels may fill gaps.')
 const main=demo?link('smart.html?lang='+L()+'&'+new URLSearchParams(c),t('用我的紀錄組卷','Use my results'),'gold'):building?btn('start',icon('Play',17)+t('開始練習','Start practice'),'gold',!n||!canSave?'disabled':''):done?btn('build',icon('RefreshCw',17)+t('再組一份','New set'),'gold'):link(S.url(plan,remain[0],L()),icon('Play',17)+t('繼續練習','Continue'),'gold')
 const more=building?btn('edit',icon('SlidersHorizontal',17)+t('設定','Settings'),'ghost edit9'):done?link(diag(),t('查看分析','See analysis'),'ghost'):btn('build',t('另組題單','New set'),'ghost')
 const roll=building?[qty(n),pts(total),t('約 ','~')+minutes(mins)]:[r.n+' / '+n+t(' 題',' done'),r.score+' / '+pts(r.max),r.max?Math.round(r.score/r.max*100)+'%':'—']
 $('intro').innerHTML=`<div class="plane"></div><img alt="" src="stack9.svg"><div class="copy9">
 <div class="eyeline">${icon('WandSparkles',18)}${S.map.has(plan.source)?t('補底練習','Skill drills'):modes()[S.modes.indexOf(c.mode)]}<i></i>${building?t('題單預覽','Set preview'):done?t('成績','Results'):t('進行中','In progress')}</div>
 <h2>${esc(title)}</h2><p>${esc(note)}</p></div>
 <div class="facts" aria-live="polite">${roll.join('<i></i>')}</div>
 <div class="buttons9">${main}${more}${building&&!demo&&active?btn('resume',t('返回原題單','My set'),'ghost'):''}</div>`
}
function controls(){
 if(!building){
  const r=S.result(plan),n=plan.ids.length,done=n===r.n
  const lost=plan.ids.filter(id=>plan.results[id]?.score<S.map.get(id).max)
  const upcoming=lost.map(id=>state.byId.get(id)?.due).filter(Number.isInteger).sort((a,b)=>a-b)
  $('custom').innerHTML=split(t('本組進度','Set progress'),'<strong>'+r.n+' / '+n+'</strong>')+
  '<div class="segments">'+plan.ids.map(id=>'<i class="'+(!plan.results[id]?'':lost.includes(id)?'miss9':'ok9')+'"></i>').join('')+'</div>'+
  `<div class="totals9"><div><b>${r.full}</b>${t('滿分','Full marks')}</div><div><b>${lost.length}</b>${t('失分','Missed')}</div><div><b>${n-r.n}</b>${t('未作答','To do')}</div></div>
  <p class="memo9">${plan.c.mode==='auto'?t('已調整 '+plan.changes+' 次難度。','Difficulty changes · '+plan.changes+'. '):''}${upcoming.length?t('下次重測日期為 '+R.date(upcoming[0])+'。','Next retest due '+R.date(upcoming[0])+'.'):done?t('按題單查看每題的解答。','Select a question to review its solution.'):t('可隨時離開，稍後在此繼續。','You can return to this set at any time.')}</p>
  ${link('mistakes.html?lang='+L()+(S.map.has(plan.source)?'&item='+plan.source:''),icon('BookMarked',17)+(S.map.has(plan.source)?t('返回原題筆記','Original correction'):t('查看智能錯題簿','Mistake notebook')),'textbtn')}`
  return
 }
 const select=(key,title,list)=>`<label>${title}<select data-field="${key}">${list.map(([k,v])=>`<option value="${k}" ${String(cfg[key])===String(k)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
 let topics=[['',t('全部課題','All topics')]]
 for(const x of state.topics.values()){
  const q=x.pool[0]
  if(S.inScope(q,{...cfg,topic:''}))topics.push([q.topic,paper(q.p)+' · '+(q.p===1?q.id.split('-')[0]+' · ':'')+topicName(q)])
 }
 $('custom').innerHTML=split(t('練習設定','Settings'),btn('reset',icon('RotateCcw',16)+t('重設','Reset'),'textbtn'))+
 `<div class="modes9">${S.modes.map((k,i)=>btn('mode-'+k,icon(['WandSparkles','Layers','ChartNoAxesColumn','RotateCcw'][i],18)+modes()[i],'','aria-pressed="'+(cfg.mode===k)+'"')).join('')}</div>
 <div class="filters9">${select('paper',t('試卷','Paper'),[0,1,2].map(i=>[i,paper(i)]))}${select('count',t('題數上限','Set size'),S.counts.map(n=>[n,qty(n)]))}
 ${select('area',t('範疇','Area'),[['',t('全部範疇','All areas')],...X.groups.map((g,i)=>[i,g[en]])])}${select('topic',t('課題','Topic'),topics)}</div>
 <div class="mobileStart">${demo?link('smart.html?lang='+L()+'&'+new URLSearchParams(cfg),t('用我的紀錄組卷','Use my results'),'blue'):btn('start',t('開始練習','Start practice')+' · '+qty(plan.ids.length),'blue',plan.ids.length&&canSave?'':'disabled')}</div>`
}

function questions(){
 const qs=plan.ids.map(id=>S.map.get(id)),c=plan.c
 const rows=qs.map((q,i)=>{
  const r=plan.results[q.id],why9=plan.why[q.id],key=t('第 '+(i+1)+' 題','Question '+(i+1))
  let status=r?r.score+' / '+q.max:why(why9),cl=r?r.score===q.max?'ok':'miss':why9==='due'?'miss':why9==='weak'?'weak':''
  const inside=`<b class="num9">${i+1}</b><span class="description9"><small>${ref(q)} · ${band(q.band)} · ${pts(q.max)}</small><strong>${esc(q.name[en])}</strong><span>${esc(topicName(q))}</span></span><span class="tag9 ${cl}">${status}</span>`
  return building?btn('detail-'+i,inside,'item9','title="'+key+'"'):link(S.url(plan,q.id,L()),inside,'item9')
 }).join('')
 const n=qs.length,meta=building&&n<c.count?t('符合條件的題目只有 '+qty(n)+'。','Only '+qty(n)+' available for these filters.'):building?t('點選題目查看選題原因。','Select a question to see why it was chosen.'):t('點選題目即可作答或查看解答。','Open a question to practise or review.')
 $('lineup').innerHTML=split(t('我的題單','Your set')+' <small>· '+n+'</small>',building?btn('shuffle',icon('RefreshCw',16)+t('換一組','Shuffle'),'textbtn',n?'':'disabled'):btn('build',t('另組題單','New set'),'textbtn'))+
 `<p class="meta9">${meta}</p>${n?'<div class="bars9">'+[0,1,2].map(i=>[i,qs.filter(q=>q.band===i).length]).filter(x=>x[1]).map(([i,n])=>'<span><b class="dot9 d'+i+'"></b>'+band(i)+' '+n+'</span>').join('')+'</div>':''}${rows||'<p class="none9">'+t('目前沒有題目。請放寬範圍，或選擇其他模式。','No matches. Widen the filters or change mode.')+'</p>'}`
}
function agenda(){
 const entries=state.pending,days=[...new Set(entries.map(x=>Math.max(state.today,x.due)))].slice(0,4)
 $('spaced').innerHTML=split(t('錯題重測','Retests'),icon('CalendarDays',22))+
 `<p class="meta9">${t('所有課題 · 香港時間','All topics · Hong Kong time')}</p>
 <div class="dates9">${days.map(d=>{
  const list=entries.filter(x=>Math.max(state.today,x.due)===d),first=list[0].q
  return `<div><strong>${when(d)}</strong><span>${esc(topicName(first))}${list.length>1?t('等',' + '+(list.length-1)):''}</span><b>${qty(list.length)}</b></div>`
 }).join('')||'<p>'+t('暫無待重測的題目。首次失分後，翌日會安排重測。','No pending retests. Your first retest is due the day after losing marks.')+'</p>'}</div>
 <div class="interval9">${[1,3,7,14].map(k=>'<span>+'+k+t(' 天','d')+'</span>').join('<i></i>')}</div>
 <p class="meta9">${t('到期取得滿分後，下一次間隔會延長。再次失分則從翌日重新開始。','Full marks when due extend the interval. Losing marks restarts it at one day.')}</p>
 ${state.due.length?btn('due',icon('RotateCcw',16)+t('重測到期題目','Build due set')+' · '+state.due.length,'textbtn'):demo?'':link(progress()+'#retest',t('查看重測紀錄','View retest history'),'textbtn')}`
}
function draw(){
 active=demo?null:S.read()
 if(!active)building=true
 try{state=S.context(demo?X.example(S.map):R.snapshot(S.map))}catch{state=S.context({attempts:[]});canSave=false;warn()}
 plan=building?S.make(state,cfg,seed):active
 header();hero();controls();questions();agenda()
 const search=new URLSearchParams({lang:L()})
 if(demo)search.set('demo','1')
 if(building){if(seed)search.set('seed',String(seed));for(const [k,v] of Object.entries(cfg))if(v!=='')search.set(k,v);if(active)search.set('new','1')}
 history.replaceState(null,'','?'+search)
}
const up=()=>window.scrollTo({top:0,behavior:'instant'})
function start(){
 if(!building||!plan.ids.length||demo||!canSave)return
 const prev=S.read()
 if((prev?.uid||'')!==(active?.uid||'')){draw();return}
 const a=S.start(plan)
 if(!a){warn();up();return}
 building=false
 history.replaceState(null,'','?lang='+L())
 location.assign(S.url(a,a.ids[0],L()))
}
function help(){
 pop(t('如何選題','Selection rules'),`<p>${t('自動調節會預留約三分之一題量給到期重測，其餘按全部紀錄選取弱項及新題。每個課題最少要做過 3 題不同試題，且至少 2 題最近未取滿分，才列入優先重溫。','Adaptive mode reserves about a third of your set for due retests, then uses all your results to choose priority topics and new questions. A topic needs at least 3 distinct questions with 2 or more below full marks.')}</p>
 <p>${t('按所選範圍最近 6 題的平均得分率起步。少於 3 題時參考首頁目標。連續兩題滿分會升一級，失分會降一級。有合適新題才會換題，已開啟的題目和到期重測會保留。','The last six distinct results in scope set the initial level. With fewer than three, the home goal guides it. Two consecutive full marks raise the target, a miss lowers it. Only unopened questions with a suitable replacement can change. Due retests stay in place.')}</p>
 <p>${t('基礎及挑戰模式會優先選取相應程度的新題。卷一按 A1、A2、B，卷二按第 1–10、11–30、31–45 題粗略分級，實際難度因題而異。','Foundation and Challenge favour new items at that level. Paper 1 uses A1, A2 and B. Paper 2 uses Q1–10, 11–30 and 31–45. These are estimates, not official difficulty ratings.')}</p>
 <p>${t('重測模式只選已到期題目。卷一按評卷參考自評，卷二即時批改。本組分數以首次提交為準，重做會更新診斷及重測安排。','Retest mode includes only due items. Self-mark Paper 1 and get instant checks for Paper 2. The first submission counts for this set. Retries update diagnostics and scheduling.')}</p>`)
}
function detail(i){
 const id=plan.ids[i],q=S.map.get(id),x=state.byId.get(id),info=state.topics.get(q.topic),cause=x?.error?.reason
 const note=({new:t('此題尚未作答，可測試你對這個課題的掌握。','A new question to check this skill.'),saved:t('來自你的收藏，尚未作答。','A new question from your bookmarks.'),again:t('你已完成這題，可重溫解法。','You have tried this question. Revisit the method.'),weak:t('此課題已做 '+qty(info.n)+'，其中 '+qty(info.wrong.length)+'最近失分。','Recent marks fell short on '+info.wrong.length+' of '+info.n+' questions in this topic.'),due:t('此題已到重測日期。先獨立再做一次。','This question is due. Try it again on your own.')})[plan.why[id]]
 pop(ref(q),`<h3>${esc(q.name[en])}</h3><p>${esc(topicName(q))} · ${band(q.band)} · ${pts(q.max)} · ${minutes(q.cost)}</p><p>${note}</p>${Number.isInteger(cause)?'<p>'+esc(R.advice[en][cause]||'')+'</p>':''}<div class="buttons9">${demo?'':btn('go-'+i,t('由這題開始','Start here'),'blue')}${btn('close',t('返回題單','Back to set'),'quiet')}</div>`)
}
function launch(i){
 if(demo||!building||!plan.ids[i]||!canSave)return
 if(i>0){plan={...plan,ids:plan.ids.slice()};plan.ids.unshift(...plan.ids.splice(i,1))}
 if(active&&S.left(active).length){
  pop(t('替換未完成題單？','Replace unfinished set?'),`<p>${t('原題單將被取代，未提交的草稿會一併移除。已評分的作答紀錄會保留。','The previous set and its unsubmitted drafts will be replaced. Your graded attempts will remain.')}</p><div class="buttons9">${btn('replace',t('替換並開始','Replace and start'),'blue')+btn('cancel',t('取消','Cancel'),'quiet')}</div>`)
 }else start()
}
document.addEventListener('change',e=>{
 let k=e.target.dataset.field
 if(!k)return
 cfg=S.config({...cfg,[k]:e.target.value})
 draw();document.querySelector('[data-field="'+k+'"]').focus({preventScroll:true})
})
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]')
 if(!el){if(e.target===$('modal'))$('modal').close();return}
 let [k,v]=el.dataset.do.split('-')
 if($('modal').open)$('modal').close()
 if(k==='help')return help()
 if(k==='detail')return detail(+v)
 if(k==='go'||k==='start')return launch(+(v||0))
 if(k==='replace')return start()
 if(k==='close')return
 if(k==='edit')return $('custom').scrollIntoView({block:'start'})
 if(k==='lang'){en=1-en;if(!demo)try{localStorage.setItem('hub.lang',L())}catch{}}
 if(k==='mode')cfg.mode=v
 if(k==='reset'){cfg=S.config();seed=0}
 if(k==='build'){cfg=S.config(S.map.has(active.source)?{mode:'base',topic:active.ids.map(id=>S.map.get(id)).find(q=>q.p===2)?.topic??S.map.get(active.source).topic,count:3}:active.c);building=true;seed=active.seed+1}
 if(k==='resume')building=false
 if(k==='due'){cfg=S.config({mode:'due',count:20});building=true}
 const last=plan.ids.join('|')
 if(k==='shuffle')seed=(seed+1)>>>0
 draw()
 if(k==='shuffle'){
  $('toast').textContent=last===plan.ids.join('|')?t('已選取最符合條件的題目。','These questions best fit your settings.'):t('已更新題單','Set refreshed')
  clearTimeout(window.notice9);window.notice9=setTimeout(()=>$('toast').textContent='',2300)
 }
 if(['resume','build','due'].includes(k))up()
 else document.querySelector('[data-do="'+el.dataset.do+'"]')?.focus({preventScroll:true})
})
window.addEventListener('pageshow',e=>{if(e.persisted)draw()})
window.addEventListener('storage',e=>{if(!demo&&e.key===S.key){$('modal').close();draw()}})
draw()
})()
