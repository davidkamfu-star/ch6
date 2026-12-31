'use strict';
(()=>{
const R=MathRecords,$=id=>document.getElementById(id),args=new URLSearchParams(location.search);
let en=args.get('lang')==='en',lang=()=>en?'en':'zh',t=(z,e)=>en?e:z;
const txt=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const art={Home:'<path d="M3 10l9-8 9 8v11h-6v-7H9v7H3z"/>',Cube:'<path d="M3 7l9-5 9 5-9 5-9-5v10l9 5 9-5V7m-9 5v10"/>',Arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',Target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'};
const ico=(name,d=20)=>name?`<svg width="${d}" height="${d}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art[name]||svgPaths[name]}</svg>`:'';
const a=(url,name,i='',cl='')=>`<a href="${txt(url)}" class="${cl}">${ico(i)}${txt(name)}</a>`;
const btn=(key,name,i='',cl='',props='')=>`<button type="button" data-act="${key}" class="${cl}" ${props}>${ico(i)}${txt(name)}</button>`;
const select=(key,label,opts,v)=>`<label>${label}<select data-filter="${key}">${opts.map(([k,l])=>`<option value="${txt(k)}" ${String(k)===String(v)?'selected':''}>${txt(l)}</option>`).join('')}</select></label>`;
const pc=(v,n)=>n?Math.round(v*100/n)+'%':'—',sum=(arr,f)=>arr.reduce((n,x)=>n+f(x),0);
const reasons=()=>R.reasons[+en];
const advice=()=>R.advice[+en];
const pName=p=>p===1?t('卷一','Paper 1'):t('卷二','Paper 2'),ref=q=>pName(q.p)+' · '+q.year+' Q'+q.n;
const home=()=>'./?lang='+lang(),lab=()=>'geometry/index.html?lang='+lang()+'&q=',prac=p=>'practice.html?lang='+lang()+'&paper='+p;
const path=(q,retry=false)=>prac(q.p)+'&item='+q.id+(retry?'&review=1':'');
const learn=q=>path(q)+'&mode=learn',topicURL=q=>prac(q.p)+'&topic='+q.topic;
const noteURL=q=>'revision/index.html?lang='+lang()+'#'+q.topic;
const ts=at=>new Date(at+28800000).toISOString().slice(0,16).replace('T',' ');
const dateLabel=d=>d===state.today?t('今天','Today'):d===state.today+1?t('明天','Tomorrow'):R.date(d).slice(5).replace('-','/');
const section=()=>['mistakes','retest','saved'].includes(location.hash.slice(1))?location.hash.slice(1):'overview';
const questions=new Map(),geo=new Set();
let raw,state,filters={},limit=15,activeTopic=0,feedback='',questionPick='',pendingFile,ready=false,timer;
const tabs=()=>[['overview',t('總覽','Overview'),'ChartNoAxesColumn'],['mistakes',t('錯題簿','Mistakes'),'BookMarked',state.wrong.length],['retest',t('重測','Retests'),'CalendarDays',state.due.length],['saved',t('收藏','Saved'),'Bookmark',state.saved.length]];
const qname=q=>q.name[+en],subject=q=>q.labels[+en],score=(q,v)=>q.p===1?v.score+' / '+q.max:v.answer?v.answer+' '+(v.score?'✓':'✗'):t('漏答','Blank');
const tag=(v,cl='')=>`<span class="tag ${cl}">${txt(v)}</span>`;
const backup=()=>btn('backup',t('備份與匯入','Backup & import'),'FolderOpen','soft');
const toast=msg=>{clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',3500)};
const reasonsOptions=()=>reasons().map((s,i)=>[i,s]);
function reset(){filters={paper:'',topic:'',reason:'',state:'',term:''};limit=15}
function load(){
 raw=R.snapshot(questions);state=R.analyse(raw,questions);
}
function header(){
 const zh=t('學習紀錄','Progress');
 document.documentElement.lang=t('zh-Hant','en');document.title=zh+' · DSE Maths Hub';
 $('head').innerHTML=`<a class="brand" href="${home()}"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a>
 <nav>${a(home(),t('首頁','Home'))}${a(home()+'&panel=practice',t('練習','Practice'))}${a(home()+'&panel=lab',t('3D 研習室','3D Lab'))}<a href="#overview" aria-current="page">${zh}</a></nav>
 ${btn('lang',t('EN','繁中'),'Globe','lang')}`;
 $('heading').innerHTML=`<div><h1>${t('我的學習紀錄','My progress')}</h1><p>${t('紀錄儲存在這個瀏覽器，可備份到其他裝置。','Stored in this browser. Use a backup to move your progress.')}</p>${a('diagnosis.html?lang='+lang(),t('學習診斷中心','Diagnostic Centre'),'ChartNoAxesColumn','text')}</div>${backup()}`;
 $('tabs').innerHTML=tabs().map(([id,l,i,n])=>`<a href="#${id}" ${section()===id?'aria-current="page"':''}>${ico(i,19)}${l}${n?'<b>'+n+'</b>':''}</a>`).join('');
 $('mobile').innerHTML=a(home(),t('首頁','Home'),'Home')+a(home()+'&panel=practice',t('練習','Practice'),'PenLine')+a(home()+'&panel=lab',t('3D 幾何','3D Lab'),'Cube')+a('#mistakes',t('錯題簿','Mistakes'),'BookMarked',section()==='mistakes'?'current':'')+a('#overview',t('紀錄','Progress'),'ChartNoAxesColumn',section()!=='mistakes'?'current':'');
 $('foot').innerHTML=`<div>${t('香港時間 · 只計已提交的卷二答案及卷一自評。交卷時漏答的選擇題計零分。','Hong Kong time · Graded work only. Blank MC answers on submission score zero.')}</div>
 <div class="row">${a('https://davidkamfu-star.github.io/ch6/math-bank/bank.html?lang='+lang()+'&study=stats',t('卷一詳細報告','Paper 1 report'),'FileText') }${a('paper2/index.html?lang='+lang(),t('卷二練習紀錄','Paper 2 sessions'),'History')}</div>`
}
function dialog(title,body){
 $('panel').innerHTML=`<div class="between"><h2 id="dialogTitle">${txt(title)}</h2>${btn('close','','X','icon',`aria-label="${t('關閉','Close')}"`)}</div>${body}`;
 $('dialog').setAttribute('aria-labelledby','dialogTitle');if(!$('dialog').open)$('dialog').showModal();
}
function ratio(rows){
 const got=sum(rows,x=>x.last.score),max=sum(rows,x=>x.q.max);return {got,max,label:pc(got,max),rate:max?got/max:0}
}
function groups(){
 const m=new Map();for(const x of state.graded){
  const key=x.q.p+'-'+x.q.topic;if(!m.has(key))m.set(key,[]);m.get(key).push(x)
 }
 return [...m.values()].map(rows=>({rows,q:rows[0].q,...ratio(rows)})).sort((a,b)=>a.rate-b.rate||b.max-a.max)
}
function metrics(){
 const {graded,errors}=state,one=ratio(graded.filter(x=>x.q.p===1)),two=ratio(graded.filter(x=>x.q.p===2));
 const recovered=errors.filter(x=>x.last.score===x.q.max).length;
 return `<section class="metrics">${[
 [t('已評題目','Graded questions'),graded.length,t('共 ','')+raw.attempts.length+t(' 次作答',raw.attempts.length===1?' attempt':' attempts'),'PenLine'],
 [t('卷一得分率','Paper 1 score'),one.label,one.max?one.got+' / '+one.max+t(' 分',' marks'):t('尚未自評','No self-marks'),'FileText'],
 [t('卷二正確率','Paper 2 accuracy'),two.label,t('答對 ','')+two.got+' / '+two.max+t(' 題',' correct'),'SquareCheckBig'],
 [t('重做後答對','Corrected'),recovered,t('曾失分 ','Out of ')+errors.length+t(' 題',' missed'),'CircleCheck']
 ].map(([l,n,s,i])=>`<div class="box metric"><span>${ico(i,22)}</span><div><h3>${l}</h3><strong>${n}</strong><small>${s}</small></div></div>`).join('')}</section>`
}
function weekly(){
 const days=Array.from({length:7},(_,i)=>state.today-6+i);
 const counts=days.map(d=>[1,2].map(p=>raw.attempts.filter(v=>R.day(v.at)===d&&questions.get(v.id).p===p).length));
 const total=counts.map(([a,b])=>a+b),max=Math.max(...total,1);
 return `<section class="box card"><div class="between"><h2>${t('近 7 天練習','Last 7 days')}</h2>${tag(sum(total,x=>x)+t(' 次作答',sum(total,x=>x)===1?' attempt':' attempts'),'blue')}</div>
 <div class="chart">${days.map((d,i)=>`<div title="${R.date(d)+' · '+pName(1)+' '+counts[i][0]+' · '+pName(2)+' '+counts[i][1]}" aria-label="${R.date(d)+' '+pName(1)+' '+counts[i][0]+' '+pName(2)+' '+counts[i][1]}"><b>${total[i]}</b><span>${counts[i].map(v=>`<i style="height:${v/max*100}%"></i>`).join('')}</span><small>${dateLabel(d)}</small></div>`).join('')}</div>
 <div class="legend"><span>${pName(1)}</span><span>${pName(2)}</span></div></section>`
}
function topics(){
 const list=groups().filter(x=>!activeTopic||x.q.p===activeTopic);
 return `<section class="box card"><div class="between"><h2>${t('課題表現','Topic scores')}</h2><select aria-label="${t('試卷','Paper')}" data-filter="byPaper">${[0,1,2].map(i=>`<option value="${i}" ${activeTopic===i?'selected':''}>${i?pName(i):t('兩卷','Both papers')}</option>`).join('')}</select></div>
 <p class="sub">${t('按每題最近一次成績計算，得分率較低的課題排在前面。','Latest result per question, lowest scores first.')}</p>
 <div class="topics">${list.map(({q,rows,rate,label,got,max})=>`<a href="${topicURL(q)}"><div class="between"><b>${txt(subject(q))}</b><strong>${label}</strong></div><div class="track"><i style="width:${rate*100}%"></i></div><small>${pName(q.p)} · ${rows.length}${t(' 題',' Q')} · ${got} / ${max}${t(' 分',max===1?' mark':' marks')}</small></a>`).join('')||`<p>${t('這一卷未有成績。','No scores for this paper yet.')}</p>`}</div></section>`
}
function recommendation(){
 const weak=groups().find(x=>x.rate<1);
 const focus=state.due[0]||weak?.rows.find(x=>x.last.score<x.q.max)||state.saved.find(x=>!x.last)||state.pending[0];
 let q=focus?.q;
 const reason=focus?.error?.reason;
 let title=state.due.length?t('今天有 '+state.due.length+' 題待重測',state.due.length+' due for review'):weak?t('先溫習','Review')+' · '+subject(q):q?t('繼續鞏固','Keep practising'):t('試一道新題','Try a new question');
 if(!q){
  const latest=state.graded[0].q;
  const fresh=[...questions.values()].filter(v=>!state.byId.get(v.id)?.last).sort((a,b)=>b.year-a.year||a.n-b.n);
  q=fresh.find(v=>v.p===latest.p&&v.topic===latest.topic)||fresh.find(v=>v.p===latest.p)||fresh[0]||latest;
  if(!fresh.length)title=t('再練習一次','Practise again');
 }
 return `<section class="focus"><div><small>${ico('Target',18)}${t('建議下一步','Next up')}</small><h2>${txt(title)}</h2><p>${txt(ref(q))}　${txt(qname(q))}</p>
 ${reason!=null?`<p>${txt(advice()[reason])}</p>`:''}</div><div class="row">${a(path(q,!!state.byId.get(q.id)?.last),focus?.error?t('重做此題','Retry question'):t('開始練習','Practise'),'PenLine','gold')}
 ${revision(q,'glass')}</div></section>`
}
function revision(q,style='soft'){
 if((q.p===2)===(q.n>29)&&geo.has(q.year+'-'+q.n))return a(lab()+q.year+'-'+q.n,t('3D 講解','3D lesson'),'Cube',style);
 return q.p===1?a(noteURL(q),t('課題筆記','Topic notes'),'BookOpen',style):a(learn(q),t('看詳解','Solution'),'BookOpen',style)
}
function recent(){
 return `<section class="box card"><div class="between"><h2>${t('最近作答','Recent attempts')}</h2>${btn('history',t('全部','View all'),'History','text')}</div>${raw.attempts.slice(-5).reverse().map(v=>recentRow(v)).join('')}</section>`
}
function recentRow(v){
 const q=questions.get(v.id);return `<button class="rec" data-act="detail:${q.id}"><span><b>${txt(ref(q))}　${txt(qname(q))}</b><small>${ts(v.at)}</small></span>${tag(score(q,v),v.score===q.max?'good':'bad')}${ico('ChevronRight',17)}</button>`
}
function patterns(){
 const errs=raw.attempts.filter(a=>a.score<questions.get(a.id).max);
 const counts=[...reasons(),t('未分類','Unclassified')].map((l,i)=>[l,errs.filter(a=>(a.reason??reasons().length)===i).length,i]).filter(e=>e[1]).sort((a,b)=>b[1]-a[1]);
 return `<section class="box card"><h2>${t('失分原因','Where marks were lost')}</h2>
 ${counts.map(([l,n,i])=>`<div class="cause"><span>${txt(l)}</span><div class="track"><i style="width:${n/errs.length*100}%"></i></div><b>${n}</b></div>`).join('')||`<p>${t('暫未有失分紀錄。','No lost marks recorded yet.')}</p>`}
 ${counts.length?`<p class="sub">${t('按每次失分統計，可在錯題簿補上分類。','Counts every missed attempt. Add categories in Mistakes.')}</p>`:''}
 ${a('mistakes.html?lang='+lang(),t('查看錯題簿','Open Mistakes'),'BookMarked','soft')}</section>`
}


function firstTry(){
 const q=questions.get('2025-40');
 return `<section class="intro"><div><small>${ico('Target')}${t('首次練習','Get started')}</small><h2>${t('先試做一題','Start with one question')}</h2><p>${t('提交即見得分。答錯會加入錯題簿，明天再試。','Submit to see your score. A missed question goes into Mistakes for a retest tomorrow.')}</p><div class="row">${a(prac(1),t('練習卷一','Paper 1'),'FileText','glass') }${a(prac(2),t('練習卷二','Paper 2'),'SquareCheckBig','glass')}</div></div>
 <div class="art"><svg viewBox="0 0 340 236" role="img" aria-label="${t('正四面體 PQRS','Regular tetrahedron PQRS')}">
 <defs><linearGradient id="side" x2="1" y2="1"><stop stop-color="#e5fbff"/><stop offset="1" stop-color="#47cbff" stop-opacity=".55"/></linearGradient></defs>
 <ellipse cx="174" cy="159" rx="146" ry="47" fill="none" stroke="#cce8ff" stroke-dasharray="4 6" opacity=".45"/>
 <g stroke="#e8fbff" stroke-width="2.4" stroke-linejoin="round"><path d="M174 30L59 148 207 198Z" fill="url(#side)" fill-opacity=".8"/><path d="M174 30L207 198 256 131Z" fill="#5ca2ff" fill-opacity=".8"/><path d="M59 148L256 131" stroke-dasharray="6 6"/><path d="M174 30L59 148" stroke="#ffda59" stroke-width="4.5"/></g>
 ${[[174,30,165,20,'P'],[59,148,33,154,'Q'],[207,198,203,223,'R'],[256,131,271,134,'S']].map(([x,y,tx,ty,l])=>`<circle cx="${x}" cy="${y}" r="5.3" fill="#ffdf67" stroke="#1443ac" stroke-width="2"/><text x="${tx}" y="${ty}" font-size="21" font-family="Georgia" font-style="italic" fill="white">${l}</text>`).join('')}</svg></div></section>
 <div class="columns"><section class="box card starter"><div class="between">${tag(ref(q),'blue')}${star(q)}</div>
 <h2>${t('PQRS 為一正四面體。求 PQ 與 △QRS 間的交角準確至最接近的度。','PQRS is a regular tetrahedron. Find the angle between PQ and △QRS correct to the nearest degree.')}</h2>
 <div class="opts">${['35°','55°','60°','71°'].map((v,i)=>btn('pick:'+'ABCD'[i],'ABCD'[i]+'　'+v,'','','aria-pressed="false"')).join('')}</div>
 <div class="between">${revision(q,'text')}${btn('submit',t('提交答案','Submit answer'),'Check','primary','disabled')}</div></section>
 <section class="box card emptyStats"><h2>${t('學習概況','At a glance')}</h2>${[[t('已評題目','Graded questions'),0],[t('卷一得分率','Paper 1 score'),'—'],[t('卷二正確率','Paper 2 accuracy'),'—'],[t('已收藏','Bookmarks'),state.saved.length]].map(([l,n])=>`<div class="between"><span>${l}</span><b>${n}</b></div>`).join('')}<p class="sub">${t('尚未有成績？你也可以匯入之前的備份。','No scores yet? You can also restore a backup.')}</p></section></div>`
}
function star(q){
 const on=state.byId.get(q.id)?.saved||false,label=on?t('取消收藏','Remove bookmark'):t('收藏題目','Bookmark');
 return btn('star:'+q.id,'','Bookmark','icon '+(on?'marked':''),`title="${label}" aria-pressed="${on}" aria-label="${label} ${txt(ref(q))}"`)
}
function overview(){
 if(!raw.attempts.length)return firstTry();
 return (feedback?`<div class="box card verdict">${feedback}${btn('dismiss',t('知道了','OK'),'Check','soft')}</div>`:'')+metrics()+recommendation()+`<div class="columns"><div class="stack">${topics()}${recent()}</div><div class="stack">${weekly()}${patterns()}</div></div>`
}
function status(x){
 if(!x.last)return tag(t('未作答','Not graded'));
 if(!x.error)return tag(t('答對','Correct'),'good');
 if(x.due===null)return tag(t('完成重測','Retests complete'),'good');
 if(x.due<=state.today)return tag(t('今天重測','Due now'),'bad');
 if(x.last.score===x.q.max)return tag(t('已改正','Corrected'),'good');
 return tag(x.last.score?t('部分得分','Partial credit'):t('待改正','To correct'),'bad')
}
function classify(x){
 if(!x.error)return '';
 const key=x.error.reason;
 return `<div class="reason">${select('reason:'+x.q.id,t('最近失分原因','Last error'),[...(x.q.p===2?[['',t('未分類','Unclassified')]]:[]),...reasonsOptions()],key??'')}<p>${txt(key!=null?advice()[key]:t('選擇原因，查看改善建議。','Choose a reason for a revision tip.'))}</p></div>`
}
function item(x){
 const q=x.q,sort=section();
 return `<article class="box item"><div class="between"><div class="row">${tag(ref(q),'blue')}${status(x)}</div>${star(q)}</div>
 <h3>${txt(qname(q))}</h3><small>${txt(subject(q))} ${x.last?' · '+ts(x.last.at):''}</small>
 ${x.last?`<div class="row marks">${x.history.length>1?txt(t('首次 ','First ')+score(q,x.history[0]))+ico('Arrow',17):''}<strong>${t('最近 ','Latest ')}${txt(score(q,x.last))}</strong> · ${x.history.length}${t(' 次作答',x.history.length===1?' attempt':' attempts')}</div>`:''}
 ${x.error&&sort==='mistakes'?classify(x):''}
 ${x.error&&sort!=='saved'?`<div class="schedule"><span>${x.due!==null?t('下次重測 ','Next retest ')+R.date(x.due):t('已通過四次重測','Passed all four retests')}</span><b>${x.level} / 4</b><div>${[1,2,3,4].map(n=>`<i class="${x.level>=n?'done':''}"></i>`).join('')}</div></div>`:''}
 <div class="row itemActions">${a(path(q,!!x.last),x.last?t('重做','Retry'):t('作答','Practise'),'PenLine','primary')}${revision(q)}${btn('detail:'+q.id,t('紀錄','History'),'History','text')}</div></article>`
}
function empty(s){
 const data={
  mistakes:[t('暫時沒有錯題','No mistakes yet'),t('卷一自評未取滿分，或卷二答錯時，題目會自動加入這裏。','A missed MCQ or lost Paper 1 marks will appear here automatically.')],
  retest:[t('未有重測安排','No retests scheduled'),t('首次失分後，系統會安排翌日重測。','A missed question is scheduled for the following day.')],
  saved:[t('還未收藏題目','No bookmarks yet'),t('按題目右上角的書籤，就能在這裏找到它。','Use the bookmark beside a question to save it here.')]
 }[s];
 return `<section class="box empty">${ico(s==='saved'?'Bookmark':s==='retest'?'CalendarDays':'BookMarked',40)}<h2>${data[0]}</h2><p>${data[1]}</p><div class="row">${a(prac(1),t('練習卷一','Paper 1'),'FileText','soft')}${a(prac(2),t('練習卷二','Paper 2'),'PenLine','primary')}</div></section>`
}
function listView(){
 const s=section(),pool=s==='saved'?state.saved:s==='retest'?[...state.pending,...state.errors.filter(x=>x.due===null)]:state.errors;
 const intro=s==='retest'?`<div class="focus"><div><small>${ico('CalendarDays')}${t('間隔重測','Spaced retests')}</small><h2>${t('今天到期 ','Due today · ')}${state.due.length}${t(' 題','')}</h2><p>${t('失分後隔 1 日重測。到期答對，再隔 3、7、14 日重測。提前練習不會跳級，再失分就從翌日重新開始。','Retest one day after a miss. Pass on or after the due date to move on by 3, 7 and 14 days. Early practice does not advance the schedule. Another miss restarts it.')}</p></div>${state.due.length?a(path(state.due[0].q,true),t('開始重測','Start retest'),'PenLine','gold'):''}</div>`:s==='mistakes'?`<div class="between hint"><p>${t('保留所有曾經失分的題目，包括重做後已改正的題目。','Includes past mistakes, even after a correct retry.')}</p>${a('#retest',t('重測時間表','Schedule'),'CalendarDays','text')}</div>`:'';
 if(!pool.length)return intro+empty(s);
 const paperRows=pool.filter(x=>!filters.paper||x.q.p==filters.paper);
 const ts=[...new Map(paperRows.map(x=>[x.q.p+'-'+x.q.topic,pName(x.q.p)+' · '+subject(x.q)])).entries()];
 const states=s==='mistakes'?[['wrong',t('待改正','To correct')],['fixed',t('已改正','Corrected')]]:[['due',t('已到期','Due')],['later',t('稍後重測','Upcoming')],['done',t('已通過','Completed')]];
 return intro+`<div class="box filters">
 ${select('paper',t('試卷','Paper'),[['',t('兩卷','Both')],[1,pName(1)],[2,pName(2)]],filters.paper)}
 ${select('topic',t('課題','Topic'),[['',t('全部課題','All topics')],...ts],filters.topic)}
 ${s==='mistakes'?select('reason',t('失分原因','Error type'),[['',t('所有原因','All types')],...reasonsOptions(),['na',t('未分類','Unclassified')]],filters.reason):''}
 ${s!=='saved'?select('state',t('狀態','Status'),[['',t('全部','All')],...states],filters.state):''}
 <label>${t('搜尋','Search')}<input id="query" value="${txt(filters.term)}" type="search" placeholder="${t('例 2025 Q40','2025 Q40')}"></label>
 ${btn('clear',t('重設','Reset'),'RotateCcw','text')}</div><div id="list"></div>`
}
function renderList(){
 const s=section(),src=s==='saved'?state.saved:s==='retest'?[...state.pending,...state.errors.filter(x=>x.due===null)]:state.errors;
 const f=filters,filtered=src.filter(x=>{
  const q=x.q;
  if(f.paper&&f.paper!=q.p||f.topic&&f.topic!==q.p+'-'+q.topic||f.reason&&f.reason!=String(x.error?.reason??'na'))return false;
  if(f.state&&!(f.state==='due'&&x.due!==null&&x.due<=state.today||f.state==='later'&&x.due>state.today||f.state==='done'&&x.due===null||f.state==='wrong'&&x.last.score<q.max||f.state==='fixed'&&x.last.score===q.max))return false;
  return f.term.trim().toLowerCase().split(/\s+/).every(k=>/^q\d+$/.test(k)?q.n===+k.slice(1):[q.id,ref(q),...q.labels,...q.name].join(' ').toLowerCase().includes(k))
 });
 $('list').innerHTML=`<p class="sub">${filtered.length}${t(' 題',filtered.length===1?' question':' questions')}</p><div class="items">${filtered.slice(0,limit).map(item).join('')}</div>`+
 (filtered.length>limit?btn('more',t('顯示更多','Show more'),'ChevronDown','soft more'):filtered.length?'':`<div class="empty box"><p>${t('找不到符合條件的題目。','No matching questions.')}</p>${btn('clear',t('清除篩選','Clear filters'),'RotateCcw','soft')}</div>`)
}


function detail(id){
 const x=state.byId.get(id);if(!x)return;
 const q=x.q;
 dialog(ref(q),`<h3>${txt(qname(q))}</h3><p>${txt(subject(q))}</p>
 <div class="row">${a(path(q,!!x.last),x.last?t('重做','Retry'):t('作答','Practise'),'PenLine','primary')}${revision(q)}${star(q)}</div>
 ${x.error?classify(x):''}
 <h3>${t('作答歷程','Attempt history')}</h3>
 ${x.history.slice().reverse().map(v=>`<div class="attempt"><div class="between"><small>${ts(v.at)}</small>${tag(score(q,v),v.score===q.max?'good':'bad')}</div>
 ${v.reason!=null?`<p>${reasons()[v.reason]}</p>`:''}${v.note?`<p class="note">${txt(v.note)}</p>`:''}</div>`).join('')||`<p>${t('未有作答紀錄。','Not graded yet.')}</p>`}`)
}
function draw(){
 load();header();questionPick='';
 $('page').innerHTML=section()==='overview'?overview():listView();
 if($('list'))renderList()
 if(section()==='mistakes')$('page').insertAdjacentHTML('afterbegin','<div class="row" style="margin:0 0 16px">'+a('mistakes.html?lang='+lang(),t('開啟智能錯題簿','Open smart notebook'),'BookMarked','primary')+'</div>')
}
function quick(){
 if(!questionPick||raw.attempts.length)return;
 const q=questions.get('2025-40'),db=R.read('two'),mc=R.read('mc');
 const rec=R.mark(db,q.id,questionPick,q.answer);
 mc.work??={};mc.work[q.id]={...mc.work[q.id],pick:questionPick,gradedAt:rec.time,submitted:true,seconds:0};
 R.write({two:db,mc});
 feedback=`<div><h3>${rec.wrong?t('你選了 ','Your answer was ')+questionPick+t('，正確答案是 B。',' · Correct answer B.'):t('答對了！','Correct!')}</h3><p>${t('把 P 垂直投影到底面中心 O。在直角三角形 PQO 中，cos ∠PQO = 1/√3，所以 ∠PQO ≈ 55°。','Project P onto the base centre O. In right triangle PQO, cos ∠PQO = 1/√3, so ∠PQO ≈ 55°.')}</p>
 <div class="row">${revision(q)}${rec.wrong?a('mistakes.html?lang='+lang(),t('分類錯題','Classify error'),'BookMarked','text'):''}</div></div>`;
 draw();window.scrollTo(0,0)
}
function backDialog(){
 dialog(t('備份與匯入','Backup & import'),`<p>${t('備份包含卷一自評、已儲存的作答筆記、卷二作答、失分原因、改正筆記及收藏。重測時間會按紀錄重新計算。','Includes Paper 1 marks, saved answer notes, Paper 2 results, error types, correction notes and bookmarks. Retest dates are rebuilt from these records.')}</p>
 <p>${t('檔案不包括未完成的試卷或手寫草稿。請自行保管，僅匯入自己的紀錄。','Unfinished papers and scratchpads are excluded. Keep your file private and import only your own records.')}</p>
 <p>${t('交給教師的精簡檔只包含所有已儲存的作答時間、題號、分數和失分原因，不包括筆記、答案或收藏。','The teacher file contains all saved timestamps, question IDs, marks and error categories only. No notes, answers or bookmarks.')}</p>
 <div class="row">${btn('results16',t('匯出給教師','Export for teacher'),'FileCheck2','primary')}</div>
 <div class="row">${btn('export',t('匯出 JSON','Export JSON'),'Download','primary') }${btn('import',t('匯入 JSON','Import JSON'),'Upload','soft')}</div>`)
}
function saveBackup(teacher=false){
 const obj=R.snapshot(questions);R.validate(obj,questions);
 const url=URL.createObjectURL(new Blob([JSON.stringify(teacher?{type:'math-teacher-results',version:1,attempts:obj.attempts.map(({id,at,score,reason})=>({id,at,score,reason}))}:obj)],{type:'application/json'}));
 const el=document.createElement('a');el.href=url;el.download=(teacher?'Maths-Results-':'DSE-Maths-Progress-')+R.date(R.day())+'.json';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
 $('dialog').close()
}
async function openFile(e){
 const file=e.target.files[0];e.target.value='';if(!file)return;
 pendingFile=null;
 try{
  if(file.size>12*1024*1024)throw Error();
  const obj=JSON.parse(await file.text()),result=R.combine(R.snapshot(questions),obj,questions);
  pendingFile=obj;
  dialog(t('核對備份','Review backup'),`<p>${t('將加入 '+result.added+' 次作答、'+result.stars+' 個收藏及 '+result.notes+' 則改正筆記。','Add '+result.added+' attempts, '+result.stars+' bookmarks and '+result.notes+' correction notes.')}</p>
  <p>${t('相同題號及時間的紀錄只保留一份，原有紀錄及同題改正筆記會保留。','Entries with the same question and timestamp count once. Existing records and correction notes are kept.')}</p>
  <div class="row">${btn('close',t('取消','Cancel'),'','soft')}${btn('merge',t('合併紀錄','Merge records'),'Check','primary',!result.added&&!result.stars&&!result.notes?'disabled':'')}</div>`)
 }catch{dialog(t('未能匯入','Could not import'),`<p>${t('請選擇由本頁匯出的有效 JSON 檔案，大小不超過 12 MB。本機紀錄未更改。','Choose a valid JSON backup from this page, up to 12 MB. Local records were unchanged.')}</p>`)}
}
function failed(){dialog(t('無法儲存','Could not save'),`<p>${t('請檢查瀏覽器是否允許本機儲存，以及有沒有足夠空間。','Check browser storage permissions and available space.')}</p>`)}
function run(act,id,b){
 switch(act){
  case 'lang':en=!en;try{localStorage.setItem('hub.lang',lang())}catch{}history.replaceState(null,'','?lang='+lang()+location.hash);feedback='';draw();break;
  case 'backup':backDialog();break;
  case 'results16':saveBackup(true);break;
  case 'export':saveBackup();break;
  case 'import':$('file').click();break;
  case 'merge':if(pendingFile){R.restore(pendingFile,questions);pendingFile=null;$('dialog').close();draw();toast(t('已合併紀錄','Records merged'))}break;
  case 'close':$('dialog').close();break;
  case 'history':dialog(t('作答歷程','Attempt history'),raw.attempts.slice().reverse().map(recentRow).join(''));break;
  case 'pick':questionPick=id;document.querySelectorAll('.opts button').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));document.querySelector('[data-act=submit]').disabled=false;break;
  case 'submit':quick();break;
  case 'dismiss':feedback='';draw();break;
  case 'star':{
   const on=!state.byId.get(id)?.saved,old=questionPick;
   R.bookmark(questions.get(id),on);draw();
   if(old&&document.querySelector('.opts'))document.querySelector('[data-act="pick:'+old+'"]').click();
   if($('dialog').open)$('panel').querySelector('[data-act^="star:"]').outerHTML=star(questions.get(id));
   toast(on?t('已收藏','Bookmarked'):t('已取消收藏','Bookmark removed'));break}
  case 'clear':reset();draw();break;
  case 'detail':detail(id);break;
  case 'more':limit+=15;renderList();break;
 }
}
document.addEventListener('click',e=>{
 if(e.target===$('dialog'))$('dialog').close();
 const b=e.target.closest('[data-act]');if(!b)return;
 const [act,id]=b.dataset.act.split(':');try{run(act,id,b)}catch(err){console.error(err);failed()}
});
document.addEventListener('change',e=>{
 const key=e.target.dataset.filter;if(!key)return;
 try{
  const value=e.target.value;
  if(key.startsWith('reason:')){
   const x=state.byId.get(key.split(':')[1]);
   R.setReason(x.error,value===''?null:+value,questions);draw();
   if($('dialog').open)detail(x.q.id);toast(t('已更新分類','Category saved'));return
  }
  if(key==='byPaper'){activeTopic=+value;draw();return}
  filters[key]=value;limit=15;if(key==='paper'){filters.topic='';draw()}else renderList()
 }catch(err){console.error(err);failed()}
});
document.addEventListener('input',e=>{if(e.target.id==='query'){filters.term=e.target.value;limit=15;renderList()}});
$('file').onchange=openFile;
window.addEventListener('hashchange',()=>{if(!ready)return;feedback='';reset();draw();window.scrollTo(0,0)});
window.addEventListener('pageshow',e=>{if(ready&&e.persisted){feedback='';draw()}});
window.addEventListener('storage',()=>{if(ready&&!$('dialog').open&&!questionPick)draw()});
async function init(){
 const [zh,eng]=await Promise.all(['bank.json','bank-en.json'].map(async f=>(await fetch(f)).json()));
 const byId=new Map(eng.questions.map(x=>[x.id,x]));
 for(const q of zh.questions){
  const e=byId.get(q.id);
  questions.set(q.id,{id:q.id,p:1,max:q.marks,topic:q.topic,year:q.year,n:q.number,name:[q.subtopic,e.subtopic],labels:[q.topicName,e.topicName]})
 }
 for(const q of DATA.items)questions.set(q.id,{id:q.id,p:2,max:1,topic:q.t,year:q.y,n:q.n,answer:q.answer,name:[q.ZH.label,q.EN.label],labels:DATA.topics[q.t]});
 for(const row of catalog)if(row[0]===3)geo.add(row[1]);
 reset();draw();ready=true;if(args.get('backup')==='1'){history.replaceState(null,'','?lang='+lang()+location.hash);backDialog()}
}
init().catch(err=>{console.error(err);$('page').innerHTML=`<p>未能讀取學習紀錄，請檢查網絡及本機儲存權限。<br>Check your connection and browser storage permissions.</p><a href="">重試 / Retry</a>`})
})();

