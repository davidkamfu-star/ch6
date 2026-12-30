const assert=require('node:assert/strict');
const data={};
global.localStorage={getItem:k=>JSON.stringify(data[k])};
global.document={getElementById:()=>null};global.window=global;
require('../assets/championship-core.js');
require('../assets/coach-index.js');
const C=Cup,s=C.read();
C.regions.forEach((t,i)=>{
 const bank=CF_TOPICS[i];
 assert.equal(t.path,bank.path);assert.equal(t.key,bank.key);
 assert.equal(t.answers,bank.items.map(x=>x.a).join(''));
 assert.ok(bank.items[t.q-1]);
});
data['cf-fortress-v1']={records:[{done:true,errors:1}]};
data['cf-city-v1']={records:[{ok:true,misses:1},{hint:true}]};
data[C.regions[0].key]={0:{checked:true,selected:0}};
C.start(s);
assert.deepEqual(s.active.route.slice(0,3),[5,2,0]);
data['cf-retest:planet-earth.html']={0:{passed:true}};
const fresh=C.read();C.start(fresh);assert.equal(fresh.active.focus,2);
assert.equal(new Set(s.active.route).size,12);
let events=[],profile={};
const T={profile:()=>profile,writeProfile:p=>profile=p,logSession:x=>events.push(x),progress:()=>({history:events})};
for(let n=0;n<3;n++){
 C.start(s);
 const a=s.active;
 if(n===1)assert.deepEqual(a.route.slice(0,2),[3,8]);
 const items=C.stations(a.variant);
 for(const [j,i] of a.route.entries()){
  const r=C.current(a),d=items[i];
  C.advance(s);assert.equal(a.step,j);
  const solution=d.controls.map(c=>c[2]);
  for(const [k,c] of d.controls.entries()){
   assert.ok(c[1][c[2]]);assert.ok(c[3]);
   const wrong=solution.slice();wrong[k]=(wrong[k]+1)%c[1].length;
   assert.equal(C.fault(d,wrong),c[3]);
  }
  if(n===0&&i===3){
   r.pick=[0,1];C.fire(a);C.fire(a);assert.equal(r.misses,1);
   data[C.key]=s;assert.deepEqual(C.read().active,a);
   r.failed=false;
  }
  if(n===0&&i===8)r.hint=true;
  r.pick=solution;C.fire(a);assert.equal(r.ok,true);C.advance(s);
 }
 C.advance(s);C.credit(s,T);C.credit(s,T);
 if(!n){
  assert.match(C.report(s.last),/1 mol · 30 cm³/);
  assert.match(C.report(s.last),/jungle.html\?review=3/);
  assert.match(C.report(s.last),/rate-of-reaction.html\?q=4/);
  assert.match(C.report(s.last),/Hint used/);
 }
}
assert.deepEqual(s.history,[10,12,12]);
assert.equal(profile.xp,300);assert.equal(events.length,1);assert.equal(profile.best[C.key],12);
assert.equal(C.standing(s.history).rank,1);assert.equal(C.standing([12,11,9]).rank,3);
assert.equal(C.standing([9,11]).change,'+2 vs last time');
console.log('Grand Championship: both sets, 12 bank mappings, help priority, retests, saved misses, feedback, ranking and one-time reward passed');
