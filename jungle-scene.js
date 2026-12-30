import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
const S=window.Jungle,W=document.getElementById('world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.1,130);
const gl=new T.WebGLRenderer({antialias:true}),canvas=gl.domElement;
scene.background=new T.Color(0x81e3ff);scene.fog=new T.Fog(0x98ebfa,33,68);
const sky=new T.HemisphereLight(0xfffdf5,0xccddff,1.75),sun=new T.DirectionalLight(0xffedd5,2.15);
sun.position.set(-8,17,6);scene.add(sky,sun);
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
const geos={},mats={};
function shape(g,type,col,x,y,z,w,h=w,d=w){
 const geo=geos[type]??=({cube:()=>new T.BoxGeometry(),ball:()=>new T.SphereGeometry(.5,14,10),gem:()=>new T.OctahedronGeometry(.5),rock:()=>new T.DodecahedronGeometry(.5),ring:()=>new T.TorusGeometry(.48,.035,6,28),leaf:()=>new T.SphereGeometry(.5,7,5),cone:()=>new T.ConeGeometry(.5,1,8),pot:()=>new T.CylinderGeometry(.5,.36,1,10),tube:()=>new T.CylinderGeometry(.5,.5,1,16)})[type]();
 const mat=mats[col]??=col==='shade'?new T.MeshBasicMaterial({color:0x114546,transparent:true,opacity:.23,depthWrite:false}):new T.MeshLambertMaterial({color:col,flatShading:type==='rock'||type==='leaf'});
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
const shadow=(g,x,z,w,d)=>shape(g,'tube','shade',x,.065,z,w,.014,d);
const ring=(g,x,y,z,w,col)=>{const a=shape(g,'ring',col,x,y,z,w,w,w);a.rotation.x=Math.PI/2;return a};
const env=group(scene),white=0xfffae6,navy=0x153454,cyan=0x53e5f6,gold=0xffaa17,teal=0x04796f;
let seed=542;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
shape(env,'tube',0x23c3df,0,-1.25,0,117,.4);
shape(env,'pot',0xc77d43,0,-1.23,0,23,1.9,23);shape(env,'tube',0xffd770,0,-.4,0,22.7,.45);shape(env,'tube',0x80d650,0,-.13,0,21.8,.25);
for(let i=0;i<95;i++){
 const a=i*2.4,r=12+rand()*16;
 shape(env,'ball',0x89f8f7,Math.cos(a)*r,-1,Math.sin(a)*r,rand()*2+.4,.11,.2)
}
function palm(x,z,h){
 const g=group(env,x,0,z);g.rotation.y=rand()*6;
 shadow(g,0,0,2.5,2);
 for(let j=0;j<6;j++)shape(g,'pot',j%2?0x9e582c:0xb86935,.024*j*j,h*(j+.5)/6,0,.41-j*.023,h/5,.4).rotation.z=-.065*j;
 for(let j=0;j<9;j++){
  const leaf=group(g,.74,h,0);leaf.rotation.y=j*2.4;
  shape(leaf,'leaf',[0x138e52,0x6dcc23,0x00af7e][j%3],.93,.15,0,2.55,.36,.94).rotation.z=.2+(j%3)*.16;
  shape(leaf,'leaf',0x20a754,2,.12+(j%3)*.2,0,1.12,.21,.71).rotation.z=-.7
 }
 for(let j=0;j<3;j++)shape(g,'ball',gold,.4+j*.32,h-.33,.18,.41)
}
for(let i=0;i<34;i++){
 const a=i*2.4,r=16+rand()*15;
 const h=2+rand()*9,x=r*Math.cos(a),z=r*Math.sin(a);
 shape(env,'rock',0x358999,x,h*.2-2,z,6,h*1.5,6);shape(env,'rock',0x26bb83,x,h*.7-2,z,6,h*.53,6)
}
for(let i=0;i<60;i++){
 const a=6.283*i/60,x=Math.sin(a)*9.4,z=Math.cos(a)*9.4;
 if(Math.abs(x)<4)continue;
 if(i%4===0&&z<5)palm(x,z,3+rand()*2);
 shape(env,'rock',i%2?0x509b72:0x047b67,x,.25,z,2.5,1+rand()*2,2.5);
 for(let j=0;j<6;j++)shape(env,'leaf',j%2?0x21aa77:0x7cdb24,x*.88,.44,z*.88,.44,1+rand(),.58).rotation.z=j-3;
 shape(env,'rock',[0xff6470,0xffab16,0xf25799][i%3],x*.84,.8,z*.84,.48)
}
for(let i=0;i<85;i++){
 const x=(rand()-.5)*17,z=rand()*14-7;
 if(Math.abs(x)<4.4)continue;
 for(let j=0;j<3;j++)shape(env,'cone',0x55ba36,x+j*.15,.11,z,.16,.36,.13).rotation.z=.45-j*.4;
 if(i%3===0)shape(env,'ball',white,x,.3,z,.24)
}
for(let k of [-1,1]){
 for(let i=0;i<32;i++){
  const z=-5+i*.41,x=k*Math.min(3,Math.max(0,(z+4.7)*.55));
  shape(env,'tube',0xffcf77,x,.005,z,1.95,.025);
  if(i%2===0)shape(env,'rock',0xffde93,x+rand()*.42-.21,.025,z,.95,.04,.5)
 }
}
const lab=group(env,0,0,-6.4);
shadow(lab,0,0,6,4);
shape(lab,'tube',navy,0,.33,0,5,.65,3.8);
shape(lab,'tube',white,0,1.56,0,4.65,2.2,3.5);
shape(lab,'tube',teal,0,2,0,4.75,.88,3.61);
shape(lab,'tube',cyan,0,2,0,4.8,.55,3.69);
shape(lab,'tube',navy,0,2.68,0,5.2,.22,4.22);
shape(lab,'ball',0x0f8bdd,0,2.66,0,4.94,3.4,4.1);
shape(lab,'tube',gold,0,2.91,0,5,.19,4.14);
shape(lab,'cube',navy,0,1.22,1.78,1.5,2.4,.36);
shape(lab,'cube',0x46dde4,0,1.12,1.99,1.18,1.99,.12);
shape(lab,'cube',white,0,1.07,2.08,.065,2,.1);
for(let k of [-1,1]){shape(lab,'tube',white,k*1.97,2,0,.5,4);shape(lab,'pot',gold,k*1.97,4,0,.67,.36)}
shape(lab,'tube',white,0,4.35,0,.62,1.05);shape(lab,'tube',gold,0,4.9,0,.92,.25);
shape(lab,'ball',teal,0,2.95,2.01,1.15,1.15,.26);
for(const a of [0,1.57])shape(lab,'cube',white,0,2.95,2.17,.21,.73,.08).rotation.z=a;
for(const p of S.pads){
 shape(env,'tube',navy,p.x,.1,p.z,2.65,.2);shape(env,'tube',0x4299aa,p.x,.23,p.z,2.4,.13);ring(env,p.x,.34,p.z,2.24,gold)
}
// Batch the static jungle by geometry and material.
env.updateMatrixWorld(true);
const batches=new Map();
env.traverse(o=>{if(!o.isMesh)return;const id=o.material.id+'-'+o.geometry.id;if(!batches.has(id))batches.set(id,[]);batches.get(id).push(o)});
for(const items of batches.values()){
 const m=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);
 items.forEach((o,j)=>m.setMatrixAt(j,o.matrixWorld));scene.add(m)
}
scene.remove(env);
const [lens,coat,shoes]=S.kit.colors;
const player=group(scene),body=group(player),boots=[],arms=[];
const skin=0xffb07b,hair=0x752e24;
shadow(player,0,0,1.45,.91);
shape(body,'pot',coat,0,.83,0,.77,.82,.59);
shape(body,'cube',teal,0,.96,.28,.24,.5,.11);
shape(body,'cube',0xd3721d,0,.91,-.32,.62,.69,.35);
shape(body,'ball',skin,0,1.65,0,1.2,1.12,1.06);
shape(body,'ball',hair,0,1.88,-.15,1.35,1.12,1.17);
for(let i=0;i<6;i++)shape(body,'ball',i%2?0xae4121:0x963422,Math.sin(i*1.04)*.46,2.16+rand()*.13,Math.cos(i*1.04)*.24,.57,.47,.61);
shape(body,'ball',hair,0,1.87,-.7,.78,.76,.71);
shape(body,'ball',0x962931,0,1.43,.498,.18,.083,.063);
for(const k of [-1,1]){
 const boot=group(body,.21*k,.5,0);boots.push(boot);shape(boot,'cube',navy,0,-.2,0,.26,.46,.28);shape(boot,'ball',shoes,0,-.34,.05,.37,.35,.52);
 const arm=group(body,.46*k,1,0);arms.push(arm);shape(arm,'tube',coat,0,-.16,0,.26,.44,.28);shape(arm,'ball',teal,0,-.4,0,.33,.34,.34);
 shape(body,'ball',lens,.284*k,1.72,.435,.63,.55,.3);
 shape(body,'ball',navy,.284*k,1.72,.51,.535,.49,.29);
 shape(body,'ball',white,.284*k,1.72,.61,.412,.36,.16);
 shape(body,'ball',navy,.284*k,1.72,.69,.144,.25,.06)
}
const pip=group(scene);
shape(pip,'ball',gold,0,0,0,.83,.84,.69);shape(pip,'ball',navy,0,0,.23,.78,.55,.33);
for(let k of [-1,1]){shape(pip,'ball',cyan,k*.14,0,.39,.096,.2,.08);shape(pip,'leaf',white,k*.48,.08,0,.41,.4,.22)}
shape(pip,'tube',teal,0,.5,0,.05,.4);shape(pip,'gem',0xff5f78,0,.71,0,.26);
let companion;
if(S.pet){
 const texture=new T.TextureLoader().load(S.pet.src,()=>{pip.visible=false;companion.visible=true});
 texture.colorSpace=T.SRGBColorSpace;
 companion=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 const size=1.7+S.pet.lv*.18;
 companion.scale.set(size,size,1);companion.visible=false;scene.add(companion)
}
function slime(boss){
 const g=group(scene),b=group(g);shadow(g,0,0,1.51,1.21);const color=boss?0x9250df:0xf75993;
 shape(b,'ball',color,0,.69,0,1.52,1.57,1.45);
 shape(b,'ball',color,0,.37,0,1.77,.75,1.47);
 for(let k of [-1,1]){
  shape(b,'ball',white,.28*k,.84,-.65,.44,.52,.22);
  shape(b,'ball',navy,.28*k,.81,-.76,.24,.31,.08);
  shape(b,'ball',white,.24*k,.88,-.80,.081);
  shape(b,'ball',0xff9f9d,.42*k,.56,-.63,.24,.13,.1)
 }
 shape(b,'ball',navy,0,.51,-.70,.24,.12,.1);
 if(boss){shape(b,'pot',gold,0,1.47,0,1.21,.41);for(let i=0;i<6;i++)shape(b,'cone',gold,.47*Math.sin(i*1.05),1.79,.47*Math.cos(i*1.05),.44,.58)}
 else shape(b,'leaf',0x48a748,.21,1.54,0,.64,.25,.34).rotation.z=.6;
 const bar=shape(g,'cube',0x12304d,0,boss?2.4:1.97,0,1.6,.14,.13);
 const hp=shape(g,'cube',0xffed59,0,bar.position.y+.02,.02,1.6,.16,.14);
 g.scale.setScalar(boss?1.55:1);
 return {g,b,bar,hp,boss}
}
const enemies=Array.from({length:7},(_,i)=>slime(i===6));
const towers=[cyan,gold,0xb68dff].map((color,i)=>{
 const g=group(scene);shape(g,'pot',white,0,.95,0,1.08,1.33);
 for(let h of [.5,1.43,1.68])shape(g,'tube',navy,0,h,0,1.21,.14);
 const gem=shape(g,'gem',color,0,2.31,0,.94,1.49,.94);
 for(let j=0;j<=i;j++)ring(g,0,1.88+j*.36,0,1.58,color);
 for(let j=0;j<S.kit.levels[i];j++)ring(g,0,.79+j*.28,0,1.17,gold);
 return {g,gem}
});
const reach=ring(scene,0,.085,0,S.kit.range/.48,white);
 reach.material=new T.MeshBasicMaterial({color:0xfffbc3,transparent:true,opacity:.72,depthWrite:false});
 reach.geometry=new T.TorusGeometry(.48,.0035,5,64);
 const dome=shape(scene,'ball',cyan,0,1,-6,7.3,7,7.3);dome.material=new T.MeshBasicMaterial({color:cyan,transparent:true,opacity:.24,depthWrite:false});
const rays=Array.from({length:12},()=>shape(scene,'ball',gold,0,0,0,.54));
const sparks=Array.from({length:30},(_,i)=>shape(scene,'gem',i%2?0xffd338:0xaffffe,rand()*16-8,rand()*6,rand()*14-7,.15,.27,.15));
const v=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0),caster=new T.Raycaster();
S.ground=(x,y)=>{caster.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam);return caster.ray.intersectPlane(plane,new T.Vector3())};
S.project=p=>{v.set(p.x,.72,p.z).project(cam);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]};
S.resize=()=>{S.drawn=false;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setPixelRatio(Math.min(devicePixelRatio,S.low?1:1.6));gl.setSize(innerWidth,innerHeight,false)};
S.resize();window.addEventListener('resize',S.resize);
function render(){
 const h=S.hero,t=S.reduce?0:S.time,phase=Math.sin(11*t),ratio=Math.max(1,.85/cam.aspect);
 const x=h.x*.18,z=h.z*.15;
 cam.position.set(x+Math.sin(S.angle)*16*ratio,15*ratio,z+Math.cos(S.angle)*16*ratio);cam.lookAt(x,0,z);cam.updateMatrixWorld();
 player.position.set(h.x,0,h.z);body.position.y=h.y+.035*Math.sin(3*t);body.rotation.y=h.face;
 boots.forEach((o,j)=>{o.rotation.x=S.walk?(j?1:-1)*phase*.67:0;arms[j].rotation.x=-o.rotation.x;arms[j].rotation.z=(j?1:-1)*(S.won?2.4:.21)});
 pip.position.set(h.x+1.05,1.75+Math.sin(3*t)*.25,h.z-.38);pip.rotation.y=S.angle;
 if(companion)companion.position.set(h.x+1.38*Math.cos(S.angle),1.3+.08*Math.sin(3*t),h.z-1.38*Math.sin(S.angle));
 towers.forEach(({g,gem},i)=>{const p=S.pads[S.built[i]];g.visible=!!p;if(p)g.position.set(p.x,0,p.z);gem.rotation.y=t*2});
 enemies.forEach(o=>o.g.visible=false);
 if(!S.battle&&!S.won&&S.wave<5){
  for(let i=0;i<2;i++){const o=enemies[i];o.g.visible=true;o.g.position.set(i?3:-3,0,5.3);o.b.rotation.y=Math.PI+S.angle;o.b.position.y=.12*Math.sin(t*3+i);o.bar.visible=o.hp.visible=false}
 }
 S.mobs.forEach((m,j)=>{
  const o=enemies[m.boss?6:j];o.g.visible=o.bar.visible=o.hp.visible=true;o.g.position.set(m.x,0,m.z);o.b.rotation.y=Math.PI+S.angle;o.b.position.y=.18*Math.abs(Math.sin(5*t+j));o.b.scale.y=1+.09*Math.sin(t*10+j);o.hp.scale.x=1.6*m.hp/m.max;o.hp.rotation.y=o.bar.rotation.y=S.angle
 });
 reach.visible=S.battle;reach.position.set(h.x,.085,h.z);
 dome.visible=S.shield>0;
 rays.forEach((a,j)=>{const f=S.fx[j];a.visible=!!f;if(!f)return;const q=f.t/.36;a.position.set(f.toX===undefined?f.x:f.toX+(f.x-f.toX)*q,1.4,f.toZ===undefined?f.z:f.toZ+(f.z-f.toZ)*q);a.scale.setScalar(f.toX===undefined?f.t*2:.49)});
 sparks.forEach((o,i)=>{o.visible=!S.low;o.position.y=(t*(S.won?2:.44)+i*.83)%6;o.rotation.y=t});
 gl.render(scene,cam)
}
render();S.render=render;W.append(canvas);document.getElementById('flat').hidden=true;
canvas.addEventListener('webglcontextlost',()=>{S.render=S.ground=S.project=null;S.angle=0;canvas.hidden=true;document.getElementById('flat').hidden=false})
}).catch(()=>{});
