'use strict'
const $=id=>document.getElementById(id), key='dse-topic-bank-v1',secs=['A1','A2','B'],years=Array.from({length:15},(_,i)=>2026-i)
function load(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
const prev=load(),defaultFilter=()=>({sec:'',topics:[],from:2012,to:2026,min:0,max:99,query:'',topicQuery:'',state:'',sort:'year'})
let language=({zh:'zh-Hant',en:'en'})[new URLSearchParams(location.search).get('lang')]||prev.language||'zh-Hant'
const fullText = new Map()
let completed=prev.completed||[],banks,bank,map,index,view='bank',f={...defaultFilter(),...prev.filters},selected=[],opts={},saved=prev.saved||[],favs=prev.favs||[],notes=prev.notes||{},historyUsed=prev.historyUsed||{},page=0,expanded=prev.expanded??true,fold=prev.fold||false,collapsed=false,stepIndex=1,undo=null,result=[],reader=null,files=[],busy=false,draft=[],dialogType='',currentId=prev.currentId||'',genState=prev.gen||{},dragging=null
const T=(zh,en)=>language==='en'?en:zh,esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const icon=(k,w=18)=>k?'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+svgPaths[k]+'</svg>':''
const btn=(a,label,k='',cls='',arg='',attr='')=>'<button type="button" class="'+cls+'" data-a="'+a+'" data-v="'+esc(arg)+'" '+attr+'>'+icon(k)+label+'</button>'
const ib=(a,label,k,arg='',cls='')=>btn(a,'',k,'ico '+cls,arg,'title="'+esc(label)+'" aria-label="'+esc(label)+'"')
const opt=(list,val)=>list.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
const field=(name,label,value='',type='text',attrs='')=>'<label>'+label+'<input type="'+type+'" id="'+name+'" name="'+name+'" value="'+esc(value)+'" '+attrs+'></label>'
const check=(name,label,on=false)=>'<label class="check"><input type="checkbox" name="'+name+'" id="'+name+'" '+(on?'checked':'')+'>'+label+'</label>'
const sum=rows=>rows.reduce((n,q)=>n+q.marks,0), count=n=>n+T(' 題',n===1?' question':' questions'), marks=n=>n+T(' 分',' marks'),minutes=n=>n+T(' 分鐘',' min')
const chosen=()=>selected.map(id=>map.get(id)).filter(Boolean)
const defaultTitle=()=>T('數學課題練習','Mathematics Topic Practice')
function localizedTitle(value){
 const title=String(value||'').trim().slice(0,64)
 if(!title||['數學課題練習','Mathematics Topic Practice'].includes(title))return defaultTitle()
 // Translate standard titles in older drafts without rewriting custom titles.
 const match=title.match(/^(?:(\d{4})\s+)?HKDSE\s*(?:數學卷一|Math(?:ematics|s) Paper 1)$/i)
 return match?((match[1]?match[1]+' ':'')+'HKDSE '+T('數學卷一','Mathematics Paper 1')):title
}
function paperFilename(mode){
 const title=localizedTitle(opts.title).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')
 const edition={plain:'Student',student:'Revision',teacher:'Teacher',pair:'Student_Teacher'}[mode]
 return title+'_'+T('ZH','EN')+'_'+edition+(mode==='pair'?'.zip':'.pdf')
}
function options(o={}){
 return {title:localizedTitle(o.title),name:String(o.name||'').slice(0,36),className:String(o.className||'').slice(0,36),date:String(o.date||'').slice(0,10),duration:Math.max(0,Math.min(999,+o.duration||0))||'',cover:o.cover!==false,extraSpace:!!o.extraSpace,breaks:Array.isArray(o.breaks)?o.breaks.filter(id=>map.has(id)):[],mode:['plain','student','teacher','pair'].includes(o.mode)?o.mode:'plain',sort:'manual'}
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify({selected,language,options:opts,filters:f,expanded,fold,saved,favs,notes,completed,currentId,historyUsed,gen:genState}))}
 catch{toast(T('裝置無法儲存，請匯出設定。','Storage unavailable. Export your settings.'))}
}
function toast(s,action=false){
 const el=$('toast');clearTimeout(toast.timer);el.innerHTML=esc(s)+(action?btn('undo',T('復原','Undo'),'Undo2'):'');el.hidden=false;toast.timer=setTimeout(()=>el.hidden=true,5500)
}
function setLang(lang){
 language=lang;bank=banks[lang];map=new Map(bank.questions.map(q=>[q.id,q]))
 document.documentElement.lang=lang;document.title=T('DSE 數學題庫','DSE Maths Studio')
 opts.title=localizedTitle(opts.title)
}
function restore(recipe){
 const rows=[...new Set(recipe.selected)].map(id=>map.get(id)).filter(Boolean)
 selected=(['latest','year','topic'].includes(recipe.options?.sort)?BankPDF.ordered(rows,bank.topics,recipe.options.sort):rows).map(q=>q.id);opts=options(recipe.options)
}
async function init(){
 const [zh,en]=await Promise.all(['bank.json','bank-en.json'].map(u=>fetch(u,{cache:'no-cache'}).then(r=>r.json())))
 banks={'zh-Hant':zh,en};setLang(language)
 // Keep exact exam filters independent of numbers and letters in the full text.
 for(const q of [...zh.questions,...en.questions]){
  if(!q.transcript)continue
  const text=Object.values(q.transcript).join(' ').toLowerCase().replace(/\s+/g,' ')
  fullText.set(q.id,((fullText.get(q.id)||'')+' '+text))
 }
 index=new Map(zh.questions.map(q=>{const e=en.questions.find(t=>t.id===q.id);return [q.id,[q.year,q.section,'Q'+q.number,q.number,q.topicName,q.subtopic,zh.topics.find(t=>t.id===q.topic)?.focus,e.topicName,e.subtopic,en.topics.find(t=>t.id===q.topic)?.focus].join(' ').toLowerCase()]}))
 restore({selected:prev.selected||[],options:prev.options})
 const url=new URL(location.href)
 const practice=url.searchParams.get('practice')
 const item=map.get(url.searchParams.get('item'))
 if(bank.topics.some(t=>t.id===practice)){
  f={...defaultFilter(),topics:[practice]}
  url.searchParams.delete('practice')
  url.searchParams.delete('item')
  history.replaceState(history.state,'',url)
 }
 const page=url.searchParams.get('view')
 if(['smart','saved','builder'].includes(page)){nav(page);return}
 const section=url.searchParams.get('study')
 if(['train','plan','stats','mistakes'].includes(section)){Study.action('studyPage',section);return}
 render()
 if(item && item.topic===practice && result.some(q=>q.id===item.id)){
  const ref=item.year+' · Q'+item.number+' · '+marks(item.marks)
  const available=await fetch(item.student[0].asset,{method:'HEAD'}).then(r=>r.ok).catch(()=>false)
  if(view!=='bank'||dialogType||!result.some(q=>q.id===item.id))return
  if(available)openQuestion(item.id)
  else modal(ref,'<h3>'+esc(item.topicName)+'</h3><p>'+esc(item.subtopic)+'</p><p>'+T('這份原卷暫未能在網上顯示。請在完整講義的目錄選擇相同年份及題號，查看試題及評卷。','This source paper is unavailable online. In the full booklet, select this year and question in the contents for the question and marking scheme.')+'</p>'+revisionLink(item.topic,true),'reference')
 }
}
function renderHeader(){
 const action=!selected.length?btn('start',T('製作試卷','Build paper'),'FilePlus2','primary build'):
  view==='builder'&&stepIndex===2?btn('step',T('預覽 PDF','Preview PDF'),'Eye','primary build',3):
  btn('format',T('匯出 PDF','Export PDF')+' <strong>'+selected.length+'</strong>','Download','primary build')
 const links=[['bank',T('課題題庫','Question bank'),'LibraryBig'],['smart',T('智能出卷','Generator'),'WandSparkles'],['saved',T('我的試卷','My papers'),'FolderOpen'],['study',T('學習中心','Study'),'GraduationCap']]
 $('top').innerHTML='<div class="bar"><button class="brand" data-a="hub"><b>'+icon('Sigma',26)+'</b>'+T('DSE 數學題庫','DSE Maths')+'</button><nav>'+links.map(([a,t,i])=>btn(a,t,i,view===a?'active':'')).join('')+'</nav><div class="end">'+btn('lang',T('English','繁中'),'Globe','lang')+action+'</div></div>'
 $('mobile').innerHTML=[...links.slice(0,2),['basket',T('已選','List')+' ('+selected.length+')','ClipboardList'],links[2],links[3]].map(([a,t,i])=>btn(a,({bank:T('題庫','Bank'),smart:T('出卷','Create'),saved:T('試卷','Papers'),study:T('學習','Study')})[a]||t,i,view===a||a==='basket'&&view==='builder'?'active':'')).join('')
}
function render(){
 renderHeader()
 $('app').innerHTML=view==='bank'?bankPage():view==='builder'?builder():view==='smart'?smart():view==='study'?Study.panel():archive()
 if(view==='bank')refresh()
 if(view==='smart'&&draft.length)showDraft()
 if(view==='study')Study.after()
 persist()
}
function nav(v){$('toast').hidden=true;if(view==='study'&&v!=='study')Study.stop();closeDialog();view=v;render();window.scrollTo(0,0)}
function hero(title,sub){return '<div class="hero"><h1>'+title+'</h1><div>'+sub+'</div></div>'}
function revisionLink(topic='',compact=false){
 const target='revision/?lang='+T('zh','en')+(topic?'#'+encodeURIComponent(topic):'')
 return '<a class="revisionLink'+(compact?' compact':'')+'" href="'+target+'">'+icon('BookOpen',18)+(compact?T('溫習筆記','Review notes'):T('分課題溫習筆記','Revision notes'))+icon('ChevronRight',16)+'</a>'
}
function bankPage(){
 const heading=T('數學必修部分 · 卷一','Mathematics · Paper 1')
 return `<section class="bankHero">
   <div class="eyebrow">HKDSE <i></i> 2012 – 2026</div>
   <h1>${heading}</h1>
   <div class="heroMeta"><span>${icon('Layers',17)}${bank.topics.length} ${T('個課題','topics')}</span>
     <span>${icon('Files',17)}${count(bank.questions.length)}</span>${revisionLink()}</div>
   <a class="revisionLink" style="margin:12px 6px 0 0" href="geometry/?lang=${T('zh','en')}&amp;q=2024-18">${T('3D 幾何研習室','3D Geometry Lab')} ${icon('ChevronRight',16)}</a>
   <a class="revisionLink" style="margin-top:12px" href="paper2/index.html?lang=${T('zh','en')}">${T('卷二互動練習','Paper 2 practice')} ${icon('ChevronRight',16)}</a>
 </section>
 <div id="workspace" class="workspace${fold?' fold':''}${collapsed?' collapsed':''}">
  <aside class="panel side" id="side"></aside>
  <section class="middle" aria-labelledby="heading">
   <div class="bankSearch">
    <div class="search">${icon('Search',21)}<input type="search" id="query" aria-label="${T('搜尋題庫','Search bank')}" value="${esc(f.query)}" placeholder="${T('課題、年份或題號','Topic, year or Q no.')}"></div>
    ${btn('filters',T('篩選','Filters'),'SlidersHorizontal','filterBtn outline')}
    ${collapsed?ib('fold',T('展開試卷','Show basket'),'PanelRight','','wide outline'):''}
   </div>
   <div class="row headline">
    <div id="sections" class="sections" role="group" aria-label="${T('試卷分部','Paper section')}"></div>
    <div class="end"><select id="sort" aria-label="${T('排序','Sort')}">${opt([['year',T('年份由新至舊','Newest first')],['old',T('年份由舊至新','Oldest first')],['low',T('分數由低至高','Lowest marks')],['high',T('分數由高至低','Highest marks')]],f.sort)}</select>
    <div class="switch">${ib('expand',T('顯示題幹','Expanded'),'Rows3','yes',expanded?'on':'')}${ib('expand',T('精簡列表','Compact'),'List','no',!expanded?'on':'')}</div></div>
   </div>
   <div id="chips"></div><div class="row tools"><h2 id="heading" aria-live="polite"></h2><div id="bulk" class="end"></div></div>
   <div id="list"></div>
  </section><aside class="panel basket" id="basket"></aside>
 </div>`
}
function matches(q,topic=true){
 if(q.year<f.from||q.year>f.to||q.marks<f.min||q.marks>f.max)return false
 if(topic&&((f.sec&&q.section!==f.sec)||(f.topics.length&&!f.topics.includes(q.topic))))return false
 if(f.state==='done'&&!completed.includes(q.id)||f.state==='fav'&&!favs.includes(q.id)||f.state==='chosen'&&!selected.includes(q.id)||f.state==='unused'&&selected.includes(q.id))return false
 return f.query.trim().toLowerCase().replace(/(\d{4})年/g,'$1').replace(/第\s*(\d+)\s*題/g,'q$1').replace(/q\s+(\d+)/g,'q$1').split(/[\s,，·]+/).every(w=>!w||(/^(?:q\d+|20\d\d|a[12]|b|\d{1,2})$/.test(w)?index.get(q.id).split(' ').includes(w):index.get(q.id).includes(w)||fullText.get(q.id)?.includes(w)))
}
const dateSelect=(a,val)=>'<select id="'+a+'" aria-label="'+(a.endsWith('from')?T('開始年份','From'):T('結束年份','Until'))+'">'+opt(years,val)+'</select>'
function topicsHTML(){
 const a=bank.questions.filter(q=>matches(q,false))
 return bank.topics.filter(t=>(!f.sec||t.section===f.sec)&&Object.values(banks).some(b=>b.topics.find(o=>o.id===t.id).name.toLowerCase().includes(f.topicQuery.toLowerCase()))).map(t=>btn('topic','<span>'+(!f.sec?'<small class="s'+t.section+'">'+t.section+'</small> ':'')+esc(t.name)+(t.focus?' · '+esc(t.focus):'')+'</span><em>'+a.filter(q=>q.topic===t.id).length+'</em>','','topic '+(f.topics.includes(t.id)?'on':''),t.id,'aria-pressed="'+f.topics.includes(t.id)+'"')).join('')||T('沒有相符課題','No topics')
}
function filters(){
 return '<div class="row"><h3>'+icon('SlidersHorizontal')+T('篩選條件','Filters')+'</h3>'+btn('reset',T('重設','Reset'),'','text end')+ib('hideFilters',T('收起篩選','Hide filters'),'PanelLeft','','wide')+'</div>'+
 '<h4>'+T('年份範圍','Years')+'</h4><div class="years">'+dateSelect('from',f.from)+'–'+dateSelect('to',f.to)+'</div><div class="quick">'+[3,5,1].map(n=>btn('recent',n===1?'2026':T('近 '+n+' 年',n+' yrs'),'',f.from===2027-n&&f.to===2026?'on':'',n)).join('')+'</div>'+
 '<details '+(f.min||f.max!==99||f.state?'open':'')+'><summary>'+T('分數及選題狀態','Marks & status')+'</summary><div class="years">'+['min','max'].map((v,i)=>'<select id="'+v+'" aria-label="'+(i?'Max':'Min')+'">'+opt([[i?99:0,i?T('最高','Max'):T('最低','Min')],...Array.from({length:15},(_,j)=>j+1)],f[v])+'</select>').join('')+'</div><select id="state" aria-label="'+T('選題狀態','Selection status')+'">'+opt([['',T('所有題目','All questions')],['fav',T('我的收藏','Bookmarks')],['done',T('已完成','Completed')],['chosen',T('已選','Selected')],['unused',T('未選','Unselected')]],f.state)+'</select></details>'+
 '<h4>'+T('課題','Topics')+'</h4><div class="search small">'+icon('Search',16)+'<input id="topicQuery" aria-label="'+T('搜尋課題','Find a topic')+'" type="search" placeholder="'+T('搜尋課題','Find a topic')+'" value="'+esc(f.topicQuery)+'"></div><div id="topics">'+topicsHTML()+'</div><p class="muted">'+T('A2 已收錄 2012–2026 年每年第 10 至 14 題。2026 年中文題目沿用翻譯版，可查看中文評卷參考。','A2 covers Q10–14 in every paper from 2012 to 2026. The 2026 Chinese questions are translations.')+'</p>'
}
function qref(q){return '<span class="section s'+q.section+'">'+q.section+'</span> <b>'+q.year+' · Q'+q.number+'</b>'}
function geometryLink(q){
 if(!["B-2012-18","B-2013-18","B-2014-17","B-2015-18","B-2015-19","B-2016-19","B-2016-20","B-2017-19","B-2018-17","B-2018-18","B-2018-19","B-2019-17","B-2019-18","B-2019-19","B-2020-17","B-2020-19","B-2021-18","B-2021-19","B-2022-18","B-2022-19","B-2023-17","B-2023-19","B-2024-17","B-2024-18","B-2025-18","B-2025-19","B-2026-16","B-2026-17","B-2026-19"].includes(q.id))return ''
 return '<a class="revisionLink compact" style="margin:0 0 10px" target="_blank" rel="noopener" href="geometry/?lang='+T('zh','en')+'&amp;q='+q.year+'-'+q.number+'">'+T('3D 互動解題','3D walkthrough')+icon('ChevronRight',16)+'</a>'
}
function card(q){
 const has=selected.includes(q.id),fav=favs.includes(q.id)
 return '<article class="panel card '+(has?'picked ':'')+(expanded?'expanded':'compactCard')+'"><div class="row questionHead">'+qref(q)+'<span class="tag">'+esc(q.topicName)+'</span><span class="end mark">'+marks(q.marks)+'</span>'+ib('fav',T('收藏','Bookmark')+' '+q.id,'Bookmark',q.id,fav?'gold':'')+'</div>'+
 (expanded?`<button class="stem" data-a="read" data-v="${q.id}" aria-label="${T('查看全題','Full question')} · ${esc(q.subtopic)}">
   <span class="stemFallback">${esc(q.subtopic)}</span>
   <img loading="lazy" decoding="async" width="1288" height="526" alt="${esc(q.subtopic)}" src="${language==='en'?'en/':''}stems/${q.id}.webp?v=a2type1">
 </button>`:'<p>'+esc(q.subtopic)+'</p>')+
 geometryLink(q)+'<div class="row cardfoot"><small>'+icon('Files',15)+q.student.length+T(' 頁',q.student.length===1?' page':' pages')+'</small>'+btn('singleStudy',T('練習','Try'),'PenLine','text end',q.id)+btn('read',T('查看全題','Full question'),'Expand','text',q.id)+btn('pick',has?T('已加入','Added'):T('加入試卷','Add'),has?'Check':'Plus',has?'primary':'soft',q.id,'aria-pressed="'+has+'" title="'+(has?T('從試卷移除','Remove from paper'):T('加入試卷','Add to paper'))+'"')+'</div></article>'
}
// A missing preview must not prevent opening a question or selecting it for export.
document.addEventListener('error',e=>{
 if(e.target.matches?.('.stem img'))e.target.remove()
},true)
function refresh(){
 $('sections').innerHTML=['',...secs].map(s=>btn('sec',s||T('全部','All'),'',s===f.sec?'on':'',s,'aria-pressed="'+(s===f.sec)+'"')).join('')
 $('sort').value=f.sort
 const old=$('side').scrollTop;$('side').innerHTML=filters();$('side').scrollTop=old
 updateList();$('basket').innerHTML=basket()
}
function updateList(){
 result=bank.questions.filter(q=>matches(q)).sort((a,b)=>({old:a.year-b.year,low:a.marks-b.marks,high:b.marks-a.marks}[f.sort]||b.year-a.year)||a.number-b.number)
 const n=result.length,last=Math.max(0,Math.ceil(n/10)-1);page=Math.min(page,last)
 const chips=[...(f.sec?[['sec',f.sec]]:[]),...f.topics.map(id=>[id,id.split('-')[0]+' '+bank.topics.find(t=>t.id===id).name]),...(f.from!==2012||f.to!==2026?[['date',f.from===f.to?f.from:f.from+'–'+f.to]]:[]),...(f.state?[['state',$('state').selectedOptions[0].text]]:[]),...(f.min||f.max!==99?[['marks',marks(f.min+'–'+(f.max===99?'∞':f.max))]]:[])]
 $('heading').textContent=n?(page*10+1)+'–'+Math.min(n,page*10+10)+' / '+count(n):count(0)
 $('bulk').innerHTML=n?btn('addPage',n>10?T('加入本頁','Add page'):T('加入全部 '+n+' 題','Add all '+n),'SquareCheckBig','text')+(n>10?btn('addAll',T('加入全部','Add all'),'Plus','text'):''):''
 if($('query').value!==f.query)$('query').value=f.query
 if(dialogType==='filters'){
  $('dialog').querySelector('.modalhead h3').textContent=drawerTitle('filters')
  $('drawer').nextElementSibling.textContent=T('顯示 '+n+' 題','Show '+count(n))
 }
 $('chips').innerHTML=chips.map(([v,t])=>btn('chip',esc(t),'X','soft',v)).join('')+(chips.length&&f.query?btn('global',T('搜尋全題庫','Search all'),'Search','text'):'')
 if(f.topics.length===1)$('chips').insertAdjacentHTML('beforeend',revisionLink(f.topics[0],true))
 $('list').innerHTML=n?result.slice(page*10,page*10+10).map(card).join('')+
 '<div class="row center">'+btn('page',T('上一頁','Previous'),'ChevronLeft','outline',-1,page?'':'disabled')+(page+1)+' / '+(last+1)+btn('page',T('下一頁','Next'),'ChevronRight','outline',1,page<last?'':'disabled')+'</div>':'<div class="panel blank">'+T('沒有符合篩選條件的題目。','No matching questions.')+btn('reset',T('重設篩選','Clear filters'),'RotateCcw','outline')+'</div>'
}

