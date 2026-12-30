(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Temple,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,phase=0,timer=0;
function reset(){
 const r=s.records[s.step];
 choice=r?.last?.slice()||(s.step===0?[0]:[]);
 tested=!!r?.last;hint=false;phase=tested||s.won?2:0
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function stop(){
 clearTimeout(timer);timer=0;
 $('play').textContent='Replay'
}
function paint(){
 const i=Math.min(s.step,4),boss=i===4;
 const a=tested||s.won?s.records[i].last:[0,0];
 const trial=F.model(i,a),j=tested||s.won?phase:0,f=trial.frames[j];
 const dir=Math.abs(f.ratio-1)<1e-7?0:f.ratio<1?1:-1;
 const proposed=i===0&&!tested;
 const forward=dir>0?1:dir<0?2.4:1.7/f.scale;
 const reverse=proposed?3.4/(choice[0]||1):dir<0?1:dir>0?2.4:forward;
 $('formula').textContent=boss?'X₂(g) ⇌ 2X(g)':'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)';
 $('flow').innerHTML='<span>Forward '+(i===0?'2':'→')+'</span><div aria-hidden="true"><i style="--pace:'+forward+'s"></i><i style="--pace:'+reverse+'s;'+(proposed&&!choice[0]?'animation:none;opacity:0':'')+'"></i></div><span>'+(i===0?(proposed?'Trial '+choice[0]:'Reverse 2'):'← Reverse')+'</span>';
 $('phase').textContent=i===0?'Closed chamber':['Before change','Just after change','New equilibrium'][j];
 $('vol').textContent=f.v+' dm³';
 $('gases').innerHTML='<div class="gas key"><span>Gas</span><span>Amount</span><span>mol</span><span>mol dm⁻³</span></div>'+
 trial.labels.map((label,k)=>'<div class="gas"><b>'+label+'</b><div class="track"><i></i></div><span>'+f.n[k].toFixed(2)+'</span><span>'+f.c[k].toFixed(2)+'</span></div>').join('');
 $('gases').querySelectorAll('i').forEach((bar,k)=>{
  const w=100*f.n[k]/4;bar.style.width=w+'%';
  if(j>0&&!reduced.matches&&bar.animate)bar.animate([{width:trial.frames[j-1].n[k]*25+'%'},{width:w+'%'}],{duration:350,easing:'ease-out'})
 });
 const kc=f.k/trial.frames[0].k;
 $('reading').textContent=i===0?(proposed?'Set the reverse rate below.':'Forward 2 = Reverse 2 · Both continue'):
  (dir>0?'Net forward →':dir<0?'← Net reverse':f.scale>1?'Both faster · equal rates':'Equal rates')+' · '+(j===0?'Reference Kc':kc===1?'Kc unchanged':kc>1?'Kc larger':'Kc smaller');
 $('steps').hidden=i===0||!tested||s.won;
 $('steps').querySelectorAll('[data-index]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.index===j))
}
function advance(){
 phase++;paint();
 if(phase<2)timer=setTimeout(advance,1800);else stop()
}
function play(from){
 stop();phase=from;paint();
 if(reduced.matches){phase=2;paint();return}
 $('play').textContent='Pause';timer=setTimeout(advance,1800)
}
instrument.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='play'){if(timer){stop();b.textContent='Resume'}else play(b.textContent==='Resume'?phase:0);return}
 stop();phase=+b.dataset.index;paint()
};
function controls(d,i){
 return d.rows.map(([name,...options],j)=>{
  if(i===0&&j===0)return '<label class="dial">'+name+'<output id="out'+j+'">'+options[choice[j]]+'</output>'+
    '<input aria-label="'+name+'" type="range" min="'+options[0]+'" max="'+options.at(-1)+'" step="1" value="'+options[choice[j]]+'" data-row="'+j+'"></label>';
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+options.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Balance restored!':ok?'Temple seal ready':[
  'Currents stalled','Vault empty','Piston locked','Dial offline','Final trial'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'KEEPER OF BALANCE · 150 XP')+'</small><h2 id="title" tabindex="-1">Guardian defeated!</h2>'+
   '<p class="success">Expansion and heating both favoured X. Only heating changed Kc. The temple is in balance again.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#templeReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=10">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · NEW EQUILIBRIUM':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#templeReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
    controls(d,i)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
 tested=false;work.querySelector('.miss')?.remove();
 work.querySelector('[data-act=test]').disabled=!ready();stop();phase=0;paint()
}
work.oninput=e=>{
 const b=e.target;if(b.type!=='range')return;
 const row=+b.dataset.row;choice[row]=stages[s.step].rows[row].indexOf(+b.value)-1;
 $('out'+row).textContent=b.value;change()
};
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset;
 if(act==='set'){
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
 if(act==='hint'){stop();render();focus('[data-act=hint]');return}
 stop();if(act!=='test')reset();else phase=1;
 const scene=$('scene');scene.classList.remove('shot');
 render();
 if(act==='test'&&s.step>0)play(1);
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)scene.scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 stop();$('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#templeReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};
addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
