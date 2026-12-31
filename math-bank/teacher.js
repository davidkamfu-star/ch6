'use strict';
(()=>{
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),en=params.get('lang')==='en',t=(z,e)=>en?e:z,L=t('zh','en');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ico=(n,s=20)=>n?`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${svgPaths[n]}</svg>`:'';
const btn=(act,label,i,cl='soft',props='')=>`<button type="button" class="${cl}" data-act="${act}" ${props}>${ico(i)}${esc(label)}</button>`;
const tiny=(act,label,i,disable=false)=>btn(act,'',i,'mini',`title="${esc(label)}" aria-label="${esc(label)}" ${disable?'disabled':''}`);
const select=(id,label,options,value)=>`<label>${label}<select id="${id}">${options.map(([k,v])=>`<option value="${esc(k)}" ${String(k)===String(value)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
const storeKey='maths.teacher.v5',shelfKey=storeKey+'.saved';
const map=new Map(),lab=new Set(catalog.filter(x=>x[0]===3).map(x=>x[1]));
const blank=()=>({ids:[],title:'',mins:'',mock:false,compact:true}),defaults=()=>({scope:'',year:'',topic:'',pool:'',term:''});
let draft=blank(),filter=defaults(),saved=[],index,historyRows,all,limit=12,page=0,rows=[],matched=[],edition=L.toUpperCase(),teacher=false,previewJob,exportJob,previewOnly=false,clock,dragId,temporary=false;
const total=arr=>arr.reduce((s,q)=>s+q.max,0),picked=()=>draft.ids.map(id=>map.get(id)),pname=q=>q.p===1?t('卷一','P1')+' '+q.section:t('卷二','P2');
const ref=q=>pname(q)+' · '+q.year+' Q'+q.n,tag=q=>`<span class="tag ${q.p===1?'blue':'good'}">${pname(q)}</span>`,pts=n=>n+t(' 分',n===1?' mark':' marks'),count=n=>n+t(' 題',n===1?' question':' questions'),name=q=>q.label[+en];
const autoTitle=d=>d.mock?t('數學模擬試卷','Mathematics mock exam'):t('數學課題練習','Mathematics worksheet');
const toast=s=>{clearTimeout(clock);$('toast').textContent=s;clock=setTimeout(()=>$('toast').textContent='',3100)};
const safe=d=>({...blank(),ids:[...new Set(d.ids.filter(id=>map.has(id)))],title:String(d.title||'').slice(0,54),mins:Math.max(0,Math.min(999,+d.mins||0))||'',mock:!!d.mock,compact:d.compact!==false});
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast(t('無法儲存，請檢查瀏覽器空間。','Unable to save. Check browser storage.'));return false}}
function records(){
 try{historyRows=MathRecords.analyse(MathRecords.snapshot(map),map)}
 catch{historyRows={byId:new Map()};temporary=true}
}
function close(){previewJob?.abort();exportJob?.abort();$('dialog').close()}
function modal(title,body,wide=false){
 $('dialog').className=wide?'wide':'';
 $('panel').innerHTML=`<div class="between"><h2 id="dtitle">${title}</h2>${tiny('close',t('關閉','Close'),'X')}</div>${body}`;
 if(!$('dialog').open)$('dialog').showModal();
 $('dialog').scrollTop=0
}
let editing=false,bankY=0,filtersOpen=false;
function switcher(){
 const count=draft.ids.length;
 const nav=$('switcher');
 nav.setAttribute('aria-label',t('組卷步驟','Paper builder'));
 nav.innerHTML=btn('bank',t('選題','Questions'),'LibraryBig','sectionTab',`aria-pressed="${!editing}" aria-controls="bank"`)+
  btn('paper',t('組卷','Paper')+' ('+count+')','FilePenLine','sectionTab',`aria-pressed="${editing}" aria-controls="paper"`);
 $('desk').classList.toggle('editing',editing)
}
function goPanel(next){
 if(innerWidth>960)return;
 const top=Math.max(0,$('switcher').getBoundingClientRect().top+scrollY);
 if(next&&!editing)bankY=scrollY;
 const restore=editing&&!next;
 editing=next;paper();
 const target=restore?bankY:top;
 window.scrollTo({top:target,behavior:'instant'});
 $(next?'paper':'bank').querySelector('h2')?.setAttribute('tabindex','-1');
 $(next?'paper':'bank').querySelector('h2')?.focus({preventScroll:true})
}
function filterLabel(){
 const n=['scope','year','topic','pool'].filter(k=>filter[k]).length;
 $('fold').textContent=t('篩選','Filters')+(n?' ('+n+')':'')+(filtersOpen?'  −':'  +');
 $('fold').setAttribute('aria-expanded',String(filtersOpen));
 $('facets').classList.toggle('expanded',filtersOpen)
}
function main(){
 document.documentElement.lang=t('zh-Hant','en');document.title=t('教師工作區','Teacher workspace')+' · DSE Maths Hub';
 const home='./?lang='+L;
 $('head').innerHTML=`<a href="${home}" class="brand"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav><a href="${home}">${t('首頁','Home')}</a><a href="${home}&panel=practice">${t('練習','Practice')}</a><a href="progress.html?lang=${L}">${t('學習紀錄','Progress')}</a><a aria-current="page" href="?lang=${L}">${t('教師工具','Teacher tools')}</a></nav><a class="lang" href="?lang=${t('en','zh')}">${ico('Globe')}${t('EN','繁中')}</a>`;
 $('welcome').innerHTML=`<div><small>${ico('GraduationCap',22)} HKDSE &nbsp; / &nbsp; 2012–2026</small><h1>${t('教師工作區','Teacher workspace')}</h1><p>${t('混合卷一與卷二，自訂練習或模擬試卷。','Combine both papers in a worksheet or mock exam.')}</p></div><div class="row"><a class="glass" href="classroom.html?lang=${L}">${t('教師管理中心','Teacher dashboard')}</a>${btn('library',t('我的試卷','My papers'),'FolderOpen','glass')+btn('auto',t('快速組卷','Quick build'),'WandSparkles','gold')}</div>`;
 $('foot').innerHTML=`<span>${t('草稿及已存試卷只保留在本瀏覽器。','Drafts and saved papers stay in this browser.')}</span><div class="row"><a href="https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang=${L}&view=smart">${t('卷一智能出卷','Paper 1 generator')}</a><a href="https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang=${L}&view=saved">${t('舊版卷一試卷','Earlier Paper 1 sets')}</a><a href="paper2/index.html?lang=${L}">${t('卷二題庫','Paper 2 bank')}</a></div>`;
 controls();refresh()
}
function controls(){
 const options=new Map();
 for(const q of all)if(!filter.scope||scope(q))options.set(q.tk,(q.p===1?t('卷一','P1'):t('卷二','P2'))+' · '+q.subject[+en]);
 const years=[...new Set(all.map(q=>q.year))].sort((a,b)=>b-a);
 $('controls').innerHTML=`<div class="between"><h2>${ico('LibraryBig',23)}${t('選擇題目','Question bank')}</h2>${btn('reset',t('重設篩選','Reset filters'),'RotateCcw','text')}</div>
 <div class="findRow"><div class="search">${ico('Search')}<input type="search" id="term" aria-label="${t('搜尋題目','Search questions')}" placeholder="${t('課題或題號，如 2025 Q40','Topic or 2025 Q40')}" value="${esc(filter.term)}"></div><button id="fold" class="soft" data-act="filters" aria-controls="facets"></button></div>
 <div class="filters5" id="facets">${select('scope',t('試卷','Paper'),[['',t('兩卷','Both')],['1',t('卷一','Paper 1')],...['A1','A2','B'].map(v=>[v,'P1 · '+v]),['2',t('卷二','Paper 2')]],filter.scope)}
 ${select('year',t('年份','Year'),[['',t('全部年份','All years')],...years.map(y=>[y,y])],filter.year)}
 ${select('topic',t('課題','Topic'),[['',t('全部課題','All topics')],...options],filter.topic)}
 ${select('pool',t('來源','Source'),[['',t('所有試題','All questions')],['err',t('待改正','Mistakes')],['due',t('到期重測','Retests due')],['fav',t('已收藏','Saved')],['lab',t('3D 研習室','3D Lab')]],filter.pool)}</div>`;
 filterLabel()
}
const scope=q=>q.p==filter.scope||q.section===filter.scope;
function matches(q){
 const h=historyRows.byId.get(q.id),f=filter;
 if(f.scope&&!scope(q)||f.year&&q.year!=f.year||f.topic&&f.topic!==q.tk)return false;
 if(f.pool==='err'&&!(h?.last?.score<q.max)||f.pool==='due'&&!(h?.due!=null&&h.due<=historyRows.today)||f.pool==='fav'&&!h?.saved||f.pool==='lab'&&!q.lab)return false;
 return f.term.trim().toLowerCase().split(/\s+/).every(w=>/^q\d+$/.test(w)?q.n===+w.slice(1):q.search.includes(w))
}
function results(){
 filterLabel();matched=all.filter(matches);const visible=matched.slice(0,limit),addable=visible.filter(q=>!draft.ids.includes(q.id));
 $('results').innerHTML=`<div class="between strip"><b role="status">${count(matched.length)}</b>${btn('visible',t('加入已顯示題目','Add visible')+' ('+addable.length+')','Plus','text',addable.length?'':'disabled')}</div>`+
 visible.map(q=>{
  const on=draft.ids.includes(q.id);
  return `<div class="question ${on?'on':''}"><button class="cardLink" data-act="peek:${q.id}"><span class="qmeta">${tag(q)}<b>${q.year} Q${q.n}</b><small>${pts(q.max)}</small></span><span class="qinfo"><strong>${esc(name(q))}</strong><small>${esc(q.subject[+en])}${q.lab?' · 3D':''}</small></span></button>
  ${tiny('peek:'+q.id,t('預覽題目 ','View ')+ref(q),'Eye')+btn('pick:'+q.id,'',on?'Check':'Plus','pick',`aria-label="${on?t('移除 ','Remove '):t('加入 ','Add ')}${ref(q)}" aria-pressed="${on}"`)}</div>`
 }).join('')+(matched.length>limit?btn('more',t('顯示更多','Show more'),'ChevronDown','text more5'):!matched.length?`<div class="noitems">${ico('Search',32)}<h3>${t('沒有符合條件的題目','No matching questions')}</h3><p>${filter.pool&&filter.pool!=='lab'?t('只會顯示本瀏覽器的學習紀錄。','Only records from this browser appear here.'):t('試試其他關鍵字或重設篩選。','Try a different search or reset the filters.')}</p>${btn('reset',t('顯示全部','Show all'),'RotateCcw')}</div>`:'')
}
function refresh(){
 results();paper()
}
function paper(){
 const qs=picked(),sum=total(qs),n1=qs.filter(q=>q.p===1).length,disable=qs.length?'':'disabled',scroll=$('lineup')?.scrollTop||0;
 $('paper').innerHTML=`<div class="pad"><div class="between"><h2>${ico('FilePenLine',23)}${t('我的組卷','Your paper')}</h2>${btn('save',t('儲存','Save'),'Save','text',disable)}</div>
 <input id="title" aria-label="${t('試卷名稱','Paper title')}" maxlength="54" value="${esc(draft.title)}" placeholder="${autoTitle(draft)}">
 <div class="summary"><div><small>${t('卷一','Paper 1')}</small><b>${count(n1)}</b></div><div><small>${t('卷二','Paper 2')}</small><b>${count(qs.length-n1)}</b></div><div><small>${t('總分','Total marks')}</small><b>${sum}</b></div></div></div>
 ${qs.length?`<div class="between linehead"><small>${t('拖曳或按箭嘴排序','Drag or use arrows')}</small>${btn('clear',t('清空','Clear'),'Trash2','text')}</div><div id="lineup">${qs.map((q,i)=>`<div class="entry" draggable="true" data-id="${q.id}"><span class="seq">${i+1}</span><button class="ename" data-act="peek:${q.id}"><b>${esc(ref(q))}</b><small>${esc(name(q))} · ${pts(q.max)}</small></button><div>${tiny('up:'+q.id,t('上移 ','Move up ')+ref(q),'ChevronUp',!i)+tiny('down:'+q.id,t('下移 ','Move down ')+ref(q),'ChevronDown',i===qs.length-1)+tiny('pick:'+q.id,t('移除第 ','Remove item ')+(i+1)+t(' 題',''),'X')}</div></div>`).join('')}</div>`:
 `<div class="noitems"><img src="sheet.svg" width="104" height="82" alt=""><h3>${t('先加入第一題','Add your first question')}</h3><p>${t('按 ＋ 選題，或試用一份混合練習。','Use + to add a question or try a mixed set.')}</p>${btn('sample',t('試用 4 題混合練習','Try a 4-question set'),'FileStack')}</div>`}
 <div class="actions"><div class="between">${btn('settings',draft.mock?t('模擬試','Mock exam'):t('練習紙','Worksheet'),'Settings2','text')}<small>A4 · ${draft.mins?draft.mins+t(' 分鐘',' min'):t('不限時','Untimed')}</small></div>
 ${btn('preview',t('預覽及匯出 PDF','Preview & export PDF'),'Eye','primary',disable)}
 </div>`;
 if($('lineup'))$('lineup').scrollTop=scroll;
 switcher();
 $('bar').innerHTML=btn(editing?'bank':'paper',editing?t('返回選題','Questions'):t('組卷','Paper')+' · '+qs.length+' / '+pts(sum),editing?'LibraryBig':'ClipboardList','text')+btn(qs.length?'preview':'sample',qs.length?t('預覽 PDF','Preview PDF'):t('試用混合練習','Try mixed set'),qs.length?'Eye':'FileStack','primary');
}
function update(ids){
 draft.ids=[...new Set(ids)];store(storeKey,draft);refresh()
}
function toggle(id){update(draft.ids.includes(id)?draft.ids.filter(x=>x!==id):draft.ids.concat(id))}
function move(id,to){
 const ids=draft.ids.slice(),i=ids.indexOf(id);if(i<0||to<0||to>=ids.length)return;
 ids.splice(i,1);ids.splice(to,0,id);update(ids);
 $('lineup').children[to].scrollIntoView({block:'nearest'})
}

