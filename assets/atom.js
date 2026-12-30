(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Atomic,{stages}=F,work=$('work'),instrument=$('instrument');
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

const signed=q=>q>0?'+'+q:String(q);
const sub=n=>n===1?'':'₀₁₂₃₄₅₆'[n];
function model(name,p,n,e,highlight=false){
 const shells=F.shells(e);
 let svg='<circle r="30" fill="#273f9b"/>';
 shells.forEach((k,i)=>{
  const r=[39,60,83][i];
  svg+='<circle r="'+r+'" fill="none" stroke="#89b7ed" stroke-width="2"/>';
  for(let j=0;j<k;j++){
   const a=j*2*Math.PI/k+(p===11?0:Math.PI);
   const marked=highlight&&i===shells.length-1&&j===0;
   svg+='<circle cx="'+r*Math.cos(a)+'" cy="'+r*Math.sin(a)+'" r="6.2" fill="'+(marked?'#ffcc25':'#01caca')+'" stroke="'+(marked?'#983f00':'#064f88')+'" stroke-width="2"/>'
  }
 });
 svg+='<g text-anchor="middle" fill="white" font-size="17" font-weight="900"><text y="'+(n==null?6:-2)+'">'+p+'p</text>'+(n==null?'':'<text y="17">'+n+'n</text>')+'</g>';
 return '<div class="sample"><b>'+name+'</b><svg viewBox="-93 -93 186 186" role="img" aria-label="'+p+' protons, '+(n==null?'':n+' neutrons, ')+e+' electrons">'+svg+'</svg>'+shells.join(',')+' · '+e+'e⁻</div>'
}
function maxPhase(){return s.step===3&&tested?2:0}
function paint(){
 const i=s.step,view=s.won?4:i,a=s.won?s.records[4].last:choice;
 const [p,n,e,k]=F.values(view,a);
 let title,body,stat;
 $('steps').hidden=$('timeline').hidden=!maxPhase();
 $('stage').value=phase;
 $('before').setAttribute('aria-pressed',phase===0);
 $('after').setAttribute('aria-pressed',phase===2);
 $('repeat').textContent=timer?'Pause':phase===1?'Play':'Replay';
 if(view===0){
  title='Beacon scanner';
  body='<div class="solo">'+model(['P','S','Cl','Ar','K'][p-15],p,n,e)+'<aside><span>Atomic no. '+p+'</span><span>Mass no. '+(p+n)+'</span><span>Charge '+signed(p-e)+'</span></aside></div>';
  stat='p = protons · n = neutrons · e⁻ = electrons'
 }else if(view===1){
  const x=a[0]??null;
  title='Isotope scanner';
  body='<div class="twins">'+model('³⁵Cl',17,18,17)+(x===null?'<div class="sample">Choose two nucleons</div>':model(['³⁷K²⁺','³⁷Ar⁺','³⁷Cl'][x],19-x,18+x,17))+'</div>';
  stat=x===null?'Keep the atomic number fixed':x===2?'Same element · different mass numbers':'Different element · same electron count'
 }else if(view===2){
  const m=F.mix(p);
  title=m.light+' × ³⁵Cl   :   '+p+' × ³⁷Cl';
  body='<div class="pool" aria-hidden="true">'+Array.from({length:20},(_,j)=>j<m.light?'<span>35</span>':'<span class="heavy">37</span>').join('')+'</div>';
  stat=tested?'('+m.light+' × 35 + '+p+' × 37) ÷ 20 = '+m.mean.toFixed(1):'20 atoms · numbers show mass numbers'
 }else if(view===3){
  const forward=a[0]===1,done=phase===2;
  const [na,cl]=done?F.transfer(a[0]):phase===1?(forward?[10,17]:[11,16]):[11,17];
  title=['Before transfer','One electron in transit','After transfer'][phase];
  const arrow=a[0]==null?'?':forward?'→':'←';
  const bridge='<span class="bridge '+(timer?(forward?'forward':'back'):'')+'">'+arrow+(phase===1?'<i></i>':'')+'</span>';
  body='<div class="twins">'+model(na===11?'Na':na===10?'Na⁺':'Na⁻',11,null,na,done&&!forward)+bridge+model(cl===17?'Cl':cl===18?'Cl⁻':'Cl⁺',17,null,cl,done&&forward)+'</div>';
  stat=(phase&&!forward?'Hypothetical route · ':'')+na+' + '+cl+(phase===1?' + 1':'')+' = 28 electrons'
 }else{
  title=s.won?'Kingdom restored · Al₂O₃':'Shield scanner · 10 electrons per ion';
  const q=F.net(e,k);
  body='<div class="solo"><aside><span>X: '+p+'p → charge '+signed(p-10)+'</span><span>Y: '+n+'p → charge '+signed(n-10)+'</span></aside><div class="formula">X'+sub(e)+'Y'+sub(k)+'</div></div>'+
   '<div class="tokens">'+'<span>X³⁺</span>'.repeat(e)+'</div><div class="tokens">'+'<span class="anion">Y²⁻</span>'.repeat(k)+'</div>';
  stat='Target ions: +'+3*e+' − '+2*k+' = '+signed(q)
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

function reading(){
 const [x,y,z,w]=F.values(s.step,choice);
 switch(s.step){
  case 0:return 'Mass no. '+(x+y)+' · Charge '+signed(x-z)+' · Shells '+F.shells(z).join(',');
  case 1:return choice[0]==null?'Original: 17p · 18n · 17e⁻':'New: '+(19-choice[0])+'p · '+(18+choice[0])+'n · 17e⁻';
  case 2:return (20-x)+' × ³⁵Cl : '+x+' × ³⁷Cl';
  case 3:return 'Before transfer: Na 11e⁻ · Cl 17e⁻';
  case 4:return 'X'+sub(z)+'Y'+sub(w)+' · Target ions: +'+3*z+' − '+2*w+' = '+signed(F.net(z,w))
 }
}
function controls(d){
 return d.rows.map(([name,...opts],j)=>{
  if(s.step===0||s.step===4){
   const bump=(dir,txt)=>'<button data-act="bump" data-row="'+j+'" data-index="'+dir+'" aria-label="'+(dir<0?'Decrease ':'Increase ')+name+'" '+(opts[choice[j]+dir]==null?'disabled':'')+'>'+txt+'</button>';
   return '<div class="stepper" role="group" aria-label="'+name+'"><b>'+name+'</b>'+bump(-1,'−')+'<output id="count'+j+'">'+opts[choice[j]]+'</output>'+bump(1,'+')+'</div>'
  }
  if(s.step===2&&!j)return '<label for="heavy">'+name+': <output id="amount">'+choice[0]+'</output><input id="heavy" type="range" min="0" max="20" value="'+choice[0]+'"></label>';
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+opts.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested}
work.oninput=e=>{
 if(e.target.id!=='heavy')return;
 choice[0]=+e.target.value;$('amount').textContent=choice[0];change()
};
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Kingdom saved!':ok?'Seal ready':[
  'Beacon offline','Isotope twins','Vault locked','Electron bridge','Final shield'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'ATOM ARCHITECT · 150 XP')+'</small><h2 id="title" tabindex="-1">Overlord defeated!</h2>'+
   '<p class="success">You restored the beacon and cracked the shield with Al₂O₃. The kingdom is safe.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#atomReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=2">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · ELECTRON OVERLORD':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#atomReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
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
 }).join('')+'<a href="mistakes.html#atomReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};

addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
