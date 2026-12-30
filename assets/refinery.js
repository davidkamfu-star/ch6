(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Refinery,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,phase=0;
function reset(){
 const r=s.records[s.step];
 choice=r?.draft?.slice()||r?.last?.slice()||(s.won?[]:F.initial(s.step));
 tested=!!r?.last&&!r.draft;hint=false;phase=tested||s.won?maxPhase():0
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}

const display=$('display'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timer=0;
function stop(){clearTimeout(timer);timer=0}


function maxPhase(){return !s.won&&tested&&s.step!==2?2:0}
function reading(){
 const [x,y,z]=F.values(s.step,choice);
 switch(s.step){
  case 0:return x?x+' outlet selected':'Select a tray to open its valve';
  case 1:return 'Alkane: '+x+' carbons · Alkene: '+(10-x)+' carbons';
  case 2:{
   const tests=s.records[2]?.tests||0;
   return 'A: '+(tests&1?'orange':'untested')+' · B: '+(tests&2?'colourless':'untested')
  }
  case 3:return x+' mol O₂ → '+2*x+' mol O atoms';
  case 4:return choice.filter(v=>v!=null).length+' of 3 lines connected'
 }
}
function tower(port){
 const rows=F.ports.map((label,i)=>{
  const active=i===port,cy=36+i*59;
  return '<path d="M117 '+cy+'h76v12" class="pipe '+(active?'open':'')+'"/>'+
    '<path d="M76 '+cy+'h80" stroke="#185280" stroke-width="4"/>'+
    '<circle cx="175" cy="'+cy+'" r="8" fill="'+(active?'#08e4ab':'#b3c4dc')+'" stroke="#154e74" stroke-width="3"/>'+
    '<rect x="204" y="'+(cy-17)+'" width="126" height="36" rx="13" fill="'+(active?'#1545ac':'#e6f4ff')+'"/>'+
    '<text x="267" y="'+(cy+6)+'" fill="'+(active?'white':'#163a70')+'">'+(phase===2?F.cuts[i]:label)+'</text>'
 }).join('');
 return '<svg class="column" viewBox="0 0 340 194" role="img" aria-label="Hot bottom and cool top. '+reading()+'"><defs><linearGradient id="temp" x2="0" y2="1"><stop stop-color="#59ddff"/><stop offset=".52" stop-color="#ffe57b"/><stop offset="1" stop-color="#ff8346"/></linearGradient></defs>'+
 '<text x="34" y="26">Cool</text><text x="34" y="176">Hot</text><path d="M34 141V47l-6 9m6-9 6 9" stroke="#2278ac" stroke-width="4" fill="none"/>'+
 '<rect x="76" y="5" width="80" height="182" rx="21" fill="url(#temp)" stroke="#154e74" stroke-width="4"/>'+rows+
 (phase?'<path d="M99 175V21 M128 170V19" class="vapour"/>':'')+'</svg>'
}
function chain(n,alkene){
 return '<div class="molecule">'+Array.from({length:n},(_,i)=>(i?'<i>'+(alkene&&i===1?'=':'–')+'</i>':'')+'<b>C</b>').join('')+'</div>'
}
function tubes(){
 const mask=s.records[2]?.tests||0;
 return '<div class="tubes">'+['A','B'].map((name,i)=>{
  const done=mask&(1<<i);
  return '<div><b>'+name+'</b><div class="tube '+(done?'bubbled':'')+'"><span class="'+(done&&i?'clear':'')+'"></span></div>'+(done?(i?'Colourless':'Orange'):'Untested')+'</div>'
 }).join('')+'</div>'
}
function paint(){
 const i=s.won?4:s.step,a=s.won?s.records[4].last:choice;
 const [x,y,z]=F.values(i,a),done=phase===2||s.won;
 let title,body,stat;
 $('steps').hidden=$('timeline').hidden=!maxPhase();
 $('stage').value=phase;
 $('before').setAttribute('aria-pressed',phase===0);
 $('after').setAttribute('aria-pressed',phase===2);
 $('repeat').textContent=timer?'Pause':phase===1?'Play':'Replay';
 if(i===0){
  title=['Fractionating tower','Vapours rise and cool','Fractions collected'][phase];
  body=tower(a[0]);
  stat=done?'Receiver: '+F.cuts[a[0]]:reading()
 }else if(i===1){
  title=['Decane · C₁₀H₂₂','Heat and catalyst','One possible product pair'][phase];
  const m=F.split(x);
  body='<div class="split">'+(done?chain(x,false)+m.alkane+' + '+m.alkene+chain(10-x,true):chain(10,false)+'<div class="cut" style="--cut:'+x+'"></div>'+reading())+'</div>';
  stat=done?'Hydrogens: '+m.h+' + '+m.left+' = 22':'Carbon skeleton · H atoms omitted'
 }else if(i===2){
  title='Bromine test · initially orange';
  body=tubes();stat=reading()
 }else if(i===3){
  const b=F.burn(x);
  title=['Feed · 1 mol propane','Ignition','Exhaust monitor · mol'][phase];
  body='<div class="burner '+(phase?'lit':'')+'"><div class="flame"></div><b>1 mol C₃H₈ + '+x+' mol O₂</b></div>';
  stat=done?b.co2+' CO₂ · '+b.co+' CO · 4 H₂O · '+b.spare+' O₂ left':reading()
 }else{
  title=s.won?'Harbour restored':['Treatment lines','Processing exhaust','Outlet monitors'][phase];
  const passed=a.map((v,j)=>v===F.route[j]);
  body='<div class="routes">'+['Soot','SO₂','CO'].map((name,j)=>'<div><b>'+name+'</b><i>→</i><span>'+(F.values(4,a)[j]||'Select device')+'</span><i>→</i><b class="'+(done?(passed[j]?'clean':'leak'):'')+'">'+(done?(passed[j]?['Trapped','Removed','Oxidised'][j]:'Escaped'):phase?'Flowing':'Waiting')+'</b></div>').join('')+'</div>';
  stat=done?passed.filter(Boolean).length+' of 3 pollutants treated':reading()
 }
 display.innerHTML='<div class="dialTitle">'+title+'</div>'+body+'<div class="reading">'+stat+'</div>'
}
function play(){
 stop();
 if(phase===maxPhase())phase=0;
 const tick=()=>{phase++;timer=phase<maxPhase()?setTimeout(tick,1600):0;paint()};
 timer=setTimeout(tick,1400);paint()
}
instrument.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='repeat'&&!timer){play();return}
 stop();
 if(b.id!=='repeat')phase=b.id==='after'?maxPhase():0;
 paint()
};
$('stage').oninput=e=>{stop();phase=+e.target.value;paint()};

