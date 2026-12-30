const assert=require('node:assert/strict');
global.window=global;
global.document={getElementById:()=>null};
const db={},get=k=>JSON.stringify(db[k]);global.localStorage={getItem:get};
for(const f of ['championship-core','raid-core','workshop-core','workshop-art'])require('../assets/'+f+'.js');
const F=Forge,s=F.fresh();
assert.equal(F.tally(s).balance,30);
assert(!F.transaction(s,'tower',-1,0));assert(!F.transaction(s,'gear',10));
assert(F.transaction(s,'gear',1));assert.equal(F.stats(s).range,7.3);
assert(F.transaction(s,'gear',0));assert.equal(F.stats(s).range,6.3);
assert(F.transaction(s,'gear',1));assert.equal(F.tally(s).balance,20);
assert(F.transaction(s,'tower',1,0));assert.equal(F.stats(s).auto,1.6);
assert(!F.transaction(s,'tower',1,0));assert(!F.transaction(s,'tower',1,1));
assert(!F.transaction(s,'gear',5));assert.equal(F.tally(s).balance,5);
assert.deepEqual(s,F.parse(JSON.stringify(s)));
assert.throws(()=>F.parse('{"levels":[90,2,3]}'));
const r=Raid.plan({days:{}},20200);
for(let i=0;i<6;i++){if(i===1)r.moves[i].hint=true;if(i===3)Raid.answer(r,1);Raid.answer(r,0);Raid.advance(r)}
db[Raid.key]={days:{20200:r}};db[Cup.key]={history:[10,12]};
const t=Cup.regions[0];
db[t.key]={0:{checked:true,selected:2},1:{checked:true,selected:2},2:{checked:true,selected:2}};
db['cf-retest:'+t.path]={0:{passed:true},1:{passed:true}};
db['cf-jungle-v1']={won:true};
const copy=JSON.stringify(db);
for(let j=0;j<3;j++)Object.assign(s.earned,F.rewards(get,Cup,Raid));
assert.equal(JSON.stringify(db),copy);
assert.deepEqual(F.tally(s),{starter:30,exam:4,mission:12,cup:30,raid:20,spent:25,balance:71});
for(const t of Cup.regions){
 db[t.key]=Array.from(t.answers,a=>({checked:true,selected:+a}));
 db['cf-'+t.game+'-v1']={won:true};
}
Object.assign(s.earned,F.rewards(get,Cup,Raid));
assert.equal(F.tally(s).exam,1056);assert.equal(F.tally(s).mission,144);
for(let i=0;i<9;i++){
 assert(F.transaction(s,'gear',i));
 assert.equal(s.wear[Math.floor(i/3)],i);
 assert(ShopArt.hero(s).includes(F.gear[i][1]));
 assert(ShopArt.item(i).includes('svg'));
}
for(let i=0;i<3;i++){
 while(s.levels[i]<2)assert(F.transaction(s,'tower',i,s.levels[i]));
 assert(!F.transaction(s,'tower',i,2));
 assert(ShopArt.tower(i,2).includes('svg'));
}
assert.equal(F.tally(s).spent,210);
const kit=F.stats(s);
assert.deepEqual([kit.reload,kit.cooldown,kit.speed,kit.slow,kit.auto,kit.damage],[1.1,6,1.25,.45,1.3,6]);
assert.equal(F.stats({...s,wear:[1,4,7]}).duration,7);
console.log('PASS: nine equipment choices, inventory, three towers, caps, low funds, all 528 question credits, raid, crown, mission and duplicate protection.');
