(()=>{
 'use strict';
 const $=id=>document.getElementById(id),F=window.Fortress,stages=F.stages;
 const metal={Cu:['Copper','#dd7a40'],Fe:['Iron','#78889f'],Ag:['Silver','#c7dcf5'],Zn:['Zinc','#86abc6']};
 const liquid={'Colourless':'#ebfaff','Pale green':'#9ce1b0','Blue':'#409fee'};
 const drill=new URLSearchParams(location.search).get('drill');
 let practice=/^[0-4]$/.test(drill??''),replay=false,s=practice?{...F.fresh(),step:Number(drill)}:F.read();
 let strip=null,hint=false;
 const work=$('work'),scene=$('scene');
 function save(){
  if(replay||practice)return;
  try{
   localStorage.setItem(F.key,JSON.stringify(s));
   if(s.won)F.award(s,window.ChemistryTools)
  }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
 }
 function tower(m,i){
  const x=metal[m][1];
  return '<svg viewBox="0 0 88 116" style="left:'+(27+i*11)+'%"><g stroke="#1e365e" stroke-width="3" stroke-linejoin="round">'+
   '<ellipse fill="#19355455" stroke="none" cx="44" cy="106" rx="44" ry="10"/><path d="M13 102L23 46H65L75 102Z" fill="'+x+'"/><path d="M44 47H65L75 102H44" stroke="none" fill="#20307144"/>'+
   '<path d="M16 54L9 26H23V36H37V26H51V36H65V26H79L72 54Z" fill="'+x+'"/><path fill="#ffd043" d="M17 49H71V58H17ZM9 96H79V106H9Z"/>'+
   '<circle cx="44" cy="26" r="18" fill="#164497"/><path fill="#d9ffff" d="M44 8L55 26L44 42L33 26Z"/></g><text x="44" y="85" fill="#0a2144" stroke="white" stroke-width="3" paint-order="stroke" font-size="23" font-weight="1000" text-anchor="middle">'+m+'</text></svg>'
 }
 function paint(){
  const n=F.count(s);
  $('counter').textContent=practice?'Skill retry':(replay?'Replay · ':'')+n+' / 5 stages';
  $('towers').innerHTML=stages.slice(0,3).map((d,i)=>s.records[i]?.done?tower(d.metal,i):'').join('');
  $('rack').innerHTML=stages.slice(0,3).map((d,i)=>{
   const m=d.metal,ok=s.records[i]?.done;
   return '<div class="'+(ok?'owned':'')+'"><b style="--ore:'+metal[m][1]+'">'+m+'</b><span>'+metal[m][0]+'<small>'+(ok?'Built':'Needed')+'</small></span></div>'
  }).join('');
  $('shield').hidden=!s.records[3]?.done;
  $('hp').innerHTML=stages.map((d,i)=>'<i class="'+(s.records[i]?.done?'spent':'')+'"></i>').join('');
  scene.classList.toggle('won',s.won&&!practice);
  $('caption').textContent=practice?'Training ground':s.won?'Iron gate secured':n===4?'Zinc shield online':n===3?'Towers ready · protect the gate':n+' / 3 towers built';
  $('mission').textContent=practice?'This retry keeps your first result.':s.won?'The fortress is safe! Open the field log to revisit your evidence.':n<3?'Recover three metals to build your towers. Explain each reaction to strike the dragon.':n===3?'The dragon is spraying salt water. Your towers need a shield!':'The gate is safe. Protect the harbour chains to drive the dragon away.'
 }
 function bench(d,r){
  const m=r?.test??strip,success=m===d.target,ran=!!r?.test;
  if(!d.strips)return '<div class="chains"><div><b>Zinc on iron</b><i></i></div><div><b>Tin on iron</b><i></i></div><span>Both scratches expose iron</span></div>';
  if(!d.metal)return '<div class="gate"><div class="barrier '+(ran?(success?'safe':'rust'):'')+'"><b>Fe</b><i>'+(m||'?')+'</i></div><strong>'+(ran?(success?'Iron protected':'Iron rusts'):'Wet iron · in air')+'</strong></div>';
  const colour=success?d.after:d.before;
  return '<div class="bench"><div class="vessel" aria-hidden="true"><div class="liquid" style="background:'+liquid[colour]+'"></div>'+
   (m?'<i class="strip '+(ran?'drop':'')+'" style="--metal:'+metal[m][1]+'">'+m+(success?'<b style="--coat:'+metal[d.metal][1]+'"></b>':'')+'</i>':'')+'</div>'+
   '<div><small>'+(ran?'AFTER TEST':'STARTING SOLUTION')+'</small><strong>'+(success?['FeSO₄(aq)','Cu(NO₃)₂(aq)','ZnSO₄(aq)'][s.step]:d.solution)+'</strong>'+colour+(success?' · '+d.metal+' deposited':'')+'</div></div>'
 }
 const btn=(action,label,cl='')=>'<button data-action="'+action+'" class="'+cl+'">'+label+'</button>';
 function controls(d,r){
  if(r?.done)return '<div class="success"><b>'+ (practice?'Skill corrected':d.metal?d.name+' built':'Shield activated')+'</b><p>'+d.why+'</p><strong>'+d.reaction+'</strong></div>'+
   (practice?'<a class="gold" href="mistakes.html#fortressReport">Back to report</a>':btn('advance',d.metal?'Fire '+d.metal+' tower':'Face the dragon','gold'));
  const tested=d.strips&&r?.test===d.target;
  if(d.strips&&!tested){
   return '<div class="strips">'+d.strips.map(m=>'<button data-action="strip" data-metal="'+m+'" aria-pressed="'+(strip===m)+'"><i style="--ore:'+metal[m][1]+'">'+m+'</i>'+metal[m][0]+'</button>').join('')+'</div>'+
    '<button class="gold" data-action="test" '+(strip?'':'disabled')+'>'+(d.metal?'Dip strip':'Attach block')+'</button>'+
    (r?.test?'<p class="miss">'+F.failed(d,r.test)+' Try another metal.</p>':'')
  }
  return (tested?'<p class="evidence">'+d.observation+'</p><h3>'+d.question+'</h3>':'')+
    '<div class="choices">'+d.choices.map((a,j)=>'<button data-action="answer" data-index="'+j+'" class="'+(r?.answer===j?'wrong':'')+'">'+a+'</button>').join('')+'</div>'+
    (r?.answer!=null?'<p class="miss">'+d.why+' Try again.</p>':'')
 }

 function render(focus){
  paint();
  const i=s.step,d=stages[i],r=s.records[i];
  if(s.won){
   const score=s.records.filter(F.independent).length;
   work.innerHTML='<small>'+(practice?'SKILL RETRY':replay?'REPLAY COMPLETE':'DRAGON DEFENDER · 150 XP')+'</small><h2 id="title" tabindex="-1">'+(practice?'Skill corrected':'Fortress saved!')+'</h2>'+
   '<p class="evidence">'+stages[4].why+'</p>'+
   (practice?'<a class="gold" href="mistakes.html#fortressReport">Back to report</a>':'<p>'+score+'/5 independent stages. '+(replay?'Your original result is unchanged.':'Your three towers and zinc shield drove the dragon away.')+'</p><a class="gold" href="mistakes.html#fortressReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=3">World map</a>'+btn('replay','Replay')+'</div>')
  }else{
   work.innerHTML='<div class="top"><small>STAGE '+(i+1)+' / 5</small>'+(!r?.done?btn('hint',hint?'Hide hint':'Hint'):'')+'</div>'+
    '<h2 id="title" tabindex="-1">'+d.name+'</h2>'+
    (r?.done?'':'<p>'+d.task+'</p>')+bench(d,r)+
    (hint&&!r?.done?'<p class="hint">'+d.hint+'</p>':'')+
    '<div aria-live="polite">'+controls(d,r)+'</div>'
  }
  if(focus){
   const target=work.querySelector(focus)||$('title');target.focus({preventScroll:true});
   const box=work.getBoundingClientRect();
   if(box.bottom>innerHeight||box.top<0)work.scrollIntoView({block:'nearest'})
  }
 }
 function effect(name){
  scene.classList.remove('attack','breach');void scene.offsetWidth;scene.classList.add(name)
 }
 work.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const action=b.dataset.action,i=s.step,d=stages[i];
  let focus='#title';
  if(action==='replay'){s=F.fresh();strip=null;replay=true}
  else if(action==='strip'){
   strip=b.dataset.metal;
   if(s.records[i]?.test!==d.target&&s.records[i])delete s.records[i].test;
   focus='[data-metal="'+strip+'"]'
  }else if(action==='hint'){
   hint=!hint;F.take(s,'hint');focus='[data-action="hint"]'
  }else{
   F.take(s,action,action==='test'?strip:Number(b.dataset.index));
   hint=false;strip=null;
   if(action==='advance'||s.won)effect('attack');
   else if(action==='test'&&s.records[i]?.test!==d.target||action==='answer'&&!s.records[i]?.done)effect('breach');
  }
  save();render(focus);
  if(action==='advance'||s.won)scene.scrollIntoView({block:'nearest'})
 });
 $('log').onclick=()=>{
  $('entries').innerHTML=stages.map((d,i)=>{
   const r=s.records[i];
   return '<article><h3>'+(i+1)+' · '+d.name+'</h3>'+(r?.done?'<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.observation+'</p><b>'+d.reaction+'</b>':'<p>Collect evidence to unlock this entry.</p>')+'</article>'
  }).join('')+'<a href="mistakes.html#fortressReport">Mistake Coach</a>';
  $('book').showModal()
 };
 addEventListener('pageshow',()=>{if(!replay&&!practice){s=F.read();render()}});
 render()
})();
