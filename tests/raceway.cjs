const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/raceway-core.js');
const {act,read,count,report,award,check}=Raceway;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const {lanes,volume}=Raceway;
const correct=[[2,1],[2,2],[1,1],[1,0],[1,0,1]];
for(const [i,d] of Raceway.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
 for(const a of choices){
  const [A,B]=lanes(i,a[0]);
  assert.equal(volume(A,0),0);
  assert.equal(volume(A,60),i===3?[12,24,48][a[0]]:48);
  assert.equal(volume(B,60),48);
  if(i===3)assert.equal(A[0]/A[1],B[0]/B[1]);
  if(i===2)assert.deepEqual([volume(A,10),volume(B,10)],[36,21]);
  if(i===4&&a[0])assert.ok(volume(A,10)>volume(B,10))
 }
}
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[2,2]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Final volume: More/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/rate-of-reaction.html\?q=15/);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: 5 stages, controlled comparisons, all setups and plateaux, hints, reload, independent score, practice and duplicate XP prevention');
