const assert=require('node:assert/strict');
const data=new Map();
global.localStorage={getItem:k=>data.get(k)};
global.window=global;
global.document={getElementById:()=>null};
require('../assets/fortress-core.js');
const {key,read,take,count,award,report}=Fortress;
let s=read();
const reload=()=>{data.set(key,JSON.stringify(s));s=read()};
take(s,'answer',1);
assert.equal(count(s),0);
const trials=[['Ag','Fe',1],['Ag','Cu',2],['Cu','Zn',0],['Cu','Zn',1]];
for(let i=0;i<4;i++){
 const [bad,metal,correct]=trials[i];
 if(i===0||i===3){
  take(s,'test',bad);take(s,'advance');take(s,'answer',correct);assert.equal(count(s),i);
  assert.match(report(s),i?/speed up iron corrosion/:/No new coating/);
 }
 if(i===2)take(s,'hint');
 take(s,'test',metal);reload();assert.equal(s.records[i].test,metal);
 take(s,'answer',correct);take(s,'answer',correct);assert.equal(count(s),i+1);
 reload();take(s,'advance');assert.equal(s.step,i+1)
}
take(s,'answer',0);reload();
assert.ok(!s.won);assert.match(report(s),/Tin: it blocks water/);
take(s,'answer',2);reload();assert.ok(s.won);
assert.equal(count(s),5);assert.match(report(s),/First metal: Ag/);
assert.match(report(s),/Hint used/);assert.match(report(s),/metals.html\?q=15/);
const history=[],p={xp:230,played:2,best:{unrelated:6}};
const T={profile:()=>p,progress:()=>({history}),logSession:a=>history.push(a),writeProfile:v=>Object.assign(p,v)};
award(s,T);award(read(),T);
assert.equal(history.length,1);assert.equal(history[0].score,1);assert.equal(p.xp,380);assert.equal(p.best.unrelated,6);
history.length=0;award(s,T);assert.equal(p.xp,380);
console.log('PASS: five stages, experiment gating, first choices, saved progress, hint scoring, targeted practice and single award');
