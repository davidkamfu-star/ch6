const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/temple-core.js');
const {act,read,count,report,award,check}=Temple;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const {model}=Temple;
const correct=[[2,1],[1,1],[1,1],[2,0],[1,1,1]];
for(const [i,d] of Temple.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
 for(const a of choices){
  const [before,now,final]=model(i,a).frames;
  const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10);
  if(i===4){
   close(2*now.n[0]+now.n[1],2*final.n[0]+final.n[1]);
   close(final.c[1]**2/final.c[0],final.k)
  }else{
   for(const [j,num] of [[0,1],[1,3]])close(2*now.n[j]+num*now.n[2],2*final.n[j]+num*final.n[2]);
   close(final.c[2]**2/(final.c[0]*final.c[1]**3),final.k)
  }
  if(i===1){close(now.c[2],before.c[2]);assert.equal(final.c[2]>before.c[2],!!a[0])}
  if(i===2){assert.deepEqual(before.n,now.n);close(before.k,final.k);close(now.c[2],a[0]?4:1);assert.equal(final.n[2]>before.n[2],!!a[0])}
  if(i===3&&a[0]===1){assert.deepEqual(final.n,before.n);close(final.k,before.k);assert.ok(final.scale>1)}
  if(i===4&&a[0]&&a[1])assert.ok(final.n[1]>before.n[1]&&final.c[1]<before.c[1])
 }
}
assert.match(check(2,[1,2]),/temperature is fixed/);
assert.match(check(3,[1,1]),/catalyst/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0,0]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Reverse rate . model units: 0/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/chemical-equilibrium.html\?q=5/);
assert.match(report(s),/temple.html\?drill=0/);
assert.match(report(s),/temple.html\?drill=1/);
assert.doesNotMatch(report(s),/temple.html\?drill=2/);
const originalReport=report(s);
const retry={...Temple.fresh(),step:4};
act(retry,'test',[1,0,0]);
assert.equal(retry.records[4].ok,false);
act(retry,'test',[1,1,1]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Temple.fresh();
for (const a of correct){act(replay,'test',a);act(replay,'fire')}
assert.equal(replay.records.filter(Temple.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: 5 stages, atom balance, equilibrium constants, pressure, temperature and all setups, hints, reload, independent score, practice and duplicate XP prevention');
