(()=>{
'use strict';
// Heavy-atom backbone, π bonds and carbonyl branch. Distances in approximate Å.
const compounds={
 ethane:['Ethane','CH₃–CH₃','CC'],
 ethene:['Ethene','CH₂=CH₂','CC',2],
 ethyne:['Ethyne','HC≡CH','CC',3],
 bromo:['Bromoethane','CH₃CH₂Br','CCBr'],
 ethanol:['Ethanol','CH₃CH₂OH','CCO'],
 aldehyde:['Ethanal','CH₃CHO','CC',1,1],
 acid:['Ethanoic acid','CH₃COOH','CCO',1,1],
 methyl:['Methyl ethanoate','CH₃COOCH₃','CCOC',1,1],
 ethyl:['Ethyl ethanoate','CH₃COOCH₂CH₃','CCOCC',1,1],
 propyl:['Propyl ethanoate','CH₃COOCH₂CH₂CH₃','CCOCCC',1,1],
 switch:['Methyl propanoate','CH₃CH₂COOCH₃','CCCOC',1,2],
 methanol:['Methanol','CH₃OH','CO']
};
const add=(u,v)=>u.map((x,i)=>x+v[i]),scale=(u,s)=>u.map(x=>x*s);
const unit=v=>scale(v,1/Math.hypot(...v));
function build(id){
 const [name,formula,chain,order=1,carbonyl]=compounds[id];
 const atoms=[],bonds=[];
 function attach(el,parent,delta,n=1){
  bonds.push([parent,atoms.length,n]);atoms.push({el,p:add(atoms[parent].p,delta)})
 }
 const point=(angle,l)=>[l*Math.cos(angle),l*Math.sin(angle),0];
 atoms.push({el:'C',p:[0,0,0]});
 let angle=order===1?.51:0;
 let branch;
 const backbone=chain.match(/Br|C|O/g);
 for(let i=1;i<backbone.length;i++){
  const el=backbone[i],l=el==='Br'?1.94:i===carbonyl+1?1.34:el==='O'||backbone[i-1]==='O'?1.43:[0,1.54,1.34,1.2][order];
  attach(el,i-1,point(angle,l),i===1?order:1);
  const sign=i%2?-1:1;
  if(i===carbonyl)branch=point(angle-sign*Math.PI/3,1.22);
  // Keep the heavy chain first in the atom list by deferring the carbonyl branch.
  angle+=sign*(i===carbonyl?Math.PI/3:backbone[i]==='O'?1.13:Math.acos(1/3))
 }
 if(branch)attach('O',carbonyl,branch,2);
 const heavy=atoms.length;
 for(let i=0;i<heavy;i++){
  const {el,p}=atoms[i],adj=bonds.filter(([a,b])=>a===i||b===i);
  const n=({C:4,O:2,Br:1})[el]-adj.reduce((sum,b)=>sum+b[2],0);
  if(!n)continue;
  const [u,v]=adj.map(([a,b])=>unit(add(atoms[a===i?b:a].p,scale(p,-1))));
  const t=[-u[1],u[0],0],h=dir=>attach('H',i,scale(dir,el==='O'?.97:1.09));
  if(el==='O')h(add(scale(u,-.28),scale(t,.96)));
  else if(i===carbonyl)h(unit(scale(add(u,v),-1)));
  else if(order===3)h(scale(u,-1));
  else if(order===2)for(const side of [-1,1])h(add(scale(u,-.5),scale(t,side*Math.sqrt(.75))));
  else if(v)for(const side of [-1,1])h(add(scale(add(u,v),-.5),[0,0,side*Math.sqrt(2/3)]));
  else for(let j=0;j<3;j++){
   const phi=j*2*Math.PI/3+.35;
   h(add(scale(u,-1/3),scale(add(scale(t,Math.cos(phi)),[0,0,Math.sin(phi)]),Math.sqrt(8/9))))
  }
 }
 return {name,formula,atoms,bonds}
}
window.Carbon.build=build;
})();
