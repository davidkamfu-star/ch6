(()=>{
const $=id=>document.getElementById(id),key='cf-crystal-v1';
let s={step:0,first:[],errors:[]};try{Object.assign(s,JSON.parse(localStorage.getItem(key))||{})}catch{}
let stage=s.step,paint=()=>{};
const obs=['Dry mixture: sand grains and white sodium chloride crystals.','Sand remains visible in a colourless salt solution.','Sand on the filter paper; clear salt solution in the beaker.','Some water has evaporated. The solution is concentrated.','White salt crystals appear in a little remaining solution.','Isolated sodium chloride crystals, dried on filter paper.','Case closed: the dissolved salt passed through the filter.'];
const cases=[
['Rescue the salt','Pip dropped sand into the salt shipment. Recover dry sodium chloride without taking the sand with it.',['Sieve the similar-sized grains','Add enough water and stir'],1,'A sieve separates by size. These grains are similar in size. Use their different solubilities.'],
['Separate the sand','The salt has disappeared from view. How can you remove the sand without losing the dissolved salt?',['Filter and keep the filtrate','Filter and keep only the residue'],0,'The residue is insoluble sand. Dissolved sodium and chloride ions pass through the filter with the water.'],
['Recover the dissolved solid','The filtrate is clear and dilute. Which action brings it closer to saturation?',['Filter a second time','Evaporate some water gently'],1,'Ordinary filter paper cannot trap dissolved ions. Remove some solvent instead.'],
['Grow the crystals','The solution is concentrated. Sodium chloride solubility changes only slightly with temperature.',['Let more water evaporate slowly until crystals grow','Add more water to promote crystallisation'],0,'More water dilutes the solution. Gentle evaporation brings it to saturation and allows crystals to grow.'],
['Pack the shipment','Some liquid remains around the crystals. How will you collect a dry sample?',['Collect the liquid and discard the solid','Filter off the crystals and blot them dry'],1,'The desired salt is now solid. This time keep the residue, not the filtrate.'],
['Final challenge · the missing mass','Pip started with 8.0 g of salt in the mixture and collected 6.5 g of dry salt. No spills occurred. Where could the remaining salt be?',['Some salt stayed dissolved in the remaining liquid','The salt evaporated along with the water'],0,'Water evaporates under these conditions. The remaining liquid can still contain dissolved sodium chloride.']];
function show(){stage=+$('stage').value;$('count').textContent=stage+' / '+s.step;$('obs').textContent=obs[stage];$('flat').innerHTML='<path d="M0 160L90 42 140 104 205 27 330 161 400 78V250H0" fill="#a594cc"/><path d="M160 78L205 27 250 78 212 62 195 80 182 64" fill="white"/><path d="M104 133V224H296V133" fill="#f6fcff" stroke="#294765" stroke-width="4"/>'+(stage>0&&stage<5?'<rect x="107" y="'+(stage<3?154:193)+'" width="186" height="'+(stage<3?68:29)+'" fill="#83d8ee"/>':'')+(stage===2?'<path d="M120 78H280L205 135V156H195V135Z" stroke="#214564" stroke-width="3" fill="#fff"/>':'')+Array.from({length:22},(_,i)=>'<circle cx="'+((stage===2?165:120)+i%(stage===2?8:11)*(stage===2?10:16))+'" cy="'+(stage===2?96+Math.floor(i/8)*6:211-Math.floor(i/11)*10)+'" r="5" fill="'+(stage<=2&&(stage||i%2)?'#956133':'white')+'" stroke="#487095"/>').join('').replace(/.*/g,x=>stage===3?'':x);paint()}
function render(){
 $('stage').max=s.step;$('stage').value=s.step;show();$('xp').textContent=(s.step===6?100:s.step*15)+' XP';$('actions').replaceChildren();$('feedback').textContent='';
 $('step').textContent=s.step===6?'MOUNTAIN BADGE EARNED':'FIELD TASK '+(s.step+1)+' / 6';
 if(s.step===6){$('title').textContent='Crystal Keeper';$('story').textContent='Pip: “The salt is back. The sand has been reassigned to the beach.”';$('record').textContent=s.first.filter(Boolean).length+'/6 first try. '+(s.errors.length?'Review: '+s.errors.map(i=>cases[i][0]).join(' · '):'All six decisions correct on the first attempt.');return}
 const [title,story,choices,answer,why]=cases[s.step];$('title').textContent=title;$('story').textContent=story;
 choices.forEach((label,i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(stage!==s.step){$('stage').value=s.step;show();$('feedback').textContent='Back at your current stage. Check the sample and choose again.';return}
 let ok=i===answer;s.first[s.step]??=ok;if(ok)s.step++;else if(!s.errors.includes(s.step))s.errors.push(s.step);
 try{localStorage.setItem(key,JSON.stringify(s))}catch{}
 if(!ok){$('feedback').textContent=why;return}
 render();if(s.step===6){$('feedback').textContent='1.5 g was not recovered. Salt can remain in the mother liquor.';let t=window.ChemistryTools;if(t&&!t.progress().history.some(x=>x.key===key))t.logSession({type:'game',key,topic:'Planet Earth',label:'Crystal Keeper · first attempts',score:s.first.filter(Boolean).length,total:6})}
 };$('actions').append(b)})
}
$('stage').oninput=show;$('turn').disabled=true;render();

const turn=$('turn'),mode=$('mode'),view=$('view');
turn.parentNode.hidden=true;
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true}),canvas=renderer.domElement;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3,-3,.1,60),rig=new T.Group();
 cam.position.set(0,5,13);cam.lookAt(0,1.95,0);
 scene.add(rig,new T.HemisphereLight(0xffffff,0xcab3ee,2));
 const sun=new T.DirectionalLight(0xfff7dd,2.1);sun.position.set(4,7,3);scene.add(sun);
 function mesh(parent,geo,color,x,y,z,opacity=1){
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide}));
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const cyl=(r,b,h,n=48)=>new T.CylinderGeometry(r,b,h,n);
 for(let i=-3;i<=3;i++){
  const height=2.5+1.3*Math.cos(i*2+1);
  mesh(scene,cyl(0,2,height,6),i%2?0x8265c8:0x568ed1,i*2,height/2,-4);
  mesh(scene,cyl(0,.72,height*.35,6),0xfffdff,i*2,height*.825,-4)
 }
 mesh(scene,cyl(3.9,3.7,.45),0x675595,0,-.25,0);
 mesh(scene,cyl(3.84,3.84,.08),0xffcc88,0,-.04,0);
 for(let i=0;i<10;i++){
  const gem=mesh(scene,new T.OctahedronGeometry(.44),[0x42d4e1,0xc578ff,0x7067de][i%3],(i%2?1:-1)*(2.35+.24*Math.floor(i/2)),.42,-1+Math.sin(i));
  gem.scale.y=1.3+Math.cos(i)*.8;gem.rotation.z=.4*Math.sin(i)
 }
 const glass=mesh(rig,cyl(1.39,1.34,2.44),0x8ecaff,0,1.25,0,.23);
 const rim=mesh(rig,new T.TorusGeometry(1.39,.04,8,60),0x416485,0,2.47,0);rim.rotation.x=Math.PI/2;
 const marks=Array.from({length:5},(_,i)=>mesh(rig,new T.BoxGeometry(.28,.032,.05),0x305d82,0,.5+.36*i,1.37));
 const water=mesh(rig,cyl(1.32,1.32,1),0x40beee,0,1,0,.6);
 const funnel=new T.Group();rig.add(funnel);
 mesh(funnel,cyl(1.32,.12,1.04),0xf7f6ff,0,3.33,0);
 mesh(funnel,cyl(.12,.12,.69),0xb6deff,0,2.48,0);
 const paper=mesh(rig,new T.BoxGeometry(3.35,.05,3.35),0xffffff,0,.04,0);
 const grains=Array.from({length:92},(_,i)=>{
  const salt=i%2===0,a=i*2.4,r=1.16*Math.sqrt(i/92);
  const grain=mesh(rig,salt?new T.BoxGeometry(.24,.24,.24):new T.IcosahedronGeometry(.13),salt?0xf7fbff:i%3?0xae6230:0x905023,r*Math.cos(a),0,r*Math.sin(a));
  grain.rotation.set(i,a,i*.7);return grain
 });
 const mist=Array.from({length:9},(_,i)=>mesh(rig,new T.OctahedronGeometry(.092),0xffffff,Math.sin(i*2),0,Math.cos(i),.76));
 let frame,diagram=false;
 function draw(t=0){
  cancelAnimationFrame(frame);if(diagram)return;
  rig.rotation.y=turn.value*Math.PI/180;
  mist.forEach((m,i)=>m.position.y=1.2+(i*.37+t*.00068)%2.8);
  renderer.render(scene,cam);
  if(stage===3&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(draw)
 }
 paint=()=>{
  glass.visible=rim.visible=stage<5;marks.forEach(m=>m.visible=stage<5);
  funnel.visible=stage===2;paper.visible=stage>=5;
  water.visible=stage>0&&stage<5;
  water.scale.y=[0,1.8,1.62,.88,.27,0,0][stage];water.position.y=.05+water.scale.y/2;
  grains.forEach((g,i)=>{
   g.visible=i%2?stage<=2:stage===0||stage>=4;
   g.position.y=stage===2?3.25+.57*Math.sqrt(i/92):.23+.08*Math.cos(i);
  });
  mist.forEach(m=>m.visible=stage===3);draw()
 };
 function fit(){const w=view.clientWidth,h=view.clientHeight;cam.right=2.95*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();renderer.setSize(w,h,false);paint()}
 fit();view.append(canvas);new ResizeObserver(fit).observe(view);
 function toggle(flat){diagram=flat;canvas.hidden=turn.parentNode.hidden=flat;$('flat').hidden=!flat;$('flat').style.display=flat?'block':'none';mode.textContent=flat?'Show 3D':'Show diagram';paint()}
 canvas.addEventListener('webglcontextlost',()=>{toggle(true);mode.hidden=true});
 mode.hidden=turn.disabled=false;turn.oninput=()=>draw();mode.onclick=()=>toggle(!diagram);toggle(false)
}).catch(()=>{$('flat').style.display='block';mode.hidden=turn.parentNode.hidden=true});
})();