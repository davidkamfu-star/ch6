(()=>{
'use strict';
const $=id=>document.getElementById(id),G=window.Guardian,modal=$('panel');
const names=['Mist tower','Pulse tower','Shield tower','Double pulse','Slime King','Final seal'];
const story=['Test the three mystery pools to power a slowing mist.','Balance the reaction to build a pulse tower.','Tune the shield with just enough NaOH.','Double the pulse power by adjusting for a different acid.','Read the graph to open the path to the king.','The king changed the acid! Solve the new case to restore the jungle.'];
const hints=['Test each sample with both colours of litmus.','The product contains two K atoms. Now count H.','For a 1 : 1 reaction, match mmol of HCl and NaOH.','How many OH⁻ does one H₂SO₄ consume?','Look for the middle of the sharp rise.','Divide the amount of NaOH by two before dividing by the acid volume.'];
const fresh=()=>({wave:0,hp:100,records:[],built:[],ready:false,won:false});
const original=G.read(),review=new URLSearchParams(location.search).get('review');
let replay=false,drill=review!==null&&/^[0-5]$/.test(review),s=Object.assign(fresh(),original);
const pads=[{x:-4,z:1},{x:4,z:1},{x:0,z:-2.8}];
const state=window.Jungle={pads,hero:{x:0,z:2.6,y:0,face:0},angle:0,mobs:[],fx:[],time:0,shield:0,walk:false,low:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
const P=window.Companions,pet=state.pet=P.current();
const friend={x:0,z:0};
let power=P.charge(),flash=0;
const petIcon=pet&&typeof Image!=='undefined'?new Image():null;
if(petIcon)petIcon.src=pet.src;
if(pet)$('petHome').innerHTML='<img alt="" src="'+pet.src+'">'+pet.name+' · Lv '+(pet.lv+1);
function petHud(){
 $('petHome').hidden=battle;
 $('petCast').hidden=!battle||!pet;
 if(!pet||!battle)return;
 const label=power.mist>0?'Mist '+Math.ceil(power.mist)+'s':power.guard?'Guard '+power.guard:power.used?'Skill used':pet.skill;
 if($('petCast').textContent!==label)$('petCast').textContent=label;
 $('petCast').disabled=power.used||!state.mobs.length;
}
function activatePet(){
 if(!pet||!battle||modal.open||power.used)return;
 if(!P.cast(pet,power,state.mobs,(m,n)=>hit(friend,m,n)))return;
 flash=.7;
 toast(pet.name+' · '+pet.skill+'!');chime(815);petHud();
}
$('petCast').onclick=activatePet;
const loadout=Forge.read(),kit=state.kit=Forge.stats(loadout);
function sprite(svg){
 const img=new Image();
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="240" height="264" '));
 return img;
}
const fighter=window.ShopArt&&sprite(ShopArt.hero(loadout));
const towerArt=window.ShopArt&&kit.levels.map((level,i)=>sprite(ShopArt.tower(i,level)));
let assist=true;
addEventListener('pageshow',e=>{
 if(e.persisted&&(JSON.stringify(Forge.stats(Forge.read()))!==JSON.stringify(kit)||JSON.stringify(P.current())!==JSON.stringify(pet)))location.reload();
});
try{assist=localStorage.getItem('cf-jungle-assist')!=='off'}catch{}
function showAssist(){
 $('assist').setAttribute('aria-pressed',assist);
 $('assist').textContent='Auto pulse '+(assist?'on':'off')
}
$('assist').onclick=()=>{
 assist=!assist;showAssist();
 try{localStorage.setItem('cf-jungle-assist',assist?'on':'off')}catch{}
 if(battle)guide()
};
showAssist();
let movingTo,keys={},joy=[0,0],sound=false,ctx,toastTimer,battle=false,spawn=0,clock=0,pulse=0,charge=0,auto=0,jump=0,selected=0,closeAction,checkpoint;
function save(){
 state.built=s.built;state.won=s.won;state.wave=s.wave;
 if(!replay&&!drill)try{localStorage.setItem(G.key,JSON.stringify(s))}catch{toast('Storage unavailable. Keep this tab open.')}
}
function toast(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2500)}
function chime(f=600){if(!sound)return;try{ctx??=new AudioContext();const a=ctx.createOscillator(),v=ctx.createGain();a.frequency.value=f;v.gain.value=.06;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.26);a.connect(v).connect(ctx.destination);a.start();a.stop(ctx.currentTime+.27)}catch{sound=false}}
function open(title,html,close){
 keys={};joy=[0,0];$('stick').firstChild.style.transform='';movingTo=null;closeAction=close;
 $('content').innerHTML='<small>ACID JUNGLE / TOPIC IV</small><h2 id="title">'+title+'</h2>'+html;
 if(!modal.open)modal.showModal();
 $('title').tabIndex=-1;$('title').focus();modal.scrollTop=0;
}
function shut(){modal.close();closeAction=null}
modal.oncancel=e=>{e.preventDefault();closeAction?.()};
function health(){$('life').value=s.hp;$('hp').textContent=s.hp+'%'}
function guide(){
 $('tip').textContent=s.won?'Pip: “My goggles survived!”':battle?(assist?'I’ll fire at slimes in range. Use Shield to block a breach.':'Press Pulse near a slime. Shield blocks one breach.'):s.ready?(assist?'I’ll fire for you. Stay between the trails for the best coverage.':'Stay near the slimes and press Pulse to fire.'):s.wave<3?'Pick a gold pad. Solve its chemistry task to build the '+names[s.wave].toLowerCase()+'.':story[s.wave]
}
function hud(){
 health();save();state.battle=battle;petHud();
 $('game').classList.toggle('fighting',battle);
 $('wave').textContent=s.won?'CLEARED':s.wave===5?'FINAL SEAL':'WAVE '+(s.wave+1)+' / 5';
 $('goal').textContent=s.won?'Jungle restored':battle?(s.wave===4?'Acid Slime King':'Defend the lab'):s.ready?'Defences ready':names[s.wave];
 guide();
 $('act').textContent=s.won?'View report':battle?'Strategy pause':s.ready?'Start wave '+(s.wave+1):s.wave<3?'Choose a pad':s.wave===5?'Break the seal':s.wave===3?'Upgrade pulse':'Challenge king';
 $('tags').replaceChildren();
 if(!battle&&!s.won&&!s.ready&&s.wave<3)pads.forEach((p,i)=>{
  const n=s.built.indexOf(i);if(n!==-1)return;
  const b=document.createElement('button');b.className='pin gold';b.textContent='Build '+('ABC'[i]);b.dataset.pad=i;b.onclick=()=>visit(i);$('tags').append(b)
 })
}
function visit(i){selected=i;movingTo={...pads[i],then:()=>lab(s.wave)};$('tip').textContent='Pip: “I’ll bring the goggles!”'}
function act(){
 if(modal.open)return;
 if(s.won)return win();
 if(battle)return settings();
 if(s.ready)return start();
 if(s.wave>=3)return lab(s.wave);
 open('Place your '+names[s.wave].toLowerCase(),'<p>Choose a location. Side pads cover their own trail. The rear pad covers both near the lab.</p>'+pads.map((p,i)=>s.built.includes(i)?'':'<button data-at="'+i+'">'+['A · West','B · East','C · Rear'][i]+'</button>').join('')+'<button id="cancel">Back</button>',shut);
 $('cancel').onclick=shut;document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{selected=+b.dataset.at;shut();lab(s.wave)})
}
const label=['Acidic','Neutral','Alkaline'];
function graph(){
 let path='';for(let j=0;j<=800;j++){
  const v=j/20,d=(2.5-.1*v)/(25+v);
  const ph=Math.abs(d)<1e-10?7:d>0?-Math.log10(d):14+Math.log10(-d);
  path+=(j?'L':'M')+(40+v*7)+' '+(157-ph*10)
 }
 return '<svg id="graph" viewBox="0 0 350 208" role="img" aria-label="pH against NaOH volume. Move the slider to read the pH."><path d="M40 17V157H320M40 87H320" fill="none" stroke="#345574"/><g font-size="12" fill="#123655" text-anchor="middle"><text x="18" y="12">pH</text><text x="22" y="25">14</text><text x="22" y="91">7</text><text x="22" y="158">0</text>'+Array.from({length:9},(_,j)=>'<text x="'+(40+j*35)+'" y="175">'+j*5+'</text>').join('')+'<text x="180" y="199">NaOH added / cm³</text></g><path d="'+path+'" stroke="#0757b4" stroke-width="3" fill="none"/><circle id="point" r="6" fill="#ed531b"/></svg>'
}
function updateBalance(i,v){
 const need=i===2?2:4, supplied=.2*v, excess=supplied-need;
 // Amounts in mmol of reacting equivalents, not an estimate of free [H+] or pH.
 $('acidLine').style.width=need/8*100+'%';
 $('baseLine').style.width=supplied/8*100+'%';
 $('balance').textContent=Math.abs(excess)<1e-8?'Complete neutralisation':Math.abs(excess).toFixed(2)+' mmol '+(excess<0?'H⁺ equivalents left':'OH⁻ in excess');
 $('balance').classList.toggle('balanced',Math.abs(excess)<1e-8)
}
function lab(i){
 const r=drill?{}:s.records[i]??(s.records[i]={});let data='',checks=0;
 if(i===0)data=['Fern','Moss','Lily'].map((t,j)=>'<label>'+t+' <button data-sample="'+j+'">Test</button> <select aria-label="'+t+'" id="a'+j+'"><option value="">Classify</option>'+label.map(x=>'<option>'+x+'</option>').join('')+'</select></label><div id="sample'+j+'"></div>').join('');
 if(i===1)data='<p>Choose the smallest whole-number coefficients.</p>H₂SO₄ + <input id="base" aria-label="KOH coefficient" type="number" min="1" value="1"> KOH<br>→ K₂SO₄ + <input id="water" aria-label="Water coefficient" type="number" min="1" value="1"> H₂O';
 if(i===2||i===3)data='<p>20.0 cm³ of 0.100 mol dm⁻³ '+(i===2?'HCl':'H₂SO₄')+'. Add 0.200 mol dm⁻³ NaOH for complete neutralisation.</p><div class="equiv"><span>Acid capacity (H⁺ equivalents)</span><div class="bar"><i id="acidLine"></i></div><span>OH⁻ added</span><div class="bar"><i id="baseLine"></i></div><strong id="balance"></strong></div>';
 if(i===4)data='<p>25.0 cm³ HCl titrated with 0.100 mol dm⁻³ NaOH at 25 °C. Locate the equivalence point.</p>'+graph();
 if(i>=2&&i<=4)data+='<label><input id="vol" aria-label="NaOH volume" type="range" min="0" max="40" step="0.5" value="0"><output id="reading"></output></label>';
 if(i===5)data='A 25.0 cm³ sample of H₂SO₄ needs 25.0 cm³ of 0.100 mol dm⁻³ NaOH for complete neutralisation. Find the acid concentration.<label><input aria-label="Acid concentration" type="number" step="any" id="conc" min="0"> mol dm⁻³</label>';
 const leave=()=>{if(drill)location.href='jungle.html';else{shut();hud()}};
 open(G.topics[i],'<div class="seals">'+G.topics.map((_,j)=>'<i class="'+(j===i?'here':s.records[j]?.ok?'got':'')+'"></i>').join('')+'</div><p>'+story[i]+'</p><div class="demo">'+data+'</div><p id="response" role="status"></p><div class="tools"><button id="check" class="gold">Check setup</button><button id="help">Pip’s hint</button><button id="leave">Back</button></div>',leave);
 $('leave').onclick=leave;
 if(!i)document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
  const j=+b.dataset.sample;checks|=1<<j;
  $('sample'+j).innerHTML='<i class="strip '+(j===1?'red':'blue')+'"></i> <i class="strip '+(j===0?'blue':'red')+'"></i><br>'+['Red litmus turns blue','Blue litmus turns red','Neither strip changes'][j];
 });
 if($('vol')){
  $('vol').oninput=()=>{
   const v=+$('vol').value,d=(2.5-.1*v)/(25+v),ph=v===25?7:d>0?-Math.log10(d):14+Math.log10(-d);
   if(i===4){$('point').setAttribute('cx',40+v*7);$('point').setAttribute('cy',157-ph*10)}else updateBalance(i,v);
   $('reading').textContent=v.toFixed(1)+' cm³ · '+(i===4?'pH '+ph.toFixed(2):(.2*v).toFixed(2)+' mmol NaOH')
  };$('vol').oninput()
 }
 $('help').onclick=()=>{r.hint=true;save();$('response').textContent=hints[i]};
 $('check').onclick=()=>{
  let answer,ok,why;
  if(!i){
   const a=[0,1,2].map(j=>$('a'+j).value);
   if(checks!==7||a.includes('')){$('response').textContent='Test all three pools and classify each one.';return}
   answer=a.map((v,j)=>['Fern','Moss','Lily'][j]+': '+v).join(', ');ok=a.join()==='Alkaline,Acidic,Neutral';why=G.tips[0]
  }else if(i===1){
   answer=$('base').value+' KOH, '+$('water').value+' H₂O';ok=+$('base').value===2&&+$('water').value===2;why=+$('base').value!==2?'K₂SO₄ contains two K atoms. Supply two KOH.':'Now balance hydrogen. There are four H atoms on the left.'
  }else if(i<5){
   const v=+$('vol').value,target=[0,0,10,20,25][i];answer=v+' cm³';ok=v===target;why=(i===4?(v<target?'Before':'After')+' the steep midpoint.':(v<target?'Acid':'Alkali')+' remains in excess.')+' '+hints[i]
  }else{
   if(!$('conc').value){$('response').textContent='Enter a concentration.';return}
   answer=$('conc').value+' mol dm⁻³';ok=+$('conc').value===.05;why='Equal volumes do not mean equal concentrations. H₂SO₄ consumes two NaOH per formula unit.'
  }
  r.first??=answer;r.ok=ok;
  if(!ok){r.errors=(r.errors||0)+1;save();$('response').textContent=why;chime(220);return}
  chime(880);$('response').textContent=(drill?'Correct! ':'Seal '+(i+1)+' earned! ')+G.tips[i];$('response').className='success';
  $('check').hidden=$('help').hidden=true;document.querySelectorAll('.demo input,.demo select,.demo button').forEach(el=>el.disabled=true);
  if(!drill){
   if(i<3){s.built.push(selected);hero.x=0;hero.z=2.6;hero.face=0}
   if(i===5){s.won=true;award()}else s.ready=true;
   hud()
  }
  $('leave').className='gold';$('leave').textContent=drill?'Back to report':i===5?'Claim badge':'Return to jungle';
  $('leave').onclick=closeAction=()=>{shut();if(drill)location.href='mistakes.html#jungleReport';else if(i===5)win()};
  $('leave').focus()
 }
}

