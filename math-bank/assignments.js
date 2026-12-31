'use strict'
;(()=>{
 const C=Class16,H=Assign17,R=MathRecords,X=Diagnosis,M=C.M,params=new URLSearchParams(location.search),demo=params.get('demo')==='1'
 const $=id=>document.getElementById(id),main=$('centre'),dlg=$('pop17'),key=demo?C.demoKey:C.key
 let en=Number(params.get('lang')==='en'),today=R.day(),store,db,group='',all=[],shown=[],day=null,scope='week',week=0,filter='all',timer
 const t=(z,e)=>en?e:z,L=()=>t('zh','en'),title=()=>t('智能功課管理中心','Homework centre'),suffix=()=>'?lang='+L()+(demo?'&demo=1':'')
 const es=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const i=(k,s=18)=>k?icon(k,s):''
 const b=(op,label,img='',cl='soft',attr='')=>`<button type="button" class="${cl}" data-act="${op}" ${attr}>${i(img)}${es(label)}</button>`
 const a=(url,label,img='',cl='soft')=>`<a href="${es(url)}" class="${cl}">${i(img)}${es(label)}</a>`
 const select=(id,label,arr,val)=>`<label>${label}<select id="${id}">${arr.map(([k,text])=>`<option value="${es(k)}" ${String(val)===String(k)?'selected':''}>${es(text)}</option>`).join('')}</select></label>`
 const groupLink=()=>'classroom.html'+suffix(),worksheet=ids=>'teacher.html?lang='+L()+'#set='+ids.join(',')
 const url=j=>new URL(groupLink()+'#work='+C.pack(j),location.href).href
 const pct=x=>x==null?'—':Math.round(x*100)+'%',axis=k=>k<0?t('綜合練習','Mixed practice'):X.groups[k][en]
 const name=x=>H.label(x,en)
 const modes=()=>({shared:t('全班同卷','Same set'),tier:t('按程度分層','By level'),personal:t('個人弱項','Personalised'),repair:t('補底練習','Follow-up'),single:t('個別功課','Individual')})
 const date=(d,year=false)=>new Date(d*864e5).toLocaleDateString(t('zh-HK','en-GB'),{day:'numeric',month:'short',year:year?'numeric':undefined,timeZone:'UTC'})
 const lead=d=>d===today?t('今天','Today'):d===today+1?t('明天','Tomorrow'):date(d)
 const monday=d=>d-((d+3)%7)
 const start=()=>monday(today)+7*week
 const bar=(rate,cls='')=>`<div class="meter ${cls}"><i style="width:${100*(rate||0)}%"></i></div>`
 const tone=x=>x.late?'bad':x.complete===x.n?'ok':x.end===today?'now':''
 const tag=x=>x.late?t('逾期 '+x.late+' 人',x.late+' overdue'):x.complete===x.n?t('全部完成','Complete'):x.end===today?t('今日到期','Due today'):t('進行中','Open')
 const find=id=>all.find(x=>x.id===id)
 const feedback=(s,fail=false)=>{
  const el=$('live17');(dlg.open?dlg:document.body).append(el);el.textContent=s;el.className=fail?'error':''
  clearTimeout(timer);timer=setTimeout(()=>el.textContent='',4200)
 }
 function pop(text,html,wide=false){
  const msg=$('live17');document.body.append(msg);msg.textContent=''
  dlg.className=wide?'wide':''
  dlg.innerHTML=`<div class="line cap"><h2 id="heading17">${es(text)}</h2>${b('close','','X','square','aria-label="'+t('關閉','Close')+'"')}</div>${html}`
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 function save(data){
  try{db=C.save(store,key,data);return true}
  catch(e){feedback(e.message==='stale'?t('另一視窗已更新，請重新載入後再試。','Another tab updated the class. Reload before saving.'):t('未能儲存，請檢查欄位及本機空間。','Check the form and browser storage.'),true);return false}
 }
 function top(){
  document.title=title()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant-HK','en')
  $('top').innerHTML=`<a class="brand" href="./?lang=${L()}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${a('./?lang='+L(),t('首頁','Home'),'','')}${a(groupLink(),t('教師管理中心','Classes'),'','')}${a('assignments.html'+suffix(),t('功課中心','Homework'),'','current')}${a('teacher.html?lang='+L(),t('組卷及 PDF','Worksheets'),'','')}</nav><div class="toptools">${b('lang',t('EN','繁中'),'Globe','lang')}${b('help','','CircleHelp','square','aria-label="'+t('使用說明','Guide')+'"')}</div>`
 }
 const toggle=()=>a('?lang='+L()+(demo?'':'&demo=1'),demo?t('我的功課中心','My workspace'):t('試用示例','Try demo'),demo?'FolderOpen':'Play','link')
 const members=()=>db.people.map((s,idx)=>({s,idx})).filter(x=>!group||x.s.group===group)
 function draw(){
  top()
  const groups=[...new Set(db.people.map(s=>s.group))]
  if(!groups.includes(group))group=groups[0]||''
  all=H.batches(db,group,today)
  const begin=start(),end=begin+6
  const range=scope==='all'?all:all.filter(x=>x.end>=begin&&x.end<=end)
  const rows=range.flatMap(x=>x.rows),stats=H.stats(rows),r=pct(stats.rate)
  const head=`<div class="line intro"><div><div class="eyebrow">${i('GraduationCap')}${demo?t('示例班級 · 模擬數據','Demo class · Sample data'):t('教師工作區 · 儲存於此瀏覽器','Teacher workspace · Local only')}</div><h1>${title()}</h1></div><div class="acts">${toggle()}${groups.length?b('new',t('新增功課','New assignment'),'Plus','primary'):a(groupLink(),t('新增學生','Add students'),'Plus','primary')}</div></div>`
  if(!groups.length){main.innerHTML=head+`<section class="card empty">${i('ClipboardList',44)}<h2>${t('先建立班級名單','Start with a class list')}</h2><p>${t('從教師管理中心加入學生和目標等級，就能一次編排全班功課。','Add students and target levels in Classes, then create assignments for the whole class.')}</p><div class="acts">${a(groupLink(),t('建立班級','Set up a class'),'GraduationCap','primary')}${toggle()}</div></section>`+guide();return}
  const kpis=[[stats.complete,t('已完成人次','Finished'),'CircleCheck','ok'],[stats.n-stats.complete-stats.late,t('進行中人次','In progress'),'Clock3',''],[stats.late,t('逾期人次','Overdue'),'History','bad']]
  const ring=`<div class="ring"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="48" stroke="#ffffff36"/><circle cx="56" cy="56" r="48" pathLength="100" stroke="#ffda75" stroke-dasharray="${(stats.rate||0)*100} 100" transform="rotate(-90 56 56)"/></svg><strong>${r}</strong></div>`
  const statuses=[['all',t('全部','All')],['open',t('進行中','Open')],['late',t('已逾期','Overdue')],['done',t('已完成','Done')]]
  const filtered=range.filter(x=>day===null||x.end===day)
  shown=filtered.filter(x=>({all:true,late:x.late>0,open:x.complete<x.n&&!x.late,done:x.complete===x.n})[filter])
    .sort((a,b)=>Number(a.complete===a.n)-Number(b.complete===b.n)||a.end-b.end||b.n-a.n)
  main.innerHTML=head+`<div class="line controls"><div class="acts">${select('class17',t('班級','Class'),groups.map(g=>[g,g]),group)}<small>${members().length}${t(' 名學生',' students')}</small>${a(groupLink(),t('管理班級','Manage class'),'','link')}</div><div class="seg">${['week','all'].map((k,n)=>b('scope:'+k,n?t('全部日期','All dates'):t('按週查看','Weekly'),'','','aria-pressed="'+(scope===k)+'"')).join('')}</div></div>
  <section class="hero">${ring}<div class="heroText"><small>${scope==='all'?t('全部功課','All dates'):date(begin)+' – '+date(end)}</small><h2>${t('功課完成率','Completion')}</h2><span>${stats.complete} / ${stats.n}${t(' 人次',' submissions')}</span></div><div class="kpis">${kpis.map(([v,l,img,cl])=>`<div class="${cl}">${i(img,20)}<strong>${v}</strong><span>${l}</span></div>`).join('')}</div></section>
  ${scope==='week'?calendar(begin,range):''}
  <div class="layout"><section class="card list"><div class="line"><h2>${day===null?t('功課列表','Assignments'):date(day)} <span class="badge">${shown.length}</span></h2>${day!==null?b('day:all',t('顯示全週','Whole week'),'X','link'):''}</div>
  <div class="tabs">${statuses.map(([k,label])=>b('filter:'+k,label,'','','aria-pressed="'+(filter===k)+'"')).join('')}</div>
  ${shown.length?shown.map(card).join(''):`<div class="empty">${i('CalendarDays',32)}<p>${t('沒有符合條件的功課。','No matching assignments.')}</p>${b('clear',t('顯示全部功課','Show all assignments'),'List')}</div>`}</section>
  <aside>${follow(rows,range)}${levels(rows)}</aside></div>
  <div class="line foot"><p>${t('每名學生每份功課計一次。完成率、跟進及分層統計按所選週或全部日期計算。','Each assignment counts once per student. Summary, follow-up and levels use the selected week or all dates.')}</p>${b('help',t('說明','Guide'),'CircleHelp','link')}</div>`
  $('class17').onchange=e=>{group=e.target.value;day=null;filter='all';draw()}
 }
 function calendar(begin,range){
  const weekdays=t(['一','二','三','四','五','六','日'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])
  return `<section class="card cal17"><div class="line"><h2>${i('CalendarDays',20)} ${t('功課日曆','Due dates')} <small>${date(begin)} – ${date(begin+6)}</small></h2><div class="acts">${b('prev','','ChevronLeft','square','aria-label="'+t('上一週','Previous week')+'"')}${b('today',t('本週','Today'),'','soft')}${b('next','','ChevronRight','square','aria-label="'+t('下一週','Next week')+'"')}</div></div>
  <div class="week">${weekdays.map((label,k)=>{
   const d=begin+k,items=range.filter(x=>x.end===d),n=items.length,late=items.some(x=>x.late)
   return `<button data-act="day:${d}" class="${d===today?'today':''} ${late?'lateDay':''}" aria-pressed="${day===d}" aria-label="${date(d,true)} · ${n}${t(' 份功課',' assignments')}"><span>${d===today?t('今天','Today'):label}</span><strong>${Number(R.date(d).slice(-2))}</strong><small>${n?i('ClipboardList',13)+n+t(' 份',''):'–'}</small></button>`
  }).join('')}</div></section>`
 }
 function card(x){
  const sizes=x.rows.map(r=>r.j.ids.length),min=Math.min(...sizes),max=Math.max(...sizes)
  return `<button class="batch" data-act="detail:${x.id}"><span class="symbol ${tone(x)}">${i(({repair:'RotateCcw',shared:'FileText',personal:'WandSparkles',tier:'Layers',single:'PenLine'})[x.mode],22)}</span><span class="desc"><strong>${es(name(x))}</strong><small>${modes()[x.mode]} · ${x.n}${t(' 人',' students')} · ${min===max?min:min+'–'+max}${t(' 題',' Qs')}</small></span><span class="progress"><span>${x.complete}/${x.n} <b>${pct(x.rate)}</b></span>${bar(x.rate)}</span><span class="due"><b class="chip ${tone(x)}">${tag(x)}</b><small>${lead(x.end)}</small></span>${i('ChevronRight')}</button>`
 }
 function follow(rows,range){
  const targets=range.filter(x=>x.need).sort((a,b)=>b.need-a.need)
  const counts=new Map()
  for(const r of rows)for(const id of r.errors){
   const k=X.axis(M.get(id).topic)
   counts.set(k,(counts.get(k)||0)+1)
  }
  const worst=[...counts].sort((a,b)=>b[1]-a[1])[0]
  return `<section class="card follow"><h2>${i('WandSparkles',21)} ${t('補底建議','Targeted practice')}</h2>${worst?`<div class="tip"><strong>${axis(worst[0])}</strong><p>${worst[1]}${t(' 題次失分，建議優先重溫。',' missed or partial answers. Review this area first.')}</p></div>
  ${targets.slice(0,3).map(x=>`<div class="line"><div><b>${es(name(x))}</b><small>${x.need}${t(' 人有失分題',' students with errors')}</small></div>${b('repair:'+x.id,t('補底','Review'),'','soft')}</div>`).join('')}`:'<p>'+t('有失分紀錄後，這裏會建議重做題和同類練習。','Import results with errors to generate retries and related practice.')+'</p>'}</section>`
 }
 function levels(rows){
  return `<section class="card levels"><h2>${t('各程度完成率','Completion by level')}</h2>${Daily.targets.map((l,k)=>{
   const m=H.stats(rows.filter(x=>(x.j.level??x.s.level)===k))
   return `<div class="level"><div class="line"><b>Level ${l}</b><span>${m.complete}/${m.n}　<strong>${pct(m.rate)}</strong></span></div>${bar(m.rate)}</div>`
  }).join('')}</section>`
 }
 function guide(){
  return `<div class="guide"><h3>${t('建立與派發','Set and distribute')}</h3><p>${t('選班級，勾選全班或部分學生。可用同卷、按目標等級分層，或依個人弱項出題。分層難度依卷一分部、卷二題號估算，題量不足會選鄰近程度。','Choose everyone or selected students. Use one set, group by target level or personalise. Level estimates use Paper 1 sections and Paper 2 question numbers, with nearby levels as needed.')}</p>
  <p>${t('儲存後按題單複製連結，或匯出功課 PDF。連結只含題號及日期。請自行把連結傳給學生。','Save to copy links for each set or open a worksheet PDF. Links contain dates and questions only. Share the link with your students. No messages are sent automatically.')}</p>
  <h3>${t('收集與分析','Review returns')}</h3><p>${t('學生儲存作答並匯出本次功課後，教師在對應學生旁匯入 JSON。每題有派發後的紀錄即算做過，只有全份做完才算完成。重複題目可同時計入多份功課。分數取最後一次，準時與否按首次完成日期計算，以香港日期為準。','Students save answers and export this homework. Import each JSON beside its student. Completion requires every question attempted after issue. One attempt can count for overlapping sets. Scores use the latest attempt. Timeliness uses first completion in Hong Kong time.')}</p>
  <h3>${t('補底及資料保存','Follow-up and storage')}</h3><p>${t('按「補底」自動為有失分的學生安排重做及同課題或同範疇練習。請確認題單才儲存。資料保存在此瀏覽器，請在教師管理中心定期備份。示例只在本分頁暫存。','Follow-up uses missed questions and related topics. Review before saving. Back up your local data from Classes. The demo uses separate tab storage.')}</p></div>`
 }


 const ref=q=>t('卷'+(q.p===1?'一':'二'),'P'+q.p)+' · '+q.year+' Q'+q.n
 function questions(ids,target=null){
  return `<div class="questions">${ids.map(id=>{const q=M.get(id);return `<div><b>${ref(q)}</b><span>${es(q.name[en])}${target!==null&&q.band>target?'<em>'+t('進階題','Stretch')+'</em>':''}</span><small>${q.max}${t(' 分',' pts')}</small></div>`}).join('')}</div>`
 }
 function create(source=null){
  const candidates=source?source.rows.filter(r=>r.errors.length):members()
  if(!candidates.length)return
  let seed=0,plans=[],cfg
  const label=source?t('補底 · ','Follow-up · ')+name(source):''
  pop(source?t('編排補底練習','Create follow-up'):t('新增功課','New assignment'),`<form id="make17">
  <label>${t('功課名稱','Assignment title')}<input id="label17" maxlength="52" placeholder="${t('留空按範疇命名','Leave blank to use the topic')}" value="${es(label.slice(0,52))}"></label>
  <div class="pair">${source?'':select('mode17',t('派發方式','Question sets'),Object.entries(modes()).slice(0,3),'tier')}
  <label>${t('截止日','Due date')}<input required id="due17" type="date" min="${R.date(today)}" max="${R.date(today+365)}" value="${R.date(day!==null&&day>=today?day:today+(source?3:7))}"></label>
  ${source?'':select('area17',t('範疇','Area'),[-1,0,1,2,3,4,5].map(k=>[k,axis(k)]),-1)+select('paper17',t('試卷','Paper'),[[0,t('混合','Mixed')],[1,t('卷一','Paper 1')],[2,t('卷二','Paper 2')]],0)}
  ${select('size17',t('每人最多題數','Questions per student'),[3,5,8,10,15,20].map(n=>[n,n]),source?3:5)}</div>
  <div><div class="line"><h3>${es(group)} · ${t('選擇學生','Recipients')}</h3>${b('choose',t('取消全選','Clear all'),'','link','id="choose17"')}</div>
  <div id="members17">${candidates.map(({s,idx})=>`<label><input type="checkbox" value="${idx}" checked><span>${es(s.name)}<small>Level ${Daily.targets[s.level]}</small></span></label>`).join('')}</div></div>
  <div><div class="line"><h3>${t('題單預覽','Preview sets')}</h3>${b('again',t('重新選題','Reshuffle'),'RefreshCw','link','id="again17"')}</div><p id="explain17"></p><div id="preview17"></div></div>
  <div class="line sticky"><b id="count17"></b><button type="submit" id="save17" class="primary">${i('Save')}${t('確認建立','Create sets')}</button></div></form>`,true)
  const inputs=()=>[...$('members17').querySelectorAll('input')]
  function update(){
   const ids=inputs().filter(x=>x.checked).map(x=>+x.value)
   cfg={mode:source?'repair':$('mode17').value,axis:source?-1:+$('area17').value,paper:source?0:+$('paper17').value,n:+$('size17').value}
   plans=H.plan(db,ids,cfg,today,seed,source)
   const parts=new Map()
   for(const p of plans){
    const k=p.ids.join(',')
    if(!parts.has(k))parts.set(k,[])
    parts.get(k).push(p)
   }
   $('choose17').textContent=ids.length===candidates.length?t('取消全選','Clear all'):t('全選','Select all')
   $('count17').textContent=ids.length+t(' 人 · ',' students · ')+parts.size+t(' 款題單',' sets')
   $('save17').disabled=!ids.length||plans.some(p=>!p.ids.length)
   $('explain17').textContent=({repair:t('先重做失分題，再練習同課題或同範疇的新題。','Retry missed items and practise related questions.'),shared:t('所有人使用同一份題單，可共用一條連結。','One set and one link for all recipients.'),tier:t('按目標等級選題。題量不足時補入鄰近程度的題目，較高程度會標示「進階題」。','Nearby levels fill gaps. Stretch marks questions above the target band.'),personal:t('優先重測和個人弱項，再加入未做題目。','Prioritises retests and weak topics, then new questions.')})[cfg.mode]
   $('preview17').innerHTML=[...parts.values()].map(set=>{
    const task=set[0],ids=task.ids
    const title=cfg.mode==='tier'?[...new Set(set.map(x=>'Level '+Daily.targets[x.level]))].join(' · '):cfg.mode==='shared'?t('全班同卷','Shared set'):db.people[task.idx].name
    const stretch=cfg.mode==='tier'?ids.filter(id=>M.get(id).band>task.level).length:0
    return `<details><summary>${es(title)} · ${set.length}${t(' 人',' students')}${stretch?'<em>'+stretch+t(' 題進階',' stretch')+'</em>':''}<small>${ids.length}${t(' 題 · ',' Qs · ')}${C.total(ids,id=>M.get(id).cost)}${t(' 分鐘',' min')}</small></summary><p>${es(set.map(x=>db.people[x.idx].name).join(' · '))}</p>${questions(ids,cfg.mode==='tier'?task.level:null)}</details>`
   }).join('')
  }
  $('make17').onchange=e=>{if(!['label17','due17'].includes(e.target.id))update()}
  $('again17').onclick=()=>{seed++;update()}
  $('choose17').onclick=()=>{const on=inputs().some(x=>!x.checked);inputs().forEach(x=>x.checked=on);update()}
  $('make17').onsubmit=e=>{
   e.preventDefault()
   if(!plans.length)return
   const at=Date.now(),end=Date.parse($('due17').value)/864e5
   let next
   try{next=H.issue(db,plans,{...cfg,end,title:$('label17').value.trim()||axis(cfg.axis),parent:source?.at||null},at)}
   catch{feedback(t('請檢查名稱、日期及題單。','Check the name, date and questions.'),true);return}
   if(!save(next))return
   week=(monday(end)-monday(today))/7;day=null;filter='all';draw()
   detail(find('b'+at));feedback(t('已建立功課，尚未傳送。','Saved. No links sent.'))
  }
  update()
 }
 function detail(x){
  const parts=new Map()
  for(const row of x.rows){
   const key=C.pack(row.j)
   if(!parts.has(key))parts.set(key,[])
   parts.get(key).push(row)
  }
  pop(name(x),`<div class="line"><b>${es(group)} · ${modes()[x.mode]}</b><small>${t('截止','Due')} ${date(x.end,true)}</small></div>
   <div class="totals">${[[pct(x.rate),t('完成率','Complete')],[x.onTime+'/'+x.n,t('準時完成','On time')],[x.progress+'/'+x.total,t('已作答題數','Attempted')]].map(([v,k])=>`<div><b>${v}</b>${k}</div>`).join('')}</div>
   <h3>${t('派發題單','Distribution')} · ${parts.size}</h3><p>${t('連結不含姓名或成績。任何取得連結的人均可開啟題單。','No names or scores in links. Anyone with the link can open the questions.')}</p>
   <div class="links17">${[...parts.values()].map((set,k)=>{
    const j=set[0].j
    return `<div><div class="line"><b>${x.mode==='tier'?[...new Set(set.map(r=>'Level '+Daily.targets[r.j.level]))].join(' · '):t('題單 ','Set ')+(k+1)}</b><small>${j.ids.length}${t(' 題',' questions')}</small></div>
    <p>${es(set.map(r=>r.s.name).join(' · '))}</p>
    <div class="acts">${b('copy:'+x.id+':'+set[0].idx,t('複製連結','Copy link'),'Copy','soft')}${a(url(j),t('學生視圖','Student view'),'Eye','link')}${a(worksheet(j.ids),'PDF','Printer','link')}</div>
    <details><summary>${t('查看題目清單','Question list')}</summary>${questions(j.ids,x.mode==='tier'?j.level:null)}</details></div>`
   }).join('')}</div>
   <div class="line"><h3>${t('學生進度','Progress')}</h3>${x.need?b('repair:'+x.id,t('自動編排補底','Plan follow-up'),'WandSparkles','soft'):''}</div>
   <p>${t('只計派發後已匯入的作答。按學生查看分數。','Imported attempts after issue only. Expand a student to see marks.')}</p>
   ${x.rows.map(r=>`<details><summary>${es(r.s.name)} · ${r.done}/${r.j.ids.length}<small>${r.complete?r.onTime?t('準時','On time'):t('遲交','Late finish'):r.late?t('逾期','Overdue'):t('進行中','Open')} · ${r.earned}/${r.possible}${t(' 分',' marks')}</small></summary>
   ${r.j.ids.map(id=>`<div class="line result"><b>${ref(M.get(id))}</b><span>${es(M.get(id).name[en])}</span><b>${r.last.has(id)?r.last.get(id).score+'/'+M.get(id).max:'—'}</b></div>`).join('')}
   ${a('family.html'+suffix()+'&student='+r.idx+'&rev='+db.rev+'&kind=homework&job='+r.s.jobs.indexOf(r.j)+'&month='+R.date(Math.min(today,r.j.end)).slice(0,7),t('家長跟進','Family update'),'NotebookPen','soft')}${demo?'':b('import:'+x.id+':'+r.idx,t('匯入本次功課','Import homework'),'Upload','soft')}</details>`).join('')}
   <div class="line sticky">${b('close',t('返回列表','Back'),'ChevronLeft','soft')}${x.need?b('repair:'+x.id,t('建立補底練習','Create follow-up'),'RotateCcw','primary'):''}</div>`,true)
 }
 function receive(x,row){
  pop(t('匯入功課','Import homework')+' · '+row.s.name,`<p>${es(name(x))} · ${date(x.end,true)}</p><p>${t('請核對學生代號。同一題單的檔案沒有學生姓名，必須由教師確認配對。只接受學生「只匯出本次功課」產生的檔案。','Check the student ID. Shared sets carry no student identity. Use a file from “Export this homework” only.')}</p>
  <input id="file17" type="file" aria-label="JSON" accept="application/json,.json"><p role="status" id="message17"></p><div class="line">${b('detail:'+x.id,t('返回','Back'),'ChevronLeft')}<button id="merge17" class="primary" disabled>${t('確認匯入','Confirm import')}</button></div>`)
  const input=$('file17'),out=$('message17'),btn=$('merge17')
  input.onchange=async()=>{
   const file=input.files[0];out.textContent='';btn.disabled=true
   if(!file)return
   try{
    if(file.size>12582912)throw Error()
    const merged=H.receive(row,JSON.parse(await file.text()))
    if(file!==input.files[0])return
    const n=merged.length-row.s.attempts.length
    out.textContent=t('新增 '+n+' 次作答。',n+' new attempts.');btn.disabled=n===0
    btn.onclick=()=>{
     const people=db.people.slice();people[row.idx]={...row.s,attempts:merged}
     if(save({...db,people})){draw();detail(find(x.id));feedback(t('成績已更新','Results updated'))}
    }
   }catch{if(file===input.files[0])out.textContent=t('檔案無效或題單不符。原有紀錄未更改。','Invalid or mismatched return. No changes made.')}
  }
 }
 let first21=true
function load(){
  today=R.day()
  try{
   store=demo?sessionStorage:localStorage;db=C.read(store,key)
   if(demo&&!db.rev)db=C.save(store,key,C.demo())
   const fromHub=first21&&params.get('rev')===String(db.rev)&&/^\d+$/.test(params.get('groupIndex'))
   first21=false
   if(fromHub){
    group=[...new Set(db.people.map(s=>s.group))][+params.get('groupIndex')]||''
    scope='all'
   }
   draw()
   if(fromHub&&params.has('batch')){
    const batch=all.find(x=>x.id===params.get('batch'))
    if(batch)detail(batch)
   }
  }catch{top();main.innerHTML=`<section class="card empty"><h2>${t('無法載入班級','Class unavailable')}</h2><p>${t('請檢查瀏覽器儲存權限，原有資料未改動。','Check browser storage permissions. No records changed.')}</p>${b('reload',t('重新載入','Reload'))}</section>`}
 }
 document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');if(!el)return
  const [k,id,idx]=el.dataset.act.split(':'),x=find(id)
  switch(k){
   case 'close':dlg.close();return
   case 'reload':location.reload();return
   case 'lang':en=1-en;history.replaceState(null,'',suffix());break
   case 'help':pop(t('使用說明','Guide'),guide()+(demo?b('reset',t('重設示例班級','Reset demo classes'),'RotateCcw'):'') );return
   case 'reset':if(demo&&save({...C.demo(),rev:db.rev})){dlg.close();week=0;scope='week';day=null;filter='all'}break
   case 'scope':scope=id;day=null;filter='all';break
   case 'prev':case 'next':case 'today':week=k==='today'?0:week+(k==='prev'?-1:1);day=null;filter='all';break
   case 'day':day=id==='all'||day===+id?null:+id;filter='all';break
   case 'filter':filter=id;break
   case 'clear':day=null;scope='all';filter='all';break
   case 'new':create();return
   case 'detail':detail(x);return
   case 'repair':create(x);return
   case 'import':receive(x,x.rows.find(r=>r.idx===+idx));return
   case 'copy':{
    const value=url(x.rows.find(r=>r.idx===+idx).j)
    try{await navigator.clipboard.writeText(value);feedback(t('已複製題單連結','Assignment link copied'))}
    catch{pop(t('手動複製','Copy manually'),`<input id="manual17" readonly value="${es(value)}">${b('detail:'+id,t('返回','Back'))}`);$('manual17').select()}
    return
   }
   default:return
  }
  draw()
 })
 dlg.onclose=()=>{const el=$('live17');document.body.append(el);el.textContent=''}
 window.addEventListener('storage',e=>{if(e.key===key&&!dlg.open)load()})
 window.addEventListener('pageshow',e=>{if(e.persisted&&!dlg.open)load()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dlg.open)load()})
 load()
})()
