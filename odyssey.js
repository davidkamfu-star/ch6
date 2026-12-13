(()=>{
const $=id=>document.getElementById(id),key='cf-lagoon-1',read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}},s={x:0,z:3,...read(key)},lab=read('chemmaster-world-v1:changing-copper').finished;
let timer,paint=()=>{},canvas,flat=false;
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function update(){
 const near=Math.hypot(s.x+4,s.z)<1.2,at=Math.hypot(s.x-3,s.z+2)<1.4;
 $('dot').setAttribute('cx',300+s.x*45);$('dot').setAttribute('cy',150+s.z*30);
 $('status').textContent=s.done?'Lagoon restored! Your field badge is saved.':!s.sample?near?'You found the sealed sample. Collect it for the lab.':'Find the gold marker by the lagoon. Pip thinks the sample is melted sky.':!at?'Sample secured. Head to the red-roofed laboratory.':lab?'Lab evidence ready. Solve the scanner challenge below.':'Inside the lab, predict, test both additions and close the case.';
 $('walk').textContent=s.sample?'Walk to lab':'Walk to sample';if(near&&!s.sample)$('walk').textContent='Collect sample';
 $('walk').hidden=at&&s.sample;$('enter').hidden=!(at&&s.sample);$('boss').hidden=!(s.sample&&lab&&at&&!s.done);$('bag').textContent='Field bag · '+(s.sample?'1 sealed sample':'Empty');$('badge').textContent=s.done?'★ Lagoon Detective · '+(s.first?'Solved first try':'Solved after feedback')+' · Cu²⁺ remains in the soluble complex.':'';
 save();paint()
}
function move(x,z){clearInterval(timer);let a=s.x+x,b=s.z+z;if((a/5.6)**2+(b/3.8)**2<=1){s.x=a;s.z=b}update()}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(...b.dataset.dir.split(',').map(Number)));
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;let d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key];if(d){e.preventDefault();move(...d)}});
$('walk').onclick=()=>{clearInterval(timer);if(!s.sample&&Math.hypot(s.x+4,s.z)<1.2){s.sample=true;update();return}let x=s.sample?3:-4,z=s.sample?-2:0;timer=setInterval(()=>{let dx=x-s.x,dz=z-s.z,r=Math.hypot(dx,dz);if(r<.17){clearInterval(timer);s.x=x;s.z=z;update()}else{s.x+=.16*dx/r;s.z+=.16*dz/r;paint();$('dot').setAttribute('cx',300+s.x*45);$('dot').setAttribute('cy',150+s.z*30)}},25)};
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{if(s.done||$('boss').hidden)return;let i=+b.dataset.pick;s.first??=i===1;if(i===1)s.done=true;else $('reply').textContent=i===0?'A filter retains undissolved solid. What happened to the precipitate in excess ammonia?':'Copper metal is reddish brown. Ligand exchange leaves copper in oxidation state +2.';update();if(s.done)window.ChemistryTools?.logSession({type:'game',key,topic:'Patterns in the Chemical World',label:'Lagoon Detective · filtration',score:s.first?1:0,total:1})});
function mode(){if(canvas)canvas.hidden=flat;$('map').textContent=flat?'3D island':'2D map';$('map').disabled=!canvas;$('orbit').disabled=$('zoom').disabled=flat||!canvas}
$('map').onclick=()=>{flat=!flat;mode();paint()};mode();update();if(!$('boss').hidden){$('view').before($('boss'),$('badge'));window.scrollTo(0,0)}
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
const scene=new T.Scene(),cam=new T.OrthographicCamera(),renderer=new T.WebGLRenderer({antialias:true});canvas=renderer.domElement;renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('view').append(canvas);scene.background=new T.Color(0x69d8ed);scene.add(new T.HemisphereLight(0xfffceb,0x9ccbbc,2.1));const sun=new T.DirectionalLight(0xffedc0,2.3);sun.position.set(-5,9,6);scene.add(sun);
function shape(g,c,x,y,z,parent=scene){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m}
function ball(c,x,y,z,w,h,d,p){let m=shape(new T.SphereGeometry(1,16,12),c,x,y,z,p);m.scale.set(w,h,d);return m}
function block(c,x,y,z,w,h,d,p){return shape(new T.BoxGeometry(w,h,d),c,x,y,z,p)}
for(let i=0;i<60;i++)block(0xb6f4f3,Math.sin(i*13)*10,-.25,Math.cos(i*2)*7,.26+i%5*.1,.03,.06);
for(let [r,y,c] of [[6.4,-.19,0xffdc89],[5.95,.02,0x91d560]])shape(new T.CylinderGeometry(r,r+.16,.27,48),c,0,y,0).scale.z=.71;
for(let i=0;i<=14;i++){let f=i/14;ball(0xffe5a4,-4+7*f,.16,-2*f+2*Math.sin(f*Math.PI),.34,.03,.34)}
for(let [x,z] of [[-3,-2],[-1,-3],[1,-3],[4,1],[-3,2],[2,2.7],[-4.7,-1.3]]){block(0x996a44,x,.55,z,.18,.9,.18);for(let i=0;i<2;i++)shape(new T.ConeGeometry(.7-i*.19,1.2,9),i?0x48b96b:0x138767,x,1.2+i*.5,z)}
block(0xfff3d4,3,.83,-2,2,1.4,1.65);shape(new T.ConeGeometry(1.72,1.02,4),0xf05b45,3,2,-2).rotation.y=Math.PI/4;block(0x245972,3,.68,-1.15,.62,1.08,.1);for(let x of [2.3,3.7])block(0x6fd8f2,x,1,-1.14,.37,.5,.1);
const gem=shape(new T.OctahedronGeometry(.49),0xffb300,-4,1,0),hero=new T.Group();scene.add(hero);ball(0x2557af,0,.53,0,.34,.42,.29,hero);ball(0xffc88a,0,1.04,0,.45,.41,.43,hero);ball(0xffa928,0,1.35,0,.54,.18,.52,hero);for(let x of [-.16,.16]){ball(0x163449,x,1.06,.397,.044,.065,.05,hero);ball(0x244254,x,.23,.07,.14,.1,.2,hero)}
paint=()=>{hero.position.set(s.x,0,s.z);gem.visible=!s.sample;let a=+$('orbit').value*Math.PI/180;cam.position.set(12*Math.sin(a),15,12*Math.cos(a));cam.lookAt(0,0,0);cam.zoom=+$('zoom').value/100;cam.updateProjectionMatrix();renderer.render(scene,cam)};
function resize(){let w=$('view').clientWidth,h=$('view').clientHeight,r=w/h,v=Math.max(4.4,7/r);Object.assign(cam,{left:-v*r,right:v*r,top:v,bottom:-v});renderer.setSize(w,h,false);paint()}
$('zoom').oninput=$('orbit').oninput=paint;window.addEventListener('resize',resize);resize();mode();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){function loop(t){if(!flat&&!s.sample){gem.rotation.y=t*.002;gem.position.y=1+.12*Math.sin(t*.004);paint()}if(!s.sample)requestAnimationFrame(loop)}requestAnimationFrame(loop)}
}).catch(()=>{flat=true;canvas?.remove();canvas=null;mode();$('map').textContent='2D map active'})
})();