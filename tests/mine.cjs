const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/mine-core.js');
const {act,read,count,report,award,check}=Mine;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const correct=[[1,0],[1,1],[1,0,1],[2,1],[1,1]];
for(const [i,d] of Mine.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}
for(const [loss,water,dissolved,solid] of [[0,20,6,0],[5,15,5.4,.6],[10,10,3.6,2.4],[15,5,1.8,4.2]]){
 const m=Mine.recover(loss);
 assert.deepEqual(m,{water,dissolved,solid});
 assert.equal(20+loss+m.water+m.solid+m.dissolved,46)
}
assert.match(check(2,[0,1,0]),/lower port.*side arm.*vapour/);
assert.match(check(3,[1,4]),/dissolved mass is correct/);
assert.match(check(3,[3,3]),/dissolved mass is correct/);
assert.match(check(4,[1,0]),/Both samples/);
function probe(state){act(state,'probe',0);act(state,'probe',1)}
for(const [i,a] of correct.entries()){
 if(i===0||i===4){
  act(s,'probe',0);act(s,'probe',0);resume();act(s,'test',a);
  assert.ok(!s.records[i].first);act(s,'probe',1)
 }
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0,1]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Mine for halite: Seam A/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/planet-earth.html\?q=13/);
assert.match(report(s),/mine.html\?drill=0/);
assert.match(report(s),/mine.html\?drill=1/);
assert.doesNotMatch(report(s),/mine.html\?drill=2/);
const stored={...Mine.fresh(),step:3};
act(stored,'test',[1,2]);act(stored,'test',[2,1]);
assert.match(report(stored),/Water evaporated: 5 g · NaCl still dissolved: 6.0 g. Corrected/);
const originalReport=report(s);
const retry={...Mine.fresh(),step:4};
probe(retry);act(retry,'test',[1,0]);assert.match(report(retry),/planet-earth.html\?q=6/);
assert.equal(retry.records[4].ok,false);
act(retry,'test',[1,1]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Mine.fresh();
for (const a of correct){if(replay.step===0||replay.step===4)probe(replay);act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Mine.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: five stations, all choices, salt and water conservation, saved probes, hint, retry, original results, single XP award');
