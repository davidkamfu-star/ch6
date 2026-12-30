const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/castle-core.js');
const {act,read,count,report,award,check}=Castle;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const correct=[[0,2,0],[1,1],[1,1,1],[1,0,1],[1,0]];
for(const [i,d] of Castle.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}
const matrix=[[0,1,2],[1,1,2],[2,2,2]];
for(let x=0;x<3;x++)for(let y=0;y<3;y++){
 const m=Castle.mix(x,y);
 assert.equal(m.product,matrix[x][y]);
 assert.equal(m.displaced,x!==matrix[x][y])
}
assert.equal(Castle.mix(0,1).equation,'Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂');
assert.equal(Castle.mix(1,2).equation,'Br₂ + 2I⁻ → 2Br⁻ + I₂');
assert.match(check(2,[0,1,1]),/orange colour/);
assert.match(check(4,[0,1]),/both chloride and bromide/);
function probe(state){act(state,'probe',0);act(state,'probe',1)}
for(const [i,a] of correct.entries()){
 if(i===4){
  act(s,'probe',0);act(s,'probe',0);resume();act(s,'test',a);
  assert.ok(!s.records[4].first);act(s,'probe',1)
 }
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[2,0,1]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Largest atom: Al/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/patterns-in-the-chemical-world.html\?q=10/);
assert.match(report(s),/castle.html\?drill=0/);
assert.match(report(s),/castle.html\?drill=1/);
assert.doesNotMatch(report(s),/castle.html\?drill=2/);
const originalReport=report(s);
const retry={...Castle.fresh(),step:4};
probe(retry);act(retry,'test',[2,1]);assert.match(report(retry),/redox-reactions-cells-electrolysis.html\?q=54/);
assert.equal(retry.records[4].ok,false);
act(retry,'test',[1,0]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Castle.fresh();
for (const a of correct){if(replay.step===4)probe(replay);act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Castle.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: castle, 9 halogen pairs, all stages and selections, dual sample gate, replay, hints, saved retry, single award');
