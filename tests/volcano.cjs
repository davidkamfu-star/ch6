const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/volcano-core.js');
const {act,read,count,report,award,check}=Volcano;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const {model}=Volcano;
const correct=[[1,1],[5,2],[1,2],[1,0],[1,0,2]];
for(const [i,d] of Volcano.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]])
}
const before=model(1,correct[1]),after=model(2,correct[2]);
assert.equal(before.dh,-40);assert.equal(after.dh,before.dh);assert.equal(after.ea,before.ea/2);
const {start,end}=model(3,correct[3]);
assert.equal((-(end-start)*100*4.2/1000/0.05).toFixed(1),'-57.1');
assert.deepEqual(model(4,correct[4]),{factor:-0.5,energy:283,net:-111});
assert.match(check(4,[0,1,2]),/consumes CO/);
assert.match(check(3,[0,1]),/100 g/);
assert.match(check(2,[5,2]),/barrier/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0,0]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Salt: CaCl₂/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/chemical-reactions-energy.html\?q=16/);
assert.match(report(s),/volcano.html\?drill=0/);
assert.match(report(s),/volcano.html\?drill=1/);
assert.doesNotMatch(report(s),/volcano.html\?drill=2/);
const originalReport=report(s);
const retry={...Volcano.fresh(),step:4};
act(retry,'test',[1,0,0]);
assert.equal(retry.records[4].ok,false);
act(retry,'test',[1,0,2]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Volcano.fresh();
for (const a of correct){act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Volcano.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: 5 stages, energy profiles, molar heat, Hess and all setups, hints, reload, independent score, practice and duplicate XP prevention');
