(()=>{
'use strict';
const $=id=>document.getElementById(id),F=window.Valley,stages=F.stages,work=$('work');
const drill=new URLSearchParams(location.search).get('drill'),practice=/^[0-4]$/.test(drill??'');
let replay=false,s=practice?{...F.fresh(),step:+drill}:F.read(),choice=[],tested=false,hint=false;
const facts={
 Zn:{salt:'ZnSO₄',colour:'Colourless',fill:'#fcffff',metal:'#8295a9'},
 Cu:{salt:'CuSO₄',colour:'Blue',fill:'#58b5fa',metal:'#e47940'},
 Ag:{salt:'AgNO₃',colour:'Colourless',fill:'#fcffff',metal:'#bbc7db'}
};
function reset(){
 const r=s.records[s.step];choice=r?.last?.slice()||[];tested=!!r?.last;hint=false
}
function save(){
 if(practice||replay)return;
 try{localStorage.setItem(F.key,JSON.stringify(s));if(s.won)F.award(s,window.ChemistryTools)}
 catch{$('warning').textContent='Progress could not be saved on this device. Keep this tab open.'}
}
function cell(i,a,run){
 const silver=i===4;
 const metals=i===0?[0,1].map(j=>['Cu','Zn'][a[j]]):silver?['Ag','Cu']:['Zn','Cu'];
 const bridge=i===1?['Oil','Dry sand','KNO₃'][a[0]]:'KNO₃';
 const conducting=bridge==='KNO₃',complete=metals.every(Boolean)&&metals[0]!==metals[1];
 const on=run&&complete&&conducting;
 const reversed=silver||metals[0]==='Cu';
 const anode=reversed?1:0,anodeName=metals[anode],cathodeName=metals[1-anode];
 const pulse=i===3?a[0]+1:2;
 const text=(x,y,label,cls='')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'">'+label+'</text>';
 const electrode=(m,j)=>{
  const f=facts[m],x=j?246:10,bar=j?307:53;
  const signed=on?(j===anode?' −':' +'):'';
  const width=on?31+(j===anode?-1:1)*pulse*2:31;
  const blue=m==='Cu'&&on;
  const mix=blue?(silver?'#177cd7':'#a9ddff'):f?.fill||'#e5effa';
  return '<rect x="'+(x+3)+'" y="105" width="118" height="59" rx="6" fill="'+mix+'"/>'+
   '<path d="M'+x+' 84v75q0 8 8 8h108q8 0 8 -8V84" stroke="#3e6895" stroke-width="3" fill="none"/>'+
   '<path d="M'+(x+2)+' 105h120" stroke="#71a4cc" stroke-width="2"/>'+
   (m?'<rect x="'+(bar-width/2)+'" y="51" width="'+width+'" height="95" rx="4" fill="'+f.metal+'" stroke="#364872" stroke-width="2"/>'+
    '<path d="M'+(bar-width/2+5)+' 56v84" stroke="#ffffff87" stroke-width="4"/>':'')+
   text(bar,78,(m||'?')+signed,'symbol')+text(x+62,185,f?f.salt+'(aq)':'Pick a cell')+
   text(x+62,202,blue?(silver?'Deeper blue':'Paler blue'):f?.colour||'','sub')
 };
 const path='M53 52V23H307V52';
 const label=on?'Electrons: '+anodeName+' to '+cathodeName:run?'No sustained current':'Circuit open';
 const migration=on&&i>=2;
 const ion=(x,sign)=>{
  const ionName=sign?'NO₃⁻':'K⁺';
  return '<g class="ion">'+text(x,114,ionName)+'<path d="M'+x+' 121v21m-6 -6l6 6 6 -6" stroke="#3c2997" stroke-width="3" stroke-linejoin="round" fill="none"/></g>'
 };
 return '<figure class="model"><svg viewBox="0 0 380 210" role="img" aria-label="Simplified chemical cell. '+label+'. '+(migration?'Nitrate towards '+anodeName+', potassium towards '+cathodeName+'.':'')+'">'+
  '<path d="'+path+'" fill="none" stroke="#254973" stroke-width="4" stroke-linejoin="round"/>'+
  (!run?'<path d="M86 23h27" stroke="#eff9ff" stroke-width="6"/><path d="M85 23l25 -13" stroke="#254973" stroke-width="4"/>':'')+
  (on?'<path class="current '+(reversed?'back':'')+'" d="'+path+'" stroke="#ffdc3b" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 21" fill="none"/>':'')+
  '<circle cx="180" cy="23" r="21" fill="'+(on?'#ffed94':'white')+'" stroke="#294e81" stroke-width="2"/>'+
  '<path d="M180 29l'+(on?(reversed?-11:11):0)+' -18" stroke="#b53624" stroke-width="3.5" stroke-linecap="round"/>'+text(180,41,'A','sub')+
  electrode(metals[0],0)+electrode(metals[1],1)+
  (bridge?'<path class="tube" d="M106 131V86Q106 71 121 71H254Q274 71 274 86V131" stroke="#385577" stroke-width="19" fill="none"/><path d="M106 131V86Q106 71 121 71H254Q274 71 274 86V131" stroke="'+(conducting?'#d8ceff':'#e8c792')+'" stroke-width="14" fill="none"/>':'')+
  text(190,76,bridge||'No bridge')+(migration?ion(106,!reversed)+ion(274,reversed):'')+
  (on?text(254,46,reversed?'← e⁻':'e⁻ →','flow'):'')+
  '</svg><figcaption>'+label+' · Simplified model</figcaption></figure>'
}
function paint(){
 const n=F.count(s),done=s.won&&!practice;
 $('counter').textContent=practice?'Skill retry':(replay?'Replay · ':'')+n+' / 5 stages';
 $('scene').classList.toggle('won',done);
 $('hp').innerHTML=stages.map((d,i)=>'<i class="'+(s.records[i]?.ok?'spent':'')+'"></i>').join('');
 $('caption').textContent=practice?'Training circuit':done?'Valley restored':n===5?'Final strike ready':n===4?'All towers charged':n===3?'Shield restored':n===2?'Bridge online':n===1?'Generator online':'Power offline';
 $('route').innerHTML=['Cell','Bridge','Routes','Charge','Boss'].map((name,j)=>'<span class="'+(s.records[j]?.ok?'lit':s.step===j?'now':'')+'"><b>'+(s.records[j]?.ok?'✓':j+1)+'</b>'+name+'</span>').join('');
 [...$('sparks').children].forEach((el,j)=>el.classList.toggle('on',n>j));
 $('mission').textContent=practice?'Practise without changing your original score.':done?'You restored power! Open your field log to review the five experiments.':[
  'The Electron Beast drained the valley. Build a chemical cell to bring our lightning towers back online.',
  'The bridge is down! The wire still connects the electrodes, but the meter reads zero.',
  'Repair the shield by tracing electrons and ions. They travel by different paths.',
  'Only a balanced pulse will charge all three towers. Count electrons carefully.',
  'New metal, new direction! Rewire the towers before the Beast drains them again.'
 ][s.step]
}
function render(focus){
 paint();
 const i=s.step,d=stages[i],r=s.records[i];
 if(s.won){
  work.innerHTML='<small>'+(replay?'REPLAY COMPLETE':'STORM KEEPER · 150 XP')+'</small><h2 id="title" tabindex="-1">Valley restored!</h2>'+
   '<p class="evidence">Copper changed from the positive cathode to the negative anode. It lost mass when paired with silver.</p>'+
   '<p>'+s.records.filter(F.independent).length+'/5 independent stages. '+(replay?'Your first result is unchanged.':'Use the field log to inspect your evidence.')+'</p>'+
   '<a class="gold" href="mistakes.html#valleyReport">Open Mistake Coach</a><div class="end"><a href="world-map.html?island=7">World map</a><button data-act="replay">Replay</button></div>'
 }else{
  const allowed=F.valid(i,choice),ok=r?.ok;
  const rows=d.rows.map(([name,...options],j)=>'<div class="row" role="group" aria-label="'+name+'"><b>'+name+'</b>'+options.map((option,k)=>'<button aria-pressed="'+(choice[j]===k)+'" data-act="set" data-row="'+j+'" data-index="'+k+'">'+option+'</button>').join('')+'</div>').join('');
  work.innerHTML='<div class="top"><small>STAGE '+(i+1)+' / 5</small>'+(ok?'':'<button data-act="hint">'+(hint?'Hide hint':'Hint')+'</button>')+'</div>'+
   '<h2 id="title" tabindex="-1">'+d.title+'</h2>'+(ok?'':'<p>'+d.task+'</p>')+
   cell(i,choice,tested)+(hint&&!ok?'<p class="hint">'+d.hint+'</p>':'')+
   (ok?'<div class="success"><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p></div>'+
    (practice?'<a href="mistakes.html#valleyReport" class="gold">Back to report</a>':'<button class="gold" data-act="fire">'+['Power first tower','Power second tower','Activate shield','Launch lightning','Defeat the Beast'][i]+'</button>'):
    '<div class="settings">'+rows+'</div><div role="status">'+(tested?'<p class="miss">'+F.check(i,choice)+'</p>':'')+'</div>'+
    '<button data-act="test" class="gold" '+(allowed&&!tested?'':'disabled')+'>'+d.action+'</button>')
 }
 if(focus){
  (work.querySelector(focus)||$('title')).focus({preventScroll:true});
  if(focus==='#title'&&!s.won)work.scrollIntoView({block:'nearest'})
 }
}
function fire(i){
 const path=['M136 86L280 126 265 82 483 167 463 119 729 225','M266 40L416 143 396 94 563 179 542 135 729 225','M379 163L463 104 451 164 588 131 584 193 729 225'][Math.min(2,i)];
 $('arc').setAttribute('d',path);
 const scene=$('scene');scene.classList.remove('zap');void scene.offsetWidth;scene.classList.add('zap');
 scene.scrollIntoView({block:'nearest'})
}
work.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,row,index}=b.dataset,i=s.step;
 if(act==='replay'){
  replay=true;s=F.fresh();reset();$('scene').classList.remove('zap');render('#title');return
 }
 if(act==='set'){
  choice[+row]=+index;tested=false;
  render('[data-row="'+row+'"][data-index="'+index+'"]');return
 }
 if(act==='hint')hint=!hint;
 if(act==='test'){tested=true;hint=false}
 F.act(s,act,choice);save();
 if(act==='fire')reset();
 render(act==='hint'?'[data-act="hint"]':'#title');
 if(act==='fire')fire(i)
};
$('log').onclick=()=>{
 $('entries').innerHTML=stages.map((d,j)=>{
  const r=s.records[j];
  return '<article><h3>'+(j+1)+' · '+d.skill+'</h3>'+(r?.ok?
   '<small>'+(F.independent(r)?'Independent':r.hint?'Hint used':'After retry')+'</small><p>'+d.result+'</p><strong>'+d.eq+'</strong><p>'+d.why+'</p>':'<p>Complete the stage to collect evidence.</p>')+'</article>'
 }).join('')+'<a href="mistakes.html#valleyReport">Mistake Coach</a>';
 $('book').showModal();$('book').scrollTop=0
};
addEventListener('pageshow',e=>{if(e.persisted&&!practice&&!replay){s=F.read();reset();render()}});
reset();render()
})();
