const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/valley-core.js');
const {act,read,count,report,award,check}=Valley;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
assert.match(check(0,[1,1]),/Identical/);
assert.match(check(0,[0,1]),/other way/);
assert.match(check(1,[0]),/no mobile ions/);
assert.match(check(2,[0,0,1]),/Negative ions/);
assert.match(check(3,[3]),/4 Cu atoms/);
assert.match(check(4,[0,1]),/leave Cu/);
assert.match(check(4,[1,0]),/Ag⁺/);
const correct=[[1,0],[2],[0,1,0],[2],[1,1]];
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===2){
  act(s,'test',[1,1,0]);resume();act(s,'fire');assert.equal(s.step,2);
  assert.match(report(s),/e⁻ in wire: To Zn/);
 }
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/electrolysis.html\?q=39/);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: 5 stages, wrong routes, hints, reload, independent score, practice and duplicate XP prevention');
