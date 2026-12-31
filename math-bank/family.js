'use strict'
;(()=>{
 const F=Family20,R=MathRecords,C=Class16,$=k=>document.getElementById(k),main=$('family'),modal=$('pop20')
 const args=new URLSearchParams(location.search),demo=args.get('demo')==='1',mine=args.get('mine')==='1',key=demo?C.demoKey:C.key
 const drafts=new Map(),t=(z,e)=>en?e:z,L=()=>t('zh','en')
 let en=Number(args.get('lang')==='en'),today=R.day(),month=F.ym(today),db,store,person,v,c,index=0,draft,warning=false,timer,busy=false
 const title=()=>t('家長及教師溝通中心','Parent & teacher centre')
 const url=file=>file+'.html?lang='+L()+(demo?'&demo=1':'')
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const I=(k,s=18)=>k?icon(k,s):''
 const link=(u,label,k='',cls='link20')=>`<a href="${esc(u)}" class="${cls}">${I(k)}${esc(label)}</a>`
 const btn=(op,label,k='',cls='soft20',attrs='')=>`<button data-f="${op}" type="button" class="${cls}" ${attrs}>${I(k)}${esc(label)}</button>`
 const select=(id,name,opts,chosen)=>`<label>${name}<select id="${id}">${opts.map(([n,s])=>`<option value="${esc(n)}" ${n===chosen?'selected':''}>${esc(s)}</option>`).join('')}</select></label>`
 const pct=F.pct
 const stamp=()=>demo?t('示例數據','Sample data'):t('本機紀錄','Local records')
 const who=()=>mine?t('我的練習','My practice'):person.name
 const report=()=>url('report')+(!mine?'&student='+index+'&rev='+db.rev:'')
 const shownName=()=>draft.named&&!mine?who():t('匿名','Anonymous')
 const toggle=()=>link('family.html?lang='+L()+(demo?'':'&demo=1')+(mine?'&mine=1':''),demo?t('返回我的紀錄','My records'):t('試用示例','Try demo'),demo?'FolderOpen':'Eye')
 const hint=()=>t('分數採用月內每題最後一次評分。功課按截止月份及截至報告日已匯入的作答計算。','Scores use the latest mark per question this month. Homework uses due dates and recorded attempts up to the report date.')
 const reportText=()=>t('月內每題只計最後一次評分，卷一包括自評。此摘要不預測公開試等級。','Each question counts once at its latest score this month. Paper 1 includes self-marking. This is not an exam grade prediction.')
 function toast(s){
  clearTimeout(timer);$('toast20').textContent=s;timer=setTimeout(()=>$('toast20').textContent='',3600)
 }
 function pop(label,contents,wide=false){
  modal.className=wide?'wide20':''
  modal.innerHTML=`<div class="row20 cap20"><h2 id="caption20">${esc(label)}</h2>${btn('close','','X','square','aria-label="'+t('關閉','Close')+'"')}</div>${contents}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function header(){
  document.documentElement.lang=t('zh-Hant-HK','en');document.title=title()+' · DSE Maths Hub'
  const home='./?lang='+L()
  $('top').innerHTML=`<a class="brand" href="${home}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${link(home,t('首頁','Home'),'','')}${link(url('classroom'),t('教師管理','Classes'),'','')}${link(url('assignments'),t('功課','Homework'),'','')}<span class="current">${t('家長溝通','Families')}</span></nav><div class="toptools">${btn('lang',t('EN','繁中'),'Globe','lang')}${btn('help','','CircleHelp','square','aria-label="'+t('使用說明','Guide')+'"')}</div>`
 }
 function load(){
  try{
   if(mine)person=demo?Prep18.example(today).raw:R.snapshot(C.M)
   else{
    store=demo?sessionStorage:localStorage
    db=C.read(store,key)
    if(demo&&!db.rev)db=C.save(store,key,C.demo(today))
    if(args.has('student')){
     index=Number(args.get('student'))
     if(!args.get('student')||!args.get('rev')||Number(args.get('rev'))!==db.rev||!Number.isInteger(index)||!db.people[index])throw Error('stale')
    }
    person=db.people[index]
   }
   if(person&&F.options(person,today).includes(args.get('month')))month=args.get('month')
   render()
  }catch{stale()}
 }
 function stale(){
  if(modal.open)modal.close()
  warning=true;person=null;drafts.clear();draft=null
  render()
 }
 function verify(){
  try{
   if(R.day()!==today||!mine&&C.read(store,key).rev!==db.rev)throw Error('stale')
   return true
  }catch{stale();return false}
 }
 function update(){
  v=F.monthView(person,month,today);c=F.copy(v,en)
  const id=[index,month,en].join('/')
  if(!drafts.has(id)){
   const direct=!mine&&args.get('kind')==='homework'&&args.get('student')===String(index)&&args.get('month')===month
   const j=direct&&args.has('job')?Number(args.get('job')):-1
   const job=Number.isInteger(j)&&person.jobs?.[j]&&R.day(person.jobs[j].at)<=v.to?j:-1
   drafts.set(id,{note:c.comment,kind:direct?'homework':'month',messages:{},named:false,job})
  }
  draft=drafts.get(id)
 }
 const prefix=()=>[demo?t('【示例】','[Sample]'):'',draft.named&&!mine?who():''].filter(Boolean).join(' · ')
 const slot=k=>k==='homework'?'homework'+draft.job:k
 const text=()=>draft.messages[slot(draft.kind)]??(draft.kind==='homework'&&draft.job>=0?F.single(person,draft.job,v.to,en):c.draft(draft.kind,draft.note))
 const outgoing=()=>[prefix(),text().trim()].filter(Boolean).join('\n')
 function render(){
  header()
  const head=`<div class="row20 head20"><div><span class="eyebrow20">${I(demo?'Eye':'GraduationCap')} ${stamp()} · ${mine?t('個人','Personal'):t('教師','Teacher')}</span><h1>${title()}</h1></div><div class="actions20">${toggle()}${person?btn('pdf',t('家長版 PDF','Parent PDF'),'FileText','primary20'):''}</div></div>`
  if(!person){
   main.innerHTML=head+`<section class="card20 empty20">${I('FolderOpen',36)}<h2>${warning?t('請重新選擇學生','Please reselect a student'):t('先建立班級或試用示例','Start a class or try a demo')}</h2><p>${warning?t('本機紀錄無法讀取或已更新。為免配錯學生，請返回名單重新開啟。','Records changed or were unavailable. Reopen from the class list to avoid mismatched details.'):t('從教師管理中心新增學生及匯入成績，或用個人練習紀錄製作月報。','Add students and import results in Classes, or prepare a report from your own records.')}</p><div class="actions20">${link(url('classroom'),t('教師管理中心','Teacher dashboard'),'GraduationCap','primary20')}${link(url('family')+'&mine=1',t('個人紀錄','Personal results'),'ChartNoAxesColumn','soft20')}${toggle()}</div></section>`
   return
  }
  if(!F.options(person,today).includes(month))month=F.ym(today)
  update()
  const choices=mine?'':select('group20',t('班別','Class'),[...new Set(db.people.map(s=>s.group))].map(s=>[s,s]),person.group)+select('student20',t('學生','Student'),db.people.flatMap((s,j)=>s.group===person.group?[[j,s.name]]:[]),index)
  const months=F.options(person,today).map(s=>[s,new Date(s+'-01').toLocaleDateString(t('zh-HK','en-GB'),{month:'short',year:'numeric',timeZone:'UTC'})])
  main.innerHTML=head+`<div class="filters20 ${mine?'personal20':''}">${choices}${select('month20',t('報告月份','Report month'),months,month)}
   <div class="name20">${mine?link(url('family'),t('班級紀錄','Class records'),'GraduationCap'):'<label><input type="checkbox" id="named20" '+(draft.named?'checked':'')+'>'+t('輸出包含學生姓名或代號','Include student name or ID')+'</label>'}<small>${t('只供預覽、複製或下載','Preview, copy or download only')}</small></div></div>
   <div class="columns20"><div class="left20">${summary()}${editor()}${homework()}</div><section id="compose20" class="card20"></section></div>
   <div class="row20 foot20"><p>${mine?reportText():hint()}</p><div class="actions20">${link(report(),t('學習分析報告','Performance report'),'ChartNoAxesColumn') }${!mine?link(url('classroom'),t('班級名單','Classes'),'GraduationCap'):''}${btn('help',t('使用說明','Guide'),'CircleHelp','link20')}</div></div>`
   compose()
 }
 function summary(){
  const diff=v.diff==null?'':(v.diff>0?'+':'')+v.diff+t(' 個百分點',' pp')
  return `<section class="hero20"><div class="row20"><h2>${c.month} · ${t('學習摘要','Summary')}</h2>${btn('detail',t('詳情','Details'),'ChevronRight','glass20')}</div><p>${c.range} · ${t('香港時間','HKT')}</p>
  <div class="score20"><b>${pct(v.rate)}</b><div>${v.n?v.score+' / '+v.max+t(' 分',' marks'):t('未有評分','No grades')}<small>${diff?t('較上月 ','Vs last month ')+diff:t('練習得分率','Practice score')}</small></div></div>
  <div class="kpi20">${[[v.n,t('已評題數','Graded')],[v.days,t('練習天數','Active days')],[v.recovered.length,t('重做獲滿分','Recovered')],...(v.jobs?[[v.jobs.n?v.jobs.complete+' / '+v.jobs.n:'—',t('功課完成','Homework')]]:[])].map(([x,k])=>`<div><b>${x}</b><span>${k}</span></div>`).join('')}</div></section>`
 }
 function editor(){
  return `<section class="card20"><div class="row20"><h2>${I('PenLine',20)} ${t('教師評語','Teacher comment')}</h2>${btn('resetNote',t('還原建議','Reset'),'RotateCcw','link20')}</div>
  <p class="hint20">${t('評語會加入家長版 PDF 和月報草稿。','Included in the parent PDF and monthly draft.')}</p>
  <textarea id="comment20" aria-label="${t('教師評語','Teacher comment')}" maxlength="320" rows="5">${esc(draft.note)}</textarea>
  <div class="row20"><small id="limit20"></small>${btn('use',t('套用至月報','Use in monthly note'),'Check','soft20')}</div>
  <div class="tip20"><b>${t('建議在家練習','At-home practice')}</b><p>${esc(c.action)}</p></div></section>`
 }
 function homework(){
  if(!v.jobs)return ''
  const j=v.jobs
  return `<section class="card20"><div class="row20"><h2>${I('ClipboardList',20)} ${t('本月到期功課','Homework due')}</h2>${link(url('assignments'),t('功課中心','Homework'),'ChevronRight')}</div><p class="hint20">${c.homework}</p>
  ${v.rows.map(r=>`<div class="job20"><div><small>${R.date(r.j.end)}</small><b>${esc(r.j.title&&r.j.title!=='#auto'?r.j.title:r.j.axis>=0?Diagnosis.groups[r.j.axis][en]:t('數學練習','Maths practice'))}</b></div><span>${r.done}/${r.j.ids.length}</span><b class="${r.complete?'ok20':r.late?'late20':'open20'}">${r.complete?(r.onTime?t('準時','On time'):t('遲交','Late finish')):r.late?t('逾期','Overdue'):t('進行中','Open')}</b></div>`).join('')}</section>`
 }
 function compose(){
  history.replaceState(null,'',url('family')+(mine?'&mine=1':'&student='+index+'&rev='+db.rev)+'&month='+month+(draft.kind==='homework'?'&kind=homework&job='+draft.job:''))
  $('compose20').innerHTML=`<div class="row20"><h2>${I('NotebookPen',21)} ${t('WhatsApp 訊息','WhatsApp message')}</h2><span class="status20">${t('草稿','Draft')}</span></div>
  <div class="kinds20">${Object.entries(c.options).map(([k,s])=>btn('kind:'+k,s,'','','aria-pressed="'+(draft.kind===k)+'"')).join('')}</div>
  ${draft.kind==='homework'?'<div id="pick20">'+select('job20',t('跟進功課','Assignment'),[[-1,t('本月到期功課摘要','Due this month')],...person.jobs.flatMap((j,k)=>R.day(j.at)<=v.to?[[k,R.date(j.end)+' · '+(j.title&&j.title!=='#auto'?j.title:j.axis>=0?Diagnosis.groups[j.axis][en]:t('數學練習','Maths practice'))+' · '+j.ids.length+t(' 題',' Q')]]:[])],draft.job)+'</div>':''}
  <div class="bubble20"><b id="to20"></b><textarea rows="10" maxlength="1800" id="msg20" aria-label="${t('訊息內容','Message text')}">${esc(text())}</textarea></div>
  <div class="row20"><small id="counter20"></small>${btn('reset',t('還原範本','Reset template'),'RotateCcw','link20')}</div>
  <div class="actions20 send20">${btn('preview',t('預覽訊息','Preview'),'Eye')}${btn('copy',t('複製訊息','Copy message'),'Copy','primary20')}</div>
  <p class="hint20">${t('可直接編輯。複製後請先核對收件人，再自行貼上。離開或重新整理頁面會清除草稿。','Edit directly. Check the recipient before pasting. Drafts clear when you leave or reload the page.')}</p>`
  sync()
 }
 function sync(){
  $('to20').textContent=prefix()
  $('limit20').textContent=draft.note.length+' / 320'
  $('counter20').textContent=outgoing().length+t(' 字',' characters')
  for(const k of ['copy','preview'])document.querySelector('[data-f="'+k+'"]').disabled=!text().trim()
  $('counter20').title=t('訊息長度','Message length')
 }
 function details(){
  pop(c.month,`<p>${c.performance}</p>
  ${v.areas.map(x=>`<div class="job20"><span>${x.labels[en]}</span><small>${x.n+t(' 題',' Q')}</small><b>${pct(x.rate)}</b></div>`).join('')}
  <div class="tip20"><b>${t('上月紀錄','Previous month')}</b><p>${v.prior.n?pct(v.prior.rate)+' · '+v.prior.n+t(' 題',' Q'):t('未有評分','No grades')}</p></div>
  <p class="hint20">${t('只在兩個完整月份各有至少三題時比較百分點。兩月的試題難度可能不同。','Changes are shown for two complete months with at least three graded questions each. Difficulty may vary.')}</p>
  ${link(report(),t('完整學習報告（另選時段）','Full report with period filters'),'ChartNoAxesColumn')}`)
 }
 function guide(){
  pop(t('使用說明','Quick guide'),`<h3>${t('選擇紀錄','Choose records')}</h3><p>${t('選擇學生及月份。沒有班級時可先開啟示例。資料只來自這個瀏覽器，不會自動同步其他裝置。','Choose a student and month, or try the demo. Records stay in this browser and do not sync across devices.')}</p>
  <h3>${t('核對月份','Check the month')}</h3><p>${mine?reportText():hint()} ${t('「重做獲滿分」是指期內最近一次取得滿分，而且以往曾失分的題目。','Recovered means full marks this period on the latest attempt after an earlier loss.')}</p>
  <h3>${t('準備通訊','Prepare an update')}</h3><p>${t('可修改評語及不同類型的訊息。中英文草稿獨立保存於這一頁，切換語言不會翻譯自訂內容。已修改的訊息不會被評語自動覆蓋。','Edit the comment and each template separately. The two languages have independent drafts on this page. Custom text is not translated. Comment changes never overwrite edited messages.')}</p>
  <h3>${t('發送前檢查','Before sharing')}</h3><p>${t('預設不加入姓名。請檢查自行輸入的個人資料。系統沒有連接 WhatsApp，也不會傳送或記錄家長電話。','Names are off by default. Check personal details you type. No WhatsApp connection, automatic sending or phone-number storage.')}</p>`)
 }
 function sheet(){
  const el=document.createElement('canvas'),g=el.getContext('2d')
  el.width=1588;el.height=2246;g.scale(2,2)
  el.setAttribute('aria-label',t('家長版報告','Parent report'))
  const ink='#122b57',blue='#164bd0',muted='#475f7c',paper='#f1f6ff',white='#fff',gold='#ffdc7e'
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const font=(s,b)=>g.font=(b?'bold ':'')+s+'px "Segoe UI",Arial,"PingFang HK","Microsoft JhengHei",sans-serif'
  const line=(s,x,y,w,size=17,col=ink,b=false,align='left')=>{
   font(size,b);g.fillStyle=col;g.textAlign=align;g.fillText(String(s),x,y,w)
  }
  function paragraph(s,x,y,width,height,size=18,col=ink){
   const parts=s.trim().replace(/\s+/gu,' ').match(/[A-Za-z0-9]{1,24}[.,%]?|./gu)||[]
   for(;size>=12;size--){
    font(size,false);const rows=['']
    for(const a of parts){
     if(rows.at(-1)&&g.measureText(rows.at(-1)+a).width>width)rows.push('')
     if(a!==' '||rows.at(-1))rows[rows.length-1]+=a
    }
    if(rows.length*(size+6)>height)continue
    rows.forEach((r,j)=>line(r,x,y+size+j*(size+6),width,size,col));return
   }
   throw Error('Comment too long')
  }
  const heading=(y,s)=>{rect(45,y-17,5,20,blue);line(s,61,y,687,21,ink,true)}
  rect(0,0,794,1123,white);rect(0,0,794,166,ink);rect(0,0,794,7,gold)
  line('Σ   DSE Maths Hub',45,43,400,20,gold,true)
  line(demo?t('示例數據','SAMPLE DATA'):t('家長版','FAMILY COPY'),745,43,290,16,white,true,'right')
  line(t('數學學習月報','Monthly maths report'),45,94,440,32,white,true)
  line(c.month,747,94,245,23,gold,true,'right')
  line(c.range+'  HKT',45,137,337,17,white)
  line(shownName(),747,137,355,17,white,true,'right')
  const metrics=[[pct(v.rate),t('練習得分率','Practice score')],[v.n,t('已評題數','Graded questions')],[v.days,t('練習天數','Active days')],[v.recovered.length,t('重做獲滿分','Recovered')]]
  metrics.forEach(([q,k],j)=>{const x=45+j*178;rect(x,191,169,84,paper);line(k,x+13,218,143,16,muted);line(q,x+13,257,143,29,blue,true)})
  heading(319,t('各範疇表現','Performance by area'))
  v.areas.forEach((a,j)=>{
   const y=354+32*j
   line(a.labels[en],45,y,148,17,ink,true)
   rect(198,y-11,290,10,paper);rect(198,y-11,a.rate*290,10,blue)
   line(pct(a.rate),557,y,63,17,blue,true,'right')
   line(a.n+t(' 題',a.n===1?' question':' questions'),747,y,168,16,muted,false,'right')
  })
  line(t('「—」代表沒有已評分紀錄。','A dash indicates no marked questions.'),45,545,700,15,muted)
  heading(591,v.jobs?t('本月到期功課','Homework due this month'):t('卷別得分','Scores by paper'))
  paragraph(v.jobs?c.homework:v.byPaper.map(x=>t('卷'+(x.p===1?'一':'二'),'Paper '+x.p)+'   '+pct(x.rate)+' ('+x.score+' / '+x.max+')').join('   ·   '),45,607,699,64,17)
  heading(700,t('教師評語','Teacher comment'))
  paragraph(draft.note||'—',45,715,701,150)
  rect(45,881,704,121,'#fff5d7')
  line(t('在家跟進','At home'),61,911,673,19,ink,true)
  paragraph(c.action+' '+c.summary,61,923,665,76,17)
  paragraph(reportText(),45,1022,698,47,15,muted)
  rect(45,1079,704,1,'#d2ddeb')
  line('DSE Maths Hub     /     '+R.date(today),45,1103,500,14,muted)
  line('1 / 1',748,1103,120,15,blue,true,'right')
  return el
 }
 function preview(){
  try{
   const canvas=sheet()
   pop(t('家長版月報','Parent report'),`<div class="row20 pdftools20"><small>${esc(shownName())} · A4</small>${btn('download',t('下載 PDF','Download PDF'),'Download','primary20')}</div><p role="status" id="file20"></p><div id="page20"></div>`,true)
   $('page20').append(canvas)
  }catch{pop(t('無法建立預覽','Preview unavailable'),t('請縮短評語並重試。','Please shorten the comment and retry.'))}
 }
 async function download(el){
  if(busy||!verify())return
  const out=$('file20'),canvas=$('page20').firstElementChild
  busy=true;el.disabled=true;out.textContent=t('正在製作 PDF…','Preparing PDF…')
  try{
   if(!window.PDFLib)await new Promise((ok,fail)=>{const tag=document.createElement('script');tag.src='pdf-lib.min.js';tag.onload=ok;tag.onerror=fail;document.head.append(tag)})
   const doc=await PDFLib.PDFDocument.create()
   doc.setTitle('DSE Maths | Family report')
   const img=await doc.embedJpg(canvas.toDataURL('image/jpeg',.96))
   doc.addPage([595.28,841.89]).drawImage(img,{x:0,y:0,width:595.28,height:841.89})
   const bytes=await doc.save()
   if(!out.isConnected||!modal.open||!verify())return
   const a=document.createElement('a'),u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   a.href=u;a.download='Maths-'+(demo?'Demo-':'')+'Family-'+month+'-'+L()+'.pdf';a.textContent=t('再次下載','Download again');a.className='link20'
   out.textContent=a.download+'  ';out.append(a);a.click()
   setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},180000)
  }catch{out.textContent=t('未能建立 PDF，請重新載入後再試。','Could not create the PDF. Reload and try again.')}
  finally{busy=false;el.disabled=false}
 }
 function confirmReset(k){
  const note=k==='resetNote'
  const type=k==='use'?'month':draft.kind
  const apply=()=>{
   if(note){draft.note=c.comment;$('comment20').value=draft.note}
   else{delete draft.messages[slot(type)];draft.kind=type}
   compose()
   if(k==='use')$('compose20').scrollIntoView({block:'nearest'})
  }
  if(note?draft.note===c.comment:draft.messages[slot(type)]==null){apply();return}
  pop(t('取代已修改的文字？','Replace your edits?'),`<p>${note?t('教師評語將還原為原本建議。','The teacher comment will return to its original suggestion.'):t('這一款訊息將使用最新範本，取代手動修改。','The current template will replace your edits to this message.')}</p>
  <div class="actions20">${btn('close',t('取消','Cancel'))}<button id="replace20" class="primary20">${t('確認取代','Replace')}</button></div>`)
  $('replace20').onclick=()=>{modal.close();apply()}
 }
 async function copyMsg(){
  if(!text().trim()||!verify())return
  const value=outgoing()
  try{
   await navigator.clipboard.writeText(value)
   if(modal.open&&$('feedback20'))$('feedback20').textContent=t('已複製，未傳送。','Copied. Nothing was sent.')
   else toast(t('已複製，未傳送。','Copied. Nothing was sent.'))
  }catch{
   pop(t('手動複製','Copy manually'),`<p>${t('請長按或按 Ctrl/Cmd + C 複製已選取的文字。','Press and hold or use Ctrl/Cmd + C to copy the selected text.')}</p><textarea id="manual20" rows="12" readonly>${esc(value)}</textarea>`)
   $('manual20').focus();$('manual20').select()
  }
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-f]');if(!el)return
  const [op,k]=el.dataset.f.split(':')
  switch(op){
   case 'lang':en=1-en;render();break
   case 'help':guide();break
   case 'pdf':if(verify())preview();break
   case 'download':download(el);break
   case 'close':modal.close();break
   case 'detail':details();break
   case 'kind':draft.kind=k;compose();break
   case 'reset':case 'use':case 'resetNote':confirmReset(op);break
   case 'preview':if(verify())pop(t('訊息預覽','Message preview'),`<div class="preview20">${esc(outgoing())}</div><p class="hint20" id="feedback20">${t('請核對內容及收件人。','Check the text and recipient.')}</p>${btn('copy',t('複製訊息','Copy message'),'Copy','primary20')}`);break
   case 'copy':copyMsg();break
  }
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='msg20'){draft.messages[slot(draft.kind)]=e.target.value;sync()}
  if(e.target.id==='comment20'){
   draft.note=e.target.value
   if(draft.kind==='month'&&draft.messages.month==null)$('msg20').value=text()
   sync()
  }
 })
 document.addEventListener('change',e=>{
  const {id,value,checked}=e.target
  if(id==='job20'){draft.job=+value;compose();return}
  if(!['group20','student20','month20','named20'].includes(id)||!verify())return
  if(id==='named20'){draft.named=checked;sync();return}
  if(id==='month20')month=value
  else{
   index=id==='group20'?db.people.findIndex(s=>s.group===value):+value
   person=db.people[index]
  }
  render()
 })
 modal.addEventListener('close',()=>{if(!modal.open)modal.replaceChildren()})
 addEventListener('storage',e=>{
  if(demo||warning)return
  if(e.key===null||(!mine?e.key===key:['dse-math-study-v1','wongsir.math.p2.v1'].includes(e.key)))stale()
 })
 addEventListener('pageshow',e=>{if(e.persisted&&!warning){if(mine&&!demo)load();else verify()}})
 load()
})()
