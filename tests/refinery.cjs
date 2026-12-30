const assert=require('node:assert/strict');
global.window=global;
let saved;
global.localStorage={getItem:k=>saved};
global.document={getElementById:()=>null};
require('../assets/refinery-core.js');
const {act,read,count,report,award,check}=Refinery;
let s=read();
function resume(){saved=JSON.stringify(s);s=read()}
act(s,'test',[,0]);act(s,'fire');assert.equal(s.step,0);
const correct=[[1,0],[2,1],[1,2],[3,2,3],[1,0,2]];
for(const [i,d] of Refinery.stages.entries()){
 const choices=d.rows.reduce((a,row)=>a.flatMap(v=>row.slice(1).map((_,j)=>v.concat(j))),[[]]);
 assert.deepEqual(choices.filter(a=>!check(i,a)),[correct[i]]);
}


for(let n=5;n<=8;n++){
 const {alkane,alkene,h,left}=Refinery.split(n);
 assert.equal(h+left,22);
 assert.equal(left,2*(10-n));
 if(n===7)assert.deepEqual([alkane,alkene],['C₇H₁₆','C₃H₆'])
}
for(let o=3.5;o<=6;o+=0.5){
 const b=Refinery.burn(o);
 assert.equal(b.co+b.co2,3);
 assert.equal(b.water*2,8);
 assert.equal(b.co+2*b.co2+b.water+2*b.spare,2*o);
 assert.equal(b.co===0,o>=5)
}
assert.match(check(1,[3,2]),/Propene needs three/);
assert.match(check(3,[4,2,3]),/0.5 mol O₂ remained/);
assert.match(check(4,[1,2,2]),/SO₂ escaped/);
for(const [i,a] of correct.entries()){
 if(i===1)act(s,'hint');
 if(i===0){
  act(s,'test',[0,2]);resume();act(s,'fire');assert.equal(s.step,0);
  assert.match(report(s),/Open outlet: Upper/);
 }
 if(i===2){
  act(s,'probe',0);act(s,'probe',0);resume();act(s,'test',a);
  assert.equal(s.records[2].tests,1);assert.ok(!s.records[2].first);
  act(s,'probe',1)
 }
 act(s,'adjust',a);resume();assert.deepEqual(s.records[i].draft,a);
 act(s,'test',a);resume();assert.equal(count(s),i+1);
 act(s,'fire');act(s,'fire');assert.equal(s.step,i+1)
}
resume();
assert.ok(s.won);assert.match(report(s),/Hint used/);
assert.match(report(s),/fossil-fuels-carbon.html\?q=3/);
assert.match(report(s),/refinery.html\?drill=0/);
assert.match(report(s),/refinery.html\?drill=1/);
assert.doesNotMatch(report(s),/refinery.html\?drill=2/);
const originalReport=report(s);
const retry={...Refinery.fresh(),step:4};
act(retry,'test',[1,2,2]);assert.match(report(retry),/fossil-fuels-carbon.html\?q=12/);
assert.equal(retry.records[4].ok,false);
act(retry,'test',correct[4]);
assert.equal(retry.records[4].ok,true);
assert.equal(report(read()),originalReport);
const replay=Refinery.fresh();
for(const a of correct){
 if(replay.step===2){act(replay,'probe',1);act(replay,'probe',0)}
 act(replay,'test',a);act(replay,'fire')
}
assert.equal(replay.records.filter(Refinery.independent).length,5);
assert.equal(report(read()),originalReport);
const history=[],profile={xp:67,played:8,best:{other:4}};
const T={progress:()=>({history}),profile:()=>profile,logSession:v=>history.push(v),writeProfile:()=>{}};
award(s,T);resume();award(replay,T);award(s,T);
assert.equal(profile.xp,217);assert.equal(profile.played,9);assert.equal(history.length,1);assert.equal(history[0].score,3);
history.length=0;award(s,T);assert.equal(profile.xp,217);
console.log('PASS: all refinery combinations, C/H/O balances, saved gas testing, hints, retry, diagnostic and single award');