function pages(rows,mode=opts.mode){
 return (opts.cover?1:0)+Math.ceil(rows.length/22)+(mode==='student'?1:0)+(['teacher','student'].includes(mode)?Math.ceil(rows.filter(q=>q.examReview).length/3):0)+rows.reduce((v,q)=>v+(q[mode==='teacher'?'teacher':'student']?.length||0)+(mode==='student'?(q.marking?.length||0):0)+Number(opts.extraSpace||opts.breaks.includes(q.id)),0)
}
function stats(rows){
 return '<div class="stats">'+[[rows.length,T('已選題目','Selected')],[sum(rows),T('總分','Marks')],[Math.ceil(sum(rows)*1.5),T('預計分鐘','Est. min')]].map(([v,t])=>'<div><b>'+v+'</b><small>'+t+'</small></div>').join('')+'</div>'
}
function line(q,i,edit=false){
 return '<div class="item" draggable="true" data-id="'+q.id+'">'+icon('GripVertical',16)+'<button data-a="read" data-v="'+q.id+'"><b>'+(i+1)+'. '+q.year+' '+q.section+' Q'+q.number+'</b><small>'+esc(q.topicName)+' · '+marks(q.marks)+'</small></button><div class="end">'+(edit?btn('space',T('作答頁','Space'),'FilePlus2',opts.breaks.includes(q.id)||opts.extraSpace?'soft':'text',q.id,opts.extraSpace?'disabled':''):'')+ib('up',T('上移','Up'),'ChevronUp',q.id)+ib('down',T('下移','Down'),'ChevronDown',q.id)+ib('remove',T('移除','Remove'),'X',q.id)+'</div></div>'
}
function basket(){
 const a=chosen()
 return '<div class="row"><h3>'+icon('ClipboardList',21)+T('目前試卷','Current paper')+'</h3>'+ (a.length?btn('clear',T('清空','Clear'),'','text end'):'')+ib('fold',T('收起','Collapse'),'PanelRight','','wide '+(!a.length?'end':''))+'</div>'+stats(a)+
 (a.length?`<div class="sectionTotal">${secs.map(s=>'<span class="s'+s+'">'+s+' · '+a.filter(q=>q.section===s).length+'</span>').join('')}</div>
 <div class="pickedList">${a.map((q,i)=>line(q,i)).join('')}</div>
 <small class="paperInfo">${pages(a)}${opts.mode==='pair'?' / '+pages(a,'teacher'):''}${T(' 頁 · ',' pages · ')}${modeName(opts.mode)}</small>
 ${btn('format',T('匯出 PDF','Export PDF'),'Download','primary full')}
 <div class="paperActions">${btn('builder',T('編排試卷','Arrange'),'FilePenLine','outline')}${btn('save',T('儲存草稿','Save draft'),'Save','outline')}</div>
 <details><summary>${T('課題分佈','Topics')}</summary>${bank.topics.filter(t=>a.some(q=>q.topic===t.id)).map(t=>'<p>'+t.section+' '+t.name+' · '+a.filter(q=>q.topic===t.id).length+'</p>').join('')}</details>`:
 `<div class="blank"><img src="empty.svg" alt=""><b>${T('尚未加入題目','No questions yet')}</b>
 <small>${T('按「加入試卷」選題，或直接加入全卷。','Add questions individually or start with a full paper.')}</small></div>
 ${btn('latestPaper',T('加入 '+years[0]+' 全卷','Add '+years[0]+' paper'),'FilePlus2','primary full')}
 ${btn('smart',T('智能出卷','Generate paper'),'WandSparkles','outline full')}`)
}
function latestQuestions(){
 return bank.questions.filter(q=>q.year===years[0]).sort((a,b)=>a.number-b.number).map(q=>q.id)
}
function startPaper(){
 modal(T('製作試卷','Build paper'),btn('browse',T('自行選題','Choose questions'),'LibraryBig','primary full')+
  btn('latestPaper',T('加入 '+years[0]+' 全卷','Add '+years[0]+' paper'),'FilePlus2','outline full')+
  btn('smart',T('智能出卷','Generate paper'),'WandSparkles','outline full'),'startPaper')
}
function closeDialog(){if(busy)return;$('dialog').close();$('dialog').replaceChildren();reader=null;dialogType='';renderId++;document.body.classList.remove('locked')}
function modal(title,body,kind){
 const d=$('dialog');dialogType=kind;d.className=kind;d.innerHTML='<div class="row modalhead"><h3>'+title+'</h3>'+ib('close',T('關閉','Close'),'X','','end')+'</div>'+body
 if(!d.open)d.showModal();if(kind==='loading')d.querySelector('button').hidden=true
 document.body.classList.add('locked')
}
function drawerTitle(type){
 return type==='filters'?T('篩選','Filters')+(f.sec?' · '+f.sec:''):T('已選題目','Selected')
}
function openDrawer(type){
 modal(drawerTitle(type),'<div id="drawer"></div>'+btn('close',type==='filters'?T('顯示 '+result.length+' 題','Show '+count(result.length)):T('完成','Done'),'Check','primary full'),type)
 $('drawer').append($(type==='filters'?'side':'basket'));$('drawer').firstChild.style.display='block'
}
function openQuestion(id){
 $('toast').hidden=true
 const source=view==='bank'&&result.some(q=>q.id===id)?result:view==='smart'?draft:chosen()
 reader={id,ids:source.map(q=>q.id),tab:'student',index:0,zoom:100}
 drawReader()
}
function drawReader(){
 const r=reader, q=map.get(r.id), list=q?q[r.tab]:files[r.file],n=q?list?.length:list.pages,pos=r.ids?.indexOf(r.id)
 if(q&&r.tab!=='notes'&&!n){modal(T('未能載入','Unavailable'),esc(q.id)+T(' 缺少頁面資料',' is missing page data'),'error');return}
 const title=q?qref(q)+' '+esc(q.topicName)+' · '+marks(q.marks):T('試卷預覽','Preview PDF')
 const tabs=q?[['student',T('題目','Question')],['marking',T('評卷參考','Marking')],['notes',T('筆記','Notes')]]:files.map((o,i)=>[i,modeName(o.mode)])
 modal(title,'<div class="readerbar">'+tabs.map(([v,t])=>btn('tab',t,'',(q?r.tab:r.file)===v?'soft':'',v)).join('')+
 (q?btn('pick',selected.includes(q.id)?T('已加入','Added'):T('加入試卷','Add'),selected.includes(q.id)?'Check':'Plus','primary end',q.id):btn('download',files.length>1?T('下載兩版 ZIP','Download ZIP'):T('下載 PDF','Download PDF'),'Download','primary end'))+'</div>'+
 (r.tab==='notes'?'<textarea id="notes" maxlength="4000" placeholder="'+T('輸入筆記，自動儲存在本機。','Notes saved on this device.')+'">'+esc(notes[r.id])+'</textarea>':
 '<div class="viewer"><div id="sheet"></div></div><div class="row center viewerTools">'+ib('zoom',T('縮小','Zoom out'),'ZoomOut',-25)+btn('fit',r.zoom+'%','','text')+ib('zoom',T('放大','Zoom in'),'ZoomIn',25)+ib('turn',T('上一頁','Previous page'),'ChevronLeft',-1)+'<select id="pageNo" aria-label="Page">'+opt(Array.from({length:n},(_,i)=>[i,(i+1)+' / '+n]),r.index)+'</select>'+ib('turn',T('下一頁','Next page'),'ChevronRight',1)+(q?'<a class="ico" target="_blank" rel="noopener" href="'+list[r.index].asset+'#page='+(list[r.index].page+1)+'" title="PDF">'+icon('SquareArrowOutUpRight')+'</a>':ib('onePdf','PDF','Download'))+'</div>')+
 (q?'<div class="row center">'+btn('changeQ',T('上一題','Previous'),'ChevronLeft','outline',-1,pos<=0?'disabled':'')+(pos+1)+' / '+r.ids.length+btn('changeQ',T('下一題','Next'),'ChevronRight','outline',1,pos>=r.ids.length-1?'disabled':'')+'</div>':''),'reader')
 if(q?.transcript?.[r.tab]){
  const details=document.createElement('details'), summary=document.createElement('summary'), text=document.createElement('div')
  details.className='transcript'
  summary.textContent=r.tab==='student'?T('查看及複製題文','View and copy question text'):T('查看及複製評卷文字','View and copy marking text')
  text.textContent=q.transcript[r.tab]
  details.append(summary,text)
  $('sheet').parentElement.before(details)
 }
 if(q?.examReview&&r.tab==='marking')$('sheet').insertAdjacentHTML('afterend','<section class="review"><h3>'+T('評分重點','Marking notes')+'</h3><p>'+esc(q.examReview.marking)+'</p><h3>'+T('考生表現','Candidate performance')+'</h3><p>'+esc(q.examReview.performance)+'</p></section>')
 if(q)$('dialog').querySelector('.readerbar').insertAdjacentHTML('beforeend',ib('complete',completed.includes(q.id)?T('取消完成標記','Mark incomplete'):T('標記為已完成','Mark complete'),'CircleCheck',q.id,completed.includes(q.id)?'done':''))
 if(r.tab!=='notes')displayPage(q?list:list.bytes,r.index,r.zoom)
}
function modeName(m){return ({plain:T('學生版 · 只有題目','Student · Questions only'),student:T('溫習版 · 卷末附評卷參考','Revision · Marking at end'),teacher:T('教師版 · 逐題評卷','Teacher · Inline marking'),pair:T('學生版＋教師版 ZIP','Student + Teacher ZIP')})[m]}
function paperOptions(){
 const modes=['plain','student','teacher','pair'].map(m=>[m,modeName(m)])
 const hasDetails=opts.name||opts.className||opts.duration||opts.date
 return `<h2>${T('試卷設定','Paper settings')}</h2>
 <div id="opts">
  <div class="inputs">
   <label>${T('PDF 版本','PDF edition')}<select id="mode" name="mode">${opt(modes,opts.mode)}</select></label>
   ${field('title',T('試卷名稱','Title'),opts.title,'text','maxlength="64"')}
  </div>
  ${check('cover',T('加入封面及學生資料','Cover and student details'),opts.cover)}
  ${check('extraSpace',T('每題加一頁作答紙','Extra page per question'),opts.extraSpace)}
  <details ${hasDetails?'open':''}>
   <summary>${T('班別、姓名、日期及時間（選填）','Class, name, date and time (optional)')}</summary>
   <div class="inputs">
    ${field('className',T('班別','Class'),opts.className)}
    ${field('name',T('學生姓名','Name'),opts.name)}
    ${field('date',T('日期','Date'),opts.date,'date')}
    ${field('duration',T('建議時間（分鐘）','Minutes'),opts.duration,'number','min="1" max="999"')}
   </div>
  </details>
 </div>
 <p class="muted">${T('保留原題編號、圖表、續頁和可點擊目錄。','Includes source IDs, diagrams, continuation pages and linked contents.')}</p>`
}
function builder(){
 const a=chosen(),n=a.length
 return '<div class="titlebar"><h1>'+T('製作試卷','Paper builder')+'</h1>'+btn('save',T('儲存','Save'),'Save','outline end','',n?'':'disabled')+'</div><div class="steps">'+[T('選題','Select'),T('編排','Arrange'),T('格式','Format'),T('預覽及下載','Preview')].map((t,i)=>btn('step','<em>'+(i+1)+'</em>'+t,'',stepIndex===i?'soft':'',i,!n&&i>1?'disabled':'')).join('')+'</div><div class="columns"><section class="panel form">'+
 (stepIndex===1?'<div class="row"><h2>'+T('題目次序','Question order')+'</h2><select id="order" class="end">'+opt([['manual',T('自訂次序','Custom')],['topic',T('按課題','By topic')],['year',T('最新優先','Newest')],['latest',T('課題及年份','Topic & year')]],'manual')+'</select></div><p class="muted">'+T('拖動題目或按上下鍵排序。每題另起一頁，按「作答頁」在該題後加一頁。','Drag or use the up/down controls. Each question starts a page. Space adds a working page.')+'</p>'+a.map((q,i)=>line(q,i,true)).join('')+btn('bank',T('繼續選題','Add questions'),'Plus','outline full'):
 paperOptions())+
 '</section><aside class="panel form" id="summary">'+summary()+'</aside></div>'
}
function summary(){
 const a=chosen()
 return '<h3>'+icon('FileText')+esc(opts.title)+'</h3>'+stats(a)+'<p>'+modeName(opts.mode)+'</p><p>'+(a.length?pages(a)+(opts.mode==='pair'?' / '+pages(a,'teacher'):''):'0')+T(' 頁 · A4',' pages · A4')+'</p><small>'+T('預計時間按每分 1.5 分鐘計算，可自行調整。','Estimate uses 1.5 min per mark. Set your own duration.')+'</small>'+btn('step',stepIndex===1?T('設定格式','Format'):T('預覽及下載','Preview & download'),stepIndex===1?'Settings2':'Eye','primary full',stepIndex+1,a.length?'':'disabled')+btn('export',T('匯出選題設定','Export settings'),'Download','text full')
}
async function generate(){
 if(busy||!selected.length)return
 busy=true;files=[];try{modal(T('正在製作 PDF','Preparing PDF'),'<p id="progress">…</p>','loading')
 opts.title=localizedTitle(opts.title)
 const rows=chosen()
 for(const mode of opts.mode==='pair'?['plain','teacher']:[opts.mode])BankPDF.validateQuestions(rows,{mode,language})
 for(const mode of opts.mode==='pair'?['plain','teacher']:[opts.mode]){
 const pdf=await BankPDF.build({questions:rows,topics:bank.topics,options:{...opts,mode,language},renderSheet,readAsset,onProgress:t=>$('progress').textContent=modeName(mode)+' · '+(language==='en'?t.replace('正在編排','Building').replace('題…','…').replace('正在儲存','Saving'):t)})
 files.push({...pdf,mode,name:paperFilename(mode)})
 }
 busy=false;reader={file:0,index:0,zoom:100};drawReader()
 }catch(e){busy=false;modal(T('未能產生 PDF','PDF generation failed'),'<p>'+esc(e.message)+'</p>'+btn('retry',T('重試','Retry'),'RefreshCw','outline'),'error')}
}

