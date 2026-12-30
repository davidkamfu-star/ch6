(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Carbon,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false,phase=0;
function reset(){
 const r=s.records[s.step];
 choice=r?.last?.slice()||(s.step===0?[0]:[]);
 structure=null;tested=!!r?.last;hint=false;phase=tested||s.won?1:0
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}

const svg=$('model');
let yaw,pitch,flat=false,drag,structure;
// Start each molecule at a readable projection; avoid hiding hydrogens behind carbon.
const view={ethane:[-.9,0],ethene:[0,0],ethyne:[0,0],ethanol:[.65,0],aldehyde:[.7,-.35],acid:[.75,-.5],bromo:[-.9,-.4],methyl:[.9,-.35],ethyl:[.85,-.55],propyl:[.9,-.15],switch:[-.7,-.6],methanol:[.55,-.2]};
function draw(){
 const {atoms,bonds,formula}=structure;
 if(flat){
  const short=formula.replace('COO','C(=O)–O–').replace('CHO','C(=O)H').replace('CH₂OH','CH₂–OH').replaceAll(/(CH[₂₃])(?=C)/g,'$1–');
  svg.innerHTML='<rect x="4" y="30" width="312" height="94" rx="24" fill="#e7f4ff"/><text x="160" y="87" text-anchor="middle" font-size="'+Math.min(34,485/short.length)+'" fill="#163b86">'+short+'</text>';return
 }
 const pos=atoms.map(({p:[x,y,z]})=>{
  const b=y*Math.cos(pitch)-z*Math.sin(pitch),c=y*Math.sin(pitch)+z*Math.cos(pitch);
  return [x*Math.cos(yaw)+c*Math.sin(yaw),b,c*Math.cos(yaw)-x*Math.sin(yaw)]
 });
 const span=k=>{
  const values=pos.map(p=>p[k]),low=Math.min(...values),high=Math.max(...values);
  return [high-low,(high+low)/2]
 };
 const [w,cx]=span(0),[h,cy]=span(1),r=Math.min(58,272/w,110/h);
 for(const p of pos){p[0]=160+(p[0]-cx)*r;p[1]=77+(p[1]-cy)*r}
 const colours={H:['#fff','#c7e1fa'],O:['#ff9c80','#c01532'],C:['#6387ac','#112e50'],Br:['#fbbb75','#953614']};
 const defs=Object.entries(colours).map(([el,[light,dark]])=>'<radialGradient id="atom'+el+'" cx=".32" cy=".25" r=".8"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient>').join('');
 // Draw bonds behind the labelled spheres so that endpoints never obscure atom symbols.
 const layers=[];
 for(const [i,j,n] of bonds){
  const [x,y,z]=pos[i],[a,b,c]=pos[j],length=Math.hypot(a-x,b-y)||1;
  for(let k=0;k<n;k++){
   const d=(k-(n-1)/2)*Math.min(9,r*.19)/length,dx=(b-y)*d,dy=(x-a)*d;
   layers.push([-100+(c+z)/2,'<line x1="'+(x+dx)+'" y1="'+(y+dy)+'" x2="'+(a+dx)+'" y2="'+(b+dy)+'" stroke="#5681a7" stroke-width="'+(n>1?4:6)+'"/>'])
  }
 }
 atoms.forEach(({el},i)=>{
  const [x,y,z]=pos[i],rad=Math.min(17,r*.345)*(el==='H'?.7:1);
  layers.push([z+.03,'<g transform="translate('+x+' '+y+')"><circle r="'+rad+'" fill="url(#atom'+el+')" stroke="#21417777"/><text text-anchor="middle" dy=".34em" font-weight="1000" font-size="'+rad+'" fill="'+(el==='H'?'#153655':'white')+'">'+el+'</text></g>'])
 });
 svg.innerHTML='<defs>'+defs+'</defs>'+layers.sort((a,b)=>a[0]-b[0]).map(l=>l[1]).join('')
}
svg.onkeydown=e=>{
 if(flat||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch+=e.key==='ArrowUp'?.2:-.2;
 else yaw+=e.key==='ArrowLeft'?-.2:.2;
 draw()
};
svg.onpointerdown=e=>{if(flat)return;drag=e;svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return;
 yaw+=(e.clientX-drag.clientX)*.017;pitch-=(e.clientY-drag.clientY)*.017;drag=e;draw()
};
svg.onlostpointercapture=()=>drag=null;
function paint(){
 const i=Math.min(s.step,4),a=s.won?s.records[i].last:choice,[x,y]=a;
 const after=(tested||s.won)&&phase===1;
 const feed=['ethane','ethene','ethanol','acid','switch'];
 const product=[['ethane','ethene','ethyne'][x],['ethane','ethanol','bromo'][x],x?'acid':'aldehyde',['ethyl','methyl','propyl'][x],'methanol'][i];
 const split=i===4&&after;
 const id=i===0||after?product:feed[i];
 if(structure?.id!==id){
  structure={...F.build(id),id};[yaw,pitch]=view[id]
 }
 $('name').textContent=split?'Alcohol fragment':i===4&&!tested&&!s.won?'Mystery ester':structure.name;
 $('formula').textContent=split?'CH₃CH₂COONa + CH₃OH':structure.formula;
 $('status').textContent=i===0?['6 H · alkane','4 H · alkene','2 H · alkyne'][x]:after?['','Addition product','Orange Cr₂O₇²⁻ → green Cr³⁺','Ester + water','Sodium propanoate + methanol'][i]:'';
 $('steps').hidden=!i||!(tested||s.won);
 $('before').setAttribute('aria-pressed',!after);$('after').setAttribute('aria-pressed',after);
 $('mode').textContent=flat?'Show 3D':'Show 2D';
 $('viewer').classList.toggle('flat',flat);
 $('note').textContent=flat?'Condensed structure · bonds to H implied':'Drag to rotate · simplified 3D model';
 svg.tabIndex=flat?-1:0;
 svg.setAttribute('aria-label',structure.formula+(flat?' condensed structure':' ball and stick, use arrow keys to rotate'));
 draw()
}
instrument.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='mode')flat=!flat;
 else if(b.id==='before'||b.id==='after')phase=+(b.id==='after');
 else yaw+=b.id==='left'?-.42:.42;
 paint()
};
function controls(d){
 return d.rows.map(([name,...options],j)=>{
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+options.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){return F.valid(s.step,choice)&&!tested}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'Lab recovered!':ok?'Seal ready':[
  'Lab locked','Add across C=C','Oxidise','Link fragments','Vial switched!'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'CARBON ARCHITECT · 150 XP')+'</small><h2 id="title" tabindex="-1">Phantom defeated!</h2>'+
   '<p class="success">You traced the extra carbon to the propanoate side and recovered the missing ester recipe.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#carbonReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=11">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · HYDROLYSIS':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#carbonReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+
    
    controls(d)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
 tested=false;work.querySelector('.miss')?.remove();
 work.querySelector('[data-act=test]').disabled=!ready();phase=0;paint()
}
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset;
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
 if(act==='test'&&s.step>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)svg.animate?.([{opacity:.3,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],{duration:440});
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)scene.scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 $('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#carbonReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};

addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
