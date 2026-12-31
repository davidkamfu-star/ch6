const paths={Home:'<path d="m3 10 9-8 9 8v10q0 2-2 2h-5v-8h-4v8H5q-2 0-2-2z"/>',Cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',Play:'<path fill="currentColor" d="m6 3 14 9-14 9z"/>',Pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',Headphones:'<path d="M3 14v-2a9 9 0 1 1 18 0v2"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',Grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',X:'<path d="m5 5 14 14M5 19 19 5"/>',Hand:'<path d="M7 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 10-11 9-14 4L2 13c-1-2 1-3 2-2l3 3z"/>'};
const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]||svgPaths[name]}</svg>`;

Object.assign(paths,{Light:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4"/>',Pen:'<path d="M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4M4 22h17"/>',Fx:'<path d="M4 20q3 1 4-4l3-11q1-4 5-3M5 10h10m0 3 6 7m0-7-6 7"/>',Timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 10v4l3 2M18 7l2-2"/>',Dot:'<circle cx="12" cy="12" r="8"/>',Star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'});
const $=id=>document.getElementById(id),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Keep unwriteable work available in this tab. Never replace a damaged record with a blank one.
const temp22=new Map(),damaged22=new Set()
function get(k,d={}){
 if(temp22.has(k))return temp22.get(k)
 try{
  const value=localStorage.getItem(k)
  if(value==null){damaged22.delete(k);return d}
  const data=JSON.parse(value),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
  if(Array.isArray(d)?!Array.isArray(data):!obj(data))throw Error()
  if(k===K){
   if(data.work!=null&&(!obj(data.work)||Object.values(data.work).some(v=>!obj(v))))throw Error()
   if(data.stars!=null&&!Array.isArray(data.stars))throw Error()
   if(data.filters!=null&&(!obj(data.filters)||typeof (data.filters.search??'')!=='string'||data.filters.search===null))throw Error()
  }
  if(k===school&&data.attempts!=null&&(!Array.isArray(data.attempts)||!data.attempts.every(obj)))throw Error()
  if(k===logs&&data.past!=null&&!Array.isArray(data.past))throw Error()
  if(k===logs&&data.log!=null&&(!obj(data.log)||!Object.values(data.log).every(obj)))throw Error()
  if(k===book&&['favs','completed'].some(f=>data[f]!=null&&!Array.isArray(data[f])))throw Error()
  damaged22.delete(k);return data
 }catch{damaged22.add(k);return d}
}
function put(k,x){
 if(!damaged22.has(k))try{
  localStorage.setItem(k,JSON.stringify(x));temp22.delete(k);return true
 }catch{}
 temp22.set(k,x)
 notice(t('未能寫入裝置，新紀錄只保留在此頁。','Could not save on this device. New work is kept in this tab only.'))
 return false
}
const params=new URLSearchParams(location.search),paper=params.get('paper')==='1'?1:2,mc=paper===2,K='math.practice.v2.'+paper,school='dse-math-study-v1',book='dse-topic-bank-v1',logs='wongsir.math.p2.v1',base=new URL('./',location.href).href;
let en=params.get('lang')==='en',learn=params.get('mode')==='learn',q,all=[],rows=[],banks,notes,filters={},marks={},prefs=get(K),began=Date.now(),stage=0,detail=0,serial=0,zoom=1,activeDrawer='',focus=false,timerID,paused=0,running=true,openInfo='',answerReady=false;
const t=(a,b)=>en?b:a,L=()=>t('zh','en'),btn=(a,txt,i='',cls='',rest='')=>`<button data-do="${a}" class="${cls}" ${rest}>${i?icon(i,19):''}${txt}</button>`,
tool=(a,label,i,cls='')=>btn(a,'',i,'tool '+cls,`title="${label}" aria-label="${label}"`),
link=(url,n,i='',cls='')=>`<a href="${esc(url)}" class="${cls}">${i?icon(i,19):''}${n}</a>`,
opt=(v,label,chosen)=>`<option value="${esc(v)}" ${String(v)===String(chosen)?'selected':''}>${esc(label)}</option>`,
select=(key,n,items,chosen=filters[key],any=t('全部','All'))=>`<label>${n}<select data-filter="${key}">${any?opt('',any,chosen):''}${items.map(it=>opt(it[0],it[1],chosen)).join('')}</select></label>`;
const returnStep=x=>params.get('item')===x.id&&hasLab(x)?Math.min(coaching[slug(x)][0].length,Math.max(0,parseInt(params.get('fromLab'),10)||0)):0;
const slug=q=>q.y+'-'+String(q.n).padStart(2,'0'),hasLab=q=>!!coaching[slug(q)]&&mc===(q.n>29),lab=q=>'geometry/index.html?lang='+L()+'&q='+slug(q)+(stage?'&step='+(stage+1):returnStep(q)?'&step='+returnStep(q):''),topic=q=>mc?DATA.topics[q.t][+en]:q.topicName,sub=q=>mc?q[L().toUpperCase()].label:q.subtopic,where=q=>q.y+' Q'+q.n;
const pName=()=>mc?t('卷二','Paper 2'):t('卷一','Paper 1'),catalogue=()=>mc?'paper2/index.html?lang='+L():'https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang='+L(),home=()=>'./?lang='+L(),symbol=()=>'practice.html?paper='+paper+'&lang='+L()+'&item='+q.id+(params.has('smart')?'&smart='+encodeURIComponent(params.get('smart')):params.has('daily')?'&daily=1':params.has('test')?'&test='+encodeURIComponent(params.get('test')):params.has('diagnosis')?'&diagnosis=1':params.has('book')?'&book=1':'')+(returnStep(q)?'&fromLab='+returnStep(q):'');
let toastId;
function notice(s){$('toast').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').textContent='',3300)}
function readRecords(){
 marks={};
 if(mc){for(let [id,v] of Object.entries(get(logs).log||{}))marks[id]={ok:!v.wrong,answer:v.answer}}
 else{const cur=get(book);prefs.stars=cur.favs||[];for(const id of cur.completed||[])marks[id]={seen:true};
 for(const a of get(school).attempts||[]){const x=all.find(x=>x.id===a.id);if(x)marks[a.id]={ok:a.score===x.marks,score:a.score}}}
}
const starred=x=>(prefs.stars||[]).includes(x.id);
function save(changes,stars=false){
 // Merge just this edit, including when two practice tabs are open.
 const latest=get(K)
 if(changes){
  latest.work??={}
  latest.work[q.id]={...latest.work[q.id],...changes}
 }
 if(!mc||stars)latest.stars=prefs.stars||[]
 prefs={...latest,last:q.id,lastAt:Date.now(),filters}
 return put(K,prefs)
}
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
function smartRun(){
 if(!params.has('smart'))return null
 const p=Smart.read()
 return p&&p.uid===params.get('smart')&&p.ids.includes(q.id)?p:null
}
let work9={}
function settings(){if(params.has('smart'))return work9;return prefs.work?.[q.id]||{}}
function patch(changes){
 if(params.has('smart')){
  Object.assign(work9,changes)
  if(!Smart.patch(params.get('smart'),q.id,changes))notice(t('題單已更改，未能儲存草稿。','Set changed. Could not save this draft.'))
  return
 }
 save(changes)}
function gotoItem(x,reset=true,keepList=false){
 // Preserve the reading position for MCs. If the old solution was scrolled
 // past the question, expose the new question header instead of the site header.
 const top=Math.min(scrollY,Math.max(0,scrollY+$('middle').getBoundingClientRect().top-8));
 closeDrawer();if($('modal').open)$('modal').close();q=x;stage=0;zoom=1;detail=0;openInfo='';answerReady=false;
 if(reset){began=Date.now();paused=settings().submitted?settings().seconds||0:0;running=!settings().submitted}if(learn)openInfo='hint'
 save();draw(mc&&keepList);
 if(Math.abs(scrollY-top)>1)window.scrollTo({top,behavior:'instant'})
}
function renderBar(){
 document.title=where(q)+' · '+pName()+' · DSE Maths Hub';document.documentElement.lang=t('zh-Hant','en');
 const paperBtn=i=>link('practice.html?paper='+i+'&lang='+L()+(learn?'&mode=learn':''),en?'<span class="fullPaper22">Paper '+i+'</span><span class="shortPaper22">P'+i+'</span>':i===1?'卷一':'卷二',i===1?'FileText':'SquareCheckBig',paper===i?'on':'','aria-label="'+(en?'Paper '+i:i===1?'卷一':'卷二')+'"'+(paper===i?' aria-current="page"':''));
 $('bar').innerHTML=`<a href="${home()}" class="brand"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a>
 <div class="papers">${paperBtn(1)}${paperBtn(2)}</div>
 <div class="topTools">${link('mistakes.html?lang='+L(),t('錯題簿','Mistakes'),'BookMarked','lib')}${link('progress.html?lang='+L(),t('學習紀錄','Progress'),'ChartNoAxesColumn','lib')}${link(catalogue(),t('題庫及 PDF','Bank & PDF'),'LibraryBig','lib')}
 ${btn('lang',t('EN','繁中'),'Globe','language')}<button data-do="more" class="tool more" aria-label="${t('更多工具','More tools')}">${icon('Menu')}</button></div>`;
 $('strip').innerHTML=`${btn('left',`<span>${t('選題','Questions')}</span>`,'PanelLeft','toggle','aria-label="'+t('選題','Questions')+'" aria-expanded="'+(innerWidth<=1040?activeDrawer==='left':!$('desk').classList.contains('hideLeft'))+'"')}
 <div class="modes">${btn('try',t('練習模式','Practice'),'PenLine',!learn?'active':'','aria-pressed="'+!learn+'"') }${btn('learn',t('學習模式','Learn'),'BookOpen',learn?'active':'','aria-pressed="'+learn+'"')}</div>
 ${btn('right',`<span>${t('解題助手','Study help')}</span>`,'Light','toggle','aria-label="'+t('解題助手','Study help')+'" aria-expanded="'+(innerWidth<=1040?activeDrawer==='right':!$('desk').classList.contains('hideRight'))+'"')}`;
 $('dock').innerHTML=link(home(),t('首頁','Home'),'Home')+btn('left',t('練習','Practice'),'PenLine','now')+btn('lab',t('3D 幾何','3D Lab'),'Cube','bright')+btn('wrong',t('錯題簿','Mistakes'),'BookMarked')+btn('record',t('紀錄','Progress'),'ChartNoAxesColumn');
}
function left(keepList=false){
 if(params.has('smart')){
  const p=smartRun()
  $('left').innerHTML=`<div class="leftHead"><h2>${t('智能練習','Smart practice')}</h2>${tool('close',t('關閉','Close'),'X','x')}</div>`+
  (p?p.ids.map((id,i)=>{
   const x=Smart.map.get(id),r=p.results[id]
   return link(Smart.url(p,id,L()),'<span>'+ (i+1)+'. '+t('卷'+(x.p===1?'一':'二'),'P'+x.p)+' · '+x.year+' Q'+x.n+'</span><b>'+(r?r.score+'/'+x.max:id===q.id?icon('PenLine',17):'')+'</b>','','side9'+(id===q.id?' here9':''))
  }).join(''):'')+link('smart.html?lang='+L(),t('查看題單','View set'),'ClipboardList','thin wide')
  return
 }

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
 ${link('exam.html?lang='+L()+'&paper='+paper,mc?t('75 分鐘模擬試','75 min mock exam'):t('卷一計時練習','Timed practice'),'Timer','mock')}`;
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


