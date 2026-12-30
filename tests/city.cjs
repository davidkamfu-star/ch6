const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/city-core.js');
const {act,read,count,report,award,check}=City;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const correct=[[1,2],[1,1],[1,2],[0,1,1],[1,1,1]];
for(const [i,d] of City.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}



require('../assets/city-models.js');
for(const [name,deg] of Object.entries({'CH₄':109.47,'NH₃':107,'H₂O':104.5,'CO₂':180,'BCl₃':120,'PCl₃':100.3})){
 const {atoms,bonds}=CityModels[name];
 const vec=bonds.map(([_,j])=>atoms[j].p);
 for(const [i,p] of vec.entries())for(const q of vec.slice(i+1)){
  const dp=p.reduce((s,x,k)=>s+x*q[k],0);
  assert.ok(Math.abs(Math.acos(dp)*180/Math.PI-deg)<.02,name)
 }
 const net=[0,1,2].map(j=>vec.reduce((s,p)=>s+p[j],0));
 assert.equal(Math.hypot(...net)<.001,['CO₂','BCl₃','CH₄'].includes(name),name)
}
for(const [name,max] of [['Diamond',4],['Graphite',3]]){
 const {atoms,bonds}=CityModels[name];
 const neighbours=atoms.map(()=>0);
 for(const [i,j] of bonds){
  neighbours[i]++;neighbours[j]++;
  if(name==='Graphite')assert.equal(atoms[i].p[1],atoms[j].p[1])
 }
 assert.equal(Math.max(...neighbours),max);
 assert.ok(neighbours.every(Boolean))
}
const salt={...City.fresh(),step:2};
act(salt,'probe',0);act(salt,'probe',1);act(salt,'test',[1,0]);
assert.match(report(salt),/microscopic-world-i.html\?q=23/);
assert.match(report(salt),/topic=2/);
assert.match(report(salt),/Free electrons/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0,2]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Lone pairs on the central atom: 0/);
 }
 if(i>0){
  act(s,'probe',0);act(s,'probe',0);resume();act(s,'test',a);
  assert.equal(s.records[i].tests,1);assert.ok(!s.records[i].first);
  act(s,'probe',1)
 }
 act(s,'adjust',a);resume();assert.deepEqual(s.records[i].draft,a);
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
resume();
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/microscopic-world-ii.html\?q=6/);
assert.match(report(s),/city.html\?drill=0/);
assert.match(report(s),/city.html\?drill=1/);
assert.doesNotMatch(report(s),/city.html\?drill=2/);
const originalReport=report(s);
const retry={...City.fresh(),step:4};
act(retry,'probe',0);act(retry,'probe',1);act(retry,'test',[1,2,2]);assert.match(report(retry),/microscopic-world-ii.html\?q=10/);
assert.equal(retry.records[4].ok,false);
act(retry,'test',correct[4]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=City.fresh();
for(const a of correct){
 if(replay.step>0){act(replay,'probe',1);act(replay,'probe',0)}
 act(replay,'test',a);act(replay,'fire')
}
assert.equal(replay.records.filter(City.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: all city choices, six molecular geometries, two networks, saved probes, topic links, retry and single award');
