(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.City,{stages}=F,work=$('work'),instrument=$('instrument');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false;
function reset(){
 const r=s.records[s.step];
 choice=r?.draft?.slice()||r?.last?.slice()||(s.step===0?[0]:[]);
 tested=!!r?.last&&!r.draft;hint=false;current=''
}
function save(){
 if(practice||replay)return;
 try{
  if(!F.read().won)localStorage.setItem(F.key,JSON.stringify(s));
  if(s.won)F.award(s,window.ChemistryTools)
 }catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}

const display=$('display'),reduced=matchMedia('(prefers-reduced-motion: reduce)');

const svg=$('model'),models=window.CityModels;
let current='',pitch=0,yaw=0,drag,flat=false;
const pose={'CH₄':[.34,-.52],'NH₃':[.26,-.39],'PCl₃':[.26,-.34],'H₂O':[.38,.15],Diamond:[.592,.868],Graphite:[.528,.448]};
const colours={H:['#fff','#c2dcf9'],O:['#ff9689','#be1030'],C:['#738aa5','#142a46'],Cl:['#68dda5','#007354'],B:['#ffbe66','#a04307'],P:['#d1a3ff','#7127b7'],N:['#6eafff','#1140c5']};
const defs=Object.entries(colours).map(([el,[light,dark]])=>'<radialGradient id="atom'+el+'" cx=".32" cy=".25" r=".8"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient>').join('');
const txt=(x,y,t,size=16,col='#154178')=>'<text text-anchor="middle" font-size="'+size+'" font-weight="950" x="'+x+'" y="'+y+'" fill="'+col+'">'+t+'</text>';
const line=(x,y,a,b,w=5,col='#5176a4')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function resetView(){[yaw,pitch]=pose[current]||[0,0]}
function draw(){
 const m=models[current];if(!m)return;
 const {atoms,bonds,network}=m;
 let [h,v]=flat?(pose[current]||[0,0]):[yaw,pitch];
 if(flat&&current==='H₂O')h=v=0;
 const pos=atoms.map(({p:[x,y,z]})=>{
  const a=x*Math.cos(h)+z*Math.sin(h),b=z*Math.cos(h)-x*Math.sin(h);
  return [a,y*Math.cos(v)-b*Math.sin(v),y*Math.sin(v)+b*Math.cos(v)]
 });
 if(flat&&current==='H₂O'){pos[3]=[-.55,-.68,0];pos[4]=[.55,-.68,0]}
 const span=k=>{
  const coords=pos.map(p=>p[k]),lo=Math.min(...coords),hi=Math.max(...coords);
  return [hi-lo,(lo+hi)/2]
 };
 const [w,cx]=span(0),[height,cy]=span(1),r=Math.min(network?54:111,300/w,(network?163:140)/height);
 for(const p of pos){p[0]=180+(p[0]-cx)*r;p[1]=96+(p[1]-cy)*r}
 const layers=[];
 for(const [i,j,n] of bonds){
  const [x,y,z]=pos[i],[a,b,c]=pos[j],len=Math.hypot(a-x,b-y)||1;
  for(let k=0;k<n;k++){
   const d=(k-(n-1)/2)*9/len,dx=(b-y)*d,dy=(x-a)*d;
   layers.push([Math.min(c,z)-.01,line(x+dx,y+dy,a+dx,b+dy,network?4:n===2?4:7)])
  }
  if(flat&&(current==='CO₂'||current==='H₂O')){
   const dir=current==='CO₂'?1:-1,dx=dir*(a-x)/len,dy=dir*(b-y)/len;
   const u=(x+a)/2+(current==='CO₂'?0:Math.sign(a-x)*18),t=(y+b)/2-(current==='CO₂'?22:14);
   layers.push([5,'<g transform="translate('+u+' '+t+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')"><path d="M-14 0H14M-11 -5V5M6 -6L14 0 6 6" stroke="#b22452" stroke-width="3" fill="none"/></g>'])
  }
 }
 atoms.forEach(({el},i)=>{
  const [x,y,z]=pos[i],rad=network?Math.min(11,r*.28):el==='H'?15:21;
  const symbol=el==='LP'?'<ellipse rx="18" ry="10" fill="#ffecaf" stroke="#b46b02"/>'+dot(-6,0,4,'#653703')+dot(6,0,4,'#653703'):
   dot(0,0,rad,flat?el==='H'?'#cee4ff':colours[el][1]:'url(#atom'+el+')')+txt(0,network?4:6,el,network?11:17,el==='H'?'#163560':'white');
  layers.push([z,'<g transform="translate('+x+' '+y+')">'+symbol+'</g>'])
 });
 svg.innerHTML='<defs>'+defs+'</defs>'+layers.sort((a,b)=>a[0]-b[0]).map(l=>l[1]).join('')
}
svg.onkeydown=e=>{
 if(!models[current]||flat||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch+=e.key==='ArrowUp'?.2:-.2;
 else yaw+=e.key==='ArrowLeft'?-.2:.2;
 draw()
};
svg.onpointerdown=e=>{if(!models[current]||flat)return;drag=e;svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{
 if(drag?.pointerId!==e.pointerId)return;
 yaw+=(e.clientX-drag.clientX)*.017;pitch-=(e.clientY-drag.clientY)*.017;drag=e;draw()
};
svg.onlostpointercapture=()=>drag=null;

function circuit(sample){
 const on=sample===1;
 const ions=Array.from({length:12},(_,j)=>{
  const row=Math.floor(j/4),col=j%4,plus=on?[false,true,true,false,true,false,false,true,false,true,false,true][j]:(row+col)%2===0;
  const x=on?98+col*55+(plus?9:-9):107+col*49,y=97+row*32;
  return '<g class="'+(on?'drift':'')+'" style="--flow:'+(plus?'-17px':'17px')+'">'+dot(x,y,15,plus?'#194cbc':'#007559')+txt(x,y+5,plus?'Na⁺':'Cl⁻',13,'white')+'</g>'
 }).join('');
 return '<path d="M54 85V33H134M153 33H306V85" fill="none" stroke="#294771" stroke-width="4"/>'+
 line(134,24,134,42,4)+line(153,17,153,49,4)+txt(117,23,'−')+txt(169,23,'+')+
 (on?'<g class="light">'+dot(221,33,28,'#ffde667f')+'</g>':'')+
 dot(221,33,21,'#253d6b')+dot(221,33,18,on?'#ffd337':'#e4edf8')+txt(221,38,on?'ON':'OFF',13)+
 txt(30,64,'−',22)+txt(330,64,'+',22)+
 '<path d="M28 73V169Q28 184 43 184H317Q332 184 332 169V73" fill="'+(on?'#ffe5bf':'#e6f0fc')+'" stroke="#3f6682" stroke-width="3"/>'+
 line(54,63,54,156,13,'#364264')+line(306,63,306,156,13,'#364264')+ions
}
function reading(){
 if(s.won)return 'Power restored · five seals collected';
 const i=s.step,r=s.records[i];
 if(!i)return F.hydrides[choice[0]]+' · '+(4-choice[0])+' bonds · '+choice[0]+' lone pair'+(choice[0]===1?'':'s');
 if(i===2)return 'Solid: '+(r?.tests&1?'off':'untested')+' · Molten: '+(r?.tests&2?'on':'untested');
 return stages[i].probes.map((name,j)=>name+(r?.tests&(1<<j)?' ✓':' —')).join(' · ')
}
function paint(){
 const i=s.won?4:s.step,d=stages[i],r=s.records[i],n=r?.sample;
 const name=i===0?F.hydrides[choice[0]]:d.probes[n??0];
 const salt=i===2;
 if(name!==current){current=name;resetView()}
 const m=models[name],info=$('observation');
 $('tools').hidden=salt;svg.classList.toggle('fixed',salt||flat);svg.setAttribute('tabindex',flat||salt?'-1':'0');
 $('notes').href='revision-notes.html?topic='+(d.topic||6);
 $('practice').href=(d.topic===2?'microscopic-world-i':'microscopic-world-ii')+'.html';
 if(salt){
  display.textContent=n==null?'Conductivity tester':name+' NaCl · lamp '+(n?'on':'off');
  svg.innerHTML=n==null?txt(180,87,'Test the same salt in two states')+txt(180,115,'Solid  →  Molten',21):circuit(n);
  info.textContent=reading();$('note').textContent='Simplified circuit · motion shows ion drift';
 }else{
  display.textContent=name+(m.network?' · network fragment':' · '+m.angle+'°')+(flat?' · 2D':' · 3D');
  info.textContent=i===0?reading():i===1?(flat?'Arrows point towards O':'Switch to 2D to see bond dipoles'):i===3?(name==='Diamond'?'Rigid 3D network · 4 bonds per C':'Stacked sheets · 3 bonds per C'):(name==='PCl₃'?'P is above the plane of the Cl atoms':'All four atoms lie in one plane');
  $('mode').textContent=flat?'3D view':'2D view';$('homeView').hidden=flat;
  $('note').textContent=(flat?'Fixed projection':'Drag or use arrow keys to rotate')+(m.atoms.some(a=>a.el==='LP')?' · gold oval = lone pair':' · simplified model');
  draw()
 }
 svg.setAttribute('aria-label',display.textContent+'. '+info.textContent+'. '+$('note').textContent)
}
$('mode').onclick=()=>{flat=!flat;paint()};
$('homeView').onclick=()=>{resetView();draw()};
function controls(d){
 return d.rows.map(([name,...opts],j)=>{
  return '<div class="control" role="group" aria-label="'+name+'"><b>'+name+'</b><div class="options">'+opts.map((v,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+v+'</button>').join('')+'</div></div>'
 }).join('')
}
function ready(){
 return F.valid(s.step,choice)&&!tested&&(!stages[s.step].probes||s.records[s.step]?.tests===3)
}
function render(){
 const i=s.step,d=stages[i],r=s.records[i],ok=r?.ok;
 $('counter').textContent=practice?'Skill retry':s.won?'5 / 5 seals':(replay?'Replay · ':'')+'Seal '+(i+1)+' / 5';
 $('scene').classList.toggle('won',s.won);
 $('hp').innerHTML=stages.map((_,j)=>'<i class="'+(s.records[j]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training mode':s.won?'City restored!':ok?'Seal ready':[
  'Signal lost','Dipole gate','Bridge offline','Rail repair','Decoy shield'
 ][i];
 paint();
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'BOND ARCHITECT · 150 XP')+'</small><h2 id="title" tabindex="-1">Bond Breaker defeated!</h2>'+
   '<p class="success">Your polar key broke the shield. The skybridge is lit and the train is running again.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent seals. '+(replay?'Your first result is unchanged.':'Open the field log to revisit your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#cityReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=6">World map</a><button data-act="replay">Replay</button></div>';return
 }
 work.innerHTML='<div class="top"><small>'+(i===4?'BOSS · BOND BREAKER':'SEAL '+(i+1)+' / 5')+'</small>'+(ok?'':'<button data-act="hint" aria-expanded="'+hint+'">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
  '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
  '<div class="setup">'+d.setup+'</div>'+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
  (ok?'<div tabindex="-1" class="success"><strong>Evidence collected</strong><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#cityReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+d.next+'</button>'):
    (tested?'<div tabindex="-1" class="miss"><strong>Check your setup</strong>'+F.check(i,choice)+'</div>':'')+

    (d.probes?'<div class="control"><b>'+(i===2?'Test':'Inspect')+' both samples</b><div class="options probes">'+d.probes.map((v,j)=>'<button data-act="probe" data-index="'+j+'" aria-label="'+(i===2?'Test ':'Inspect ')+v+'" aria-pressed="'+(r?.sample===j)+'">'+((r?.tests||0)&(1<<j)?'✓ ':'')+v+'</button>').join('')+'</div></div>':'')+
    '<div class="dialTitle" id="compact">'+reading()+'</div>'+controls(d)+'<button data-act="test" class="gold" '+(ready()?'':'disabled')+'>'+d.action+'</button>')
}
function focus(sel){work.querySelector(sel)?.focus({preventScroll:true})}
function change(){
 F.act(s,'adjust',choice);save();
 $('compact').textContent=reading();
 tested=false;work.querySelector('.miss')?.remove();
 work.querySelector('[data-act=test]').disabled=!ready();paint()
}
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset;

 if(act==='probe'){
  F.act(s,'probe',+index);save();render();
  focus('[data-act=probe][aria-pressed=true]');
  if(matchMedia('(max-width:780px)').matches)instrument.scrollIntoView({block:'start'});
  return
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
 if(act!=='test')reset();
 const scene=$('scene');scene.classList.remove('shot');
 render();
 if(act==='test'&&!reduced.matches)display.animate?.([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:400});
 if(act==='fire'){void scene.offsetWidth;scene.classList.add('shot')}
 focus(act==='test'?'.success,.miss':'#title');
 if(matchMedia('(max-width:780px)').matches)(act==='test'?instrument:scene).scrollIntoView({block:'start'})
};
$('log').onclick=()=>{
 paint();$('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#cityReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};


addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
