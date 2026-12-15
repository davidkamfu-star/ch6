(()=>{
const $=id=>document.getElementById(id),key='cf-lagoon-1',read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}},s={x:0,z:3,...read(key)},lab=read('chemmaster-world-v1:changing-copper').finished;
let timer,paint=()=>{},canvas,flat=false;
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
let moving=0;
const points=()=>20*!!s.sample+50*!!lab+30*!!s.done;
function panel(title,html){$('prefs').hidden=true;$('inside').innerHTML='<h2>'+title+'</h2>'+html;$('sheet').showModal()}
$('sheet').append($('prefs'));$('close').onclick=()=>$('sheet').close();
$('config').onclick=()=>{panel('Settings','');$('prefs').hidden=false};
$('quiet').checked=s.quiet??matchMedia('(prefers-reduced-motion: reduce)').matches;$('sound').checked=!!s.sound;$('coat').value=s.coat||'2557af';
for(let id of ['quiet','sound','coat'])$(id).onchange=()=>{s[id]=id==='coat'?$(id).value:$(id).checked;save();paint()};
function chime(){if(!s.sound)return;try{let c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);g.gain.value=.035;o.frequency.value=620;o.frequency.linearRampToValueAtTime(940,c.currentTime+.18);o.start();o.stop(c.currentTime+.25);o.onended=()=>c.close()}catch{}}
$('atlas').onclick=()=>panel('Island map','<svg style="position:static;height:auto" viewBox="0 0 600 300">'+document.querySelector('#view svg').innerHTML.replace('id="dot"','')+'</svg><a href="jungle.html">Acid Jungle · Defend the lab →</a><a href="regions.html">Explore all 12 islands →</a><a href="crystal.html">Crystal Mountain · Recover salt →</a><a href="world-map.html">All investigations →</a><a href="index.html#topics">12 topic practice routes →</a>');
$('profile').onclick=$('rewards').onclick=()=>panel('Scout record','<p>'+points()+' / 100 mission XP</p><p>'+(s.sample?'✓':'○')+' Sample collected · 20 XP</p><p>'+(lab?'✓':'○')+' Copper case closed · 50 XP</p><p>'+(s.done?'✓':'○')+' Lagoon Detective · 30 XP</p><p>'+(s.done?'Gold field goggles unlocked.':'Solve the scanner challenge to unlock gold goggles.')+'</p><a href="crystal.html">Crystal Mountain · '+(read('cf-crystal-v1').step===6?'Crystal Keeper earned':'Start or resume')+'</a><a href="mistakes.html#progressMonitor">Training centre →</a>');
$('pack').onclick=()=>panel('Field bag','<p>'+$('bag').textContent+'</p><p>'+(lab?'Evidence: light blue solid → deep blue solution.':'Collect the sealed sample and use the ammonia dropper in the lab.')+'</p><a href="ligand-exchange.html">Copper field guide →</a>');
$('tip').onclick=()=>panel('Pip’s hint',!s.sample?'Look for the gold crystal. Tap it to walk there.':!lab?'Head to the lab. Compare a little and excess ammonia.':'A filter traps solid particles. Does the final sample still contain a solid?');
$('samplePin').onclick=()=>$('walk').click();$('labPin').onclick=()=>{if(!s.sample){$('status').textContent='Collect the gold sample first.';return}if(!$('enter').hidden)$('enter').click();else $('walk').click()};
function update(){
 $('level').textContent='Lv '+(1+Math.floor(points()/50));$('xp').value=points();$('rewards').textContent='◆ '+Number(!!s.sample)+' · '+points()+' XP';$('samplePin').hidden=!!s.sample;
 const near=Math.hypot(s.x+4,s.z)<1.2,at=Math.hypot(s.x-3,s.z+2)<1.4;
 $('dot').setAttribute('cx',300+s.x*45);$('dot').setAttribute('cy',150+s.z*30);
 $('status').textContent=s.done?'Lagoon restored! Your field badge is saved.':!s.sample?near?'You found the sealed sample. Collect it for the lab.':'Find the gold marker by the lagoon. Pip thinks the sample is melted sky.':!at?'Sample secured. Head to the red-roofed laboratory.':lab?'Lab evidence ready. Solve the scanner challenge below.':'Inside the lab, predict, test both additions and close the case.';
 $('walk').textContent=s.sample?'Walk to lab':'Walk to sample';if(near&&!s.sample)$('walk').textContent='Collect sample';
 $('walk').hidden=at&&s.sample;$('enter').hidden=!(at&&s.sample);$('boss').hidden=!(s.sample&&lab&&at&&!s.done);$('bag').textContent='Field bag · '+(s.sample?'1 sealed sample':'Empty');$('badge').textContent=s.done?'★ Lagoon Detective · '+(s.first?'Solved first try':'Solved after feedback')+' · Cu²⁺ remains in the soluble complex.':'';
 save();paint()
}
function move(x,z){moving=performance.now()+260;clearInterval(timer);let a=s.x+x,b=s.z+z;if((a/5.6)**2+(b/3.8)**2<=1){s.x=a;s.z=b}update()}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(...b.dataset.dir.split(',').map(Number)));
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;let d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key];if(d){e.preventDefault();move(...d.map(v=>v*(e.shiftKey?1:.5)))}});
$('walk').onclick=()=>{clearInterval(timer);if(!s.sample&&Math.hypot(s.x+4,s.z)<1.2){s.sample=true;chime();update();return}let x=s.sample?3:-4,z=s.sample?-2:0;timer=setInterval(()=>{let dx=x-s.x,dz=z-s.z,r=Math.hypot(dx,dz);if(r<.17){clearInterval(timer);s.x=x;s.z=z;update()}else{moving=performance.now()+100;s.x+=.16*dx/r;s.z+=.16*dz/r;paint();$('dot').setAttribute('cx',300+s.x*45);$('dot').setAttribute('cy',150+s.z*30)}},25)};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{if(s.done||$('boss').hidden)return;let i=+b.dataset.pick;s.first??=i===1;if(i===1){s.done=true;chime()}else $('reply').textContent=i===0?'A filter retains undissolved solid. What happened to the precipitate in excess ammonia?':'Copper metal is reddish brown. Ligand exchange leaves copper in oxidation state +2.';update();if(s.done)window.ChemistryTools?.logSession({type:'game',key,topic:'Patterns in the Chemical World',label:'Lagoon Detective · filtration',score:s.first?1:0,total:1})});
function mode(){if(canvas)canvas.hidden=flat;document.querySelector('#view svg').style.visibility=canvas&&!flat?'hidden':'visible';$('map').textContent=flat?'3D island':'2D map';$('map').disabled=!canvas;$('orbit').disabled=$('zoom').disabled=flat||!canvas}
$('map').onclick=()=>{flat=!flat;mode();paint()};mode();update();if(window!==window.top&&!s.sample&&s.x===0&&s.z===3)$('walk').textContent='Start adventure';if(!$('boss').hidden){$('view').before($('boss'),$('badge'));window.scrollTo(0,0)}
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
const scene=new T.Scene(),cam=new T.OrthographicCamera(),renderer=new T.WebGLRenderer({antialias:true,alpha:true});canvas=renderer.domElement;renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('view').append(canvas);scene.add(new T.HemisphereLight(0xfffceb,0x9ccbbc,2.1));const sun=new T.DirectionalLight(0xffedc0,2.3);sun.position.set(-5,9,6);scene.add(sun);
function shape(g,c,x,y,z,parent=scene){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m}
function ball(c,x,y,z,w,h,d,p){let m=shape(new T.SphereGeometry(1,16,12),c,x,y,z,p);m.scale.set(w,h,d);return m}
function block(c,x,y,z,w,h,d,p){return shape(new T.BoxGeometry(w,h,d),c,x,y,z,p)}
for(let [r,y,c] of [[6.4,-.19,0xffdc89],[5.95,.02,0x91d560]])shape(new T.CylinderGeometry(r,r+.16,.27,48),c,0,y,0).scale.z=.71;
for(let i=0;i<=14;i++){let f=i/14;ball(0xffe5a4,-4+7*f,.16,-2*f+2*Math.sin(f*Math.PI),.34,.03,.34)}
for(let [x,z] of [[-3,-2],[-1,-3],[1,-3],[4,1],[-3,2],[2,2.7],[-4.7,-1.3]]){block(0x996a44,x,.55,z,.18,.9,.18);for(let i=0;i<2;i++)shape(new T.ConeGeometry(.7-i*.19,1.2,9),i?0x48b96b:0x138767,x,1.2+i*.5,z)}
block(0xfff3d4,3,.83,-2,2,1.4,1.65);shape(new T.ConeGeometry(1.72,1.02,4),0xf05b45,3,2,-2).rotation.y=Math.PI/4;block(0x245972,3,.68,-1.15,.62,1.08,.1);for(let x of [2.3,3.7])block(0x6fd8f2,x,1,-1.14,.37,.5,.1);
const gem=shape(new T.OctahedronGeometry(.49),0xffb300,-4,1,0),hero=new T.Group();scene.add(hero);const coat=ball(0x2557af,0,.53,0,.34,.42,.29,hero);ball(0xffc88a,0,1.04,0,.45,.41,.43,hero);ball(0xffa928,0,1.35,0,.54,.18,.52,hero);for(let x of [-.16,.16]){ball(0x163449,x,1.06,.397,.044,.065,.05,hero);ball(0x244254,x,.23,.07,.14,.1,.2,hero)}
const feet=hero.children.filter(o=>o.position.y===.23);
block(0xff8844,0,.64,-.29,.49,.56,.25,hero);
const goggles=[];for(let x of [-.17,.17])goggles.push(shape(new T.TorusGeometry(.145,.025,6,20),0xffbd18,x,1.06,.413,hero));
ball(0xffbc40,0,1.29,.32,.49,.045,.32,hero);
const falls=[];for(let i=-2;i<=2;i++)falls.push(block(i%2?0x63daef:0xc0faff,-1.5+i*.14,-.55,4.12,.15,1.65,.2));
for(let k=0;k<15;k++){let a=k*2.399;ball(0x997c69,5.2*Math.cos(a),-.38,3.65*Math.sin(a),.86,.52,.63)}
ball(0x35bed8,-3.88,.168,0,1.49,.055,1.25);
for(let i=0;i<9;i++)block(0xd6924d,-3.95+i*.2,.27,0,.18,.09,.63);
for(let x of [-1,1])block(0xffc752,3+x*.92,1.1,-1.09,.12,1.4,.16);
const bubble=new T.Group();scene.add(bubble);bubble.position.set(3,2.92,-2);ball(0xf06753,0,0,0,.18,.18,.18,bubble);for(let x of [-1,1]){ball(0xffffff,x*.35,-.24,0,.13,.13,.13,bubble);block(0xdafaff,x*.18,-.12,0,.37,.055,.055,bubble).rotation.z=-x*.6}
function pin(id,x,y,z){const p=new T.Vector3(x,y,z).project(cam);$(id).style.left=Math.min(82,Math.max(18,50+p.x*50))+'%';$(id).style.top=Math.max(13,50-p.y*50)+'%'}
paint=()=>{let now=performance.now(),wave=$('quiet').checked?0:Math.sin(now*.004),walk=now<moving&&!$('quiet').checked?Math.sin(now*.025):0;hero.position.set(s.x,.1+Math.abs(walk)*.09+wave*.025,s.z);feet.forEach((m,i)=>m.position.z=.07+walk*(i ? .16 : -.16));coat.material.color.setHex(parseInt(s.coat||'2557af',16));goggles.forEach(g=>g.visible=!!s.done);bubble.rotation.y=wave;falls.forEach((m,i)=>m.scale.y=1+.09*wave*(i%2?1:-1));gem.visible=!s.sample;let a=+$('orbit').value*Math.PI/180;cam.position.set(12*Math.sin(a),15,12*Math.cos(a));cam.lookAt(0,0,0);cam.zoom=+$('zoom').value/100;cam.updateProjectionMatrix();renderer.render(scene,cam);if(!flat){pin("samplePin",-4,1.65,0);pin("labPin",3,3.3,-2)}};
function resize(){let w=$('view').clientWidth,h=$('view').clientHeight,r=w/h,v=Math.max(5.2,7/r);Object.assign(cam,{left:-v*r,right:v*r,top:v,bottom:-v});renderer.setSize(w,h,false);paint()}
$('zoom').oninput=$('orbit').oninput=paint;window.addEventListener('resize',resize);resize();mode();
let last=0;function loop(t){if(!flat&&!document.hidden&&!$('quiet').checked&&t-last>33){last=t;gem.rotation.y=t*.002;gem.position.y=1+.12*Math.sin(t*.004);paint()}requestAnimationFrame(loop)}requestAnimationFrame(loop)
}).catch(()=>{flat=true;canvas?.remove();canvas=null;mode();$('map').textContent='2D map active'})
})();