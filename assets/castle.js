(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Castle,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,phase=0;
function reset(){
 const r=s.records[s.step];
 choice=r?.last?.slice()||[];
 tested=!!r?.last;hint=false;phase=tested||s.won?1:0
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
function tube(label,colour,reading,powder=false,half=true){
 return '<div class="tube"><b>'+label+'</b><div class="glass" aria-hidden="true"><i class="'+(half?'layer':'full')+'" style="--tint:'+colour+'"></i>'+(powder?'<em></em>':'')+'</div><span>'+reading+'</span></div>'
}
const shade=['#c1e680','#ff972e','#9250dc'];
function halide(label,p){
 return tube(label,shade[p]||'#d5edfa',p==null||isNaN(p)?'Untested':F.colours[p])
}
function towers(x,y,show){
 const labels=['Na','Mg','Al'];
 let ids=[x,[0,1,2].find(k=>k!==x&&k!==y),y];
 if(!show&&(x===y||x==null||y==null))ids[1]=null;
 if(show)ids=[0,1,2];
 return '<div class="rack11">'+ids.map((id,k)=>{
  const size=show?[84,71,59][k]:66;
  return '<div><b>'+['Largest','Middle','Smallest'][k]+'</b><div class="gate"><span style="--d:'+size+'px">'+(labels[id]||'?')+'</span></div>'+(id==null?'—':'2,8,'+(id+1))+'</div>'
 }).join('')+'</div>'
}
function bridge(x,y,z,after){
 const donor=['Br₂','I⁻'][x]||'?',receiver=['Br₂','I⁻'][y]||'?';
 return '<div class="bridge"><div>'+(after?'2I⁻ → I₂':donor)+'</div><div class="wire"><b>'+(after?'2 e⁻':(['1 e⁻','2 e⁻','4 e⁻'][z]||'?'))+'</b>'+(after?'<i></i><i></i>':'')+'</div><div>'+(after?'Br₂ → 2Br⁻':receiver)+'</div></div>'
}
function paint(){
 const i=Math.min(s.step,4),[x,y,z]=s.won?s.records[4].last:choice,show=tested||s.won,after=show&&phase===1;
 let title,body,reading;
 if(i===0){
  title=after?'Actual order · neutral atoms':'Your gate order';
  body=towers(x,y,after);
  reading=after?'Na > Mg > Al · stronger attraction →':'Nuclei: Na +11 · Mg +12 · Al +13'
 }else if(i===1){
  title=(['MgO','Al₂O₃','SiO₂'][x]||'Choose an oxide')+' · separate portions';
  const solidA=x!=null&&(!after||x===2),solidB=x!=null&&(!after||x===0);
  const tubeA=(label,solid)=>tube(label,'#bce8ff',x==null?'Ready':solid?'White solid':'Solid gone',solid,false);
  body='<div class="rack11">'+tubeA('HCl(aq)',solidA)+tubeA('NaOH(aq)',solidB)+'</div>';
  reading=after?['Only acid reacts','Both react','Only alkali reacts'][x]:'Watch the white powder.'
 }else if(i===2){
  const a=1-x,m=after?F.mix(a,y):null;
  title='Upper layer · cyclohexane';
  body='<div class="rack11">'+halide('Control · '+(F.halogens[a]||'?'),a)+halide(['KCl','KBr','KI'][y]||'Sample',m?.product)+'</div>';
  reading=after?m.equation:'Compare the sample with the control.'
 }else if(i===3){
  title=after?'Actual electron transfer':'Donor → receiver';
  body=bridge(x,y,z,after);
  reading=after?'2I⁻ → I₂ + 2e⁻  ·  Br₂ + 2e⁻ → 2Br⁻':'Orange Br₂ → violet I₂ in cyclohexane'
 }else{
  const tests=s.records[4]?.tests||0;
  title='Upper layers · cyclohexane';
  body='<div class="rack11 pairs">'+[0,1].map(j=>{
   const done=tests&(1<<j);
   return '<div><b>'+F.halogens[j]+' test</b><div class="rack11">'+halide('Control',j)+halide('Salt',done&&(!show||after)?F.mix(j,1).product:null)+'</div></div>'
  }).join('')+'</div>';
  reading=tests!==3?'Run both tests on separate portions.':after?'Cl₂ changed · Br₂ unchanged':'Which control differs from its sample?'
 }
 display.classList.toggle('tested',after);
 display.innerHTML='<div class="dialTitle">'+title+'</div>'+body+'<div class="reading">'+reading+'</div>';
 $('steps').hidden=!show;
 $('before').setAttribute('aria-pressed',!after);$('after').setAttribute('aria-pressed',after)
}
instrument.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 stop();
 phase=b.id==='after'?1:0;paint();
 if(b.id==='repeat')timer=setTimeout(()=>{phase=1;paint()},1400)
};
function probes(){
 const n=s.records[4]?.tests||0;
 return '<div class="options probes">'+[0,1].map(j=>'<button data-act="probe" data-index="'+j+'" '+(n&(1<<j)?'disabled>Tested ':'>Add ')+F.halogens[j]+'</button>').join('')+'</div>'
}
function controls(d){
 return d.rows.map(([name,...options],j)=>{
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+options.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested&&(s.step!==4||s.records[4]?.tests===3)}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Castle secured!':ok?'Seal ready':[
  'Gates reversed','Oxide armour','Beacon offline','Bridge offline','Hidden salt'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'CASTLE DEFENDER · 150 XP')+'</small><h2 id="title" tabindex="-1">Emperor defeated!</h2>'+
   '<p class="success">Chlorine released orange bromine from KBr. The unchanged bromine test alone could not identify the salt.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#castleReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=12">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · ROYAL SALT':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#castleReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
    (i===4?probes():'')+controls(d)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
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
  focus('[data-act=probe]:not(:disabled),[data-act=set]');return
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
 if(act!=='test')reset();else phase=1;
 const scene=$('scene');scene.classList.remove('shot');
 render();
 if(act==='test'&&!reduced.matches)display.animate?.([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:400});
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)scene.scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 $('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#castleReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};

addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
