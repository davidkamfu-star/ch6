const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/atom-core.js');
const {act,read,count,report,award,check}=Atomic;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const correct=[[2,2,2],[2,0],[5,0],[1,2],[6,1,1,2]];
for(const [i,d] of Atomic.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}

assert.deepEqual(Atomic.shells(17),[2,8,7]);
assert.deepEqual(Atomic.shells(10),[2,8]);
for(const dir of [0,1]){
 const [na,cl]=Atomic.transfer(dir);
 assert.equal(na+cl,28);
 assert.equal(11-na,dir?1:-1);
 assert.equal(17-cl,dir?-1:1)
}
for(let j=0;j<=20;j++){
 const m=Atomic.mix(j);
 assert.equal(m.light+m.heavy,20);
 assert.equal(m.mean,35+j/10)
}
assert.match(check(4,[6,1,3,5]),/not simplest/);
assert.match(check(4,[6,1,0,0]),/net charge \+1/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',Atomic.initial(i));resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Protons: 16/);
 }
 act(s,'adjust',a);resume();assert.deepEqual(s.records[i].draft,a);
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
resume();
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/microscopic-world-i.html\?q=2/);
assert.match(report(s),/atom.html\?drill=0/);
assert.match(report(s),/atom.html\?drill=1/);
assert.doesNotMatch(report(s),/atom.html\?drill=2/);
const originalReport=report(s);
const retry={...Atomic.fresh(),step:4};
act(retry,'test',[6,1,3,5]);assert.match(report(retry),/microscopic-world-i.html\?q=12/);
assert.equal(retry.records[4].ok,false);
act(retry,'test',correct[4]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Atomic.fresh();
for(const a of correct){act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Atomic.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: Atomic Kingdom, all settings, particles, charge, weighted means, saved drafts, hints, retry, report, one award');
