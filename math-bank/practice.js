const paths={Home:'<path d="m3 10 9-8 9 8v10q0 2-2 2h-5v-8h-4v8H5q-2 0-2-2z"/>',Cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',Play:'<path fill="currentColor" d="m6 3 14 9-14 9z"/>',Pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',Headphones:'<path d="M3 14v-2a9 9 0 1 1 18 0v2"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',Grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',X:'<path d="m5 5 14 14M5 19 19 5"/>',Hand:'<path d="M7 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 10-11 9-14 4L2 13c-1-2 1-3 2-2l3 3z"/>'};
const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]||svgPaths[name]}</svg>`;

Object.assign(paths,{Light:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4"/>',Pen:'<path d="M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4M4 22h17"/>',Fx:'<path d="M4 20q3 1 4-4l3-11q1-4 5-3M5 10h10m0 3 6 7m0-7-6 7"/>',Timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 10v4l3 2M18 7l2-2"/>',Dot:'<circle cx="12" cy="12" r="8"/>',Star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'});
const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=(k,d={})=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));return true}catch{notice(t('儲存空間不足，紀錄只保留在此頁。','Storage unavailable. This page is keeping your work temporarily.'));return false}};
const params=new URLSearchParams(location.search),paper=params.get('paper')==='1'?1:2,mc=paper===2,K='math.practice.v2.'+paper,school='dse-math-study-v1',book='dse-topic-bank-v1',logs='wongsir.math.p2.v1',base=new URL('./',location.href).href;
let en=params.get('lang')==='en',learn=params.get('mode')==='learn',q,all=[],rows=[],banks,notes,filters={},marks={},prefs=get(K),began=Date.now(),stage=0,detail=0,serial=0,zoom=1,activeDrawer='',focus=false,timerID,paused=0,running=true,openInfo='',answerReady=false;
const t=(a,b)=>en?b:a,L=()=>t('zh','en'),btn=(a,txt,i='',cls='',rest='')=>`<button data-do="${a}" class="${cls}" ${rest}>${i?icon(i,19):''}${txt}</button>`,
tool=(a,label,i,cls='')=>btn(a,'',i,'tool '+cls,`title="${label}" aria-label="${label}"`),
link=(url,n,i='',cls='')=>`<a href="${esc(url)}" class="${cls}">${i?icon(i,19):''}${n}</a>`,
opt=(v,label,chosen)=>`<option value="${esc(v)}" ${String(v)===String(chosen)?'selected':''}>${esc(label)}</option>`,
select=(key,n,items,chosen=filters[key],any=t('全部','All'))=>`<label>${n}<select data-filter="${key}">${any?opt('',any,chosen):''}${items.map(it=>opt(it[0],it[1],chosen)).join('')}</select></label>`;
const returnStep=x=>params.get('item')===x.id&&hasLab(x)?Math.min(coaching[slug(x)][0].length,Math.max(0,parseInt(params.get('fromLab'),10)||0)):0;
const slug=q=>q.y+'-'+String(q.n).padStart(2,'0'),hasLab=q=>!!coaching[slug(q)]&&mc===(q.n>29),lab=q=>'geometry/index.html?lang='+L()+'&q='+slug(q)+(stage?'&step='+(stage+1):returnStep(q)?'&step='+returnStep(q):''),topic=q=>mc?DATA.topics[q.t][+en]:q.topicName,sub=q=>mc?q[L().toUpperCase()].label:q.subtopic,where=q=>q.y+' Q'+q.n;
const pName=()=>mc?t('卷二','Paper 2'):t('卷一','Paper 1'),catalogue=()=>mc?'paper2/index.html?lang='+L():'bank.html?lang='+L(),home=()=>'./?lang='+L(),symbol=()=>'practice.html?paper='+paper+'&lang='+L()+'&item='+q.id+(returnStep(q)?'&fromLab='+returnStep(q):'');
let toastId;
function notice(s){$('toast').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').textContent='',3300)}
function readRecords(){
 marks={};
 if(mc){for(let [id,v] of Object.entries(get(logs).log||{}))marks[id]={ok:!v.wrong,answer:v.answer}}
 else{const cur=get(book);prefs.stars=cur.favs||[];for(const id of cur.completed||[])marks[id]={seen:true};
 for(const a of get(school).attempts||[]){const x=all.find(x=>x.id===a.id);if(x)marks[a.id]={ok:a.score===x.marks,score:a.score}}}
}
const starred=x=>(prefs.stars||[]).includes(x.id);
function save(){prefs.last=q.id;prefs.filters=filters;put(K,prefs)}
function dataSet(){
 all=mc?[...DATA.items]:banks[+en].questions.map(x=>({...x,n:x.number,y:x.year,t:x.topic}));
 all.sort((a,b)=>b.y-a.y||a.n-b.n);
}
const blank=()=>({year:'',topic:'',section:'',skill:'',marks:'',status:'',search:''});
function filterList(){
 const f=filters,needle=f.search.trim().toLowerCase();
 rows=all.filter(x=>{
 if(f.year&&x.y!=f.year||f.topic!==''&&x.t!=f.topic||f.section&&x.section!==f.section||f.marks&&(mc?1:x.marks)!=f.marks||f.skill&&skill(x)!==f.skill)return false;
 const m=marks[x.id];
 if(f.status==='done'&&!m||f.status==='new'&&m||f.status==='wrong'&&m?.ok!==false||f.status==='stars'&&!starred(x))return false;
 const s=mc?[...DATA.topics[x.t],x.ZH.label,x.EN.label]:[sub(x),topic(x),...(banks.map(b=>b.questions.find(r=>r.id===x.id)).flatMap(r=>[r.topicName,r.subtopic]))];
 return !needle||needle.split(/\s+/).every(w=>/^q\d+$/.test(w)?+w.slice(1)===x.n:[...s,where(x),slug(x),x.section].join(' ').toLowerCase().includes(w))
 });
}
function skill(x){return mc?x.ZH.label:banks[0].questions.find(z=>z.id===x.id).subtopic}
function settings(){return prefs.work?.[q.id]||{}}
function patch(changes){prefs.work??={};prefs.work[q.id]={...settings(),...changes};save()}
function gotoItem(x,reset=true,keepList=false){
 // Preserve the reading position for MCs. If the old solution was scrolled
 // past the question, expose the new question header instead of the site header.
 const top=mc?Math.min(scrollY,Math.max(0,scrollY+$('middle').getBoundingClientRect().top-8)):0;
 closeDrawer();if($('modal').open)$('modal').close();q=x;stage=0;zoom=1;detail=0;openInfo='';answerReady=false;
 if(reset){began=Date.now();paused=settings().submitted?settings().seconds||0:0;running=!settings().submitted}if(learn)openInfo='hint'
 save();draw(mc&&keepList);
 if(Math.abs(scrollY-top)>1)window.scrollTo({top,behavior:'instant'})
}
function renderBar(){
 document.title=where(q)+' · '+pName()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant','en');
 const paperBtn=i=>link('practice.html?paper='+i+'&lang='+L()+(learn?'&mode=learn':''),i===1?t('卷一','Paper 1'):t('卷二','Paper 2'),i===1?'FileText':'SquareCheckBig',paper===i?'on':'');
 $('bar').innerHTML=`<a href="${home()}" class="brand"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a>
 <div class="papers">${paperBtn(1)}${paperBtn(2)}</div>
 <div class="topTools">${link('progress.html?lang='+L()+'#mistakes',t('錯題簿','Mistakes'),'BookMarked','lib')}${link('progress.html?lang='+L(),t('學習紀錄','Progress'),'ChartNoAxesColumn','lib')}${link(catalogue(),t('題庫及 PDF','Bank & PDF'),'LibraryBig','lib')}
 ${btn('lang',t('EN','繁中'),'Globe','language')}<button data-do="more" class="tool more" aria-label="${t('更多工具','More tools')}">${icon('Menu')}</button></div>`;
 $('strip').innerHTML=`${btn('left',`<span>${t('選題','Questions')}</span>`,'PanelLeft','toggle','aria-label="'+t('選題','Questions')+'" aria-expanded="'+(innerWidth<=1040?activeDrawer==='left':!$('desk').classList.contains('hideLeft'))+'"')}
 <div class="modes">${btn('try',t('練習模式','Practice'),'PenLine',!learn?'active':'','aria-pressed="'+!learn+'"') }${btn('learn',t('學習模式','Learn'),'BookOpen',learn?'active':'','aria-pressed="'+learn+'"')}</div>
 ${btn('right',`<span>${t('解題助手','Study help')}</span>`,'Light','toggle','aria-label="'+t('解題助手','Study help')+'" aria-expanded="'+(innerWidth<=1040?activeDrawer==='right':!$('desk').classList.contains('hideRight'))+'"')}`;
 $('dock').innerHTML=link(home(),t('首頁','Home'),'Home')+btn('left',t('練習','Practice'),'PenLine','now')+btn('lab',t('3D 幾何','3D Lab'),'Cube','bright')+btn('wrong',t('錯題簿','Mistakes'),'BookMarked')+btn('record',t('紀錄','Progress'),'ChartNoAxesColumn');
}
function left(keepList=false){
 const oldTop=keepList?$('grid')?.scrollTop:null;
 const oldPanel=$('left').scrollTop;
 const n=rows.filter(x=>marks[x.id]).length,ys=Array.from({length:15},(_,i)=>[2026-i,2026-i]),f=filters,topics=mc?DATA.topics.map((s,i)=>[i,s[+en]]):banks[+en].topics.filter(x=>!f.section||x.section===f.section).map(x=>[x.id,x.section+' · '+x.name]);
 const group=all.filter(x=>(!f.section||x.section===f.section)&&(f.topic===''||x.t==f.topic)),skills=[...new Map(group.map(x=>[skill(x),sub(x)])).entries()];
 const state=[['new',t('未作答','Unanswered')],['done',t('已完成','Completed')],['wrong',t('答錯或失分','Incorrect')],['stars',t('已收藏','Bookmarked')]];
 const showExtra=f.marks||f.section||f.status||f.skill||f.search||$('moreFilters')?.open;
 let numbers='',year=0;
 for(const x of rows){
 if(year!==x.y){numbers+=(year?'</div>':'')+`<div class="groupTitle">${x.y}</div><div class="numgrid">`;year=x.y}
 const info=marks[x.id],status=info?.ok===false?'bad':info?'good':'';
 numbers+=btn('jump:'+x.id,x.n,'',status+(starred(x)?' star':'')+(x===q?' here':''),`aria-label="${where(x)} · ${esc(sub(x))}" title="${where(x)} · ${esc(sub(x))}" ${x===q?'aria-current="step"':''}`)
 }
 $('left').innerHTML=`<div class="leftHead"><h2>${icon('Grid',19)}${t('選擇試題','Questions')}</h2>${btn('reset',t('重設','Reset'),'','thin') }${tool('close',t('關閉','Close'),'X','x')}</div>
 <div class="selectors">
 ${select('year',t('年份','Year'),ys,f.year,t('所有年份','All years'))}
 ${select('topic',t('課題','Topic'),topics,f.topic,t('所有課題','All topics'))}
 <details id="moreFilters" ${showExtra?'open':''}><summary>${icon('SlidersHorizontal',17)}${t('更多篩選','More filters')}${icon('ChevronDown',17)}</summary>
 <label>${t('搜尋','Search')}<input id="query" value="${esc(f.search)}" placeholder="${t('如 2025 Q40','e.g. 2025 Q40')}"></label>
 ${mc?'':select('section',t('部分','Section'),['A1','A2','B'].map(k=>[k,k]))}
 ${select('skill',t('細項','Skill'),skills)}
 ${mc?'':select('marks',t('分數','Marks'),[...new Set(all.map(x=>x.marks))].sort((a,b)=>a-b).map(a=>[a,a]))}
 ${select('status',t('作答狀態','Status'),state)}
 ${btn('apply',t('套用篩選','Apply filters'),'Filter','primary wide')}</details>
 </div>
 <div class="progress"><div>${t('已完成','Completed')}<strong>${n} / ${rows.length}</strong></div><progress value="${n}" max="${rows.length||1}"></progress></div>
 <div id="grid">${numbers}</div></div>
 <div class="legend"><span class="correct">${t('已完成','Done')}</span><span class="incorrect">${t('失分','Missed')}</span><span class="saved">${t('收藏','Saved')}</span></div>
 ${link(mc?catalogue()+'&mode=mock':'bank.html?lang='+L()+'&study=train',mc?t('75 分鐘模擬試','75 min mock exam'):t('卷一計時練習','Timed practice'),'Timer','mock')}`;
 if(oldTop!=null){
  $('grid').scrollTop=oldTop;$('left').scrollTop=oldPanel;
  showTile(true)
 }else showTile()
}
function applyFilters(key,value){
 const before=filters;
 filters={...filters,[key]:value};
 if(key==='topic'){filters.skill=''}
 if(key==='section'){filters.topic='';filters.skill=''}
 if(key==='search'&&/20\d\d/.test(value)){filters={...blank(),search:value}}
 if(key==='reset')filters=blank();
 if(key==='wrong')filters={...blank(),status:'wrong'};
 filterList();
 if(!rows.length&&filters.year&&['topic','skill','section','status'].includes(key)){filters.year='';filterList();if(rows.length)notice(t('本年沒有符合的題目，已顯示所有年份。','No matches this year. Showing all years.'))}
 if(!rows.length){filters=before;filterList();left();notice(t('沒有符合條件的題目，已保留原來的選擇。','No matches. Your selection is unchanged.'));return}
 const dest=rows.includes(q)?q:rows[0],keep=activeDrawer==='left'&&key!=='apply';
 if(dest===q){left();save()}else gotoItem(dest);
 if(keep)drawer('left');else if(key==='apply')closeDrawer();
}


const dbPDF=new Map();
async function loadPDF(path){
 if(!dbPDF.has(path)){
  const pending=(async()=>{
   const lib=await import('./vendor/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
   const r=await fetch(/\/(zh|en)-marking-2026\.pdf$/.test(path)?path.replace(base,''):path);if(!r.ok)throw Error('PDF '+r.status);
   const bytes=new Uint8Array(await r.arrayBuffer());
   return lib.getDocument({data:bytes,cMapPacked:true,cMapUrl:base+'vendor/cmaps/',standardFontDataUrl:base+'vendor/standard_fonts/',wasmUrl:base+'vendor/wasm/'}).promise
  })();
  dbPDF.set(path,pending);if(dbPDF.size>3)dbPDF.delete(dbPDF.keys().next().value);
  pending.catch(()=>dbPDF.delete(path))
 }
 return dbPDF.get(path)
}
const waiting=()=>`<div class="wait"><i></i>${t('載入中…','Loading…')}</div>`;
function failure(el,fn,src){
 if(!el.isConnected)return;el.innerHTML=`<div class="fail">${t('暫時未能載入，請檢查網絡。','Could not load the page. Check your connection.')}<button class="soft retry">${t('再試','Retry')}</button>${src?`<a href="${esc(src)}" target="_blank" rel="noopener">PDF</a>`:''}</div>`;el.querySelector('.retry').onclick=fn
}
// Use the same high-resolution bilingual strips as the worksheet viewer.
let stripIndex;
async function sheets(el,pages){
 const item=q,language=L().toUpperCase(),key=item.id+language,marking=el.id==='scheme';
 el.innerHTML=waiting();
 const current=()=>el.isConnected&&item===q&&language===L().toUpperCase();
 try{
  stripIndex??=fetch('sheets.json').then(r=>r.json()).catch(e=>{stripIndex=null;throw e});
  const parts=(await stripIndex)[key][+marking];
  if(!parts?.length)throw Error('No local sheet');
  if(!current())return;
  const imgs=parts.map(([id,h],i)=>{
   const img=new Image();
   img.className='sheetImage';img.width=1365;img.height=h;
   img.alt=where(item)+' · '+(marking?t('評卷參考','Marking scheme'):t('題目','Question'))+' '+(i+1);
   img.src='sheets/'+id+'.webp';return img
  });
  await Promise.all(imgs.map(img=>img.decode()));
  if(current())el.replaceChildren(...imgs)
 }catch{if(current())originalPages(el,pages)}
}
async function originalPages(el,pages){
 el.innerHTML=waiting();
 try{
  const frag=document.createDocumentFragment();
  for(const s of pages){
   const doc=await loadPDF(s.asset),page=await doc.getPage(s.page+1);
   if(!el.isConnected)return;
   const c=document.createElement('canvas'),k=2.75,viewport=page.getViewport({scale:k});
   c.width=Math.ceil(525*k);c.height=Math.ceil((s.bottom-s.top)*k);
   await page.render({canvasContext:c.getContext('2d'),viewport,transform:[1,0,0,1,-35*k,-s.top*k]}).promise;
   if(!el.isConnected)return;
   const ctx=c.getContext('2d'),w=c.width,h=c.height,px=ctx.getImageData(0,0,w,h).data;
   // Only remove a recognized print banner and faint blank answer rules from the question.
   // Keep unrecognized layouts and all marking pages intact.
   let first=0,limit=205;
   if(el.id==='source'){
    limit=165;
    const row=(y,test)=>{let count=0;for(let i=y*w*4;i<(y+1)*w*4;i+=48)if(test(px[i],px[i+1],px[i+2]))count++;return count>w/12*.68};
    const navy=(r,g,b)=>r<55&&g<100&&b>65&&b-r>38;
    let y=0;
    while(y<Math.min(h,k*23)&&!row(y,navy))y++;
    const top=y;
    while(y<h&&row(y,navy))y++;
    if(y-top>k*14&&y-top<k*42){
     const bar=y;
     while(y<h&&y-bar<k*28&&row(y,(r,g,b)=>r>195&&r<250&&g>r+3&&b>r+4))y++;
     if(y-bar>k*10)first=y;
    }
   }
   let a=h,b=0;
   for(let y=first;y<h;y++){
    for(let i=y*w*4;i<(y+1)*w*4;i+=8)if(px[i]<limit&&px[i+3]>50){a=Math.min(a,y);b=y;break}
   }
   const start=Math.max(first,a-23),end=Math.min(h,b+24);
   if(end>start){const out=document.createElement('canvas');out.width=w;out.height=end-start;out.getContext('2d').drawImage(c,0,-start);out.setAttribute('aria-label',where(q)+' · '+t('第 ','Page ')+(s.page+1));frag.append(out)}else frag.append(c);
  }
  el.replaceChildren(frag)
 }catch{failure(el,()=>sheets(el,pages),pages[0].asset+'#page='+(pages[0].page+1))}
}
function crop(el,what){
 const item=q,lang=L(),src='paper2/media/'+item.id+lang.toUpperCase()+'.webp',v=item[lang.toUpperCase()], [l,r,a,b,d,k]=v.box;
 let x=77,y=d-2,w=1045,h=k-y+2;
 if(what==='ask'){x=Math.max(0,l-16);y=a-10;w=Math.min(1199-x,Math.max(420,r-l+32));h=Math.min(d-1,b+12)-y}
 if(what==='solution'){y=k+1;h=v.end-y}
 const width=100*1199/w;
 const img=new Image();img.alt=where(item)+' · '+(what==='ask'?t('題目及選項','Question and options'):what==='solution'?t('詳解','Worked solution'):t('圖解','Diagram'));
 // Reserve the exact crop height before the image arrives. Otherwise the
 // document briefly shrinks and the browser clamps the current scroll offset.
 const holder=document.createElement('div');holder.className='clip';
 holder.style.cssText=`max-width:${w*.96}px;aspect-ratio:${w}/${h}`;
 holder.innerHTML=waiting();el.replaceChildren(holder);
 img.style.cssText=`width:${width}%;left:${-100*x/w}%;top:${-100*y/h}%`;
 img.onload=()=>{if(holder.isConnected)holder.replaceChildren(img)};
 img.onerror=()=>failure(el,()=>crop(el,what));img.src=src
}
function figure(el,rect){
 const img=new Image(),[x,y,r,b]=rect;
 img.onload=()=>{if(!el.isConnected)return;const c=document.createElement('canvas');c.width=Math.ceil((r-x)*img.width);c.height=Math.ceil((b-y)*img.height);c.getContext('2d').drawImage(img,-x*img.width,-y*img.height);c.setAttribute('aria-label',t('題目附圖','Question diagram'));el.replaceChildren(c)};
 img.onerror=()=>failure(el,()=>figure(el,rect));img.src='figures/'+slug(q)+L()+'.webp'
}
function tetra(el){
 el.innerHTML=`<div class="tetra"><svg id="prism" viewBox="0 0 480 238" tabindex="0" role="img" aria-label="${t('拖動或按方向鍵旋轉正四面體','Rotate PQRS by dragging or using arrow keys')}"></svg>
 <div class="rotate">${icon('Hand',16)}${t('拖動旋轉','Drag to rotate')}</div>
 ${tool('resetModel',t('重設視角','Reset view'),'RotateCcw')}</div>`;
 const svg=$('prism');let angle=195,pitch=23,hold;
 function paint(){
  const a=pitch*Math.PI/180,k=167/(Math.SQRT2*Math.cos(a)+Math.sin(a)),o=[240,35+k*Math.SQRT2*Math.cos(a)],p=[240,35],
  corners=[0,-120,120].map(d=>{const f=(d+angle)*Math.PI/180;return [240+k*Math.cos(f),o[1]+k*Math.sin(a)*Math.sin(f)]}),[u,v,w]=corners;
  const poly=(ps,fill)=>`<polygon points="${ps.join(' ')}" fill="${fill}"/>`,edge=(A,B,d=false,c='#1854d5')=>`<line x1="${A[0]}" x2="${B[0]}" y1="${A[1]}" y2="${B[1]}" stroke="${c}" stroke-width="2.2" stroke-dasharray="${d?'6 5':''}"/>`;
  let s=`<defs><linearGradient id="side" x2="0.7" y2="1"><stop stop-color="#ecfbff"/><stop offset="1" stop-color="#659cff" stop-opacity=".54"/></linearGradient></defs><ellipse cx="240" cy="${o[1]}" rx="156" ry="47" fill="none" stroke="#9dbce9" stroke-dasharray="4 6"/>`+poly(corners,'#7dc6ffaa');
  for(let [i,a] of corners.entries()){const b=corners[(i+1)%3],back=a[1]+b[1]<o[1]*2;if(!back)s+=poly([p,a,b],(a[0]+b[0])/2<240?'url(#side)':'#3173ee50')}
  for(let [i,a] of corners.entries()){const b=corners[(i+1)%3];s+=edge(a,b,a[1]+b[1]<o[1]*2)+edge(a,p)}
  const guide=learn||!!settings().submitted||openInfo==='hint';
  if(guide){
   s+=poly([p,u,o],'#ffd0495e')+edge(u,o,false,'#c07000')+edge(p,o,true,'#c07000');
   const dx=(u[0]-o[0])*.105,dy=(u[1]-o[1])*.105;
   s+=`<path d="M${o[0]+dx} ${o[1]+dy}v-10L240 ${o[1]-10}" stroke="#a35400" stroke-width="1.8" fill="none"/>`
  }
  const used=[];
  for(let [i,pt] of [p,...corners,...(guide?[o]:[])].entries()){
   const [x,y]=pt,side=Math.sign(x-240)||1;
   let X,Y;
   for(const [dx,dy] of [[i===0?0:i===4?Math.sign(240-u[0])*19:side*17,i===0?-17:i===4?-5:y>o[1]?15:-9],[0,20],[0,-21],[22,6],[-23,-5],[24,-18],[-25,-18]]){
    X=x+dx;Y=y+dy;if(!used.some(([xx,yy])=>Math.abs(X-xx)<23&&Math.abs(Y-yy)<22)&&![...corners,p,o].some(([xx,yy])=>Math.abs(X-xx)<12&&Math.abs(Y-yy)<12))break
   }
   used.push([X,Y]);
   s+=`<circle cx="${x}" cy="${y}" r="4.3" fill="${i===4?'#e59404':'#1456da'}" stroke="white" stroke-width="1.6"/><text x="${X}" y="${Y}" dominant-baseline="central" text-anchor="middle" style="font:italic 21px Georgia;paint-order:stroke;stroke:white;stroke-width:3px;fill:#0d377c">${'PQRSO'[i]}</text>`
  }
  svg.innerHTML=s
 }
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);hold=[e.clientX,e.clientY,angle,pitch]};
 svg.onpointermove=e=>{if(!hold)return;angle=hold[2]-(e.clientX-hold[0])*.6;pitch=Math.max(15,Math.min(44,hold[3]+(e.clientY-hold[1])*.24));paint()};
 svg.onlostpointercapture=()=>hold=null;
 svg.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();angle+=e.key==='ArrowRight'||e.key==='ArrowUp'?10:-10;paint()}};
 el.querySelector('button').onclick=()=>{angle=195;pitch=23;paint()};svg.refresh=paint;paint()
}
const special=()=>hasLab(q)&&slug(q)==='2025-40';
function renderSource(){
 const el=$('source');el.innerHTML='';
 if(hasLab(q)){
  const [lines,opts,rect]=wording[slug(q)+L()];
  el.innerHTML=`<div class="textQ">${lines.map((s,i)=>`<p class="${i?'part':''}">${esc(s)}</p>`).join('')}</div>`;
  if(rect){
   const box=document.createElement('div');box.className='diagram';box.innerHTML=waiting();
   el.querySelector('p').after(box);figure(box,rect)
  }
  if(special()){let block=document.createElement('div');el.append(block);tetra(block)}
 }else if(mc)crop(el,'ask');
 else sheets(el,q.student)
}
function enlarge(el){
 const content=el.cloneNode(true);
 content.querySelectorAll('canvas').forEach((c,i)=>c.getContext('2d').drawImage(el.querySelectorAll('canvas')[i],0,0));
 content.querySelectorAll('.tetra').forEach(a=>{a.querySelectorAll('button,.rotate').forEach(b=>b.remove());a.querySelector('svg').style.cssText='width:100%;height:auto;display:block'});
 content.querySelectorAll('[id]').forEach(a=>a.removeAttribute('id'));content.id='magnified';
 modal(where(q),`<div class="zoomrow">${tool('minus',t('縮小','Smaller'),'Minus')}<span id="percent">100%</span>${tool('plus',t('放大','Larger'),'Plus')}</div><div class="zoomPan" id="pan"></div>`,'large');
 zoom=1;$('pan').append(content);resizeZoom(0);
}
function resizeZoom(n){zoom=Math.max(1,Math.min(3,zoom+n));$('magnified').style.width=zoom*100+'%';$('magnified').style.fontSize=(1.3*zoom)+'em';$('percent').textContent=Math.round(zoom*100)+'%'}


function center(){
 const sec=mc?'':q.section+' · ',tag=mc?t('選擇題','Multiple choice'):q.marks+t(' 分',' marks');
 $('middle').innerHTML=`<article>
 <div class="questionHead"><div><div class="meta"><b>${pName()} · ${sec}${q.y}</b><span>${tag}</span></div>
 <h1><strong>Q${q.n}</strong> ${esc(sub(q))}</h1></div>
 <div class="tools">${tool('star',t('收藏題目','Bookmark question'),'Bookmark',starred(q)?'marked':'')}${tool('zoom',t('放大題目','Zoom in'),'ZoomIn')}</div></div>
 ${returnStep(q)?link('geometry/index.html?lang='+L()+'&q='+slug(q)+'&step='+returnStep(q)+'&view=lesson',t('返回 3D 解說 · 第 '+returnStep(q)+' 步','Back to 3D lesson · Step '+returnStep(q)),'Cube','backToLab'):''}
 <div id="learnTools"></div>
 <div id="source"></div>
 <div id="answer"></div>
 <div id="actions"></div>
 <div id="feedback" ${mc?'role="status"':''}></div>
 <div id="walk"></div>
 </article><div class="pager">${btn('prev',t('上一題','Previous'),'','soft',rows.indexOf(q)<=0?'disabled':'')}
 <span>${rows.indexOf(q)+1} / ${rows.length}</span>
 ${btn('next',t('下一題','Next'),'','soft',rows.indexOf(q)>=rows.length-1?'disabled':'')}</div>`;
 renderSource();responses();feedback();
}
function responses(){
 const w=settings(),fixed=w.submitted,opts=mc&&hasLab(q)?wording[slug(q)+L()][1]:[],chosen=w.pick,done=mc?fixed:w.graded;
 $('answer').innerHTML=mc?`<div class="choices ${!opts.length?'letters':''} ${opts.some(x=>x.length>10)?'long':''}">${['A','B','C','D'].map((c,i)=>btn('pick:'+c,`<b>${c}</b>${opts.length?`<span>${esc(opts[i])}</span>`:''}`,'',fixed?(q.answer===c?'yes':chosen===c?'no':''):chosen===c?'picked':'',`aria-pressed="${chosen===c}" ${fixed?'disabled':''}`)).join('')}</div>`:
 `<label class="writing">${icon('PenLine',17)}${t('我的答案','My answer')}<small>${t('亦可在紙上作答','You can also use paper')}</small></label><textarea aria-label="${t('答案及步驟','Answer and working')}" id="work" rows="3" maxlength="4000" ${fixed?'readonly':''} placeholder="${t('寫下算式、答案或解題思路…','Enter your working or final answer…')}">${esc(w.text)}</textarea>`;
 $('actions').innerHTML=`${btn('pad',t('草稿','Scratchpad'),'NotebookPen','soft')}${btn('hint',t('提示','Hint'),'Light','tip')}
 ${fixed?done?btn('retry',t('再試一次','Retry'),'RotateCcw','primary push'):btn('grade',t('對照評分','Self-mark'),'ClipboardList','primary push'):btn('send',mc?t('提交答案','Submit'):t('核對答案','Check work'),'Check','primary push',mc&&!chosen?'disabled':'')}`;
 if($('work'))$('work').oninput=e=>patch({text:e.target.value});
 $('prism')?.refresh()
}
function feedback(){
 const w=settings(),show=w.submitted;
 $('feedback').innerHTML='';
 if(show&&mc){
  const ok=w.pick===q.answer;
  $('feedback').innerHTML=`<div class="result ${ok?'pass':'miss'}">${icon(ok?'CircleCheck':'CircleHelp')}<div><b>${ok?t('答對了！','Correct!'):t('你選了 ','You chose ')+w.pick+' · '+t('正確答案為 ','Correct answer ')+q.answer}</b><p>${esc(DATA.tips[q.tip][(en?2:0)+(ok?0:1)])}</p></div></div>`
  if(!ok&&w.gradedAt){
   const record=get(logs).log?.[q.id];
   if(record?.time===w.gradedAt){
    const reasons=t(['概念未清','計算失誤','方法不當','看錯題目','漏寫步驟','時間不足'],['Concept','Calculation','Method','Misreading','Missing steps','Time']);
    $('feedback').insertAdjacentHTML('beforeend','<div class="coachReason">'+select('mcReason',t('失分原因','Error type'),reasons.map((r,i)=>[i,r]),record.reason??'',t('稍後分類','Classify later'))+link('progress.html?lang='+L()+'#mistakes',t('查看錯題簿','Mistake coach'),'BookMarked','soft')+'</div>')
   }
  }
 }else if(show&&!mc){
  $('feedback').innerHTML=w.graded?`<div class="result ${w.score===q.marks?'pass':'miss'}">${icon('CircleCheck')}<b>${t('已儲存自評','Self-mark saved')} · ${w.score} / ${q.marks}</b></div>`:
  `<div class="self" id="self"><h3>${t('對照下方評卷參考自評','Compare your work with the marking scheme below')}</h3>
  ${select('score',t('所得分數','Your marks'),Array.from({length:q.marks+1},(_,i)=>[i,i+' / '+q.marks]),'',t('選擇分數','Choose marks'))}
  <div id="loss" hidden>${select('reason',t('主要失分原因','Main reason'),t(['概念未清','計算失誤','方法不當','看錯題目','漏寫步驟','時間不足'],['Concept','Calculation','Method','Misreading','Missing steps','Time']).map((s,i)=>[i,s]),'',t('選擇原因','Select reason'))}</div>
  ${btn('score',t('儲存自評','Save marks'),'Check','primary')}</div>`
 }
 walkthrough()
}
function walkthrough(){
 const w=settings(),can=learn||w.submitted;
 $('learnTools').innerHTML=learn?`<div class="studybar">${btn('guide',hasLab(q)?t('引導解題','Guided steps'):t('查看解答','Solution'),'Layers','thin')}${hasLab(q)?link(lab(q),t('3D 語音動畫','3D lesson'),'Headphones','thin'):btn('hint',t('提示','Hint'),'Light','thin')}</div>`:'';
 $('walk').innerHTML='';
 if(!can)return;
 const guide=hasLab(q)?coaching[slug(q)][+en]:null;
 const i=Math.min(stage,(guide?.length||1)-1),step=guide?.[i];
 const reveal=(!mc&&w.submitted)||detail===2||(!guide&&learn)||mc&&w.submitted&&!guide;
 const labelled=mc&&(detail>0||reveal||learn||w.submitted);
 $('walk').innerHTML=`<div class="solution">
 ${guide?`<section class="steps"><div class="stepbar">${icon('Layers',20)}${t('引導解題','Guided steps')}<b>${i+1} / ${guide.length}</b></div>
 <div class="ticks">${guide.map((v,k)=>btn('step:'+k,String(k+1),'',k===i?'current':'',`aria-label="${t('步驟 ','Step ')}${k+1}"`)).join('')}</div>
 ${special()?'':link(lab(q),t('配合立體圖看這一步','Explore the diagram in 3D'),'Cube','thin toLab')}
 <h3>${esc(step[0])}</h3><p>${esc(step[1])}</p>${step[2]?`<div class="math">${esc(step[2])}</div>`:''}
 <div class="stepControls">${i?btn('step:'+(i-1),t('上一步','Back'),'','thin'):''}${i<guide.length-1?btn('step:'+(i+1),t('下一步','Next step'),'','primary push'):btn('solution',mc?t('完整詳解','Full solution'):t('評卷參考','Marking scheme'),'','primary push')}</div></section>`:''}
 ${labelled?`<div class="headrow"><h3>${t('圖解','Annotated diagram')}</h3>${tool('bigDiagram',t('放大','Zoom'),'ZoomIn')}</div>
 <div id="exDiagram"></div>${special()?`<p class="caption">${t('圖中的 H 即立體圖的 O，兩者都是底面中心。','H in the cross-section is O in the 3D view. Both denote the base centre.')}</p>`:''}`:''}
 ${reveal?`<div class="headrow" id="answerHead"><h3>${mc?t('逐步詳解','Worked solution'):t('評卷參考','Marking scheme')}</h3>${tool('bigSteps',t('放大','Zoom'),'ZoomIn')}</div>
 <div id="scheme"></div>
 ${!mc&&q.examReview?`<h3>${t('評分重點','Marking points')}</h3><p>${esc(q.examReview.marking)}</p><h3>${t('考生表現','Candidate performance')}</h3><p>${esc(q.examReview.performance)}</p>`:''}
 ${mc&&q.note?`<p>${t('教材修訂','Source correction')} · ${esc(q.note[en?1:2])}</p>`:''}`:btn('solution',mc?t('查看完整詳解','Show worked solution'):t('查看評卷參考','Show marking scheme'),'FileCheck2','soft wide')}
 </div>`;
 if($('scheme')){if(mc)crop($('scheme'),'solution');else sheets($('scheme'),q.marking)}
 if($('exDiagram'))crop($('exDiagram'),'diagram')
}
function commit(){
 if(settings().submitted)return;
 if(mc){const a=settings().pick;if(!a)return;
  const db=get(logs);const recorded=MathRecords.mark(db,q.id,a,q.answer);put(logs,db);patch({gradedAt:recorded.time});
  marks[q.id]={ok:a===q.answer,answer:a}
 }
 if(running)paused+=Math.floor((Date.now()-began)/1000);running=false;patch({submitted:true,seconds:paused});responses();feedback();left(mc);right();
 if(!mc)showAt($('feedback'),true);
}
function grade(){
 if(settings().graded)return;
 const score=document.querySelector('[data-filter=score]').value,reason=document.querySelector('[data-filter=reason]').value;
 if(score===''||+score<q.marks&&reason===''){notice(t('請選擇分數及適用的失分原因。','Select marks and, where applicable, the reason.'));return}
 const d=get(school,{attempts:[],alias:'',run:null});d.attempts??=[];
 d.attempts.push({id:q.id,at:Date.now(),score:+score,reason:+score===q.marks?null:+reason,note:(settings().text||'').slice(0,600),seconds:paused});put(school,d);
 const b=get(book);b.completed=[...new Set([...(b.completed||[]),q.id])];put(book,b);
 marks[q.id]={score:+score,ok:+score===q.marks};
 patch({graded:true,score:+score});left();responses();feedback();right();notice(t('已更新學習紀錄','Progress saved'))
}
function right(){
 const n=!mc&&notes[q.topic][+en],tip=mc?DATA.tips[q.tip]:null;
 const method=mc?references[q.tip]:n[0],formula=Array.isArray(method)?method[+en]:method;
 const intro=mc?tip[en?2:0]:n[1],concept=mc?tip[en?3:1]:n[3];
 const hint=special()?t('由 P 向底面作垂線 PO，連接 QO。哪一個角由 PQ 和它在底面的投影組成？','Drop PO perpendicular to the base and join QO. Which angle lies between PQ and its projection?'):!mc&&slug(q)==='2026-17'?t('先連接 AC。在三角形 ADC 內，你已知哪兩條邊及哪一個夾角？','Join AC. Which two sides and included angle do you know in triangle ADC?'):intro;
 const ref=mc?formula:slug(q)==='2026-17'?t('AC² = AD² + CD² − 2(AD)(CD) cos ∠ADC','AC² = AD² + CD² − 2(AD)(CD) cos ∠ADC'):formula;
 const show=learn||settings().submitted;
 const row=(name,label,i,body,style)=>`<div class="helpItem ${style} ${openInfo===name?'opened':''}">${btn('info:'+name,`<span>${label}</span>${icon('ChevronDown',17)}`,i,'wide','aria-expanded="'+(openInfo===name)+'"')}${openInfo===name?`<div class="explain">${body}</div>`:''}</div>`;
 $('right').innerHTML=`<div class="support"><div class="headrow"><h2>${icon('Sparkles',21)}${t('解題助手','Study help')}</h2>${tool('close',t('關閉','Close'),'X','x')}</div>
 ${row('hint',t('解題提示','Hint'),'Light',esc(hint),'amber')}
 ${row('formula',t('相關公式','Formula'),'Fx',`<div class="math">${esc(ref)}</div>`,'blue')}
 ${row('concept',t('概念與易錯點','Key concept'),'BookOpen',`<strong>${esc(topic(q))}</strong><p>${esc(mc?intro:n[2])}</p><p class="trap">${esc(concept)}</p>${mc?'':link('revision/index.html?lang='+L()+'#'+q.topic,t('溫習筆記','Revision notes'),'BookMarked','thin')}`,'teal')}
 ${btn('solution',`<span>${mc?t('逐步詳解','Worked steps'):t('評卷參考','Marking scheme')}</span>${icon(show?'Eye':'BookMarked',17)}`,'FileCheck2','wide solutionLink')}
 ${!show?`<p class="hold">${t('提交後顯示詳解，亦可切換至學習模式。','Submit or switch to Learn to see the solution.')}</p>`:''}
 </div>
 ${hasLab(q)?`<a class="lab" href="${lab(q)}"><div>${icon('Headphones',18)} ${t('雙語講解','Bilingual audio')}</div><h3>${t('3D 幾何研習室','3D Geometry Lab')}</h3><span>${icon('Play',14)}${t('本題動畫','Watch lesson')}</span></a>`:`<div class="related"><h3>${t('繼續溫習','Keep learning')}</h3>${btn('similar',t('同課題練習','More on this topic'),'Layers','soft wide')}${mc?link(catalogue()+'&mode=mock',t('限時模擬試','Timed mock'),'Timer','thin'):link('revision/index.html?lang='+L()+'#'+q.topic,t('閱讀課題筆記','Topic notes'),'BookOpen','thin')}</div>`}
 <div class="clock">${icon('Timer',20)}${t('本題用時','Time spent')}<b id="elapsed"></b>${tool('time',running?t('暫停','Pause'):t('繼續','Resume'),running?'Pause':'Play')}</div>`;
 tick();$('prism')?.refresh();
}
function tick(){if(!$('elapsed'))return;const s=paused+(running?Math.floor((Date.now()-began)/1000):0);$('elapsed').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}


function modal(title,body,cls=''){
 $('modal').className=cls;
 $('window').innerHTML=`<div class="headrow"><h2>${esc(title)}</h2>${tool('close',t('關閉','Close'),'X')}</div>${body}`;
 $('modal').showModal()
}
function scratch(){
 modal(t('草稿','Scratchpad')+' · '+where(q),`<div id="padTools">${btn('undo',t('復原','Undo'),'Undo2','soft') }${btn('erase',t('清除','Clear'),'Trash2','soft') }${btn('close',t('完成','Done'),'Check','primary push')}</div>
 <canvas width="1050" height="800" id="pad"></canvas><textarea id="memo" rows="2" maxlength="600" placeholder="${t('記下計算或下次要注意的地方','Notes and corrections')}">${esc(settings().memo)}</textarea>`);
 const c=$('pad'),ctx=c.getContext('2d'),key='working.'+paper+'.'+q.id;let lines=get(key,[]),draw=false;
 $('memo').oninput=e=>patch({memo:e.target.value});
 function redraw(){ctx.clearRect(0,0,c.width,c.height);ctx.lineWidth=3.5;ctx.strokeStyle='#1348af';ctx.lineCap=ctx.lineJoin='round';for(const line of lines){ctx.beginPath();line.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()}}
 function point(e){const r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*1050/r.width),Math.round((e.clientY-r.top)*800/r.height)]}
 c.onpointerdown=e=>{if(draw)return;draw=true;lines.push([point(e)]);c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(draw&&c.hasPointerCapture(e.pointerId)){lines.at(-1).push(point(e));redraw()}};
 c.onlostpointercapture=()=>{draw=false;put(key,lines)};
 $('padTools').onclick=e=>{const k=e.target.closest('button')?.dataset.do;if(k==='undo')lines.pop();if(k==='erase'){lines=[]}redraw();put(key,lines)};
 redraw()
}
function drawer(id){
 if(innerWidth>1040){$('desk').classList.toggle(id==='left'?'hideLeft':'hideRight');renderBar();showTile();return}
 closeDrawer();activeDrawer=id;renderBar();$(id).classList.add('drawer');$('shade').hidden=false;document.body.classList.add('locked');
 $(id).setAttribute('role','dialog');$(id).setAttribute('aria-modal','true');
 $(id).setAttribute('aria-label',id==='left'?t('選題','Questions'):t('解題助手','Study help'));
 for(const e of document.querySelectorAll('header,#strip,#dock,#desk> :not(.drawer)'))e.inert=true;
 document.querySelector('#'+id+' .x')?.focus({preventScroll:true});showTile()
}
function showTile(nearest=false){
 const grid=$('grid'),tile=grid?.querySelector('.here');
 if(!tile||!grid.clientHeight)return;
 if(!nearest){grid.scrollTop=tile.offsetTop-grid.clientHeight/2;return}
 const top=tile.offsetTop,bottom=top+tile.offsetHeight;
 if(top<grid.scrollTop)grid.scrollTop=top;
 else if(bottom>grid.scrollTop+grid.clientHeight)grid.scrollTop=bottom-grid.clientHeight
}
function closeDrawer(){for(let id of ['left','right'])$(id).classList.remove('drawer');if(activeDrawer){
 const id=activeDrawer;activeDrawer='';renderBar();
 for(const e of document.querySelectorAll('header,#strip,#dock,#desk>*'))e.inert=false;
 for(const attr of ['role','aria-modal','aria-label'])$(id).removeAttribute(attr);
 $('strip').querySelector('[data-do='+id+']')?.focus({preventScroll:true})
}$('shade').hidden=true;document.body.classList.remove('locked')}
function showAt(el,minimal=false){
 if(!el)return;const box=el.getBoundingClientRect();
 if(minimal&&box.top>=0&&box.top<innerHeight-166)return;
 el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function toggleHelp(k,fromCenter=false){
 openInfo=openInfo===k&&!fromCenter?'':k;
 const y=$('right').scrollTop;right();$('right').scrollTop=y;
 if(fromCenter){
  if(innerWidth<=1040)drawer('right');else{$('desk').classList.remove('hideRight');renderBar();showAt($('right'),true)}
 }
}
function draw(keepList=false){
 history.replaceState(null,'',symbol()+(learn?'&mode=learn':''));
 renderBar();left(keepList);center();right()
}
function mode(flag){learn=flag;stage=0;detail=0;openInfo=learn?'hint':'';history.replaceState(null,'',symbol()+(learn?'&mode=learn':''));renderBar();feedback();right();$('prism')?.refresh()}
function run(a,v){
 const w=settings(),index=rows.indexOf(q);
 switch(a){
 case 'close':if($('modal').open)$('modal').close();else closeDrawer();break;
 case 'left':case 'right':drawer(a);break;
 case 'reset':applyFilters('reset');break;
 case 'apply':applyFilters('search',$('query').value);closeDrawer();break;
 case 'jump':{
  const target=rows.find(x=>x.id===v);
  if(!target)break;
  if(mc&&target===q){closeDrawer();break}
  const focusTile=mc&&!activeDrawer&&$('grid').contains(document.activeElement);
  gotoItem(target,true,true);
  if(focusTile)$('grid').querySelector('.here')?.focus({preventScroll:true});
  break
 }
 case 'prev':case 'next':{const x=rows[index+(a==='next'?1:-1)];if(x)gotoItem(x,true,true)}break;
 case 'star':{
  if(mc)prefs.stars=get(K).stars||[];else prefs.stars=get(book).favs||[];
  const on=!starred(q);prefs.stars=on?[...(prefs.stars||[]),q.id]:prefs.stars.filter(x=>x!==q.id);
  if(!mc){let b=get(book);b.favs=prefs.stars;put(book,b)}
  save();left(mc);document.querySelector('[data-do=star]').classList.toggle('marked',on);notice(on?t('已收藏','Saved'):t('已取消收藏','Removed'));break}
 case 'zoom':case 'bigSteps':case 'bigDiagram':{
  const src=$(a==='zoom'?'source':a==='bigSteps'?'scheme':'exDiagram');
  if(src.querySelector('.wait,.fail')){notice(t('請先載入完整頁面。','Wait for the page to load.'));break}
  enlarge(src);if(a==='zoom'&&special())$('magnified').insertAdjacentHTML('beforeend','<p>'+wording[slug(q)+L()][1].map((s,i)=>'ABCD'[i]+'　'+esc(s)).join('<br>')+'</p>');
  break}
 case 'plus':case 'minus':resizeZoom(a==='plus'?.25:-.25);break;
 case 'pick':if(!w.submitted){
   patch({pick:v});
   for(const option of $('answer').querySelectorAll('[data-do]')){
    const selected=option.dataset.do==='pick:'+v;
    option.setAttribute('aria-pressed',String(selected));option.classList.toggle('picked',selected)
   }
   $('actions').querySelector('[data-do=send]').disabled=false
  }break;
 case 'pad':scratch();break;
 case 'info':toggleHelp(v);break;
 case 'hint':toggleHelp('hint',true);break;
 case 'try':case 'learn':mode(a==='learn');break;
 case 'solution':closeDrawer();
  if(!learn&&!w.submitted){
   modal(t('查看解答？','Show the solution?'),`<div class="menuList"><p>${t('你還未提交答案。切換到學習模式會顯示解答，並保留你的草稿。','You haven’t submitted yet. Learn mode shows the solution and keeps your draft.')}</p>${btn('reveal',t('切換至學習模式','Switch to Learn'),'BookOpen','primary')}${btn('close',t('繼續作答','Keep trying'),'PenLine','soft')}</div>`);break
  }
  detail=2;walkthrough();showAt($('answerHead'));break;
 case 'reveal':$('modal').close();mode(true);run('solution');break;
 case 'guide':showAt($('walk'));break;
 case 'step':stage=+v;walkthrough();right();showAt(document.querySelector('.steps'),true);break;
 case 'send':commit();break;
 case 'grade':showAt($('self'));break;
 case 'score':grade();break;
 case 'retry':patch({pick:'',submitted:false,graded:false,score:null,text:''});learn=false;gotoItem(q);break;
 case 'time':if(running)paused+=Math.floor((Date.now()-began)/1000);else began=Date.now();running=!running;right();break;
 case 'similar':filters={...blank(),topic:String(q.t)};filterList();gotoItem(rows[(rows.indexOf(q)+1)%rows.length]);break;
 case 'lab':if(hasLab(q))location.href=lab(q);else location.href=home()+'&panel=lab';break;
 case 'wrong':location.href='progress.html?lang='+L()+'#mistakes';break;
 case 'record':location.href='progress.html?lang='+L();break;
 case 'more':modal(t('更多工具','Tools'),`<div class="menuList">${link(catalogue(),t('題庫及匯出 PDF','Bank and PDF export'),'Files') }${link(mc?catalogue()+'&mode=mock':catalogue()+'&study=train',t('計時練習','Timed practice'),'Timer')}${btn('pad',t('草稿','Scratchpad'),'NotebookPen') }${btn('record',t('學習紀錄','Progress'),'ChartNoAxesColumn')}${link(home(),t('返回首頁','Home'),'Home')}</div>`);break;
 case 'lang':{
  const id=q.id,where=window.scrollY;en=!en;dataSet();rows=rows.map(r=>all.find(x=>x.id===r.id));q=all.find(x=>x.id===id);
  try{localStorage.setItem('hub.lang',L())}catch{}history.replaceState(null,'',symbol()+(learn?'&mode=learn':''));draw();scrollTo(0,where);break}
 }
}

document.addEventListener('click',e=>{
 if(e.target===$('shade')){closeDrawer();return}
 if(e.target===$('modal')){$('modal').close();return}
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const [a,v]=b.dataset.do.split(':');
 if($('modal').open&&['missed','record','pad'].includes(a))$('modal').close();
 run(a,v)
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.filter;if(!k)return;
 if(k==='mcReason'){
  const db=get(logs),entry=db.log?.[q.id];
  if(entry?.time===settings().gradedAt){entry.reason=e.target.value===''?null:+e.target.value;if(put(logs,db))notice(t('已更新錯題簿','Mistake coach updated'))}
  return
 }
 if(k==='score'){$('loss').hidden=!e.target.value||+e.target.value===q.marks;return}
 if(k!=='reason')applyFilters(k,e.target.value)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('modal').open)closeDrawer();
 if(e.target.id==='query'&&e.key==='Enter')run('apply')
});
window.addEventListener('resize',()=>{if(innerWidth>1040&&activeDrawer)closeDrawer()});
window.addEventListener('storage',e=>{
 if(!q||![K,book,school,logs].includes(e.key))return;
 if(mc&&e.key===K)prefs.stars=get(K).stars||[];
 readRecords();
});
window.addEventListener('pageshow',e=>{if(e.persisted&&q){prefs=get(K);readRecords();draw()}});
async function init(){
 async function json(url){const r=await fetch(url);if(!r.ok)throw Error(url);return r.json()}
 if(!mc){banks=await Promise.all(['bank.json','bank-en.json'].map(json));notes=await json('revision/topics.json')}
 dataSet();readRecords();
 const id=params.get('item')||prefs.last|| (mc?'2025-40':'B-2026-17');
 q=all.find(x=>x.id===id)||all[0];
 const prior=prefs.last===id&&!params.has('topic')?prefs.filters:null;
 filters={...blank(),...(prior||{year:String(q.y)})};
 if(params.has('topic'))filters={...blank(),topic:params.get('topic')};
 filterList();
 if(params.has('topic')&&rows.length&&!rows.includes(q))q=rows[0];
 if(!rows.includes(q)){filters={...blank(),year:String(q.y)};filterList()}
 if(params.get('review')==='1'&&params.get('item')===q.id){
  learn=false;
  if(mc?settings().submitted:settings().graded)patch({pick:'',text:'',submitted:false,graded:false,score:null,gradedAt:null,seconds:0});
 }
 if(learn)openInfo='hint';
 running=!settings().submitted;paused=running?0:settings().seconds||0;save();draw();timerID=setInterval(tick,1000)
}
init().catch(e=>{console.error(e);$('middle').innerHTML='<p class="fail">載入失敗 · Unable to load. <a href="">重試 / Retry</a></p>'});

