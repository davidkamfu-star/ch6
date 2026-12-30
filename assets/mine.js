(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Mine,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,phase=0;
function reset(){
 const r=s.records[s.step];
 choice=r?.last?.slice()||[];
 tested=!!r?.last;hint=false;phase=tested||s.won?maxPhase():0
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
const path=(d,fill='none',stroke='#376181',width=2,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>';
const text=(x,y,label,size=16,c='#123e69')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="900" fill="'+c+'">'+label+'</text>';
const dot=(x,y,r,fill,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
const draw=(title,body,h=202)=>'<svg viewBox="0 0 400 '+h+'" role="img" aria-label="'+title+'">'+body+'</svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
const liquid='#83dcff',glass='#f3fcff';
function still(x,y,j){
 const valid=x===1&&y===0,hot=valid&&(j===1||j===2);
 const level=[132,132,140,148][j],bulb=y===1?155:48;
 const upper=x==null?'Upper':x?'Out ↑':'In ↓',lower=x==null?'Lower':x?'In ↑':'Out ↓';
 const coolant=x==null?'#a3b6c2':x?'#007356':'#af3f10';
 const chamber='M59 25H87V94A46 46 0 1 1 59 94Z';
 let art='<defs><clipPath id="round">'+path(chamber,'white')+'</clipPath></defs>';
 art+=path(chamber,glass)+path('M21 '+level+'h104v58H21Z',liquid,'none',0,'clip-path="url(#round)"');
 art+=path('M56 22H90L86 34H60Z','#34597b')+path('M87 41L347 115V131L87 55',glass);
 // Water jacket and two ports surround a continuous, separate vapour tube.
 art+=path('M138 39L156 44L164 17L176 20L168 48L301 86L287 136L272 132L264 159L252 156L260 129L124 90Z',x==null?'#e6f0fb':'#8de4c9');
 art+=path('M116 49L348 115V129L113 62',hot?'#ffedbf':'#fff');
 art+=path('M348 115L357 118V140H345V129L338 126',glass);
 art+=path('M160 48L167 25M266 129L259 152','none',coolant,5);
 art+=text(209,20,upper,16,coolant)+text(221,159,lower,16,coolant);
 art+=text(293,51,'Condenser',16)+path('M288 56L271 76');
 art+=path('M70 3H76V'+bulb+'H70Z','#fff','#35557d',1.8)+path('M73 14V'+bulb,'none','#d12845',3)+dot(73,bulb,5,'#d12845','#9e2439');
 art+=text(27,51,'Bulb',15)+path('M44 47L64 '+bulb,'none','#925732',1.5);
 art+=path('M309 144H320V190Q320 196 326 196H380Q386 196 386 190V144H392',glass);
 if(j>=2)art+=path('M322 '+(j===3?165:181)+'H384V190Q384 194 380 194H326Q322 194 322 190Z',liquid,'none');
 art+=path('M23 178Q73 203 123 178L116 199H30Z',hot?'#ff9847':'#6088ac');
 art+=text(73,218,hot?'Heating':'Heater off',15)+text(352,216,[0,0,10,20][j]+' g',16);
 art+=text(188,195,'Flask: '+[46,46,36,26][j]+' g',16);
 if(hot){
  art+=path('M79 118V46L208 82','none','#df7716',4,'class="stream"');
  art+=path('M216 68L150 49M264 121L177 96','none','#007356',3,'class="stream"');
  art+=repeat(5,k=>dot(42+k*14,level+10+(k%2)*9,3.6,'#fff','#2c8ac0'));
  if(j===2)art+=path('M218 85L351 123V139','none','#167eca',4,'class="stream"')+'<g class="drop">'+dot(351,148,4,'#118bd4')+'</g>'
 }
 return draw('Simple distillation. Upper port: '+upper+'. Lower port: '+lower+'. Bulb '+(y?'in brine':'at side arm')+'. Distillate '+[0,0,10,20][j]+' g.',art,224)
}

function grains(n,x,y,colour='#fafcff'){
 return repeat(n,k=>{const a=x+(k%6)*10+(Math.floor(k/6)%2)*4,b=y-Math.floor(k/6)*8;
 return path('M'+a+' '+b+'l1 -8 8 1 -1 8Z',colour,colour==='#fafcff'?'#628299':'#986222',1)})
}
function filter(wet,after){
 let body=path('M118 91H190V168Q190 179 180 179H125Q115 179 115 168V91H108',glass);
 if(after&&wet)body+=path('M117 133H188V170Q188 177 180 177H125Q117 177 117 170Z',liquid,'none');
 body+=path('M79 12H229L161 81V111H147V81Z',glass)+path('M92 18H216L154 78Z','#ffefd6');
 if(!after&&wet)body+=path('M106 29H202L155 74Z',liquid,'none');
 body+=grains(6,124,39,'#dea348')+grains(3,139,48,'#dea348');
 if(!wet)body+=grains(6,124,29);
 if(after&&wet)body+='<g class="drop">'+dot(154,116,4,'#118bd4')+'</g>';
 body+=path('M186 36H254')+path('M181 151H252')+text(314,33,'Residue')+text(314,58,after?wet?'Sand':'Both solids':'?',17,'#92501b')+text(314,143,'Filtrate')+text(314,168,after?wet?'Salt solution':'None':'?',17,'#076191');
 return draw('Filter funnel, paper and collecting beaker',body,187)
}
function dish(m,after){
 const h=after?m.water*3:60;
 let body=path('M48 44H352Q315 150 200 150T48 44Z',glass);
 body+='<defs><clipPath id="bowl">'+path('M51 45H349Q313 148 200 148T51 45Z','#fff')+'</clipPath></defs>';
 body+=path('M47 '+(146-h)+'H353V151H47Z',liquid,'none',0,'clip-path="url(#bowl)"');
 if(after&&m.solid)body+='<g class="growth">'+grains(Math.round(m.solid*5),171,144)+'</g>';
 body+=text(200,29,after?'Equilibrium at 20 °C':'Evaporating basin',18)+text(200,180,after?m.water+' g water · '+m.solid.toFixed(1)+' g crystals':'6 g salt in 20 g water',18);
 return draw('Evaporating basin with remaining water and crystals',body,192)
}

function tests(first,flags){
 const water=flags&1,second=flags&2;
 const heads=first?['A','B','C']:['A','B'];
 return '<div class="samples">'+heads.map((id,k)=>{
  const status=first?[water?k===1?'Dissolves':'Solid stays':'Water test',second?k===0?'Fizzing':'No fizz':'Acid test']:
  [water?'Turns blue':'CuSO₄ test',second?k===0?'White salt':'No residue':'Evaporation'];
  let chip=first?path('M20 29L32 9L69 6L87 24L78 42L35 44Z','#cfdfed')+path('M20 29L53 22L69 6M53 22L78 42'):'';
  if(!first)chip=text(55,29,'Vial '+id,19);
  chip+=path('M31 51H40V99Q40 118 55 118T70 99V51H79',glass);
  if(water)chip+=path('M42 73H68V102Q68 116 55 116T42 102Z',first?liquid:'#3985ed','none');
  if(first&&(!water||k!==1))chip+=grains(2,46,109);
  if(!first&&!water)chip+=grains(2,46,109);
  chip+=path('M9 165H101Q94 193 55 193T9 165Z','#f2f7ff');
  if(second&&first){
   chip+=path('M16 174H94Q86 191 55 191T16 174Z',liquid,'none');
   if(k===0)chip+='<g class="fizz">'+repeat(5,n=>dot(35+n*10,171-(n%3)*7,4,'white','#327caa'))+'</g>';
   else chip+=grains(2,46,187)
  }
  if(second&&!first&&!k)chip+=grains(5,30,185);
  chip+=text(55,140,status[0],15)+text(55,215,status[1],15);
  return '<div>'+(first?'<b>Seam '+id+'</b>':'')+'<svg viewBox="0 0 110 226" role="img" aria-label="'+id+': '+status.join(', ')+'">'+chip+'</svg></div>'
 }).join('')+'</div>'
}
function maxPhase(){
 return s.step===2&&tested&&choice[0]===1&&choice[1]===0?3:1
}
function paint(){
 const i=Math.min(s.step,4),[x,y]=s.won?s.records[4].last:choice,show=tested||s.won;
 const after=show&&phase>0,full=maxPhase()===3;
 let body,title,reading;
 if(i===0||i===4){
  const first=i===0,n=s.records[i]?.tests||0;
  title=first?'Water above · dilute acid below':'CuSO₄ above · evaporation below';
  body=tests(first,show&&!after?0:n);
  reading=n!==3?'Run both tests · '+(n?'1':'0')+'/2':show&&!after?'Fresh samples':first?'Compare solubility and fizzing.':'Compare both dishes.'
 }else if(i===1){
  title='Filter paper and beaker';body=filter(x,after);
  reading=after?(x?'4 g sand · 46 g filtrate':'Dry solids · no filtrate'):'6 g salt + 4 g sand'+(x?' + 40 g water':'')
 }else if(i===2){
  title=['Simple distillation','Boiling · water vapour rises','Condensation · drops collect','Collection complete'][full?phase:0];
  body=still(x,y,full?phase:0);
  reading=show&&!full?'Heater locked · check connections':phase===3?'26 g brine + 20 g distillate':phase===2?'Green: coolant in jacket · Blue: distillate':phase===1?'Gold: water vapour · Green: coolant':'Set inlet and bulb position.'
 }else{
  const m=F.recover((x||0)*5);
  title='Target · 2.4 g dry NaCl';
  body=dish(m,after);
  reading=after?m.dissolved.toFixed(1)+' g NaCl remains dissolved':x==null?'Choose how much water to evaporate.':'Water left after heating: '+m.water+' g'
 }
 display.innerHTML='<div class="dialTitle">'+title+'</div>'+body+'<div class="reading">'+reading+'</div>';
 $('steps').hidden=!show||(i===2&&!full);
 $('timeline').hidden=!full;$('stage').value=phase;$('stage').setAttribute('aria-valuetext',title);
 $('before').setAttribute('aria-pressed',phase===0);$('after').setAttribute('aria-pressed',phase===maxPhase());
 $('repeat').textContent=timer?'Pause':phase>0&&phase<maxPhase()?'Resume':'Replay'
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
function probes(){
 const n=s.records[s.step]?.tests||0;
 return '<div class="options probes">'+stages[s.step].probes.map((label,j)=>'<button data-act="probe" data-index="'+j+'" '+(n&(1<<j)?'disabled>✓ ':'>')+label+'</button>').join('')+'</div>'
}
function controls(d){
 return d.rows.map(([name,...options],j)=>{
  const entries=Array.from(options.entries());
  if(name==='NaCl still dissolved')entries.sort((a,b)=>parseFloat(a[1])-parseFloat(b[1]));
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+entries.map(([k,v])=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested&&(!stages[s.step].probes||s.records[s.step]?.tests===3)}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Summit clear!':ok?'Seal ready':[
  'Pass blocked','Grit trap','Water shortage','Crystal lock','Swapped labels'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'SUMMIT EXPLORER · 150 XP')+'</small><h2 id="title" tabindex="-1">Golem defeated!</h2>'+
   '<p class="success">You recovered water, grew a salt key and spotted the switched vials. The mountain pass is open.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#mineReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=1">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · FALSE SPRING':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#mineReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
    (d.probes?probes():'')+controls(d)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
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
  if(matchMedia('(max-width:780px)').matches)instrument.scrollIntoView({block:'start'});return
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
 if(act==='test'&&maxPhase()===3&&!reduced.matches)play();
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
 }).join('')+'<a href="mistakes.html#mineReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};

addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