const presets=()=>[[T('基礎鞏固','Foundation'),15,3,0,0],[T('課題專操','Topic practice'),30,5,0,0],[T('混合練習','Mixed practice'),45,4,2,1],[T('補習課堂','Tutorial'),70,5,2,2],[T('考前重溫','Final review'),60,3,2,2],[T('重溫指定題目','Review selection'),10,0,0,0]]
function smart(){
 const g=genState
 return hero(T('智能出卷','Paper generator'),T('選擇練習目標，預覽題目後再加入試卷。','Choose a target and review your questions.'))+
 '<div class="columns"><section class="panel form"><h2>'+T('快捷範本','Presets')+'</h2><div class="presets">'+presets().map(([label,time],i)=>btn('preset',label+'<small>'+minutes(time)+'</small>',i===3?'GraduationCap':'Clock3',g.preset==i?'soft':'outline',i)).join('')+'</div>'+
 '<form id="gen"><div class="inputs">'+field('target',T('目標分數','Target marks'),g.target??30,'number','min="1" max="3000"')+field('time',T('時間（分鐘）','Duration (min)'),g.time??45,'number','min="1" max="999"')+
 '<label>'+T('開始年份','From')+dateSelect('gfrom',g.from||2012)+'</label><label>'+T('結束年份','To')+dateSelect('gto',g.to||2026)+'</label></div><h4>'+T('各分部題數','Questions per section')+'</h4><div class="triple">'+secs.map((s,i)=>field('n'+s,s,g[s]??[4,2,1][i],'number','min="0" max="'+bank.questions.length+'"')).join('')+'</div>'+
 '<p class="muted">'+T('全部填 0 時自由配搭，按目標分數估算題數。每分預計 1.5 分鐘。','Use zeros for automatic counts. Estimated time is 1.5 min per mark.')+'</p>'+
 '<details><summary>'+T('指定課題（預設全部）','Choose topics (default all)')+'</summary><div class="topicChecks">'+bank.topics.map(t=>check('t'+t.id,t.section+' · '+esc(t.name),g.topics?.includes(t.id))).join('')+'</div></details>'+
 check('avoid',T('排除最近 30 日已下載的題目','Skip questions downloaded in last 30 days'),g.avoid)+check('skipDone',T('排除已標記完成的題目','Exclude completed questions'),g.skipDone)+check('useSelected',T('只從已選題目抽題','Use current selection only'),g.useSelected)+check('useFav',T('只從收藏抽題','Use bookmarks only'),g.useFav)+
 btn('propose',T('產生建議試卷','Suggest questions'),'WandSparkles','primary full')+'</form></section><section class="panel form" id="proposal"><h2>'+T('選題建議','Suggested paper')+'</h2><div class="blank"><img src="empty.svg" alt="">'+T('設定條件後按「產生建議試卷」。','Set your criteria to see a draft.')+'</div></section></div>'
}
function readGen(){
 const g=genState
 Object.assign(g,{target:+$('target').value,time:+$('time').value,from:+$('gfrom').value,to:+$('gto').value,topics:bank.topics.filter(t=>$('t'+t.id).checked).map(t=>t.id),avoid:$('avoid').checked,skipDone:$('skipDone').checked,useSelected:$('useSelected').checked,useFav:$('useFav').checked})
 secs.forEach(s=>g[s]=+$('n'+s).value)
}
function propose(){
 if(!$('gen').reportValidity())return
 readGen();const g=genState
 if(g.from>g.to){toast(T('開始年份須早於或等於結束年份','Check year range'));return}
 const pool=bank.questions.filter(q=>q.year>=g.from&&q.year<=g.to&&(!g.topics.length||g.topics.includes(q.topic))&&(!g.avoid||!(Date.now()-historyUsed[q.id]<2592000000))&&(!g.skipDone||!completed.includes(q.id))&&(!g.useSelected||selected.includes(q.id))&&(!g.useFav||favs.includes(q.id)))
 const n=g.A1+g.A2+g.B, goal=g.target||Math.round(g.time/1.5)
 draft=suggest(pool,n?{A1:g.A1,A2:g.A2,B:g.B}:{all:Math.max(1,Math.round(goal/(sum(pool)/pool.length||5)))},goal)
 showDraft();persist();if(innerWidth<900)$('proposal').scrollIntoView({block:'start'})
}
function showDraft(){
 const g=genState,n=g.A1+g.A2+g.B,goal=g.target||Math.round(g.time/1.5)
 $('proposal').innerHTML='<h2>'+T('選題建議','Suggested paper')+'</h2>'+stats(draft)+'<p>'+T('目標','Target')+' · '+[n?count(n):'',marks(goal),minutes(g.time)].filter(Boolean).join(' · ')+'</p><p>'+secs.map(s=>s+' '+draft.filter(q=>q.section===s).length+(n?' / '+g[s]:'')).join('　')+'</p>'+
 (!draft.length?T('沒有符合條件的題目，請放寬年份、分部或課題。','No matches. Broaden your filters.'):
 ((n&&n!==draft.length)||sum(draft)!==goal||Math.ceil(sum(draft)*1.5)!==g.time?'<p class="warning">'+T('現有條件下建議此組合。分差 ','Suggested fit. Marks difference ')+(sum(draft)-goal)+T(' 分，預計時間相差 ',' · Time difference ')+minutes(Math.ceil(sum(draft)*1.5)-g.time)+T('。可調整題數或年份再試。',' . Adjust counts or years.')+'</p>':'')+
 btn('use',T('使用這份試卷','Use paper'),'Check','primary full')+btn('propose',T('重新抽題','Shuffle'),'RefreshCw','outline full')+draft.map(q=>btn('read',qref(q)+' '+esc(q.topicName)+'<small class="end">'+marks(q.marks)+'</small>','','draft',q.id)).join(''))
}
function archive(){
 return hero(T('我的試卷','My papers'),T('草稿儲存在本機瀏覽器，可匯出設定轉移到其他裝置。','Papers are saved in this browser. Export settings to transfer.'))+
 '<section class="panel form"><div class="row wrap">'+btn('new',T('新增試卷','New paper'),'Plus','primary')+btn('import',T('載入選題設定','Import settings'),'Upload','outline')+btn('save',T('儲存目前試卷','Save paper'),'Save','outline','',selected.length?'':'disabled')+'</div>'+
 (saved.length?saved.map(o=>'<div class="saved row wrap"><div><h3>'+esc(o.options.title)+'</h3><small>'+esc(o.options.className)+' · '+count(o.selected.length)+' · '+new Date(o.updated).toLocaleDateString()+'</small></div>'+btn('load',T('開啟','Open'),'FolderOpen','soft end',o.id)+ib('backup',T('匯出','Export'),'Download',o.id)+ib('delete',T('刪除','Delete'),'Trash2',o.id)+'</div>').join(''):'<div class="blank"><img src="empty.svg" alt="">'+T('尚未儲存試卷','No saved papers')+'</div>')+'</section>'
}
function recipe(){return {type:'dse-topic-bank-selection',version:2,language,selected:[...selected],options:{...opts,breaks:[...opts.breaks]}}}
function save(){
 if(dialogType==='basket')doClose()
 modal(T('儲存到我的試卷','Save to My papers'),field('draftTitle',T('試卷名稱','Title'),opts.title,'text','maxlength="64"')+'<p class="muted">'+T('草稿會保存在此瀏覽器。可匯出設定，在其他裝置重新載入。','Saved in this browser. Export your settings to use on another device.')+'</p>'+btn('confirmSave',T('儲存','Save'),'Save','primary full')+(currentId?btn('copy',T('另存副本','Save a copy'),'Copy','outline full'):''),'savePaper')
 $('draftTitle').select()
}
function storeDraft(copy=false){
 const title=$('draftTitle').value.trim()
 if(copy)currentId=''
 if(!title){$('draftTitle').focus();return}

 currentId||=String(Date.now());opts.title=title.slice(0,64)
 saved=[{...recipe(),id:currentId,updated:Date.now()},...saved.filter(p=>p.id!==currentId)]
 closeDialog();render();toast(T('已儲存到我的試卷','Saved to My papers'))
}
function exportSettings(o){download(JSON.stringify(o,null,2),o.options.title+'.json','application/json')}
function replace(o,id=''){
 $('toast').hidden=true;undo=null
 if(selected.length&&!confirm(T('取代目前的選題和設定？未儲存的改動將被取代。','Replace current selection and settings?')))return
 if(['zh-Hant','en'].includes(o.language)){setLang(o.language);const u=new URL(location.href);u.searchParams.set('lang',T('zh','en'));history.replaceState({},'',u)}
 restore(o);currentId=id;stepIndex=1;nav(selected.length?'builder':'bank')
}
$('import').onchange=async e=>{
 try{const o=JSON.parse(await e.target.files[0].text())
 if(o.type!=='dse-topic-bank-selection'||!Array.isArray(o.selected)||!o.selected.every(id=>map.has(id)))throw Error()
 replace(o)}catch{toast(T('無法載入，請檢查檔案及題號。','Invalid settings or question IDs.'))}e.target.value=''
}
function redraw(){
 const sidebar=$('side')?.scrollTop,y=scrollY, pos=document.querySelector('.pickedList')?.scrollTop,drawer=dialogType==='basket'
 if(drawer)closeDialog()
 render();if(drawer)openDrawer('basket')
 if(pos&&document.querySelector('.pickedList'))document.querySelector('.pickedList').scrollTop=pos
 if(sidebar&&$('side'))$('side').scrollTop=sidebar;window.scrollTo(0,y)
}
function change(ids,remove=false){
 const before=selected
 selected=remove?selected.filter(id=>!ids.includes(id)):[...new Set([...selected,...ids])]
 const delta=Math.abs(before.length-selected.length);if(!selected.length){stepIndex=1;currentId=''}
 if(delta){undo=before;toast((remove?T('已移除 ','Removed '):T('已加入 ','Added '))+count(delta),true)}
 else toast(T('題目已在試卷內','Already selected'))
 if(reader){drawReader();persist()}else redraw()
}
function move(id,to){const i=selected.indexOf(id);if(i<0||to<0||to>=selected.length)return;selected.splice(i,1);selected.splice(to,0,id);redraw()}
function doClose(){
 const type=dialogType
 if(type==='basket'||type==='filters'){
 const node=$(type==='basket'?'basket':'side');node.removeAttribute('style')
 if(type==='basket')$('workspace').append(node);else $('workspace').prepend(node)
 }
 closeDialog()
 if(type==='filters')document.querySelector('.middle').scrollIntoView()
 if(type==='reader'){if(view==='builder'&&!selected.length)stepIndex=1;redraw()}
}
function filterChange(){
 page=0;refresh();persist()
 if(!dialogType&&$('workspace').getBoundingClientRect().top<-50)$('workspace').scrollIntoView()

}
document.addEventListener('input',e=>{
 if(view==='study')Study.input(e.target)
 const el=e.target,id=el.id
 if(id==='query'){
  f.query=el.value;page=0;updateList();$('topics').innerHTML=topicsHTML();persist()
  if($('workspace').getBoundingClientRect().top<0)$('workspace').scrollIntoView()
 }
 if(id==='topicQuery'){f.topicQuery=el.value;$('topics').innerHTML=topicsHTML();persist()}
 if(id==='notes'){notes[reader.id]=el.value;persist()}
 if(el.closest('#opts')){opts=options({...opts,[id]:el.type==='checkbox'?el.checked:el.value});$('summary').innerHTML=summary();persist()}
 if(el.closest('#gen')){if(id==='time'&&Number(el.value)>0)$('target').value=Math.max(1,Math.floor(el.value/1.5));readGen();draft=[];$('proposal').innerHTML=T('條件已變更，請重新產生試卷。','Criteria changed. Generate a new draft.')}
})
document.addEventListener('change',e=>{
 if(view==='study')Study.changeField(e.target)
 const {id,value}=e.target
 if(['sort','state','from','to','min','max'].includes(id)){
 f[id]=['sort','state'].includes(id)?value:+value
 if(f.from>f.to)f[id==='from'?'to':'from']=+value
 if(f.min>f.max)f[id==='min'?'max':'min']=+value
 filterChange()
 }
 if(id==='pageNo'){reader.index=+value;drawReader()}
 if(id==='order'&&value!=='manual'){selected=BankPDF.ordered(chosen(),bank.topics,value).map(q=>q.id);redraw()}
})
document.addEventListener('dragstart',e=>{dragging=e.target.closest('[data-id]')?.dataset.id;if(dragging)e.dataTransfer.setData('text/plain',dragging)})
document.addEventListener('dragover',e=>{if(dragging&&e.target.closest('[data-id]'))e.preventDefault()})
document.addEventListener('drop',e=>{const row=e.target.closest('[data-id]');if(row&&dragging){e.preventDefault();move(dragging,selected.indexOf(row.dataset.id))}dragging=null})
document.addEventListener('dragend',()=>dragging=null)
$('dialog').oncancel=e=>{e.preventDefault();if(!busy)doClose()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||busy)return
 const a=b.dataset.a,v=b.dataset.v,r=reader
 switch(a){
 case 'hub':location.href='./?lang='+T('zh','en');break
 case 'lang':{
 setLang(T('en','zh-Hant'));const url=new URL(location.href);url.searchParams.set('lang',T('zh','en'));history.replaceState({},'',url);draft=draft.map(q=>map.get(q.id));render();break}
 case 'bank':case 'smart':case 'saved':nav(a);break
 case 'study':Study.action('studyPage','train');break
 case 'studyPage':case 'resumeStudy':case 'pauseStudy':case 'endStudy':case 'studyLimit':case 'beginStudy':case 'singleStudy':case 'studyDue':case 'studyReview':case 'revealStudy':case 'gradeStudy':case 'studyTurn':case 'studyZoom':case 'learnTab':case 'planStart':case 'planPaper':case 'weakPaper':case 'importStudy':case 'dropStudent':case 'exportStudy':case 'printStudy':Study.action(a,v);break
 case 'start':startPaper();break
 case 'browse':nav('bank');document.querySelector('.middle').scrollIntoView();break
 case 'latestPaper':{
  if(dialogType==='startPaper')closeDialog()
  if(view!=='bank')nav('bank')
  change(latestQuestions())
  if(innerWidth<=900&&dialogType!=='basket')openDrawer('basket')
  break}
 case 'format':case 'builder':stepIndex=a==='format'&&selected.length?2:1;nav('builder');break
 case 'step':if(+v===0)nav('bank');else if(+v===3)generate();else{stepIndex=+v;nav('builder')}break
 case 'expand':expanded=v==='yes';redraw();break
 case 'sec':if(f.sec!==v||f.topics.length||f.topicQuery){f.sec=v;f.topics=[];f.topicQuery='';$('side').scrollTop=0;filterChange()}break
 case 'topic':f.topics=f.topics.includes(v)?f.topics.filter(t=>t!==v):[...f.topics,v];filterChange();break
 case 'global':f={...defaultFilter(),query:f.query};filterChange();break
 case 'reset':f=defaultFilter();if($('side'))$('side').scrollTop=0;filterChange();break
 case 'recent':f.from=2027-v;f.to=2026;filterChange();break
 case 'chip':if(v==='sec'){f.sec='';f.topics=[]}else if(v==='date'){f.from=2012;f.to=2026}else if(v==='marks'){f.min=0;f.max=99}else if(v==='state')f.state='';else f.topics=f.topics.filter(t=>t!==v);filterChange();break
 case 'hideFilters':fold=true;render();break
 case 'filters':if(innerWidth>1050){fold=false;render()}else openDrawer(a);break
 case 'basket':if(view!=='bank'){stepIndex=1;nav('builder')}else openDrawer('basket');break
 case 'fold':collapsed=!collapsed;render();break
 case 'page':page+=+v;updateList();document.querySelector('.middle').scrollIntoView();break
 case 'complete':completed=completed.includes(v)?completed.filter(t=>t!==v):[...completed,v];persist();drawReader();break
 case 'fav':favs=favs.includes(v)?favs.filter(t=>t!==v):[...favs,v];redraw();break
 case 'pick':case 'remove':change([v],selected.includes(v));break
 case 'undo':if(undo){selected=undo;undo=null;$('toast').hidden=true;redraw()}break
 case 'clear':if(confirm(T('清空所有已選題目？','Clear all questions?')))change(selected,true);break
 case 'addPage':case 'addAll':
 if(a==='addAll'&&result.length>40&&!confirm(T('把篩選結果全部 '+result.length+' 題加入試卷？大型 PDF 需要較長時間製作。','Add all '+result.length+' questions? Large PDFs can take longer to generate.')))break
 change((a==='addAll'?result:result.slice(page*10,page*10+10)).map(q=>q.id));break
 case 'up':case 'down':move(v,selected.indexOf(v)+(a==='up'?-1:1));break
 case 'space':opts.breaks=opts.breaks.includes(v)?opts.breaks.filter(id=>id!==v):opts.breaks.concat(v);redraw();break
 case 'close':doClose();break
 case 'read':if(dialogType==='basket')doClose();openQuestion(v);break
 case 'tab':if(r.id)r.tab=v;else r.file=+v;r.index=0;drawReader();break
 case 'fit':case 'zoom':r.zoom=a==='fit'?100:Math.min(350,Math.max(50,r.zoom+Number(v)));drawReader();break
 case 'turn':r.index=Math.min((r.id?map.get(r.id)[r.tab].length:files[r.file].pages)-1,Math.max(0,r.index+Number(v)));drawReader();break
 case 'changeQ':r.id=r.ids[r.ids.indexOf(r.id)+Number(v)];r.index=0;drawReader();break
 case 'retry':generate();break
 case 'onePdf':case 'download':{
 const file=files[r.file];if(a==='download'&&files.length===2)download(zipPapers(files.map(o=>[o.name,o.bytes])),paperFilename('pair'),'application/zip');else download(file.bytes,file.name)
 selected.forEach(id=>historyUsed[id]=Date.now());persist();break}
 case 'preset':{
 readGen();const [,time,A1,A2,B]=presets()[v];Object.assign(genState,{preset:v,time,A1,A2,B,target:Math.floor(time/1.5),useSelected:v==='5'});draft=[];render();break}
 case 'propose':propose();break
 case 'use':replace({selected:draft.map(q=>q.id),options:{duration:genState.time,title:defaultTitle()}});break
 case 'save':save();break
 case 'confirmSave':case 'copy':storeDraft(a==='copy');break
 case 'new':replace({selected:[]});break
 case 'load':replace(saved.find(o=>o.id===v),v);break
 case 'delete':if(confirm(T('刪除此試卷？','Delete paper?'))){saved=saved.filter(o=>o.id!==v);if(currentId===v)currentId='';render()}break
 case 'backup':exportSettings(saved.find(o=>o.id===v));break
 case 'export':exportSettings(recipe());break
 case 'import':$('import').click();break
 }
})
window.addEventListener('pagehide',()=>{if(view==='study')Study.stop()})
window.addEventListener('pageshow',e=>{if(e.persisted&&view==='study')Study.action('studyPage','train')})
init().catch(e=>{console.error(e);$('app').textContent=T('題庫未能載入，請重新整理。','Could not load questions. Please reload.')})
