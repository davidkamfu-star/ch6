(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Raceway,stages=F.stages,work=$('work');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false;
let frame=0,time=0,lanes,lap;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function reset(){
 const r=s.records[s.step];choice=r?.last?.slice()||[];tested=!!r?.last;hint=false
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}
const X=t=>38+5.2*t,Y=v=>123-v*2;
function axes(){
 const grid=[];
 for(let n=0;n<=60;n+=10)grid.push('<path stroke="#d7e4f7" d="M'+X(n)+' 21V123"/><text x="'+X(n)+'" y="137" text-anchor="middle">'+n+'</text>');
 for(let n=0;n<=48;n+=12)grid.push('<path stroke="#d7e4f7" d="M38 '+Y(n)+'H350"/><text x="30" y="'+(Y(n)+4)+'" text-anchor="end">'+n+'</text>');
 $('graph').innerHTML=grid.join('')+'<path fill="none" stroke="#32577e" stroke-width="1.6" d="M38 20V123H354"/><text x="10" y="13">'+(lap===4?'O₂':'CO₂')+' volume / cm³</text><text x="193" y="154" text-anchor="middle">Simulated time / s</text>'+
 '<path id="curve0" fill="none" stroke="#1d58da" stroke-width="4.2"/><path id="curve1" fill="none" stroke="#c51c44" stroke-width="3.2" stroke-dasharray="6 4"/>'+
 '<path id="cursor" stroke="#315479" stroke-dasharray="2 2"/><circle id="dot0" r="4.2" fill="#1d58da"/><circle id="dot1" r="3.4" fill="#c51c44"/>'
}
function seek(t){
 time=t;
 const second=Math.round(t);
 $('time').value=Math.round(t);$('clock').textContent=Math.round(t)+' s';
 $('cursor').setAttribute('d','M'+X(second)+' 21V123');
 const v=lanes.map((l,j)=>{
  const reading=F.volume(l,second);
  const car=j?'b':'a';
  $(car).style.left=F.volume(l,t)/48*79+'%';
  $('v'+car).textContent=(j?'B · Rival ':'A · You ')+Number(reading.toFixed(1))+' cm³';
  let path='M38 123';
  for(let u=1;u<second;u++)path+='L'+X(u)+' '+Y(F.volume(l,u));
  $('curve'+j).setAttribute('d',path+'L'+X(second)+' '+Y(reading));
  $('dot'+j).setAttribute('cx',X(second));$('dot'+j).setAttribute('cy',Y(reading));
  return reading
 });
 $('time').setAttribute('aria-valuetext',Math.round(t)+' seconds, A '+v[0].toFixed(1)+', B '+v[1].toFixed(1)+' cubic centimetres');
 $('play').textContent=frame?'Pause':t>=60?'Run again':t?'Resume':'Play';
}
function stop(){
 cancelAnimationFrame(frame);frame=0;
 if(lanes)seek(Math.round(time))
}
function run(){
 if(time>=60)seek(0);
 const start=performance.now()-time*80;
 function tick(now){
  const t=Math.max(0,Math.min(60,(now-start)/80));
  frame=t<60?requestAnimationFrame(tick):0;
  seek(t)
 }
 frame=requestAnimationFrame(tick)
}
$('play').onclick=()=>frame?stop():run();
$('time').oninput=e=>{const t=+e.target.value;stop();seek(t)};
function race(animate=false){
 stop();
 lap=Math.min(4,s.step);
 const active=tested||lap===2||s.won;
 lanes=F.lanes(lap,s.won?1:choice[0]??0);
 $('scene').classList.toggle('target',lap===3);
 $('scene').parentElement.classList.toggle('idle',!active);
 $('time').disabled=$('play').disabled=!active;
 $('note').textContent=active?lap===4?'Illustrative curves · Times compressed, not lab timings.':'Illustrative data at r.t.p. · 1 mmol gas = 24 cm³.':'Gas moves the karts. Set your prediction to start the race.';
 axes();
 seek(!active||animate&&!motion.matches?0:lap===2?10:60);
 if(animate&&!motion.matches)run()
}
function render(){
 const i=s.step,d=stages[i],r=s.records[i];
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 laps':(replay?'Replay · ':'')+'Lap '+(i+1)+' / 5';
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'CIRCUIT CHAMPION · 150 XP')+'</small><h2 id="title" tabindex="-1">Raceway conquered!</h2>'+
   '<img class="win" src="assets/cheetah.webp" alt="Catalyst Cheetah">'+
   '<p class="evidence">You beat the Cheetah to 48 cm³. The catalyst changed the time, not the total oxygen.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent laps. '+(replay?'Your first result is unchanged.':'Review the evidence in your field log.')+'</p>'+
   '<a class="gold" href="mistakes.html#racewayReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=9">World map</a><button data-act="replay">Replay</button></div>';return
 }
 const rows=d.rows.map(([name,...options],j)=>'<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+options.map((option,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+option+'</button>').join('')+'</div></div>').join('');
 const ok=r?.ok;
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS RACE':'LAP '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#racewayReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+(i===4?'Claim trophy':'Next lap')+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Try another setup</strong>'+F.check(i,choice)+'</div>':'')+rows+
    '<button data-act="test" class="gold" '+(F.valid(i,choice)&&!tested?'':'disabled')+'>'+(i===2?'Check rate':tested?'Change a setting':i===4?'Race the Cheetah':'Start race')+'</button>')
}
function focus(sel){
 work.querySelector(sel)?.focus({preventScroll:true})
}
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset;
 if(act==='set'){
  choice[+row]=+index;
  b.parentNode.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
  if(tested){
   tested=false;work.querySelector('.miss')?.remove();
   if(s.step!==2)race()
  }
  const start=work.querySelector('[data-act=test]');
  start.disabled=!F.valid(s.step,choice);start.textContent=s.step===2?'Check rate':s.step===4?'Race the Cheetah':'Start race';
  return
 }
 if(act==='replay'){replay=true;s=F.fresh()}
 else{
  if(act==='hint')hint=!hint;
  if(act==='test'){tested=true;hint=false}
  F.act(s,act,choice);save()
 }
 if(act==='hint'){render();focus('[data-act=hint]');return}
 if(act!=='test')reset();
 render();race(act==='test'&&s.step!==2);
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)$('scene').scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 stop();$('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#racewayReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render();race()}});
reset();render();race()
})();
