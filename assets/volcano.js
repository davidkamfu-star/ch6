(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Volcano,{stages,signed}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,mixed=false;
function reset(){
 const r=s.records[s.step];
 choice=r?.last?.slice()||([1,2].includes(s.step)?(s.step===1?[2,6]:[5,2]):s.step===4?[0,1]:[]);
 tested=!!r?.last;hint=false;mixed=tested||!!r?.mixed
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}
function thermometer(){
 const i=s.step,{start,end}=F.model(i,choice),shown=i===3?mixed:tested,t=shown?end:start;
 const name=i===3?'Neutralisation':choice[0]===undefined?'Water':stages[0].rows[0][choice[0]+1]+' + water';
 const label=shown?(t>start?'Warmer':'Cooler'):'Before mixing';
 const display=v=>i===3?v.toFixed(1):v;
 return '<div class="thermo" style="--t:'+((t-10)*4)+'%;--start:'+((start-10)*4)+'%;--ink:'+(shown&&t>start?'#c5351b':'#125cca')+'">'+
 '<div class="cup" aria-hidden="true"><div class="probe"><i></i></div><span></span></div>'+
 '<div><b>'+name+'</b><strong>'+display(t)+' °C</strong>'+label+(shown?' · from '+display(start)+' °C':'')+
 '<small>Simulated reading</small></div></div>'+
 (i===3||tested?'<button id="mix">'+(shown?'Replay mixing':'Mix solutions')+'</button>':'')
}
function profile(){
 const {peak,product,ea,dh}=F.model(s.step,choice),y=v=>167-v*.75;
 const path=(top,p)=>'M33 107H84C125 107 124 '+y(top)+' 178 '+y(top)+'S237 '+y(p)+' 280 '+y(p)+'H330';
 const desc='Peak '+peak+', reactants 80, products '+product+' kilojoules per mole.';
 return '<svg class="profile" viewBox="0 0 355 195" role="img" aria-label="'+desc+'">'+
 '<path d="M22 20V168H344" stroke="#325479" stroke-width="2" fill="none"/><text x="24" y="13">H / kJ mol⁻¹</text>'+
 '<text x="120" y="187">Reaction progress</text>'+
 (s.step===2?'<path d="'+path(160,40)+'" stroke="#ab4850" stroke-width="3" fill="none" stroke-dasharray="6 4"/>':'')+
 '<path stroke="#1a54c4" stroke-width="4" fill="none" d="'+path(peak,product)+'"/>'+
 '<path d="M83 107H179M178 107V'+y(peak)+'" stroke="#1a54c4" stroke-width="1.6" stroke-dasharray="4 3"/>'+
 '<circle cx="178" cy="'+y(peak)+'" r="5" fill="#e66d05"/><text text-anchor="middle" x="178" y="'+(y(peak)-10)+'">Peak '+peak+'</text>'+
 '<text x="33" y="99">R: 80</text><text x="277" y="'+(y(product)-7)+'">P: '+product+'</text>'+
 '<text x="33" y="133">Reactants</text><text text-anchor="end" x="331" y="'+(y(product)+12)+'">Products</text></svg>'+
 '<div class="metrics"><b>Eₐ = '+ea+'</b><b>ΔH = '+signed(dh)+'</b></div>'
}
function hess(){
 const {factor,energy}=F.model(4,choice),n=Math.abs(factor);
 const coeff=x=>x===1?'':x===.5?'½':x;
 const match=factor===-.5;
 const carbon=match?'<del>CO₂</del>':'CO₂';
 const arrow=' → ';
 const b=[coeff(n*2)+'CO + '+coeff(n)+'O₂',coeff(n*2)+carbon];
 if(factor<0)b.reverse();
 return '<div class="equation"><small>A · FIXED</small><strong>C + O₂ → '+carbon+'</strong><b>−394 kJ</b></div>'+
 '<div class="equation altered"><small>B · '+(factor<0?'REVERSED':'FORWARD')+' × '+coeffLabel(n)+'</small><strong>'+b.join(arrow)+'</strong><b>'+signed(energy)+' kJ</b></div>'+
 '<p class="states">C is graphite. O₂, CO and CO₂ are gases.</p>'+
 (match?'<p class="net">Net: C + ½O₂ → CO</p>':'<p class="net">Match CO and cancel CO₂.</p>')
}
function coeffLabel(n){return n===.5?'½':n}
function paint(){
 if(s.won){instrument.innerHTML='<div class="medal"><b>Volcano Guardian</b><p>5 energy seals restored</p></div>';return}
 instrument.innerHTML=[0,3].includes(s.step)?thermometer():s.step===4?hess():profile()
}
function controls(d,i){
 return d.rows.map(([name,...options],j)=>{
  if(i===1||i===2)return '<label class="dial">'+name+'<output id="out'+j+'">'+options[choice[j]]+'</output>'+
    '<input aria-label="'+name+'" type="range" min="'+options[0]+'" max="'+options.at(-1)+'" step="10" value="'+options[choice[j]]+'" data-row="'+j+'"></label>';
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+options.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested&&(s.step!==3||mixed)}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Observatory saved!':ok?'Energy seal ready':[
  'Cannon overheated','Ridge offline','Tunnel blocked','Shield depleted','Final strike'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'VOLCANO GUARDIAN · 150 XP')+'</small><h2 id="title" tabindex="-1">Magma Titan defeated!</h2>'+
   '<p class="success">Your route released 111 kJ per mole of CO formed. The crystal cannon sealed the crater.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#volcanoReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=8">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · HESS’S LAW':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#volcanoReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    (i===4?'<p class="reference">Original B: 2CO + O₂ → 2CO₂ &nbsp; (−566 kJ)</p>':'')+
    controls(d,i)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+(i===3&&!mixed?'Mix solutions first':d.action)+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
 tested=false;work.querySelector('.miss')?.remove();
 work.querySelector('[data-act=test]').disabled=!ready();if(s.step!==3)paint()
}
work.oninput=e=>{
 const b=e.target;if(b.type!=='range')return;
 const row=+b.dataset.row;choice[row]=stages[s.step].rows[row].indexOf(+b.value)-1;
 $('out'+row).textContent=b.value;change()
};
instrument.onclick=e=>{
 if(e.target.id!=='mix')return;
 if(s.step===3&&!mixed){
  mixed=true;(s.records[3]??={}).mixed=true;save();
  const start=work.querySelector('[data-act=test]');start.disabled=!ready();start.textContent=stages[3].action
 }
 paint();$('mix')?.focus({preventScroll:true})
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
 if(act==='hint'){render();focus('[data-act=hint]');return}
 if(act!=='test')reset();
 const scene=$('scene');scene.classList.remove('shot');
 render();
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)scene.scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 $('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#volcanoReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