function award(){
 if(replay||drill)return;
 const t=window.ChemistryTools;
 try{
  if(t&&!t.progress().history.some(x=>x.key===G.key)){
   t.logSession({type:'game',key:G.key,topic:'Acids and Bases',label:'Jungle Guardian · independent answers',score:s.records.filter(G.independent).length,total:6,xp:150});
   const p=t.profile();p.xp=(+p.xp||0)+150;p.played=(+p.played||0)+1;t.writeProfile(p)
  }
 }catch{toast('Could not save XP on this device.')}
}
function win(){
 open('Jungle Guardian','<div class="badge"><span class="king"></span></div><p>'+ (replay?'Practice complete · no extra XP':'Lab restored · 150 XP')+' · '+s.records.filter(G.independent).length+'/6 independent</p>'+G.report(s)+'<hr><a href="mistakes.html#jungleReport">Mistake Coach</a> <a href="workshop.html">Workshop</a> <a href="world-map.html">World map</a><button id="again">Replay</button><button id="exit">Explore</button>',shut);
 $('exit').onclick=shut;$('again').onclick=()=>{shut();s=fresh();replay=true;hud()}
}
function settings(){
 open('Strategy pause','<p><a href="pets.html">Companions</a> '+(pet?'<b>'+pet.name+' · '+pet.skill+'</b><br>'+pet.description+' Tap the skill or press R while slimes are on the field. Once per wave.':'Equip a pet to unlock a battle skill.')+'</p><p><b>'+kit.names.join(' · ')+'</b></p><p>Pulse range '+kit.range+' · Recharge '+kit.reload+' s · Speed '+Math.round(kit.speed*100)+'%</p><p>Auto pulse fires at the slime nearest the lab within your range. Turn it off to fire manually with Pulse (Q). Shield (F) blocks one breach for up to '+kit.duration+' seconds and recharges in '+kit.cooldown+' seconds. If the lab falls, retry the wave for free.</p><p>WASD or joystick to move · Tap ground to walk · Drag to orbit · Space to jump · Shift to run · E to interact.</p><p>Mist Lv '+(1+kit.levels[0])+' slows slimes by '+Math.round((1-kit.slow)*100)+'%. Pulse Lv '+(1+kit.levels[1])+' fires every '+kit.auto+' s when in range. Shield Lv '+(1+kit.levels[2])+' cuts normal breach damage to '+kit.damage+' HP.</p><button id="resume" class="gold">Resume</button><button id="reset">Centre camera</button><button id="sound"></button><button id="motion"></button><button id="quality"></button><p><a href="workshop.html">Workshop</a> <a href="world-map.html">World map</a> <a href="index.html#topics">Exam mode</a></p><small>Reloading resumes at the start of the wave. Replays do not replace your first result.</small>',shut);
 $('resume').onclick=shut;$('reset').onclick=()=>{state.angle=0;shut()};
 const labels=()=>{$('sound').textContent=sound?'Sound on':'Sound off';$('motion').textContent=state.reduce?'Reduced motion':'Full motion';$('quality').textContent=state.low?'Eco graphics':'Full graphics'};
 $('sound').onclick=()=>{sound=!sound;chime();labels()};$('motion').onclick=()=>{state.reduce=!state.reduce;labels()};$('quality').onclick=()=>{state.low=!state.low;state.resize?.();labels()};labels()
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function start(){
 power=P.charge();flash=0;checkpoint=s.hp;clock=0;spawn=[3,4,5,6,4][s.wave];battle=true;charge=pulse=auto=state.shield=0;state.mobs=[];hud();$('guard').disabled=$('pulse').disabled=false;chime()
}
function hit(source,m,power){
 m.hp-=power;state.fx.push({x:source.x,z:source.z,toX:m.x,toZ:m.z,t:.36});chime(530);
 if(m.hp<=0){state.mobs.splice(state.mobs.indexOf(m),1);state.fx.push({x:m.x,z:m.z,t:.6})}
}
function closest(o,range){return state.mobs.filter(m=>dist(o,m)<=range).sort((a,b)=>a.z-b.z)[0]}
function pulseNow(){
 if(!battle||modal.open||pulse>0)return;
 const m=closest(state.hero,kit.range);
 if(!m){toast('Move closer to a slime.');return}
 hit(state.hero,m,s.wave>=3?4:2);pulse=kit.reload
}
function guard(){if(battle&&!modal.open&&charge<=0){state.shield=kit.duration;charge=kit.cooldown;chime(750)}}
function defend(dt){
 power.mist=Math.max(0,power.mist-dt);flash=Math.max(0,flash-dt);
 pulse-=dt;charge-=dt;auto-=dt;state.shield=Math.max(0,state.shield-dt);clock-=dt;
 if(spawn&&clock<=0){
  const boss=s.wave===4&&spawn===1,hp=boss?18:[2,3,4,5,5][s.wave];
  const side=spawn%2?1:-1;state.mobs.push({x:3*side,z:7,side,hp,max:hp,boss});spawn--;clock=2.3
 }
 if(assist&&pulse<=0&&closest(hero,kit.range))pulseNow();
 const [mist,gun,wall]=s.built.map(j=>pads[j]);
 const count=spawn+state.mobs.length;
 const goal=(s.wave===4?'King wave':'Slimes')+' · '+count+' left'+(state.shield>0?' · Shield '+Math.ceil(state.shield)+'s':'');
 if($('goal').textContent!==goal)$('goal').textContent=goal;
 if(gun&&auto<=0){
  const m=closest(gun,5);if(m){hit(gun,m,s.wave>=3?2:1);auto=kit.auto}
 }
 for(const m of [...state.mobs]){
  m.slow=dist(m,mist)<4.5;m.ward=wall&&dist(m,wall)<4.5;
  if(m.ward)m.protected=true;
  m.z-=dt*(m.boss?.85:1.18+s.wave*.08)*(m.slow?kit.slow:1)*(power.mist>0?.5:1);
  m.x=m.side*Math.min(3,Math.max(0,(m.z+4.7)*.55));
  if(m.z<=-4.5){
   state.mobs.splice(state.mobs.indexOf(m),1);
   if(state.shield>0){state.shield=0;toast('Shield reflected the breach!')}
   else{
    const raw=m.boss?110:m.protected?kit.damage:34,loss=P.breach(power,raw);
    s.hp=Math.max(0,s.hp-loss);health();chime(140);
    toast(loss<raw?'Jade blocked '+(raw-loss)+' damage!':'Breach! Pulse before slimes reach the lab.')
   }
  }
 }
 petHud();
 if(s.hp<=0){
  battle=false;s.hp=checkpoint;state.shield=0;state.mobs=[];hud();
  open('Regroup at the lab','<p>Your chemistry and towers are saved. Move closer to the trail and use Pulse. Save Shield for a slime near the lab.</p><button id="retry" class="gold">Retry wave</button><button id="rest">Plan first</button>',shut);
  $('retry').onclick=()=>{shut();start()};$('rest').onclick=shut
 }else if(!spawn&&!state.mobs.length){
  battle=false;s.wave++;s.ready=false;s.hp=Math.min(100,s.hp+20);state.shield=0;hud();toast('Wave cleared! Lab restored by up to 20%.');chime(970)
 }
}
const hero=state.hero;
function move(dt){
 let x=(keys.d?1:0)-(keys.a?1:0)+joy[0],z=(keys.s?1:0)-(keys.w?1:0)+joy[1];
 let dx=x*Math.cos(state.angle)+z*Math.sin(state.angle),dz=z*Math.cos(state.angle)-x*Math.sin(state.angle);
 if(dx||dz)movingTo=null;
 if(movingTo){
  if(movingTo.z<-4.3&&Math.abs(movingTo.x)<1.9)movingTo.z=-4.3;
  movingTo.x=Math.max(-8,Math.min(8,movingTo.x));movingTo.z=Math.max(-7,Math.min(7,movingTo.z));
  dx=movingTo.x-hero.x;dz=movingTo.z-hero.z;
  if(Math.hypot(dx,dz)<.35){const fn=movingTo.then;movingTo=null;fn?.();return}
 }
 const d=Math.hypot(dx,dz);state.walk=d>.02;
 if(state.walk){
  const speed=dt*kit.speed*(keys.shift?8:5)/d;
  hero.x=Math.min(8,Math.max(-8,hero.x+speed*dx));hero.z=Math.min(7,Math.max(-7,hero.z+speed*dz));
  if(Math.abs(hero.x)<1.9&&hero.z<-4.3)hero.z=-4.3;
  hero.face=Math.atan2(dx,dz)
 }
 jump-=dt*16;hero.y=Math.max(0,hero.y+jump*dt)
}
function leap(){if(!hero.y)jump=6}
$('guard').onclick=guard;$('pulse').onclick=pulseNow;$('act').onclick=act;$('pause').onclick=settings;$('jump').onclick=leap;
$('game').addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()});
window.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();keys[k]=true;
 if(k===' '&&e.target.tagName==='BUTTON')return;
 if(k===' ')e.preventDefault();
 if(!e.repeat)({q:pulseNow,f:guard,r:activatePet,' ':leap,e:act,escape:settings})[k]?.()
});
window.onkeyup=e=>keys[e.key.toLowerCase()]=false;window.onblur=()=>{keys={};joy=[0,0]};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle&&!modal.open)settings()});
const stick=$('stick');
function steer(e){
 const rect=stick.getBoundingClientRect();const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2;
 const mag=Math.max(28,Math.hypot(x,z));joy=[x/mag,z/mag];stick.firstChild.style.transform='translate('+joy[0]*28+'px,'+joy[1]*28+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)};
