(()=>{
'use strict';
const $=id=>document.getElementById(id),T=window.ChemistryTools,B=window.CF_TOPICS;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=n=>'<svg class="ico" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const day=t=>{let d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const ref=r=>r.b.name+' · Q'+r.n;
const label=(r,k)=>'ABCD'[k]+(r.q.o?.[k]?' — '+r.q.o[k]:'');
const pct=(n,d)=>d?Math.round(100*n/d)+'%':'—';
const button=(url,title,c='light')=>'<a class="btn '+c+'" href="'+esc(url)+'">'+esc(title)+'</a>';
const url=(r,retry=false)=>r.b.path+'?q='+r.n+(retry&&r.checked?'&retry=1':'')+'&coach=1';
const note=r=>'revision-notes.html?topic='+r.b.num+'&fromQ='+r.n;
const key=id=>String(id||'').split('/').pop();
const hints=[
 'Name the substance you need to recover and one physical property that separates it.',
 'Draw the outer electrons. Check charge and the total number of electrons.',
 'Write the balanced equation and explain the observation using reactivity or mole ratios.',
 'Write the reacting ions. Check solubility and the mole ratio before choosing a product.',
 'Draw the carbon skeleton. Check bond types and count the atoms on both sides.',
 'Draw the electron pairs and shape before comparing polarity or intermolecular forces.',
 'Identify what loses electrons and what gains them. Check charge on both sides.',
 'Write the enthalpy change for each step. Reverse the sign if you reverse an equation.',
 'Compare initial gradients and final amounts separately. Explain each difference.',
 'Write the equilibrium expression and identify which conditions change Kc.',
 'Draw the structure, mark the functional groups and count the carbon atoms.',
 'Link the trend to structure, bonding or electron arrangement. Then test each option.'
];
const org={
 'Fundamentals & functional groups':'Mark the principal functional group, identify the longest chain containing it and check its position number.',
 'Isomerism':'Compare the molecular formula, then the connectivity and the arrangement in space.',
 'Reactions & synthesis':'Mark the group that changes. Write the reagent and condition over each reaction arrow.',
 'Important organic substances':'Circle each functional group and match it to the property or reaction in the question.',
 'Polymers':'Draw two adjacent repeating units. Identify which bonds connect them and reconstruct the monomer or monomers.'
};
const guide=r=>r.q.tip||org[r.q.skill]||hints[r.b.num-1];
const title=r=>esc(ref(r))+' · '+esc(r.q.ref);
let data,selected='',timer;
function tell(s){$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',2900)}
function model(){
 const now=Date.now(), report=T.progressReport(), history=T.progress().history.filter(h=>h&&Number.isFinite(Date.parse(h.at))),saved=T.mistakes();
 const events=history.filter(h=>['question','retest'].includes(h.type)&&h.total===1&&[0,1].includes(h.score));
 const stamps=new Map();
 for(const e of events)if(!stamps.has(key(e.relatedId)))stamps.set(key(e.relatedId),Date.parse(e.at));
 const banks=B.map((b,i)=>{
   const state=read(b.key),retry=read('cf-retest:'+b.path),bank={...b,num:i+1};
   bank.rows=b.items.map((q,j)=>{
     const old=state[j],checked=old?.checked===true&&Number.isInteger(old.selected)&&old.selected>=0&&old.selected<=3;
     const first=checked&&old.selected===q.a,ret=checked?retry[j]:null,id=b.path+'#'+(j+1);
     const fixed=checked&&!first&&ret?.passed===true;
     return {id,q,n:j+1,b:bank,checked,first,sel:old?.selected,ret,fixed,miss:checked&&!first&&!fixed,at:stamps.get(id)||0}
   });
   bank.done=bank.rows.filter(r=>r.checked).length;
   for(const prop of ['first','fixed','miss'])bank[prop]=bank.rows.filter(r=>r[prop]).length;
   return bank
 });
 const rows=banks.flatMap(b=>b.rows),lookup=new Map(rows.map(r=>[r.id,r])),checked=rows.filter(r=>r.checked),first=checked.filter(r=>r.first),wrong=checked.filter(r=>!r.first);
 const pending=wrong.filter(r=>r.miss).sort((a,b)=>(b.ret?.count||0)-(a.ret?.count||0)||b.b.miss-a.b.miss||b.at-a.at);
 const focus=pending[0],recent=wrong.slice().sort((a,b)=>b.at-a.at);
 const valid=events.filter(e=>lookup.get(key(e.relatedId))?.checked);
 const wins=new Set(valid.filter(e=>e.score===1&&day(e.at)===day(now)).map(e=>key(e.relatedId)));
 const unseen=rows.filter(r=>!r.checked);
 const next=pending.find(r=>!wins.has(r.id))||unseen.find(r=>r.b===recent[0]?.b)||unseen[0]||rows.find(r=>!wins.has(r.id))||rows[0];
 const retried=wrong.filter(r=>r.ret?.count>0),fixed=wrong.filter(r=>r.fixed);
 return {banks,rows,checked,first,wrong,retried,fixed,pending,recent,focus,next,lookup,report,history,saved,wins,valid}
}
function follow(r){
 const candidates=r.b.rows.filter(x=>x!==r);
 return candidates.sort((a,b)=>Number(b.q.skill===r.q.skill)-Number(a.q.skill===r.q.skill)||Number(a.checked)-Number(b.checked)||Math.abs(a.n-r.n)-Math.abs(b.n-r.n))[0]
}
function mission(){
 const {wins,next:r}=data,count=Math.min(3,wins.size);
 const done=count===3;
 return '<div class="sky"><div><small>'+icon(done?'trophy':'target')+' DAILY MISSION &nbsp; · &nbsp; '+count+' / 3</small><h2>'+(done?'Mission complete!':'Get three right today')+'</h2><p>'+(done?'Three different questions answered correctly. Come back tomorrow for a new target.':(r.miss?'Retry ':'Next up: ')+esc(ref(r))+' · '+esc(r.q.skill))+'</p><div class="steps">'+[0,1,2].map(i=>'<i class="'+(count>i?'on':'')+'"></i>').join('')+'</div>'+button(done?'#revisionCoach':url(r,true),done?'See my report':r.miss?'Retry question':r.checked?'Review question':'Start question','gold')+'</div><img src="assets/island.webp" alt=""></div><p class="mission-note">Each question counts once a day. Correct retries count too.</p>'
}
function chart(){
 const banks=data.banks.slice();
 if($('sort').value==='review')banks.sort((a,b)=>b.miss-a.miss||b.done-a.done);
 $('topics').innerHTML=banks.map(b=>{
  const r=b.rows.find(x=>x.miss)||b.rows.find(x=>!x.checked)||b.rows[0];
  const label=b.done?b.first+' first correct, '+b.fixed+' corrected, '+b.miss+' to revisit':'Not started';
  return '<a class="topic" href="'+esc(url(r,r.miss))+'" aria-label="'+esc(b.name+': '+label+', '+b.done+' of '+b.total+' checked')+'"><span class="num">'+String(b.num).padStart(2,'0')+'</span><span><b>'+esc(b.name)+'</b><span class="meter">'+['first','fixed','miss'].map(k=>'<i class="'+k+'" style="width:'+b[k]*100/b.total+'%"></i>').join('')+'</span><span class="caption">'+(b.done?b.first+' right · '+b.fixed+' corrected · '+b.miss+' revisit':'Not started')+'</span></span><strong>'+b.done+' / '+b.total+'</strong>'+icon('chevron-right')+'</a>'
 }).join('')
}
function trend(){
 const series=data.report.days.map(d=>{
  const hits=new Map();
  for(const h of data.valid)if(h.type==='question'&&day(h.at)===d.key)hits.set(key(h.relatedId),h.score);
  return {...d,n:hits.size,right:[...hits.values()].reduce((a,b)=>a+b,0)}
 });
 $('trend').innerHTML='<h2>First attempts</h2><p class="muted">Accuracy over the last 7 days</p><div class="trend">'+series.map(d=>'<div aria-label="'+esc(d.date)+': '+(d.n?d.right+' correct out of '+d.n:'no checks')+'"><b>'+pct(d.right,d.n)+'</b><div><i style="height:'+(d.n?100*d.right/d.n:0)+'%"></i></div><small>'+esc(d.label)+'</small><span>'+(d.n?d.right+'/'+d.n:'—')+'</span></div>').join('')+'</div><p class="muted">Correct / checked · — means no dated attempts.</p>'
}
function summary(){
 const {report,checked,first,retried,fixed,pending,history}=data;
 $('mission').innerHTML=mission();$('missionCopy').innerHTML=mission();
 $('streak').innerHTML=icon('flame')+(report.streak?'Study streak: '+report.streak+' day'+(report.streak===1?'':'s'):'Start your study streak');
 const ratio=(n,d)=>d?n+' / '+d:'—';
 $('metrics').innerHTML=[
  [checked.length,'Checked','topic questions'],
  [pct(first.length,checked.length),'First-attempt accuracy',checked.length?ratio(first.length,checked.length):'No checks yet'],
  [ratio(fixed.length,retried.length),'Corrected','latest retry'],
  [pending.length,'To revisit','Open coach →']
 ].map(([v,t,s],i)=>'<a href="'+(i===3?'#revisionCoach':'#topics')+'"><strong>'+v+'</strong><b>'+t+'</b><span>'+s+'</span></a>').join('');
 const n=report.weekSessions,g=report.weeklyGoal;
 $('target').innerHTML='<div class="head"><h2>Weekly goal</h2><b>'+n+' / '+g+'</b></div><progress max="'+g+'" value="'+Math.min(n,g)+'"></progress><p>'+(n>=g?'Goal reached.':(g-n)+' more study or game session'+(g-n===1?'':'s')+' this week.')+'</p><button class="light" id="logOpen">Log study or edit goal</button>';
 $('logOpen').onclick=openGoal;
 $('activity').innerHTML='<h2>Recent activity</h2>'+(history.slice(0,5).map(h=>'<div class="entry"><small>'+esc(date(h.at))+'</small><b>'+esc(h.topic)+'</b><p>'+esc(h.label)+(h.minutes?' · '+esc(h.minutes)+' min':'')+'</p></div>').join('')||'<p>Check your first answer to start your history.</p>');
 chart();trend()
}
function detail(r){
 const q=r.q, picked='ABCD'[r.sel],why=q.why||'Use the annotated solution to check which structural detail distinguishes these options.';
 const result=r.fixed?'Corrected on retry':r.miss?'Needs review':'Correct on first check';
 const info=q.details?.[picked];
 return '<div class="case"><small>'+title(r)+'</small><h3>'+esc(q.skill)+'</h3><p>'+esc(q.stem)+'</p><dl><dt>Your answer</dt><dd>'+esc(label(r,r.sel))+'</dd><dt>Correct answer</dt><dd>'+esc(label(r,q.a))+'</dd></dl>'+
 (r.ret?.count?'<p><b>Latest retry:</b> '+esc(label(r,r.ret.last))+' · '+(r.ret.passed?'correct':'incorrect')+' ('+r.ret.count+(r.ret.count===1?' attempt':' attempts')+')</p>':'')+
 '<p class="finding"><b>'+result+'. </b>'+esc(why)+'</p>'+(info?'<p><b>Option '+picked+': </b>'+esc(info)+'</p>':'')+
 (q.why?'':'<p>Your first choice and the accepted letter are shown above.</p>')+
 button(url(r),'See worked solution')+'</div>'
}
function diagnosis(){
 const {first,fixed,wrong,recent,pending,lookup,focus,next}=data;
 const chosen=lookup.get(selected),r=chosen?.checked&&!chosen.first?chosen:focus||recent[0];
 const good=first.slice().sort((a,b)=>b.at-a.at);
 const proof=new Map();
 for(const item of good)if(!proof.has(item.q.skill))proof.set(item.q.skill,item);
 const strengths=[...proof.values()].slice(0,3);
 const summary='<p class="muted">'+esc(date(Date.now()))+' · '+data.checked.length+' topic questions checked · '+first.length+' correct on first check · '+fixed.length+' corrected</p>';
 const a=(strengths.length?'<p>Correct on the first recorded check:</p><ul>'+strengths.map(x=>'<li><a href="'+esc(url(x))+'">'+title(x)+'</a> · '+esc(x.q.skill)+'<br>'+esc('You chose '+label(x,x.sel)+'.')+'</li>').join('')+'</ul>':'<p>No correct first checks recorded yet. Your first checked answers will appear here.</p>')+
 (fixed.length?'<p><b>Improved after retry:</b> '+fixed.slice(0,3).map(x=>esc(ref(x)+' · '+x.q.skill)).join('; ')+'.</p>':'');
 const b=(r?'<p>'+pending.length+' outstanding out of '+wrong.length+' originally missed. '+(pending.length?'Use the marking point below to check your reasoning.':'Try a different example to confirm your understanding.')+'</p>'+detail(r):'<p>'+(first.length?'No missed questions in your checked topic answers.':'Check a question to see where your answer and the marking point differ.')+'</p>');
 const base=r||next,f=r?follow(r):next;
 const c='<p><b>'+esc(base.b.name)+' · '+esc(base.q.skill)+'</b></p><p>'+esc(guide(base))+'</p><ol><li>'+button(note(base),'Read Topic '+base.b.num+' notes')+'</li>'+(r?'<li>'+button(url(r,true),'Retry Q'+r.n+' from memory')+'</li>':'')+
 '<li>'+button(url(f,true),(f.checked?'Retest':'Try')+' Q'+f.n+' · '+f.q.skill,'blue')+'</li></ol>';
 $('diagnosticReport').innerHTML=summary+[a,b,c].map((content,i)=>'<section class="step"><h2><i>0'+(i+1)+'</i>'+['What you have mastered','What to strengthen','What to practise next'][i]+'</h2>'+content+'</section>').join('');
 $('recent').innerHTML=recent.map(x=>'<button class="recent" data-id="'+x.id+'" aria-pressed="'+(x===r)+'"><span><b>'+title(x)+'</b><span>'+esc(x.q.skill)+'</span></span><em class="'+(x.fixed?'solved':'')+'">'+(x.fixed?'Corrected':'Review')+'</em></button>').join('')||'<p>No checked mistakes yet.</p>'+button(url(next),'Start practice');
}
function notebook(){
 const query=$('searchQuestions').value.trim().toLowerCase(),status=$('statusFilter').value,topic=$('topicFilter').value;
 const entries=data.saved.map((x,i)=>{
  const r=data.lookup.get(key(x.id));
  const mark=x.mastered?'fixed':x.reason==='Wrong answer'||r?.miss?'miss':'flag';
  if(topic&&topic!==x.topic||status&&status!==mark||query&&![x.question,x.source,x.topic,x.selected?.text,r?.q.skill].join(' ').toLowerCase().includes(query))return '';
  const href=r?url(r):/^\/?(?:[\w-]+\/)*[\w-]+\.html(?:[?#][^\s]*)?$/.test(x.href)?x.href:'index.html#topics';
  return '<article class="saved"><small>'+esc(x.topic)+' · '+esc(x.source||'Question '+x.number)+'</small><h3>'+esc(x.question||r?.q.stem||'Saved question')+'</h3><p>'+({fixed:'Reviewed',miss:'Needs review',flag:'Bookmark'})[mark]+(x.selected?.letter?' · You chose '+esc(x.selected.letter):'')+(x.reviewDueAt?' · Review '+esc(date(x.reviewDueAt)):'')+'</p><div class="actions">'+button(href,'Open question','blue')+(r?.checked?button(url(r,true),'Retry'):'')+'<button class="light" data-index="'+i+'">'+(x.mastered?'Reopen':'Mark reviewed')+'</button><button data-remove="'+i+'">Remove</button></div></article>'
 }).join('');
 $('mistakeList').innerHTML=entries||'<p>'+(data.saved.length?'No entries match these filters.':'Tap the flag on a practice question to save it here. Missed questions are added automatically.')+'</p>'+button('index.html#topics','Browse topics')
}
function show(){
 const hash=location.hash.slice(1);
 const active=({diagnosticReport:'revisionCoach',topics:'progressMonitor',arenaReport:'field',raidReport:'field',cupReport:'field',cityReport:'field',refineryReport:'field',atomReport:'field',mineReport:'field',castleReport:'field',carbonReport:'field',templeReport:'field',volcanoReport:'field',racewayReport:'field',valleyReport:'field',fortressReport:'field',jungleReport:'field',mistakeList:'notebookListHeading'})[hash]||(['revisionCoach','notebookListHeading','field'].includes(hash)?hash:'progressMonitor');
 for(const id of ['progressMonitor','revisionCoach','notebookListHeading','missions'])$(id).hidden=(id==='missions'?'field':id)!==active;
 for(const a of document.querySelectorAll('nav a'))a.setAttribute('aria-current',a.hash==='#'+active?'page':'false');
 if(hash==='topics'||hash==='arenaReport'||hash==='raidReport'||hash==='cupReport'||hash==='cityReport'||hash==='refineryReport'||hash==='atomReport'||hash==='mineReport'||hash==='castleReport'||hash==='carbonReport'||hash==='templeReport'||hash==='volcanoReport'||hash==='racewayReport'||hash==='valleyReport'||hash==='fortressReport'||hash==='jungleReport'||hash==='field'&&$('field').querySelector('article'))$(hash).scrollIntoView();else window.scrollTo(0,0)
}
function rebuild(){
 data=model();
 const old=$('topicFilter').value,topics=[...new Set(data.saved.map(x=>x.topic))];
 $('topicFilter').replaceChildren(new Option('Every topic',''),...topics.map(t=>new Option(t,t)));
 if(topics.includes(old))$('topicFilter').value=old;
 summary();diagnosis();notebook()
}
function openGoal(){$('weekGoal').value=T.progress().weeklyGoal;$('goals').showModal()}
$('weekly').onclick=openGoal;
$('weekGoal').onchange=e=>{T.setWeeklyGoal(+e.target.value);rebuild()};
$('studyTopic').replaceChildren(...B.map(b=>new Option(b.name,b.name)));
$('log').onsubmit=e=>{
 e.preventDefault();T.logSession({type:'self-study',topic:$('studyTopic').value,label:'Self-revision',minutes:+$('minutes').value,confidence:$('confidence').value});
 $('goals').close();rebuild();tell('Study session logged')
};
$('sort').onchange=chart;
$('recent').onclick=e=>{
 const row=e.target.closest('[data-id]');if(!row)return;
 selected=row.dataset.id;diagnosis();$('diagnosticReport').scrollIntoView();
 const link=$('diagnosticReport').querySelector('.case a');link?.focus({preventScroll:true})
};
$('searchQuestions').oninput=notebook;$('topicFilter').onchange=notebook;$('statusFilter').onchange=notebook;
$('mistakeList').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const i=+(b.dataset.remove??b.dataset.index),list=T.mistakes(),x=list.find(r=>r.id===data.saved[i]?.id);if(!x)return;
 if(b.hasAttribute('data-remove')){
  if(!confirm('Remove this notebook entry? Your original practice result will stay on the chart.'))return;
  list.splice(list.indexOf(x),1)
 }else{
  x.mastered=!x.mastered;x.masteredAt=x.mastered?new Date().toISOString():'';
  x.reviewDueAt=x.mastered?new Date(Date.now()+7*86400000).toISOString():''
 }
 T.writeMistakes(list);rebuild();
};
function output(){
 const clone=$('diagnosticReport').cloneNode(true);
 clone.querySelectorAll('a').forEach(a=>a.textContent+=' ('+a.href+')');
 clone.querySelectorAll('h2,h3,small,i,p,li,dt,dd,.btn').forEach(el=>el.append('\n'));
 return 'ChemFighter · Personal HKDSE Chemistry Diagnostic\n'+clone.textContent.replace(/\n{3,}/g,'\n\n')
}
$('print').onclick=()=>window.print();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(output());tell('Report copied')}catch{tell('Use Download text to save your report.')}};
$('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([output()],{type:'text/plain;charset=utf-8'}));
 a.download='ChemFighter-'+day(Date.now())+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
$('refresh').onclick=()=>{selected='';rebuild();tell('Report refreshed')};
window.addEventListener('storage',rebuild);
window.addEventListener('pageshow',e=>{if(e.persisted)rebuild()});
window.addEventListener('hashchange',show);
rebuild();show();
})();
