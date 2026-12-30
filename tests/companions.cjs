const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;
require('../assets/companions.js');
require('../assets/pet-training.js');
const P=Companions;
let saved=null;
global.localStorage={getItem:k=>{assert.equal(k,P.key);return saved}};
let s=P.read();assert.equal(P.current(),null);
for(let i=0;i<3;i++){
 assert.equal(PetLessons[i].length,6);
 for(let lv=0;lv<3;lv++)assert(fs.statSync(path.join(__dirname,'..',P.image(i,lv))).size>1000);
 s.active=i;
 for(let j=0;j<6;j++){
  const d=PetLessons[i][j];assert.equal(d.length,9);assert.equal(new Set(d.slice(2,5)).size,3);
  assert(d.every(v=>typeof v==='string'&&v.length>1));
  assert.equal(P.train(s,i,j+1,0),false);
  if(j%2===0){
   assert(P.train(s,i,j,2));assert(!P.train(s,i,j,2));assert(P.train(s,i,j,1));
   saved=JSON.stringify(s);s=P.read();assert.equal(P.count(s,i),j);
  }
  assert(P.train(s,i,j,0));assert(!P.train(s,i,j,0));
  saved=JSON.stringify(s);s=P.read();
  assert.equal(P.current().lv,Math.floor((j+1)/3));
  assert.equal(P.current().i,i);
  const pet=P.current(),a=P.charge(),mobs=[{hp:4},{hp:5}],hit=(m,p)=>m.hp-=p;
  assert(!P.cast(pet,a,[],hit));assert(!a.used);
  assert(P.cast(pet,a,mobs,hit));assert(!P.cast(pet,a,mobs,hit));
  if(!i)assert.equal(a.mist,[3,5,7][pet.lv]);
  if(i===1)assert.deepEqual(mobs.map(m=>m.hp),[4-pet.value,5-pet.value]);
  if(i===2)assert.equal(P.breach(a,34),Math.max(0,34-pet.value));
  assert.equal(P.breach(a,34),34);
 }
 assert.equal(P.count(s,i),6);assert.equal(P.independent(s,i),3);
}
s.active=null;saved=JSON.stringify(s);assert.equal(P.current(),null);
assert.deepEqual(P.read().training,s.training);
saved='{"active":9}';assert.equal(P.current(),null);assert.throws(P.read);
console.log('PASS: three companions, nine forms, 18 questions, all evolution thresholds, restored retries, independent counts, skill strength and recharge.');