const waiting=()=>`<div class="wait"><i></i>${t('載入中…','Loading…')}</div>`;
function failure(el,fn,src){
 if(!el.isConnected)return;el.innerHTML=`<div class="fail">${t('暫時未能載入，請檢查網絡。','Could not load the page. Check your connection.')}<button class="soft retry">${t('再試','Retry')}</button>${src?`<a href="${esc(src)}" target="_blank" rel="noopener">PDF</a>`:''}</div>`;el.querySelector('.retry').onclick=fn
}
// Reserve the final height synchronously to keep the pressed answer at its reading position.
function sheets(el,pages){
 const item=q,language=L().toUpperCase(),key=item.id+language,marking=el.id==='scheme';
 const parts=ExamSheets[key][+marking]
 const imgs=parts.map(([id,w,h],i)=>{
  const img=new Image()
  img.className='sheetImage';img.width=w;img.height=h
  img.alt=where(item)+' · '+(marking?t('評卷參考','Marking scheme'):t('題目','Question'))+' '+(i+1)
  img.onerror=()=>{if(img.isConnected)failure(el,()=>sheets(el,pages))}
  img.src='exam-media/'+id+'.webp'
  return img
 })
 el.replaceChildren(...imgs)
}
function crop(el,what){
 const item=q,id=item.id+L().toUpperCase()
 const part=MathsMedia22.crop(id,what==='ask'?'q':what==='diagram'?'diagram':'steps')
 const img=new Image()
 img.alt=where(item)+' · '+(what==='ask'?t('題目及選項','Question and options'):what==='solution'?t('詳解','Worked solution'):t('圖解','Annotated diagram'))
 const holder=document.createElement('div');holder.className='clip'
 holder.style.cssText=`max-width:${Math.round(part.w*.96)}px;aspect-ratio:${part.w}/${part.h}`
 img.style.cssText=`width:100%;left:0;top:${-100*part.top/part.h}%`
 img.width=part.w;img.height=part.full;img.style.height='auto'
 img.onerror=()=>{if(img.isConnected)failure(el,()=>crop(el,what))}
 holder.append(img);el.replaceChildren(holder)
 img.src='exam-media/'+part.file
}
function figure(el,rect){
 const img=new Image(),[x,y,r,b]=rect;
 img.onload=()=>{if(!el.isConnected)return;const c=document.createElement('canvas');c.width=Math.ceil((r-x)*img.width);c.height=Math.ceil((b-y)*img.height);c.getContext('2d').drawImage(img,-x*img.width,-y*img.height);c.setAttribute('aria-label',t('題目附圖','Question diagram'));el.replaceChildren(c)};
 img.onerror=()=>{if(el.isConnected)failure(el,()=>figure(el,rect))};img.src='geometry/originals/'+slug(q)+L()+'.webp'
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
 <div id="dailyAt"></div><div id="learnTools"></div>
 <div id="source"></div>
 <div id="answer"></div>
 <div id="actions"></div>
 <div id="feedback" ${mc?'role="status"':''}></div>
 <div id="dailyNext"></div><div id="walk"></div>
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
 refreshDaily();
 const w=settings(),show=w.submitted;
 $('feedback').innerHTML='';
 if(show&&mc){
  const ok=w.pick===q.answer;
  $('feedback').innerHTML=`<div class="result ${ok?'pass':'miss'}">${icon(ok?'CircleCheck':'CircleHelp')}<div><b>${ok?t('答對了！','Correct!'):t('你選了 ','You chose ')+w.pick+' · '+t('正確答案為 ','Correct answer ')+q.answer}</b><p>${esc(DATA.tips[q.tip][(en?2:0)+(ok?0:1)])}</p></div></div>`
  if(!ok&&w.gradedAt){
   const record=get(logs).log?.[q.id];
   if(record?.time===w.gradedAt){
    const reasons=MathRecords.reasons[+en];
    $('feedback').insertAdjacentHTML('beforeend','<div class="coachReason">'+select('mcReason',t('失分原因','Error type'),reasons.map((r,i)=>[i,r]),record.reason??'',t('稍後分類','Classify later'))+link('mistakes.html?lang='+L()+'&item='+q.id,t('查看錯題簿','Mistake coach'),'BookMarked','soft')+'</div>')
   }
  }
 }else if(show&&!mc){
  $('feedback').innerHTML=w.graded?`<div class="result ${w.score===q.marks?'pass':'miss'}">${icon('CircleCheck')}<b>${t('已儲存自評','Self-mark saved')} · ${w.score} / ${q.marks}</b></div>${w.score<q.marks?link('mistakes.html?lang='+L()+'&item='+q.id,t('記下失分原因','Review this mistake'),'BookMarked','thin'):''}`:
  `<div class="self" id="self"><h3>${t('對照下方評卷參考自評','Compare your work with the marking scheme below')}</h3>
  ${select('score',t('所得分數','Your marks'),Array.from({length:q.marks+1},(_,i)=>[i,i+' / '+q.marks]),'',t('選擇分數','Choose marks'))}
  <div id="loss" hidden>${select('reason',t('主要失分原因','Main reason'),MathRecords.reasons[+en].map((s,i)=>[i,s]),'',t('選擇原因','Select reason'))}</div>
  ${btn('score',t('儲存自評','Save marks'),'Check','primary')}</div>`
 }
 walkthrough()
}
function walkthrough(){
 const w=settings(),can=learn||w.submitted;
 $('learnTools').innerHTML=learn?`<div class="studybar">${btn('guide',hasLab(q)?t('引導解題','Guided steps'):t('查看解答','Solution'),'Layers','thin')}${hasLab(q)?link(lab(q),t('3D 語音動畫','3D lesson'),'Headphones','thin'):btn('hint',t('提示','Hint'),'Light','thin')}</div>`:'';
 $('learnTools').innerHTML+='<div class="studybar">'+link('tutor.html?lang='+L()+'&item='+q.id,t('智能解題導師','Smart Tutor'),'GraduationCap','thin')+'</div>'
 $('walk').innerHTML='';
 if(!can)return;
 const concept=conceptForQuestion(q.id)
 if(concept)$('learnTools').innerHTML+='<div class="studybar">'+link('concepts.html?lang='+L()+'&lab='+concept,t('公式實驗室','Formula lab'),'Sigma','thin')+'</div>'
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
 if(params.has('smart')&&!smartRun()){notice(t('題單已更改，請返回智能練習。','Set changed. Return to Smart practice.'));return}
 if(settings().submitted)return;
 if(mc){const a=settings().pick;if(!a)return;
  const db=get(logs);const recorded=MathRecords.mark(db,q.id,a,q.answer);recorded.seconds=paused+(running?Math.max(0,Math.floor((Date.now()-began)/1000)):0);if(!put(logs,db)&&params.has('smart'))return
  patch({gradedAt:recorded.time});
  if(params.has('smart')&&!Smart.submit(params.get('smart'),q.id,Number(a===q.answer)))notice(t('學習紀錄已儲存，題單未更新。','Progress saved. Set could not be updated.'));
  marks[q.id]={ok:a===q.answer,answer:a}
 }
 if(running)paused+=Math.floor((Date.now()-began)/1000);running=false;patch({submitted:true,seconds:paused});responses();feedback();left(mc);right();
 if(!mc)showAt($('feedback'),true);
}
function grade(){
 if(params.has('smart')&&!smartRun()){notice(t('題單已更改，請返回智能練習。','Set changed. Return to Smart practice.'));return}
 if(settings().graded)return;
 const score=document.querySelector('[data-filter=score]').value,reason=document.querySelector('[data-filter=reason]').value;
 if(score===''||+score<q.marks&&reason===''){notice(t('請選擇分數及適用的失分原因。','Select marks and, where applicable, the reason.'));return}
 const d=get(school,{attempts:[],alias:'',run:null});d.attempts??=[];
 d.attempts.push({id:q.id,at:Date.now(),score:+score,reason:+score===q.marks?null:+reason,note:(settings().text||'').slice(0,600),seconds:paused});const written=put(school,d);if(!written&&params.has('smart'))return
 const ok9=!params.has('smart')||Smart.submit(params.get('smart'),q.id,+score);
 const b=get(book);b.completed=[...new Set([...(b.completed||[]),q.id])];const updated=put(book,b);
 marks[q.id]={score:+score,ok:+score===q.marks};
 patch({graded:true,score:+score});left();responses();feedback();right();if(written&&updated&&!temp22.has(K))notice(ok9?t('已更新學習紀錄','Progress saved'):t('學習紀錄已儲存，題單未更新。','Progress saved. Set could not be updated.'))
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
// Pause a live question while the student is in a different tab.
let autoPaused8=false
document.addEventListener('visibilitychange',()=>{
 if(!q)return
 if(document.hidden&&running){
  paused+=Math.max(0,Math.floor((Date.now()-began)/1000));running=false;autoPaused8=true
 }else if(!document.hidden&&autoPaused8){
  autoPaused8=false;if(!settings().submitted){running=true;began=Date.now()}
 }
})
function tick(){if(!$('elapsed'))return;const s=paused+(running?Math.floor((Date.now()-began)/1000):0);$('elapsed').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}


function modal(title,body,cls=''){
 $('modal').className=cls;
 $('window').innerHTML=`<div class="headrow"><h2>${esc(title)}</h2>${tool('close',t('關閉','Close'),'X')}</div>${body}`;
 $('modal').showModal()
}
function scratch(){
 modal(t('草稿','Scratchpad')+' · '+where(q),`<div id="padTools">${btn('undo',t('復原','Undo'),'Undo2','soft') }${btn('erase',t('清除','Clear'),'Trash2','soft') }${btn('close',t('完成','Done'),'Check','primary push')}</div>
 <canvas width="1050" height="800" id="pad"></canvas><textarea id="memo" rows="2" maxlength="600" placeholder="${t('記下計算或下次要注意的地方','Notes and corrections')}">${esc(settings().memo)}</textarea>`);
 const c=$('pad'),ctx=c.getContext('2d'),key='working.'+(smartRun()?.uid||paper)+'.'+q.id;let lines=params.has('smart')?(settings().lines||[]):get(key,[]),draw=false;
 const storeDrawing=()=>params.has('smart')?patch({lines}):put(key,lines);
 $('memo').oninput=e=>patch({memo:e.target.value});
 function redraw(){ctx.clearRect(0,0,c.width,c.height);ctx.lineWidth=3.5;ctx.strokeStyle='#1348af';ctx.lineCap=ctx.lineJoin='round';for(const line of lines){ctx.beginPath();line.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()}}
 function point(e){const r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*1050/r.width),Math.round((e.clientY-r.top)*800/r.height)]}
 c.onpointerdown=e=>{if(draw)return;draw=true;lines.push([point(e)]);c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(draw&&c.hasPointerCapture(e.pointerId)){lines.at(-1).push(point(e));redraw()}};
 c.onlostpointercapture=()=>{draw=false;storeDrawing()};
 $('padTools').onclick=e=>{const k=e.target.closest('button')?.dataset.do;if(k==='undo')lines.pop();if(k==='erase'){lines=[]}redraw();storeDrawing()};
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
 prefs.lastAt=Date.now();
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
  if(target===q){closeDrawer();break}
  const focusTile=mc&&!activeDrawer&&$('grid').contains(document.activeElement);
  gotoItem(target,true,true);
  if(focusTile)$('grid').querySelector('.here')?.focus({preventScroll:true});
  break
 }
 case 'prev':case 'next':{const x=rows[index+(a==='next'?1:-1)];if(x)gotoItem(x,true,true)}break;
 case 'star':{
  if(mc)prefs.stars=get(K).stars||[];else prefs.stars=get(book).favs||[];
  const on=!starred(q);prefs.stars=on?[...(prefs.stars||[]),q.id]:prefs.stars.filter(x=>x!==q.id);
  if(!mc){let b=get(book);b.favs=prefs.stars;if(!put(book,b))break}
  if(!save(null,true))break;left(mc);document.querySelector('[data-do=star]').classList.toggle('marked',on);notice(on?t('已收藏','Saved'):t('已取消收藏','Removed'));break}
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
 case 'similar':if(params.has('smart')){location.href='smart.html?lang='+L()+'&topic='+encodeURIComponent(Smart.map.get(q.id).topic);break}filters={...blank(),topic:String(q.t)};filterList();gotoItem(rows[(rows.indexOf(q)+1)%rows.length]);break;
 case 'lab':if(hasLab(q))location.href=lab(q);else location.href=home()+'&panel=lab';break;
 case 'wrong':location.href='mistakes.html?lang='+L();break;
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
window.addEventListener('pageshow',e=>{if(e.persisted&&q){prefs=get(K);readRecords();if(params.has('smart')){
  const p=smartRun();if(!p){location.replace('smart.html?lang='+L());return}
  work9=p.drafts[q.id]||{}
 }draw()}});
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
 if(params.has('smart')){
  const p=smartRun()
  if(!p||id!==q.id){location.replace('smart.html?lang='+L());return}
  work9=p.drafts[q.id]||{}
  patch({})
 }
 if(!params.has('smart')&&(params.get('review')==='1'||dailyRetry())&&params.get('item')===q.id){
  learn=false;
  if(mc?settings().submitted:settings().graded)patch({pick:'',text:'',submitted:false,graded:false,score:null,gradedAt:null,seconds:0});
 }
 if(learn)openInfo='hint';
 running=!settings().submitted;paused=running?0:settings().seconds||0;save();draw();timerID=setInterval(tick,1000)
}
function dailySlot(){
 const isTest=params.has('test')
 if(!params.has('daily')&&!isTest)return
 const plan=isTest?Diagnosis.activeRun():Daily.active()
 if(isTest&&plan?.uid!==params.get('test'))return
 if(!plan||!plan.ids.includes(q.id))return
 return {plan,graded:Daily.graded(plan)}
}
function dailyRetry(){let d=dailySlot();return d&&!d.graded.has(q.id)}
function refreshDaily(){
 if(!$('dailyAt'))return
 if(params.has('smart')){
  const p=smartRun(),summary='smart.html?lang='+L(),label=t('智能題單','Smart set')
  const anchor=link(summary,label,'WandSparkles')
  $('dailyAt').innerHTML='<div class="dailyBar">'+anchor+'</div>'
  $('dailyNext').innerHTML=''
  const pager=document.querySelector('.pager')
  if(!p){pager.innerHTML=anchor;return}
  const i=p.ids.indexOf(q.id),r=p.results[q.id],left=Smart.left(p),next=left.find(id=>p.ids.indexOf(id)>i)||left.find(id=>id!==q.id)
  const go=next?Smart.url(p,next,L()):summary
  const txt=next?(r?t('下一題','Next'):t('稍後再做','Skip')):r?t('查看結果','Results'):t('返回題單','Back to set')
  const adjust=r?.swap?t('已調整未作答題目，目標難度為'+['基礎','進階','挑戰'][r.to]+'。','Upcoming practice adjusted to '+['Foundation','Core','Challenge'][r.to]+'.'):''
  $('dailyAt').innerHTML=`<div class="dailyBar">${anchor}<strong>${t('已做 ','Done ')}${p.ids.length-left.length} / ${p.ids.length}</strong></div>`
  if(r)$('dailyNext').innerHTML=(adjust?'<p class="adjust9">'+adjust+'</p>':'')+`<div class="dailyBar">${link(summary,t('本組首答 ','First mark ')+r.score+'/'+Smart.map.get(q.id).max)}${link(go,txt,'','primary')}</div>`
  pager.innerHTML=link(summary,t('題單','Set'),'','soft')+'<span>'+(i+1)+' / '+p.ids.length+'</span>'+link(go,txt,'',r?'primary':'soft')
  return
 }
 if(params.has('book')){
  const root='mistakes.html?lang='+L(),id=root+'&item='+encodeURIComponent(q.id)
  $('dailyAt').innerHTML='<div class="dailyBar">'+link(root,t('智能錯題簿','Mistake notebook'),'BookMarked')+'</div>'
  $('dailyNext').innerHTML=(mc?settings().submitted:settings().graded)?'<div class="dailyBar">'+link(id,t('查看改正筆記','Review correction'),'NotebookPen')+'</div>':''
  return
 }
 let d=dailySlot()
 if(params.has('test')||params.has('diagnosis')){
  const page='diagnosis.html?lang='+L(),h=t('學習診斷','Diagnostics')
  if(!d){
   $('dailyAt').innerHTML=`<div class="dailyBar"><a href="${page}">${icon('ChartNoAxesColumn',17)}${h}</a></div>`
   if(mc?settings().submitted:settings().graded)$('dailyNext').innerHTML=`<div class="dailyBar"><a href="${page}">${t('查看分析','See results')}</a></div>`
   else $('dailyNext').innerHTML=''
   return
  }
  let {plan,graded}=d,ids=plan.ids,i=ids.indexOf(q.id),complete=graded.has(q.id),remaining=ids.filter(id=>!graded.has(id)),next=remaining.find(id=>ids.indexOf(id)>i)||remaining[0]
  const url=k=>Daily.url(k,L())+'&test='+plan.uid,summary=page+'&result='+plan.uid
  const action=next&&next!==q.id?url(next):summary,txt=next&&next!==q.id?(complete?t('下一題','Next'):t('稍後再做','Skip')):t('查看結果','Results')
  $('dailyAt').innerHTML=`<div class="dailyBar"><a href="${summary}">${icon('ScanSearch',17)}${t('診斷題單','Diagnostic set')}</a><strong>${t('已做 ','Done ')}${graded.size} / ${ids.length}</strong></div>`
  $('dailyNext').innerHTML=complete?`<div class="dailyBar"><a href="${page}">${h}</a><a class="primary" href="${action}">${txt}</a></div>`:''
  document.querySelector('.pager').innerHTML=`<a class="soft" href="${summary}">${t('查看題單','View set')}</a><span>${i+1} / ${ids.length}</span><a class="${complete?'primary':'soft'}" href="${action}">${txt}</a>`
  return
 }
 if(!d)return
 let {plan,graded}=d,ids=plan.ids,i=ids.indexOf(q.id),complete=graded.has(q.id),remaining=ids.filter(id=>!graded.has(id)),next=remaining.find(id=>ids.indexOf(id)>i)||remaining[0]
 const dashboard='./?lang='+L()
 $('dailyAt').innerHTML=`<div class="dailyBar"><a href="${dashboard}">${icon('ClipboardList',17)}${t('今日題單','Today’s plan')}</a><strong>${t('已做 ','Done ')}${graded.size} / ${ids.length}</strong></div>`
 const end=t('查看今日成果','See summary')
 const actions=complete?`<div class="dailyBar"><a href="${dashboard}">${t('回首頁','Home')}</a><a class="primary" href="${next?Daily.url(next,L(),true):dashboard+'&panel=plan'}">${next?t('題單下一題','Next in plan'):end}</a></div>`:''
 $('dailyNext').innerHTML=actions
 let nav=document.querySelector('.pager')
 if(nav)nav.innerHTML=`<a class="soft" href="${dashboard}&panel=plan">${t('查看題單','Plan')}</a><span>${i+1} / ${ids.length}</span>`+(complete?`<a class="primary" href="${next?Daily.url(next,L(),true):dashboard+'&panel=plan'}">${next?t('下一題','Next'):t('查看成果','Summary')}</a>`:`<a class="soft" href="${ids.length>1?Daily.url(ids[(i+1)%ids.length],L(),true):dashboard}">${ids.length>1?t('稍後再做','Skip'):t('回首頁','Home')}</a>`)
}
init().catch(e=>{console.error(e);$('middle').innerHTML='<p class="fail">載入失敗 · Unable to load. <a href="">重試 / Retry</a></p>'});

