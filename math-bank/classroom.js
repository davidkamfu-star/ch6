'use strict'
;(()=>{
const C=Class16,M=C.M,R=MathRecords,X=Diagnosis,$=id=>document.getElementById(id)
const arg=new URLSearchParams(location.search),fragment=new URLSearchParams(location.hash.slice(1))
const demo=arg.get('demo')==='1',homework=fragment.has('work'),key=demo?C.demoKey:C.key,modal=$('panel16')
let en=Number(arg.get('lang')==='en'),today=R.day(),store,db,issue=false,group='',period=14,v,axis=-1,filter='all',query='',sort='follow',timer
const t=(z,e)=>en?e:z,L=()=>t('zh','en'),title=()=>t('教師管理中心','Teacher dashboard')
const E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const I=(n,w=18)=>n?icon(n,w):'',a=(url,x,i='',c='pale')=>`<a href="${E(url)}" class="${c}">${I(i)}${E(x)}</a>`
const b=(k,x,i='',c='pale',attrs='')=>`<button type="button" data-c="${k}" class="${c}" ${attrs}>${I(i)}${E(x)}</button>`
const select=(id,label,options,value)=>`<label>${label}<select id="${id}">${options.map(([k,l])=>`<option value="${E(k)}" ${String(k)===String(value)?'selected':''}>${E(l)}</option>`).join('')}</select></label>`
const pct=n=>n==null?'—':Math.round(n*100)+'%',ref=q=>t('卷'+(q.p===1?'一':'二'),'P'+q.p)+' · '+q.year+' Q'+q.n
const area=i=>X.groups[i][en],date=d=>R.date(d).slice(5).replace('-','/'),periods=()=>[[7,t('近 7 天','Last 7 days')],[14,t('近 14 天','Last 14 days')],[30,t('近 30 天','Last 30 days')],[0,t('全部紀錄','All time')]]
const duration=()=>periods().find(x=>x[0]===period)[1],range=()=>period?R.date(today-period+1)+' – '+R.date(today):duration()
const home=()=>'?lang='+L()+(demo?'&demo=1':''),toggle=()=>a('?lang='+L()+(demo?'':'&demo=1'),demo?t('我的班級','My classes'):t('試用示例','Try demo'),demo?'FolderOpen':'Play','outline')
const bar=(rate,cl='')=>`<div class="gauge ${cl}"><i style="width:${100*(rate||0)}%"></i></div>`
const blank=(title,body,extra='')=>`<section class="card16 blank16">${I('GraduationCap',38)}<h2>${title}</h2><p>${body}</p><div class="actions16">${extra}</div></section>`
function note(x){if(modal.open)modal.append($("msg16"));clearTimeout(timer);$('msg16').textContent=x;timer=setTimeout(()=>$('msg16').textContent='',3900)}
function pop(name,html,wide=false){
 document.body.append($("msg16"));document.body.classList.remove("reporting");modal.className=wide?'wide16':''
 modal.innerHTML=`<div class="line16 cap16"><h2 id="title16">${E(name)}</h2>${b('close','','X','square','aria-label="'+t('關閉','Close')+'"')}</div>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function save(people){
 try{if(issue)throw Error('storage');db=C.save(store,key,{...db,people});return true}
 catch(err){note(err.message==='duplicate'?t('同班已有這個代號。','This ID is already in this class.'):err.message==='stale'?t('另一分頁已更新，請重新載入。','Reload to see changes in another tab.'):t('未能儲存，請檢查輸入及瀏覽器空間。','Could not save. Check the details and browser storage.'));return false}
}
function writeFile(obj,name){
 const url=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}))
 const el=document.createElement('a');el.href=url;el.download=name+'.json';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function top(){
 document.documentElement.lang=t('zh-Hant-HK','en')
 document.title=(homework?t('個人功課','Homework'):title())+' · DSE Maths Hub'
 const nav=homework?[['planner.html',t('計劃','Plan')],['progress.html',t('紀錄','Progress')]]:[['',t('首頁','Home')],['classroom.html',t('班級','Classes')],['teacher.html',t('組卷及 PDF','Worksheets')],['planner.html',t('溫習計劃','Planner')]]
 $('top').innerHTML=`<a class="brand" href="./?lang=${L()}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${nav.map(([f,l])=>a(f==='classroom.html'?home():f+'?lang='+L(),l,'',f==='classroom.html'?'current':'')).join('')}</nav><div class="toptools">${b('lang',t('EN','繁中'),'Globe','lang')}${homework?'':b('guide','','CircleHelp','square','aria-label="'+t('使用說明','Guide')+'"')}</div>`
}
const tone=x=>x==null?'':x<.6?'warm':x>=.8?'cool':''
const ix=s=>db.people.indexOf(s)
function draw(){
 today=R.day();top()
 if(homework)return student()
 if(issue){$('room').innerHTML=blank(t('未能讀取班級','Class unavailable'),t('本機資料沒有改動。請檢查瀏覽器儲存權限，再重新載入。','Records were not changed. Check storage permissions, then reload.'),b('reload',t('重新載入','Reload')));return}
 const groups=[...new Set(db.people.map(s=>s.group))]
 if(!groups.includes(group))group=''
 const people=db.people.filter(s=>!group||s.group===group)
 v=C.summary(people,today,period)
 const first=`<div class="line16 hero16"><div><div class="eyebrow">${I('GraduationCap',19)} ${demo?t('示例班級 · 模擬數據','Demo class · Sample records'):t('本機班級 · 只儲存於此瀏覽器','Local classes · This browser only')}</div><h1>${title()}</h1></div><div class="actions16">${toggle()}${demo?b('reset',t('重設示例','Reset demo'),'RotateCcw','pale'):b('add',t('新增學生','Add student'),'Plus','solid')}</div></div>`
 const tools=`<div class="line16 filters16"><div class="actions16">${select('class16',t('班級','Class'),[['',t('全部班級','All classes')],...groups.map(g=>[g,g])],group)}${select('period16',t('分析期','Period'),periods(),period)}</div><div class="actions16">${a('family.html'+home(),t('家長溝通','Families'),'NotebookPen','pale')}${a('assignments.html'+home(),t('功課中心','Homework'),'ClipboardList','pale')}${a('teacher.html?lang='+L(),t('組卷及 PDF','Worksheets'),'FileStack','text16')}${demo?'':b('data',t('班級備份','Class backup'),'FolderOpen','text16')}${b('guide',t('說明','Guide'),'CircleHelp','text16')}</div></div>`
 if(!people.length){$('room').innerHTML=first+tools+blank(t('建立第一個班級','Set up a class'),t('新增學生代號和班別，匯入學生在「學習紀錄」匯出的成績。也可以先編排功課，稍後才加入紀錄。','Add a student ID and class. Import a student’s progress file now or start with homework and add results later.'),b('add',t('新增學生','Add student'),'Plus','solid')+toggle())+steps();$('period16').onchange=e=>{period=+e.target.value};return}
 const cards=[[t('活躍學生','Active students'),v.active+' / '+people.length,'GraduationCap',duration()],[t('整體得分率','Score by marks'),pct(v.stats.rate),'ChartNoAxesColumn',v.stats.earned+' / '+v.stats.possible+t(' 分',' marks')],[t('已評題數','Graded questions'),v.stats.n,'FileCheck2',v.attempts+t(' 次作答',' attempts')],[t('建議跟進','For follow-up'),v.flag,'NotebookPen',v.due+t(' 題到期重測',' retests due')]]
 const max=Math.max(...v.series,1)
 $('room').innerHTML=first+tools+`<div class="tiles16">${cards.map(([label,value,i,sub],k)=>`<button class="card16 metric16" data-c="metric:${k}"><span>${I(i,21)}</span><div>${label}<strong>${value}</strong><small>${sub}</small></div></button>`).join('')}</div>
 <div class="charts16"><section class="card16 activity16"><div class="line16"><h2>${t('近七日作答','Last 7 days')}</h2><b>${C.total(v.series,x=>x)}${t(' 次',' attempts')}</b></div><div class="bars16">${v.series.map((x,k)=>`<div class="${k===6?'current16':''}"><b>${x}</b><i style="height:${Math.max(2,99*x/max)}px"></i><small>${k===6?t('今天','Today'):date(today-6+k)}</small></div>`).join('')}</div></section>
 <section class="card16 skills16"><div class="line16"><h2>${t('班級弱項分析','Class performance')}</h2>${b('area:-1',t('全部範疇','All areas'),'','text16')}</div>
 <div class="axes16">${v.areas.map(z=>`<button class="axis16 ${tone(z.rate)}" data-c="area:${z.i}" aria-pressed="${axis===z.i}"><span>${area(z.i)}</span><b>${pct(z.rate)}</b>${bar(z.rate)}<small>${z.byStudent.length}${t(' 人 · ',' students · ')}${z.n}${t(' 題',' Qs')}</small></button>`).join('')}</div></section></div>
 <section class="card16 list16" id="roster"><div class="line16"><h2>${axis<0?t('學生進度','Student progress'):area(axis)+' · '+t('學生表現','Student scores')}</h2>${axis<0?'':b('area:-1',t('清除篩選','Clear area'),'X','pale')}</div>
 <div class="line16 search16"><label>${I('Search')}<input type="search" id="search16" placeholder="${t('搜尋學生代號','Search student ID')}" aria-label="${t('搜尋學生代號','Search student ID')}" value="${E(query)}"></label>
 ${select('filter16',t('篩選','Filter'),[['all',t('全班','Everyone')],['follow',t('建議跟進','Follow-up')],['active',t('有作答','Active')],['late',t('欠交功課','Overdue')],['due',t('到期重測','Retests')]],filter)}
 ${select('sort16',t('排序','Sort'),[['follow',t('跟進優先','Priority')],['name',t('代號','Student ID')],['rate',t('得分由低至高','Lowest score')],['recent',t('最近練習','Most recent')]],sort)}</div>
 <div id="rows16"></div></section><p class="foot16">${range()} · ${t('每位學生每題取期內最後一次得分，按總分加權。重測及功課狀態按截至今天已匯入的全部紀錄計算。','Each student’s latest mark per question in the period is weighted by available marks. Retests and homework use all imported records through today.')}</p>`
 table()
 $('class16').onchange=e=>{group=e.target.value;query='';filter='all';axis=-1;draw()}
 $('period16').onchange=e=>{period=+e.target.value;draw()}
 $('search16').oninput=e=>{query=e.target.value;table()}
 $('filter16').onchange=e=>{filter=e.target.value;table()}
 $('sort16').onchange=e=>{sort=e.target.value;table()}
}
function steps(){
 return `<section class="card16 guide16"><h2>${t('如何跟進學生？','How to follow up')}</h2><ol>
 <li>${t('學生到「學習紀錄 → 備份與匯入 → 匯出給教師」，自行交回 JSON 成績檔。','Students choose Progress → Backup & import → Export for teacher and return the JSON file themselves.')}</li>
 <li>${t('按學生代號匯入。系統只保存題號、時間、分數及失分原因，沒有即時同步。','Import under the correct student ID. Only question ID, time, marks and error category are retained. There is no live sync.')}</li>
 <li>${t('點選範疇篩選學生，再開啟個人報告或編排功課。學生儲存成績後，重新匯入便可核對進度。','Choose an area to filter the roster. Open a report or set homework. Import a fresh results file after students save their marks.')}</li></ol>
 ${a('progress.html?lang='+L()+'&backup=1',t('學生匯出入口','Student export'),'Download')}</section>`
}
const status=x=>x.late?t('功課逾期','Overdue'):x.delay===Infinity?t('待匯入','No results'):x.delay>=7?t('七日未練習','Inactive'):x.low?t('鞏固基礎','Review'):x.due>=10?t('重測積壓','Retests'):t('持續練習','On track')
const last=x=>x.last?x.delay?R.date(R.day(x.last)).slice(5).replace('-','/'):t('今天','Today'):'—'
function table(){
 const selected=v.rows.filter(x=>x.s.name.toLowerCase().includes(query.trim().toLowerCase())&&({all:true,active:x.list.length,follow:x.flag,due:x.due,late:x.late})[filter])
 const rows=selected.map(x=>({...x,value:axis<0?x.stats:C.count(x.rows.filter(r=>X.axis(r.q.topic)===axis))})).filter(x=>axis<0||x.value.n)
 rows.sort((x,y)=>sort==='name'?x.s.name.localeCompare(y.s.name):sort==='rate'?(x.value.rate??2)-(y.value.rate??2):sort==='recent'?y.last-x.last:Number(y.flag)-Number(x.flag)||Number(y.late)-Number(x.late)||y.due-x.due)
 const labels=[t('學生','Student'),t('已評題數','Graded'),t('得分率','Score'),t('重測','Due'),t('最近練習','Last seen'),t('狀態','Status'),t('操作','Actions')]
 $('rows16').innerHTML=rows.length?`<div class="row16 labels16">${labels.map(l=>'<span>'+l+'</span>').join('')}</div>`+rows.map(x=>{
  const s=x.s,n=ix(s)
  return `<div class="row16"><button class="student16" data-c="report:${n}"><i class="av16 c${n%4}">${I('GraduationCap',21)}</i><span>${E(s.name)}<small>${E(s.group)} · Level ${Daily.targets[s.level]}</small></span></button>
  <span><small>${labels[1]}</small>${x.value.n}</span><span class="${tone(x.value.rate)}"><small>${labels[2]}</small>${pct(x.value.rate)}${bar(x.value.rate)}</span>
  <span><small>${labels[3]}</small>${x.due}</span><span><small>${labels[4]}</small>${last(x)}</span><div><b class="pill16 ${x.flag?'warm':'cool'}">${status(x)}</b></div>
  <div class="actions16">${b('report:'+n,t('報告','Report'),'FileText','pale')}${b('assign:'+n,t('功課','Homework'),'Plus','outline')}</div></div>`
 }).join(''):blank(t('沒有相符的學生','No matching students'),t('試試其他篩選條件。','Try another filter.'),b('clear',t('清除篩選','Reset filters')))
}

function edit(n){
 const s=db.people[n]||{name:'',group:group||'S6A',level:1,attempts:[],jobs:[]}
 let pending=s.attempts
 pop(n<0?t('新增學生','Add student'):t('學生設定與成績匯入','Student & results'),`<form id="edit16">
 <label>${t('學生代號（建議使用化名）','Student ID (use an alias)')}<input id="name16" maxlength="36" autocomplete="off" required value="${E(s.name)}" placeholder="S6-01"></label>
 <div class="pair16"><label>${t('班級','Class')}<input id="group16" required maxlength="24" value="${E(s.group)}"></label>${select('level16',t('目標','Target'),Daily.targets.map((x,i)=>[i,'Level '+x]),s.level)}</div>
 <p>${t('選用學生匯出的成績或完整備份（JSON，最多 12 MB）。請確認代號，匯入後會合併紀錄，重複作答不會重計。','Optional results file or full progress backup (JSON, up to 12 MB). Check the ID before merging. Identical attempts count once.')}</p>
 <label class="upload16">${t('學生檔案','Student file')}<input type="file" id="file16" accept=".json,application/json"></label>
 <p id="check16" role="status"></p>
 <div class="line16">${n<0?b('close',t('取消','Cancel')):b('remove:'+n,t('移除學生','Remove student'),'Trash2','danger16')}<button class="solid" id="submit16" type="submit">${I('Save')}${t('確認儲存','Save student')}</button></div></form>`)
 $('file16').onchange=async e=>{
  const f=e.target.files[0],file=e.target,out=$('check16'),submit=$('submit16')
  pending=s.attempts;submit.disabled=!!f;out.textContent=''
  if(!f)return
  try{
   if(f.size>12*1024**2)throw Error()
   const rows=C.incoming(JSON.parse(await f.text()))
   if(file.files[0]!==f)return
   pending=C.merge(s.attempts,rows)
   out.textContent=t('共 '+rows.length+' 次作答，新增 '+(pending.length-s.attempts.length)+' 次。','Found '+rows.length+' attempts, adding '+(pending.length-s.attempts.length)+'.')+(rows.length?' '+t('最近','Latest')+' '+R.date(R.day(rows.at(-1).at)):'')
   submit.disabled=false
  }catch{if(file.files[0]===f)out.textContent=t('無法合併。請檢查檔案格式、大小或相同時間的分數衝突。原紀錄未更改。','Check the file format, size or conflicting scores at the same time. No changes were made.')}
 }
 $('edit16').onsubmit=e=>{
  e.preventDefault()
  if($('submit16').disabled)return
  const next={...s,name:$('name16').value.trim(),group:$('group16').value.trim(),level:+$('level16').value,attempts:pending}
  const people=db.people.slice(),idx=n<0?people.length:n
  people[idx]=next
  if(save(people)){group=next.group;query='';axis=-1;filter='all';draw();report(idx)}
 }
}
function backup(){
 pop(t('班級備份','Class backup'),`<p>${t('匯出全部班級代號、成績和功課。請妥善保存，並避免在共用瀏覽器保留學生紀錄。','Export all classes, IDs, marks and homework. Keep the file private and avoid using shared browsers.')}</p>
 <div class="actions16">${b('export',t('匯出全部班級','Export classes'),'Download','solid')}</div>
 <hr><label>${t('匯入教師備份（最多 12 MB）','Import a teacher backup (up to 12 MB)')}<input type="file" id="restore16" accept=".json,application/json"></label>
 <p>${t('只加入未出現的班別與代號組合，已存在的學生會跳過。更新成績請用個人報告的匯入功能。','Only new class and ID pairs are added. Existing students are skipped. Update marks from individual reports.')}</p><p id="check16" role="status"></p><button class="solid" disabled id="merge16">${t('確認匯入','Confirm import')}</button>`)
 const picker=$('restore16'),out=$('check16'),submit=$('merge16')
 picker.onchange=async()=>{
  const f=picker.files[0];submit.disabled=true;out.textContent=''
  if(!f)return
  try{
   if(f.size>12*1024**2)throw Error()
   const d=C.check(JSON.parse(await f.text()))
   if(picker.files[0]!==f)return
   const tag=s=>JSON.stringify([s.group,s.name].map(x=>x.normalize('NFKC').toLowerCase()))
   const used=new Set(db.people.map(tag)),extra=d.people.filter(s=>!used.has(tag(s)))
   out.textContent=t('新增 '+extra.length+' 人，跳過 '+(d.people.length-extra.length)+' 人。','Add '+extra.length+' students, skip '+(d.people.length-extra.length)+'.')
   submit.disabled=!extra.length
   submit.onclick=()=>{if(save([...db.people,...extra])){modal.close();group='';query='';axis=-1;filter='all';draw()}}
  }catch{out.textContent=t('未能讀取教師備份。','Invalid teacher backup.')}
 }
}
const qLink=(id,work='')=>'tutor.html?lang='+L()+'&item='+id+(demo?'&demo=1':'')+(work?'#work='+work:'')
const jobURL=j=>new URL('classroom.html'+home()+'#work='+C.pack(j),location.href).href
const summary=(x)=>`<div class="numbers16">${[[t('卷一','Paper 1'),x.p1],[t('卷二','Paper 2'),x.p2],[t('總分','Combined'),x.stats]].map(([p,z])=>`<div>${p}<b>${pct(z.rate)}</b><small>${z.earned} / ${z.possible} ${t('分','marks')}</small></div>`).join('')}</div>`
function report(n){
 const s=db.people[n],x=C.scores(s,today,period),stats=C.summary([s],today,period)
 const causes=R.reasons[en].map((name,i)=>({name,i,n:x.rows.filter(e=>e.last.reason===i).length})).filter(z=>z.n).sort((a,b)=>b.n-a.n)
 const first=stats.areas.find(z=>z.n>=3&&z.rate<.8)
 const why=causes[0],due=x.state.due
 const recommendation=first?t('先重溫「'+area(first.i)+'」，再試兩題同類題。','Review '+area(first.i)+' and try two similar questions.'):x.stats.n?t('用一組混合題檢查不同課題的應用。','Use a mixed set to check transfer across topics.'):t('先完成一組練習，再匯入成績。','Start with a short set, then import results.')
 const reportHtml=`<div class="line16"><div><b>${E(s.group)} · Level ${Daily.targets[s.level]} ${demo?t(' · 示例',' · Demo'):''}</b><p>${range()}</p></div><b class="pill16 ${x.flag?'warm':'cool'}">${status(x)}</b></div>
 ${summary(x)}<p>${x.list.length}${t(' 次作答 · ',' attempts · ')}${x.stats.n}${t(' 題 · 最近練習 ',' graded · Last attempt ')}${x.last?R.date(R.day(x.last)):'—'}</p>
 <h3>${t('各範疇得分','Scores by area')}</h3>
 <div class="reportAxes">${stats.areas.map(z=>`<div class="${tone(z.rate)}"><span>${area(z.i)}</span>${bar(z.rate)}<b>${pct(z.rate)}</b><small>${z.earned}/${z.possible}</small></div>`).join('')}</div>
 <div class="advice16"><b>${t('跟進建議','Next lesson')}</b><p>${recommendation} ${why?E(R.advice[en][why.i]):''}</p>
 ${causes.length?'<small>'+t('失分原因','Errors')+' · '+causes.slice(0,3).map(z=>E(z.name)+' × '+z.n).join(' · ')+'</small>':''}</div>
 <h3>${t('到期重測','Retests due')} · ${due.length}</h3>
 ${due.slice(0,5).map(e=>`<div class="item16">${a('tutor.html?lang='+L()+'&item='+e.q.id+'&demo=1',ref(e.q),'','text16')}<span>${E(e.q.name[en])}</span><b>${e.last.score}/${e.q.max}</b></div>`).join('')}
 ${due.length>5?'<small>'+t('只列最早到期的五題。','Showing the five earliest due.')+'</small>':''}
 <h3>${t('功課紀錄','Homework log')}</h3>
 ${x.jobs.length?x.jobs.map((j,i)=>`<div class="item16"><b>${R.date(j.end)}</b><span>${j.done.length}/${j.ids.length} · ${j.complete?t('完成','Done'):j.late?t('逾期','Overdue'):t('進行中','In progress')}</span>${b('job:'+n+':'+i,t('查看','Open'),'ChevronRight')}</div>`).join(''):'<p>'+t('尚未編排功課。','No assignments yet.')+'</p>'}
 <p class="fine16">${t('分數按每題期內最後一次得分計算。重測與功課採用所有已匯入紀錄。','Scores use the latest mark per question in this period. Retests and homework use all imported attempts.')}</p>`
 $('print16').innerHTML='<h1>DSE Maths Hub · '+t('學生學習報告','Student report')+'</h1><h2>'+E(s.name)+'</h2>'+reportHtml
 pop(s.name,`<div id="report16"><div class="actions16">${a('family.html'+home()+'&student='+n+'&rev='+db.rev,t('家長月報及訊息','Parent report & message'),'NotebookPen','pale')}${a('report.html'+home()+'&student='+n+'&rev='+db.rev+'&days='+period,t('智能學習分析報告及 PDF','Performance report & PDF'),'FileText','solid')}</div>${reportHtml}</div><div class="actions16 bottom16">${demo?'':b('edit:'+n,t('編輯及匯入','Edit & import'),'Upload','outline')}${b('print',t('列印報告','Print report'),'Printer')}${b('assign:'+n,t('編排功課','Set homework'),'Plus','solid')}</div>`,true)
}
function assign(n){
 const s=db.people[n]
 let offset=0,list=[]
 pop(t('編排功課','Set homework')+' · '+s.name,`<form id="task16">
 <div class="pair16">${select('axis16',t('練習範疇','Focus'),[[-1,t('按個人弱項','Personalised')],...X.groups.map((x,i)=>[i,x[en]])],axis)}
 ${select('paper16',t('試卷','Paper'),[[0,t('混合','Mixed')],[1,t('卷一','Paper 1')],[2,t('卷二','Paper 2')]],0)}
 ${select('size16',t('題數上限','Up to'),[3,5,8,10,15,20].map(i=>[i,i]),5)}
 <label>${t('截止日','Due date')}<input type="date" id="due16" value="${R.date(today+7)}" min="${R.date(today)}" max="${R.date(today+365)}" required></label></div>
 <div class="line16"><b id="tot16"></b>${b('reroll',t('換一組','Reshuffle'),'RefreshCw','text16')}</div><div id="picks16"></div>
 <p class="fine16">${t('依據所有紀錄，先選到期題及同課題練習。可取消勾選。儲存後由你自行分享連結。','Uses all records. Prioritises due questions and related practice. Uncheck any to exclude them. Save to get a link you can share.')}</p>
 <div class="actions16 bottom16">${b('report:'+n,t('返回報告','Report'),'ChevronLeft')}<button type="submit" id="build16" class="solid">${I('Save')}${t('儲存功課','Save homework')}</button></div></form>`,true)
 const chosen=()=>list.filter((x,i)=>$('pick'+i).checked).map(x=>x.q)
 function count(){
  const qs=chosen()
  $('build16').disabled=!qs.length
  $('tot16').textContent=qs.length+t(' 題 · ',' Qs · ')+C.total(qs,q=>q.max)+t(' 分 · ',' marks · ')+C.total(qs,q=>q.cost)+t(' 分鐘',' min')
 }
 function update(){
  list=C.suggest(s,today,+$('axis16').value,+$('paper16').value,+$('size16').value,offset)
  const why=[t('到期重測','Retest'),t('鞏固弱項','Weak area'),t('指定範疇','Focus'),t('新題','New'),t('重溫','Review')]
  $('picks16').innerHTML=list.map(({q,reason},i)=>`<label class="item16"><input type="checkbox" id="pick${i}" checked><span><b>${ref(q)}</b><small>${E(q.name[en])}</small></span><small>${why[reason]}</small></label>`).join('')
  count()
 }
 $('picks16').onchange=count
 for(const k of ['axis16','paper16','size16'])$(k).onchange=update
 modal.querySelector('[data-c=reroll]').onclick=()=>{offset++;update()}
 $('task16').onsubmit=e=>{
  e.preventDefault()
  if(!chosen().length)return
  const j={ids:chosen().map(q=>q.id),at:Date.now(),end:Date.parse($('due16').value)/864e5}
  const people=db.people.slice();people[n]={...s,jobs:[j,...s.jobs]}
  if(save(people)){draw();showJob(n,0)}
 }
 update()
}
function showJob(n,i){
 const s=db.people[n],j=C.scores(s,today).jobs[i],url=jobURL(j)
 pop(t('功課詳情','Homework')+' · '+s.name,`<p>${R.date(R.day(j.at))} → ${R.date(j.end)} · ${j.done.length}/${j.ids.length} ${t('已作答','attempted')}</p>
 ${bar(j.done.length/j.ids.length)}
 ${j.ids.map(id=>`<div class="item16"><b>${ref(M.get(id))}</b><span>${E(M.get(id).name[en])}</span>${j.done.includes(id)?I('CircleCheck'):I('Clock3')}</div>`).join('')}
 <p class="fine16">${demo?t('示例功課不儲存學生成績，連結只供預覽。','Demo homework is for preview only. Marks are not saved.'):t('連結只含題號及日期，沒有學生資料。每題派發後有作答紀錄便視作已做。學生需自行交回作答紀錄。','Links contain only questions and dates. Any recorded attempt after assignment counts. Anyone with the link can open the questions.')}</p>
 <label>${t('功課連結','Assignment link')}<input id="share16" readonly value="${E(url)}"></label>
 <div class="actions16">${b('copy',t('複製連結','Copy link'),'Copy','solid') }${a(url,t('學生視圖','Student view'),'Eye') }${a('teacher.html?lang='+L()+'#set='+j.ids.join(','),t('組卷 PDF','Worksheet PDF'),'Printer')}</div>
 <div class="actions16">${b('report:'+n,t('返回報告','Report'),'ChevronLeft','text16')}</div>`,true)
}
function student(){
 let j
 try{j=C.unpack(fragment.get('work'))}catch{$('room').innerHTML=blank(t('功課連結無效','Invalid homework link'),t('請核對完整連結。','Please check the full link.'));return}
 let done=[],failed=false
 try{if(!demo)done=C.scores({attempts:C.merge([],R.snapshot(M).attempts),jobs:[j]},today).jobs[0].done}catch{failed=true}
 const u=C.pack(j)
 $('room').innerHTML=`<section class="card16 studentView"><div class="eyebrow">${I('ClipboardList')} HKDSE Maths Hub</div>
 <h1>${t('我的功課','My homework')}</h1><p>${t('截止日','Due')} · ${R.date(j.end)} · ${j.ids.length}${t(' 題',' questions')} · ${C.total(j.ids,id=>M.get(id).cost)}${t(' 分鐘',' min')}</p>
 <div class="advice16">${demo?t('示例模式只供試用，不會儲存作答。','Demo only. Practice here will not save results.'):failed?t('未能讀取本機紀錄，請檢查儲存權限。','Unable to read progress. Check storage permissions.'):t('每題核對後按「儲存至學習紀錄」，然後返回功課。完成後匯出成績交給老師。','Check each answer and save to progress. Return here, export your results and give the file to your teacher.')}</div>
 <div class="line16"><h2>${t('作答進度','Progress')}</h2><b>${done.length} / ${j.ids.length}</b></div>${bar(done.length/j.ids.length)}
 ${j.ids.map(id=>`<div class="item16"><b>${ref(M.get(id))}</b><span>${E(M.get(id).name[en])}</span>${a(qLink(id,u),done.includes(id)?t('重溫','Review'):t('作答','Solve'),done.includes(id)?'CircleCheck':'PenLine')}</div>`).join('')}
 <div class="actions16">${demo?a('assignments.html'+home(),t('返回功課中心','Homework centre'),'ChevronLeft'):b('returnwork',t('只匯出本次功課','Export this homework'),'Download','solid',failed||!done.length?'disabled':'')}</div></section>`
}


document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-c]');if(!el)return
 const [k,id,j]=el.dataset.c.split(':'),n=+id
 switch(k){
  case 'close':modal.close();break
  case 'reload':location.reload();break
  case 'lang':en=1-en;history.replaceState(null,'',home()+location.hash);draw();break
  case 'add':edit(-1);break
  case 'edit':edit(n);break
  case 'remove':pop(t('移除學生？','Remove student?'),`<p>${E(db.people[n].group)} · ${E(db.people[n].name)}</p><p>${t('此瀏覽器中的該生成績和功課會一併移除，無法復原。','The student’s results and homework will be removed from this browser. This cannot be undone.')}</p><div class="actions16">${b('close',t('取消','Cancel'))}${b('delete:'+n,t('確認移除','Confirm removal'),'Trash2','danger16')}</div>`);break
  case 'delete':if(save(db.people.filter((s,i)=>i!==n))){modal.close();draw()}break
  case 'data':backup();break
  case 'export':writeFile(db,'Maths-Classes-'+R.date(today));break
  case 'reset':if(demo&&save(C.demo().people)){group='S6A';filter='all';axis=-1;query='';period=14;sort='follow';draw()}break
  case 'guide':pop(t('使用說明','Teacher guide'),steps()+`<h3>${t('如何解讀數據？','Reading your dashboard')}</h3><p>${t('活躍代表期內至少一次作答。建議跟進包括功課逾期、未有紀錄、七天未練習、累積至少十題到期重測，或期內最少三題且得分率低於 60%。這些條件只供備課參考。','Active means at least one attempt in the period. Follow-up highlights overdue homework, missing records, seven inactive days, at least ten due retests, or below 60% across at least three questions. These are teaching prompts only.')}</p><p>${t('點選範疇後，題數和得分只計該範疇。重測和狀態仍按全科計算。日期以香港時間為準。示例使用分頁暫存。','Selecting a skill narrows question counts and scores. Status and retest counts still cover all skills. Dates use Hong Kong time. The demo lasts for this tab.')}</p>`);break
  case 'metric':case 'clear':case 'area':
   query='';axis=k==='area'?n:-1;filter=k==='metric'&&n===3?'follow':k==='metric'&&n===0?'active':'all';sort=axis>=0||k==='metric'&&n===1?'rate':'follow'
   draw();$('roster')?.scrollIntoView({block:'start'});break
  case 'report':report(n);break
  case 'assign':assign(n);break
  case 'job':showJob(n,+j);break
  case 'returnwork':{
   try{
    const assignment=C.unpack(fragment.get('work'))
    const attempts=C.merge([],R.snapshot(M).attempts).filter(x=>assignment.ids.includes(x.id)&&x.at>=assignment.at)
    if(attempts.length)writeFile({type:'math-teacher-results',version:1,work:C.pack(assignment),attempts},'Maths-Homework-'+R.date(assignment.end))
   }catch{note(t('未能匯出，請檢查學習紀錄。','Unable to export. Check your progress.'))}
   break}
  case 'copy':{
   const input=$('share16')
   try{await navigator.clipboard.writeText(input.value);el.textContent=t('已複製','Copied')}
   catch{input.select();el.textContent=t('請手動複製','Copy selected text')}break}
  case 'print':modal.close();document.body.classList.add('reporting');window.print();break
 }
})
modal.addEventListener('close',()=>{$('msg16').textContent='';document.body.append($('msg16'))})
window.addEventListener('afterprint',()=>document.body.classList.remove('reporting'))
window.addEventListener('hashchange',()=>location.reload())
let first21=true
function load(){
 if(!homework)try{
  store=demo?sessionStorage:localStorage
  db=C.read(store,key)
  if(demo&&!db.rev)db=C.save(store,key,C.demo())
   const fromHub=first21&&arg.get('rev')===String(db.rev)&&/^\d+$/.test(arg.get('groupIndex'))
   first21=false
   if(fromHub){
    group=[...new Set(db.people.map(s=>s.group))][+arg.get('groupIndex')]||''
    if(arg.get('follow')==='1')filter='follow'
   }
 }catch{issue=true}
 draw()
}
if(demo)group='S6A'
load()
addEventListener('pageshow',e=>{if(e.persisted&&!modal.open)load()})
addEventListener('storage',e=>{if(!modal.open&&((!demo&&homework)||e.key===key))load()})
addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&(homework||today!==R.day()))load()})
})()
