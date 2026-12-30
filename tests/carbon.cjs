const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/carbon-core.js');
const {act,read,count,report,award,check}=Carbon;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
require('../assets/carbon-model.js');
const {build}=Carbon;
const formulae={ethane:[2,6],ethene:[2,4],ethyne:[2,2],ethanol:[2,6,1],bromo:[2,5,0,1],aldehyde:[2,4,1],acid:[2,4,2],methyl:[3,6,2],ethyl:[4,8,2],propyl:[5,10,2],switch:[4,8,2],methanol:[1,4,1]};
for(const [id,counts] of Object.entries(formulae)){
 const {atoms,bonds}=build(id);
 ['C','H','O','Br'].forEach((el,j)=>assert.equal(atoms.filter(a=>a.el===el).length,counts[j]||0,id));
 for(const [i,{el,p}] of atoms.entries()){
  assert.equal(bonds.filter(([u,v])=>u===i||v===i).reduce((s,b)=>s+b[2],0),{C:4,O:2,H:1,Br:1}[el],id);
  atoms.slice(i+1).forEach(({p:q})=>assert.ok(Math.hypot(...q.map((x,k)=>x-p[k]))>.91,id+' overlap'))
 }
}
assert.ok(build('ethene').atoms.every(a=>a.p[2]===0));
assert.ok(build('ethyne').atoms.every(a=>a.p[2]===0&&a.p[1]===0));
const correct=[[1],[1,2],[1,0],[1,0],[2,1]];
for(const [i,d] of Carbon.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}
assert.match(check(2,[0,0]),/ethanal/);
assert.match(check(4,[1,0]),/neutralised/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Carbon bond: C–C/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/chemistry-of-carbon-compounds.html\?q=29/);
assert.match(report(s),/carbon.html\?drill=0/);
assert.match(report(s),/carbon.html\?drill=1/);
assert.doesNotMatch(report(s),/carbon.html\?drill=2/);
const originalReport=report(s);
const retry={...Carbon.fresh(),step:4};
act(retry,'test',[1,0]);
assert.equal(retry.records[4].ok,false);
act(retry,'test',[2,1]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Carbon.fresh();
for (const a of correct){act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Carbon.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: 12 molecular structures, five seals, all choices, hint/retry, reload, independent score and duplicate XP prevention');
