(()=>{
'use strict';
const rad=deg=>deg*Math.PI/180;
const unit=(v,k=1)=>v.map(x=>k*x/Math.hypot(...v));
const sum=(p,q)=>p.map((x,i)=>x+q[i]);
const models={};
function molecule(name,core,end,arms,angle,lone=[],order=1){
 const atoms=[{el:core,p:[0,0,0]},...arms.map(p=>({el:end,p})),...lone.map(p=>({el:'LP',p:unit(p,.82)}))];
 models[name]={atoms,bonds:arms.map((p,i)=>[0,i+1,order]),angle}
}
// Three equivalent bonds on a cone; the angle between any two is theta.
function tripod(theta){
 const h=Math.sqrt(Math.max(0,(1+2*Math.cos(rad(theta)))/3)),r=Math.sqrt(1-h*h);
 return [0,120,240].map(d=>[Math.sin(rad(d))*r,h,Math.cos(rad(d))*r])
}
const up=[0,-1,0],tet=Math.acos(-1/3)*180/Math.PI;
molecule('CH₄','C','H',[up,...tripod(tet)],109.5);
molecule('NH₃','N','H',tripod(107),107,[up]);
molecule('H₂O','O','H',[-1,1].map(s=>[s*Math.sin(rad(52.25)),Math.cos(rad(52.25)),0]),104.5,[[0,-1,1.43],[0,-1,-1.43]]);
molecule('CO₂','C','O',[[-1,0,0],[1,0,0]],180,[],2);
molecule('BCl₃','B','Cl',[0,120,240].map(a=>[Math.sin(rad(a)),-Math.cos(rad(a)),0]),120);
molecule('PCl₃','P','Cl',tripod(100.3),100.3,[up]);
function network(name,points){
 const atoms=points.map(p=>({el:'C',p})),bonds=[];
 points.forEach((p,i)=>points.slice(0,i).forEach((q,j)=>{
  if(Math.abs(Math.hypot(...p.map((v,k)=>v-q[k]))-1)<.001)bonds.push([j,i,1])
 }));
 models[name]={atoms,bonds,network:true}
}
const dirs=[up,...tripod(tet)];
network('Diamond',[[0,0,0],...dirs,...dirs.flatMap(p=>dirs.filter(q=>p!==q).map(q=>sum(p,unit(q,-1))))]);
const sheets=[];
for(const layer of [0,1]){
 for(const x of [-Math.sqrt(3)/2,Math.sqrt(3)/2]){
  for(let j=0;j<6;j++){
   const p=[x+Math.sin(rad(j*60)),layer*2.36-1.18,Math.cos(rad(j*60))+layer-.5];
   if(!sheets.some(q=>Math.hypot(...p.map((v,k)=>v-q[k]))<.001))sheets.push(p)
  }
 }
}
network('Graphite',sheets);
window.CityModels=models
})();