function settings(){
 modal(t('試卷設定','Paper settings'),`<div class="form5">${select('kind',t('類型','Format'),[['w',t('練習紙','Worksheet')],['m',t('模擬試','Mock exam')]],draft.mock?'m':'w')}
 <label>${t('限時（分鐘，留空不限時）','Minutes (optional)')}<input type="number" id="minutes" min="1" max="999" value="${draft.mins}"></label>
 ${select('spacing',t('學生版排版','Student layout'),[['c',t('短題每頁最多兩題','Up to two short questions per page')],['s',t('每題另開新頁','Start each question on a new page')]],draft.compact?'c':'s')}
 <p>${t('自訂標題會保留在兩種語言的 PDF。留空可自動配合語言。','Custom titles appear in both languages. Leave blank for a translated title.')}</p>
 ${btn('apply',t('套用設定','Apply settings'),'Check','primary')}</div>`)
}
function quick(){
 const pool=matched.filter(q=>!draft.ids.includes(q.id));
 const n=pool.filter(q=>q.p===1).length,m=pool.length-n;
 modal(t('快速組卷','Quick build'),`<p>${t('按目前篩選隨機加題，不會重複已選題目。','Randomly add from the current results, excluding questions already selected.')}</p>
 <div class="form5"><div class="pair">${[n,m].map((k,i)=>`<label>${i?t('卷二','Paper 2'):t('卷一','Paper 1')} (0–${k})<input type="number" id="n${i}" min="0" max="${k}" value="${Math.min(k,i?5:3)}"></label>`).join('')}</div>
 <label>${t('新增題目目標總分（可留空）','Target marks to add (optional)')}<input type="number" min="1" max="9999" id="goal"></label>
 <p>${t('優先符合題數，再選最接近目標的分數。','Counts take priority. The closest available mark total is used.')}</p>
 <div id="notice" role="status"></div>${btn('make',t('加入試卷','Add to paper'),'Plus','primary',pool.length?'':'disabled')}</div>`)
}
function make(){
 const pool=matched.filter(q=>!draft.ids.includes(q.id)),a=+$('n0').value,b=+$('n1').value,target=+$('goal').value;
 if(['n0','n1','goal'].some(id=>!$(id).checkValidity())||!a&&!b){$('notice').textContent=t('請檢查題數和目標分數。','Check the counts and target.');return}
 const list=pool.slice();
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 const one=list.filter(q=>q.p===1),two=list.filter(q=>q.p===2).slice(0,b);
 let add=one.slice(0,a);
 if(target&&a&&a<one.length){
  // For large sets, solve for the omitted questions to bound the search.
  const invert=a>one.length/2,n=invert?one.length-a:a,goal=invert?total(one)-target+b:target-b;
  const dp=Array.from({length:n+1},()=>new Map());dp[0].set(0,null);
  for(const q of one)for(let i=n;i>0;i--)for(const [v,prev] of dp[i-1])if(!dp[i].has(v+q.max))dp[i].set(v+q.max,{q,prev});
  const best=[...dp[n].keys()].sort((x,y)=>Math.abs(x-goal)-Math.abs(y-goal))[0],found=new Set();
  for(let x=dp[n].get(best);x;x=x.prev)found.add(x.q);
  add=one.filter(q=>found.has(q)!==invert)
 }
 const more=add.concat(two);update(draft.ids.concat(more.map(q=>q.id)));close();goPanel(true);
 toast(t('已加入 ','Added ')+count(more.length)+' · '+pts(total(more))+(target&&target!==total(more)?t('（最接近目標）',' (closest match)'):''))
}
function library(){
 const list=saved.map((d,i)=>`<div class="savedRow"><div><b>${esc(d.title||autoTitle(d))}</b><small>${count(d.ids.length)} · ${pts(total(d.ids.map(id=>map.get(id))))} · ${new Date(d.at).toLocaleDateString('en-GB')}</small></div>${btn('load:'+i,t('載入','Load'),'FolderOpen')+tiny('delete:'+i,t('刪除 ','Delete ')+(i+1),'Trash2')}</div>`).join('');
 modal(t('我的試卷','My papers'),list||`<p>${t('尚未儲存試卷。選題後按「儲存」即可建立副本。','Choose questions and press Save to store a copy in this browser.')}</p>`)
}
function save(){
 const next=[{...draft,at:Date.now()},...saved];
 if(store(shelfKey,next)){saved=next;toast(t('已另存副本到「我的試卷」','Copy saved in My papers'))}
}
function viewer(peek,assigned){
 previewOnly=!!peek;rows=assigned||(peek?[map.get(peek)]:picked());assignment16=!!assigned;page=peek?1:0;edition=L.toUpperCase();teacher=false;
 modal(peek?ref(rows[0]):t('預覽及匯出 PDF','Preview & export PDF'),`<div class="view">
 <div class="options5">
 <div class="pair">${select('language',t('文件語言','Language'),[['ZH','繁體中文'],['EN','English']],edition)}
 ${select('version',t('版本','Edition'),[['s',t('學生版','Student')],['t',t('教師版','Teacher')]],'s')}</div>
 <p id="info"></p>
 <div id="output">${peek?btn('choose',draft.ids.includes(peek)?t('從試卷移除','Remove from paper'):t('加入試卷','Add to paper'),'FileStack','primary'):btn('pdf',t('下載此 PDF','Download PDF'),'Download','primary')+btn('zip',t('四款 PDF 打包','All 4 PDFs · ZIP'),'Files')}</div>
 <div id="status" role="status"></div>
 <small>${t('學生版只含試題。教師版在每題後附評卷參考或逐步詳解。','Student copies contain questions only. Teacher copies include marking or worked solutions after each question.')}</small>
 </div><div class="reader"><div class="readerNav">${tiny('prev',t('上一頁','Previous page'),'ChevronLeft')}<select aria-label="${t('選擇頁面','Choose page')}" id="pages"></select>${tiny('next',t('下一頁','Next page'),'ChevronRight')+tiny('zoom',t('放大或縮小','Toggle zoom'),'ZoomIn')}</div>
 <div id="preview"></div></div></div>`,true);render()
}
let assignment16=false;
function model(lang,mode){return Worksheets.plan(rows,index,lang,mode,{...(assignment16||previewOnly?blank():draft),localSheets:true})}
async function render(){
 previewJob?.abort();const job=previewJob=new AbortController();
 const m=model(edition,teacher),n=m.pages.length;
 page=Math.min(Math.max(0,page),n-1);
 $('pages').innerHTML=m.pages.map((pg,i)=>`<option value="${i}" ${i===page?'selected':''}>${i+1} / ${n} · ${pg.index?t('目錄',innerWidth<380?'Index':'Contents'):'Q'+(pg.blocks[0].i+1)+(pg.blocks[0].part.key?t(' 評卷',' Marking'):'')}</option>`).join('');
 for(const k of ['prev','next'])$('panel').querySelector('[data-act='+k+']').disabled=k==='prev'?!page:page===n-1;
 $('info').textContent=count(rows.length)+' · '+pts(m.marks)+' · '+n+t(' 頁',' pages');
 const el=$('preview'),canvas=document.createElement('canvas');el.textContent=t('正在排版…','Preparing page…');
 try{
  const links=await Worksheets.paint(m,page,canvas,job.signal);if(job.signal.aborted)return;
  canvas.setAttribute('aria-label',m.title+' · '+(page+1));
  canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
   const to=links.find(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);if(to){page=to[4];render()}else el.classList.toggle('zoom')};
  el.replaceChildren(canvas);el.scrollTop=0;el.scrollLeft=0
 }catch(err){if(!job.signal.aborted)el.innerHTML=`<p>${t('未能載入頁面。','Could not load page.')} ${esc(err.message)}</p>`+btn('retry',t('重試','Retry'),'RefreshCw')}
}
async function generate(zip){
 if(exportJob)return;
 const job=exportJob=new AbortController(),status=$('status'),batch=zip?[['ZH',false],['ZH',true],['EN',false],['EN',true]]:[[edition,teacher]];
 const files=[],controls=[...$('panel').querySelectorAll('#output button,.pair select')];
 controls.forEach(b=>b.disabled=true);
 try{
  for(const [l,v] of batch){
   const m=model(l,v),fname=m.title.replace(/[\\/:*?"<>|]/g,'_')+'_'+l+'_'+(v?'Teacher':'Student')+'.pdf';
   const data=await Worksheets.build(m,job.signal,(i,n)=>{status.textContent=(zip?(files.length+1)+' / 4 · ':'')+l+' · '+(v?t('教師','Teacher'):t('學生','Student'))+' · '+i+' / '+n});
   job.signal.throwIfAborted();files.push([fname,data])
  }
  const file=zip?zipPapers(files):new Blob([files[0][1]],{type:'application/pdf'}),url=URL.createObjectURL(file),save=document.createElement('a');
  save.href=url;save.download=zip?'HKDSE_Maths_'+rows.length+'Q_ZH_EN.zip':files[0][0];save.textContent=t('再次下載','Download again')+' · '+(zip?'ZIP':edition+' '+(teacher?t('教師版','Teacher'):t('學生版','Student')));status.replaceChildren(save);save.click();
  setTimeout(()=>{URL.revokeObjectURL(url);save.remove()},600000)
 }catch(err){if(!job.signal.aborted)status.textContent=t('匯出失敗，請重試。','Export failed. Please retry. ')+err.message}
 finally{controls.forEach(b=>b.disabled=false);if(job===exportJob)exportJob=null}
}
function act(k,id){
 switch(k){
 case 'reset':filter=defaults();limit=12;controls();results();break;
 case 'more':limit+=12;results();break;
 case 'visible':update([...draft.ids,...matched.slice(0,limit).map(q=>q.id)]);break;
 case 'peek':viewer(id);break;
 case 'pick':{
  const inBank=$('bank').contains(document.activeElement);toggle(id);
  if(inBank)$('bank').querySelector(`[data-act="pick:${id}"]`)?.focus({preventScroll:true});
  break
 }
 case 'sample':update(['A1-2026-1','2025-40','B-2026-17','2026-36']);goPanel(true);break;
 case 'paper':case 'bank':goPanel(k==='paper');break;
 case 'filters':filtersOpen=!filtersOpen;filterLabel();break;
 case 'up':case 'down':move(id,draft.ids.indexOf(id)+(k==='up'?-1:1));break;
 case 'clear':modal(t('清空目前試卷？','Clear current paper?'),`<p>${t('已儲存的副本不受影響。','Your saved copies will be kept.')}</p>`+btn('empty',t('確定清空','Clear paper'),'Trash2','primary'));break;
 case 'empty':update([]);close();break;
 case 'library':library();break;
 case 'save':save();break;
 case 'load':if(draft.ids.length){modal(t('取代目前草稿？','Replace current draft?'),`<p>${t('需要保留草稿的話，請先將它另存。','Save a copy first if you want to keep your draft.')}</p>`+btn('replace:'+id,t('載入試卷','Load paper'),'FolderOpen','primary'));break}
 case 'replace':draft=safe(saved[id]);store(storeKey,draft);close();refresh();goPanel(true);break;
 case 'delete':modal(t('刪除此副本？','Delete saved copy?'),btn('remove:'+id,t('確定刪除','Delete copy'),'Trash2','primary'));break;
 case 'remove':{const next=saved.filter((_,i)=>i!==+id);if(store(shelfKey,next))saved=next;library();break}
 case 'settings':settings();break;
 case 'apply':if(!$('minutes').reportValidity())break;draft.mins=$('minutes').value;draft.mock=$('kind').value==='m';draft.compact=$('spacing').value==='c';store(storeKey,draft);paper();close();break;
 case 'auto':quick();break;
 case 'make':make();break;
 case 'close':close();break;
 case 'choose':toggle(rows[0].id);close();break;
 case 'preview':viewer();break;
 case 'next':page++;render();break;
 case 'prev':page--;render();break;
 case 'retry':render();break;
 case 'zoom':$('preview').classList.toggle('zoom');break;
 case 'zip':case 'pdf':generate(k==='zip');break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){const [a,id]=b.dataset.act.split(':');act(a,id)}});
$('dialog').addEventListener('close',()=>{previewJob?.abort();exportJob?.abort();exportJob=null});
document.addEventListener('input',e=>{
 const {id,value}=e.target;
 if(id==='title'){draft.title=value;store(storeKey,draft)}
 if(id==='term'){filter.term=value;limit=12;results()}
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(['scope','year','topic','pool'].includes(id)){filter[id]=value;if(id==='scope'){filter.topic='';controls()}limit=12;results()}
 if(id==='language'||id==='version'){$('status').replaceChildren();edition=$('language').value;teacher=$('version').value==='t';render()}
 if(id==='pages'){page=+value;render()}
});
document.addEventListener('dragstart',e=>{dragId=e.target.closest('.entry')?.dataset.id;if(dragId)e.dataTransfer.setData('text/plain',dragId)});
document.addEventListener('dragover',e=>{if(dragId&&e.target.closest('.entry'))e.preventDefault()});
document.addEventListener('drop',e=>{const id=e.target.closest('.entry')?.dataset.id;if(id&&dragId){e.preventDefault();move(dragId,draft.ids.indexOf(id))}});
document.addEventListener('dragend',()=>dragId=null);
window.addEventListener('pageshow',e=>{if(all&&e.persisted){records();results()}});
async function init(){
 const [zh,eng,assets]=await Promise.all(['bank.json','bank-en.json','sheets.json'].map(async f=>(await fetch(f)).json()));index=assets;
 const byId=new Map(eng.questions.map(q=>[q.id,q]));
 for(const q of zh.questions){
  const r=byId.get(q.id);map.set(q.id,{id:q.id,p:1,n:q.number,year:q.year,max:q.marks,section:q.section,tk:'1-'+q.topic,label:[q.subtopic,r.subtopic],subject:[q.topicName,r.topicName]})
 }
 for(const q of DATA.items)map.set(q.id,{id:q.id,p:2,n:q.n,year:q.y,max:1,tk:'2-'+q.t,label:[q.ZH.label,q.EN.label],subject:DATA.topics[q.t],raw:q,answer:q.answer});
 all=[...map.values()].sort((a,b)=>b.year-a.year||a.p-b.p||a.n-b.n);
 for(const q of all){q.lab=(q.n>29)===(q.p===2)&&lab.has(q.year+'-'+q.n);q.search=[ref(q),q.id,...q.label,...q.subject].join(' ').toLowerCase()}
 try{const raw=JSON.parse(localStorage.getItem(storeKey));if(raw)draft=safe(raw);
 saved=(JSON.parse(localStorage.getItem(shelfKey))||[]).map(d=>({...safe(d),at:d.at}))}catch{temporary=true}
 records();main();
 const assignment=new URLSearchParams(location.hash.slice(1)).get('set')?.split(',');
 if(assignment&&assignment.length<=20&&assignment.every(id=>map.has(id))&&new Set(assignment).size===assignment.length)viewer(null,assignment.map(id=>map.get(id)));
 if(temporary)toast(t('本機紀錄未能載入。','Could not load local records.'))
}
init().catch(err=>{console.error(err);$('results').innerHTML='<p class="pad">無法載入題庫，請重新整理。 Unable to load. Please refresh.</p>'})
})();
