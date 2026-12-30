const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;global.document={getElementById:()=>null};
let db={};global.localStorage={getItem:k=>db[k]??null};
for(const f of ['companions','championship-core','raid-core','arena-data','arena-core'])require('../assets/'+f+'.js');
const P=Companions,A=Arena,p=P.fresh(),save=s=>{db[A.key]=JSON.stringify(s);return A.read()};
for(let i=0;i<12;i++){
 assert.equal(ArenaData[i].length,2);
 for(const d of ArenaData[i]){assert.equal(d.length,6);assert.equal(new Set(d.slice(1,4)).size,3);assert(d.every(v=>typeof v==='string'&&v.length>1))}
 assert(Cup.regions[i].answers.length>=Cup.regions[i].q);
 assert(A.practice(i).includes(Cup.regions[i].path));
}
assert.equal(new Set(ArenaData.flat().map(d=>d[0])).size,24);
const s=A.fresh(),exam=Cup.regions[10];
db[exam.key]=JSON.stringify({8:{checked:true,selected:(Number(exam.answers[8])+1)%4}});
assert.equal(A.plan(s,p).route[0],10);assert(A.practice(10).includes('?q=9&retry=1'));
db['cf-retest:'+exam.path]=JSON.stringify({8:{passed:true}});
assert(!A.practice(10).includes('&retry=1'));
P.train(p,1,0,2);assert.equal(A.plan(s,p).route[0],6);
db={};p.training[1][0]=[];
// Exhaust every pattern of independent successes across the 9 regular turns.
for(let mask=0;mask<512;mask++){
 let t=A.fresh();t.wins=mask%2;
 assert(A.start(t,p));assert(!A.start(t,p));assert.equal(new Set(t.active.route).size,12);
 for(let b=0;b<3;b++){
  const clean=[0,1,2].map(k=>!!(mask&1<<(3*b+k))),combo=clean[1]&&(clean[0]||clean[2]);
  assert.equal(new Set(t.active.route.slice(4*b,4*b+3).map(A.owner)).size,3);
  for(let k=0;k<(combo?3:4);k++){
   assert.equal(t.active.b,b);assert(!A.advance(t));assert(A.question(t.active,t.active.moves.at(-1)));
   if(k<3&&!clean[k]){
    const pick=k===1?'hint':1;
    assert(A.answer(t,pick));assert(!A.answer(t,pick));assert(!A.advance(t));
   }
   assert(A.answer(t,0));assert(!A.answer(t,0));assert(!A.answer(t,'hint'));
   if(k===2)assert.equal(A.round(t.active).hp,combo?0:1);
   if(mask%25===0)t=save(t);
   assert(A.advance(t));
  }
  assert.equal(A.round(t.active||t.last,b).hp,0);
 }
 assert(!t.active);assert.equal(t.wins,mask%2+1);assert(!A.advance(t));assert(t.badges[0]);
 assert.equal(t.badges[2],mask===511);assert.equal(t.badges[1],t.last.moves.length===9);
 assert.equal(A.points(t.last),t.stars.length);assert.equal(save(t).best,t.best);
}
db={};const play=(s,wrong=-1)=>{
 assert(A.start(s,p));while(s.active){if(s.active.moves.at(-1).i===wrong)A.answer(s,2);A.answer(s,0);A.advance(s)}return save(s)
};
let w=play(A.fresh(),3);assert.equal(A.plan(w,p).route[0],3);assert(A.review(w.last).includes('Your first choice'));
w=play(w);assert.equal(w.last.v,1);assert(w.badges.every(Boolean));
w=play(w);assert.equal(w.stars.length,12);assert.equal(w.best,9);
for(let i=0;i<3;i++){
 assert.equal(P.stage(p,i),0);
 for(let j=0;j<6;j++)P.train(p,i,j,0);
 p.active=i;const pet=P.partner(p);assert.equal(pet.lv,3);
 assert(fs.existsSync(path.join(__dirname,'..',pet.src)));
 assert.equal(pet.value,[9,4,55][i]);
 const a=P.charge(),m=[{hp:4}];assert(P.cast(pet,a,m,(z,n)=>z.hp-=n));
 assert.equal([a.mist,4-m[0].hp,a.guard][i],pet.value);
}
assert.deepEqual(Object.keys(db),[A.key]);
w.last.moves[0].tries=[0,1];assert.throws(()=>save(w));
console.log('PASS: 24 arena problems, 512 response patterns, all bosses, hints, recovery, adaptive order, retries, rematches, storage and three Astral powers.');
// Persistent wrong answers in the bank cannot lock unearned stars behind recovery turns.
db={};for(const i of P.teams.flatMap(row=>row.slice(0,3))){
 const t=Cup.regions[i];db[t.key]=JSON.stringify({0:{checked:true,selected:(+t.answers[0]+1)%4}});
}
let v=play(A.fresh());assert.equal(v.stars.length,9);
v=play(v);assert.equal(v.stars.length,12);
console.log('PASS: all stars reachable with nine persistent exam misses.');
// Render completion from existing mission records without writing to them.
const nodes={},events={};global.addEventListener=(k,f)=>events[k]=f;
document.getElementById=id=>nodes[id]??={innerHTML:'',addEventListener(){},querySelector:()=>null};
db={[P.key]:JSON.stringify(p),[A.key]:JSON.stringify(v),[Cup.key]:JSON.stringify({history:[8]}),
 'cf-workshop-v1':JSON.stringify({owned:[0,3,6,1]}),
 [Raid.key]:JSON.stringify({days:{1:{step:6,route:[0,1,2].map(i=>({i,v:0,reason:'rotation'})),moves:Array.from({length:6},()=>({tries:[0]}))}}})};
for(const t of Cup.regions)db['cf-'+t.game+'-v1']='{"won":true}';
const before=JSON.stringify(db);require('../assets/arena.js');
assert.match(nodes.journey.innerHTML,/17 \/ 17/);assert.match(nodes.journey.innerHTML,/Adventure complete/);
assert.match(nodes.collection.innerHTML,/12\/12/);assert.equal(JSON.stringify(db),before);
delete db['cf-jungle-v1'];events.focus();assert.match(nodes.journey.innerHTML,/16 \/ 17/);
assert.match(nodes.journey.innerHTML,/Next milestone .*jungle.html/);
console.log('PASS: full completion, next milestone and untouched source records.');