function controls(d){
 return d.rows.map(([name,...opts],j)=>{
  if(s.step===3&&j){
   const bump=(dir,txt)=>'<button data-act="bump" data-row="'+j+'" data-index="'+dir+'" aria-label="'+(dir<0?'Decrease ':'Increase ')+name+'" '+(opts[choice[j]+dir]==null?'disabled':'')+'>'+txt+'</button>';
   return '<div class="stepper" role="group" aria-label="'+name+'"><b>'+name+'</b>'+bump(-1,'−')+'<output id="count'+j+'">'+opts[choice[j]]+'</output>'+bump(1,'+')+'</div>'
  }
  if((s.step===1||s.step===3)&&!j)return '<label for="dial">'+name+': <output id="amount">'+opts[choice[0]]+'</output><input id="dial" type="range" min="0" max="'+(opts.length-1)+'" value="'+choice[0]+'" aria-valuetext="'+opts[choice[0]]+'"></label>';
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+opts.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested&&(s.step!==2||s.records[2]?.tests===3)}
work.oninput=e=>{
 if(e.target.id!=='dial')return;
 choice[0]=+e.target.value;const v=F.values(s.step,choice)[0];$('amount').textContent=v;e.target.setAttribute('aria-valuetext',v);change()
};
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Harbour clear!':ok?'Seal ready':[
  'Jet grounded','Chain cutter','Unknown gases','Burner offline','Smog alert'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'CLEAN AIR CAPTAIN · 150 XP')+'</small><h2 id="title" tabindex="-1">Serpent defeated!</h2>'+
   '<p class="success">The jet is airborne and all three treatment lines are working. The harbour is clear again.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#refineryReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=5">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · SMOG SERPENT':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#refineryReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
    (i===2?'<div class="options probes">'+['A','B'].map((v,j)=>'<button data-act="probe" data-index="'+j+'" '+((r?.tests||0)&(1<<j)?'disabled>Tested ':'>Test ')+v+'</button>').join('')+'</div>':'')+
    '<div class="dialTitle" id="compact">'+reading()+'</div>'+controls(d)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
 F.act(s,'adjust',choice);save();
 $('compact').textContent=reading();
 tested=false;work.querySelector('.miss')?.remove();
 work.querySelector('[data-act=test]').disabled=!ready();phase=0;paint()
}
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset;
 stop();
 if(act==='probe'){
  F.act(s,'probe',+index);save();render();
  focus('[data-act=probe]:not(:disabled),[data-act=set]');
  if(matchMedia('(max-width:780px)').matches)instrument.scrollIntoView({block:'start'});
  return
 }
 if(act==='bump'){
  choice[row]+=+index;
  const r=stages[s.step].rows[row];
  $('count'+row).textContent=r[choice[row]+1];
  b.parentNode.querySelectorAll('button').forEach(btn=>{
   const k=choice[row]+Number(btn.dataset.index);
   btn.disabled=k<0||k>=r.length-1
  });
  if(b.disabled)b.parentNode.querySelector('button:not(:disabled)').focus({preventScroll:true});
  change();return
 }
 if(act==='set'){
  if(choice[+row]===+index)return;
  choice[+row]=+index;
  b.parentNode.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
  change();return
 }
 if(act==='replay'){replay=true;s=F.fresh()}
 else{
  if(act==='hint')hint=!hint;
  if(act==='test'){tested=true;hint=false}
  F.act(s,act,choice);save()
 }
 if(act==='hint'){render();focus('[data-act=hint]');return}
 if(act!=='test')reset();else phase=maxPhase();
 const scene=$('scene');scene.classList.remove('shot');
 render();
 if(act==='test'&&maxPhase()===2&&!reduced.matches)play();
 else if(act==='test'&&!reduced.matches)display.animate?.([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:400});
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)(act==='test'?instrument:scene).scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 stop();paint();$('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#refineryReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};

addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