stick.onlostpointercapture=()=>{joy=[0,0];stick.firstChild.style.transform=''};
let grab;
$('world').onpointerdown=e=>{grab={x:e.clientX,y:e.clientY,a:state.angle};$('world').setPointerCapture(e.pointerId)};
$('world').onpointermove=e=>{if(grab&&state.project)state.angle=grab.a+(grab.x-e.clientX)*.009};
$('world').onpointerup=e=>{if(grab&&Math.hypot(grab.x-e.clientX,grab.y-e.clientY)<9)movingTo=state.ground?.(e.clientX,e.clientY)||{x:(e.clientX-innerWidth/2)/scale,z:(e.clientY-innerHeight*.49)/scale};grab=null};
$('world').onpointercancel=()=>grab=null;
let scale;const flat=$('flat'),c=flat.getContext('2d');
const terrain=document.createElement('canvas'),brush=terrain.getContext('2d');
function drawTerrain(w,h){
 terrain.width=w;terrain.height=h;
 const b=brush;
 const sea=b.createLinearGradient(0,0,w*.6,h);
 sea.addColorStop(0,'#72dfff');sea.addColorStop(1,'#0eb8c6');
 b.fillStyle=sea;b.fillRect(0,0,w,h);
 b.translate(w/2,h*.49);b.scale(scale,scale);
 function disc(x,y,r,fill){b.fillStyle=fill;b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.fill()}
 for(let i=0;i<270;i++){
  b.fillStyle='#ffffff48';b.fillRect(Math.sin(i*79)*w/scale/2,Math.sin(i*37)*h/scale/2,.22+i%4*.22,.07)
 }
 disc(0,.25,10.65,'#8effee');disc(0,.28,10.32,'#ea994d');disc(0,0,10.28,'#ffe199');
 disc(0,-.1,9.62,'#61b54a');disc(0,-.35,9.4,'#a3e758');
 for(let i=0;i<200;i++){
  const r=9*Math.sqrt(i/200);disc(Math.cos(i*81)*r,Math.sin(i*81)*r,.065+i%4*.036,i%3?'#84d14b':'#d9fb83')
 }
 b.lineCap='round';
 for(const side of [-1,1]){
  b.beginPath();b.moveTo(3*side,7);b.lineTo(3*side,.8);b.lineTo(0,-5);
  b.strokeStyle='#ca9745';b.lineWidth=2;b.stroke();b.lineWidth=1.7;b.strokeStyle='#ffdb90';b.stroke();
  b.setLineDash([.15,.65]);b.lineWidth=.12;b.strokeStyle='#d28537';b.stroke();b.setLineDash([])
 }
 for(let i=0;i<42;i++){
  const a=i*Math.PI/21,x=Math.cos(a)*8.8,y=Math.sin(a)*8.8;
  if(y>0&&Math.abs(x)<4.65)continue;
  b.save();b.translate(x,y);disc(.1,.4,1,'#228348');disc(0,0,1,'#00aa64');
  b.rotate(a);for(let j=0;j<7;j++){
   b.rotate(.898);b.fillStyle=j%2?'#7ae552':'#32cf57';b.beginPath();b.ellipse(.52,0,.69,.26,0,0,Math.PI*2);b.fill()
  }
  disc(0,0,.22,i%2?'#ffd04f':'#ff6878');b.restore()
 }
 b.fillStyle='#194e83';b.fillRect(-1.7,-7.2,3.4,2.8);b.fillStyle='#fff';b.fillRect(-1.51,-7.2,3.02,2.6);
 b.fillStyle='#2380ec';b.beginPath();b.moveTo(-2,-6.4);b.lineTo(0,-8.4);b.lineTo(2,-6.4);b.fill();
 disc(0,-7.2,.39,'#ffe078')
}
function diagram(){
 const w=innerWidth,h=innerHeight;scale=Math.min(w/22,h/26);
 if(flat.width!==w||flat.height!==h||!terrain.ready){flat.width=w;flat.height=h;drawTerrain(w,h);terrain.ready=true}
 c.drawImage(terrain,0,0);c.save();c.translate(w/2,h*.49);c.scale(scale,scale);
 const oval=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()};
 c.textAlign='center';c.font='900 .79px Nunito, sans-serif';
 function token(o,t,col,r=1.04){oval(o.x,o.z+.09,r+.13,'#14406a');oval(o.x,o.z,r,col);c.fillStyle='#0f2947';c.fillText(t,o.x,o.z+.25,1.95)}
 c.fillStyle='#143166';c.fillText(state.shield?'Safe':'Lab',0,-5.25);
 if(state.shield)oval(0,-5.7,2.35,'#34eaff88');
 s.built.forEach((j,i)=>{
  const p=pads[j],img=towerArt?.[i],name=['Mist','Zap','Wall'][i]+(kit.levels[i]+1);
  if(img?.naturalWidth){
   c.drawImage(img,p.x-1.15,p.z-1.85,2.3,2.53);
   c.fillStyle='#153264';c.fillRect(p.x-1.14,p.z+.46,2.28,.83);
   c.fillStyle='white';c.fillText(name,p.x,p.z+1.15,2.06);
  }else token(p,name,['#addcf7','#f8b6ff','#99ffdc'][i]);
 });
 if(battle){c.beginPath();c.arc(hero.x,hero.z,kit.range,0,Math.PI*2);c.strokeStyle='#ffffffcc';c.lineWidth=.1;c.stroke()}
 for(const m of state.mobs){
  c.save();c.translate(m.x,m.z);if(m.boss)c.scale(1.45,1.45);
  oval(0,0,.96,'#19345e');oval(0,-.04,.84,m.boss?'#b7f931':'#ff86bf');
  oval(-.32,-.17,.12,'#19345e');oval(.32,-.17,.12,'#19345e');
  oval(-.03,.15,.085,'#19345e');c.fillStyle='#19345e';c.font='900 .42px Nunito, sans-serif';c.fillText(m.boss?'KING':'SLIME',0,.62);
  c.fillRect(-1,-1.44,2,.27);c.fillStyle='#ffde48';c.fillRect(-1,-1.44,2*m.hp/m.max,.27);c.restore()
 }
 for(const f of state.fx){
  const k=f.t/.36;
  if(f.toX!==undefined)oval(f.toX+(f.x-f.toX)*k,f.toZ+(f.z-f.toZ)*k,.34,'#265afa');
  else oval(f.x,f.z,f.t*1.5,'#ffdb36')
 }
 if(petIcon?.naturalWidth){
  const size=1.85+.17*pet.lv;
  c.drawImage(petIcon,friend.x-size/2,friend.z-size+.45,size,size);
 }
 if(fighter?.naturalWidth){
  oval(hero.x,hero.z+.42,.96,'#ffffffaa');
  c.drawImage(fighter,hero.x-1.37,hero.z-2.1-hero.y,2.74,3.01);
 }else token(hero,'You','#ffe355');
 c.restore()
}
let last=0;
function tick(t){
 requestAnimationFrame(tick);if(t-last<1000/(state.low?24:50))return;
 const dt=Math.min(.1,(t-last)/1000);last=t;
 if(modal.open&&state.drawn)return;
 state.drawn=modal.open;
 if(!modal.open){
  state.time+=dt;move(dt);if(battle&&!modal.open)defend(dt);
  state.fx=state.fx.filter(f=>(f.t-=dt)>0);
  for(const [id,v] of [['pulse',pulse],['guard',charge]]){
   const btn=$(id);btn.disabled=!battle||v>0;
   const text=v>0&&battle?Math.ceil(v)+'s':id==='pulse'?'Pulse':'Shield';
   if(btn.lastChild.textContent!==text)btn.lastChild.textContent=text
  }
 }
 friend.x=hero.x+(hero.x>6?-1.8:1.8);friend.z=hero.z+.4;
 state.petGlow=battle&&(power.guard>0||power.mist>0||flash>0);
 $('game').classList.toggle('petGlow',state.petGlow);
 if(state.render)state.render();else diagram();
 for(const pin of $('tags').children){
  const p=pads[pin.dataset.pad],pt=state.project?state.project(p):[innerWidth/2+p.x*scale,innerHeight*.49+p.z*scale];
  pin.style.left=pt[0]+'px';pin.style.top=pt[1]+'px'
 }
}
hud();requestAnimationFrame(tick);
if(drill)lab(+review);else if(s.won)win();
})();
