const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;global.document={getElementById:()=>null};
const db={};global.localStorage={getItem:k=>JSON.stringify(db[k])};
for(const f of ['championship-core','raid-data','raid-core'])require('../assets/'+f+'.js');
const R=Raid,C=Cup,n=R.today(new Date(2026,11,30)),blank=R.read();
assert.equal(R.date(n),'30 Dec');
assert.equal(R.date(n+2),'1 Jan');
assert.equal(RaidData.length,12);
for(const [i,row] of RaidData.entries()){
 for(const file of row.slice(1,3))assert(fs.existsSync(path.join(__dirname,'../assets',file+'.webp')));
 for(const v of [0,1])for(const k of [0,1]){
  let d=R.move({route:[{i,v}]},k);
  assert.equal(d.length,5);assert.equal(new Set(d.slice(1,4)).size,3);
  assert(d.every(x=>typeof x==='string'&&x.length>0));
 }
}
const q=C.regions[3];db[q.key]={0:{checked:true,selected:0}};
assert.deepEqual(R.missed(3),[1]);
assert.equal(R.plan(blank,n).route[0].reason,'quiz');
db['cf-retest:'+q.path]={0:{passed:true}};
assert.deepEqual(R.missed(3),[]);
db[C.key]={history:[11],last:{records:{1:{ok:true,hint:true}}}};
db['cf-city-v1']={records:[{misses:1}]};
const r=R.plan(blank,n);
assert.deepEqual(r.route.slice(0,2).map(t=>t.i),[1,5]);
assert.deepEqual(r.route.slice(0,2).map(t=>t.reason),['cup','mission']);
blank.days[n]=r;
R.advance(r);assert.equal(r.step,0);
R.answer(r,2);R.answer(r,2);R.answer(r,3);assert.deepEqual(r.moves[0].tries,[2]);
db[R.key]=blank;assert.deepEqual(R.read(),blank);
const events=[];let profile={xp:5};const T={profile:()=>profile,writeProfile:p=>profile=p,progress:()=>({history:events}),logSession:e=>events.push(e)};
R.credit(blank,n,T);assert.equal(events.length,0);
function finish(a){for(let j=0;j<6;j++){R.answer(a,0);R.answer(a,1);R.advance(a)}assert(R.done(a))}
r.moves[3].hint=true;finish(r);assert.equal(R.score(r),4);assert.match(R.report(r),/Corrected/);
R.credit(blank,n,T);R.credit(blank,n,T);assert.equal(events.length,1);assert.equal(profile.xp,65);
const next=R.plan(blank,n+1);assert.equal(next.route[0].reason,'retry');assert.notEqual(next.route[0].v,r.route[0].v);
blank.days[n+1]=next;assert.equal(R.streak(blank,n+1),1);finish(next);assert.equal(R.streak(blank,n+1),2);assert.equal(R.streak(blank,n+3),0);
let s={days:{}},seen=new Set();
for(let d=n;d<n+90;d++){
 const a=s.days[d]=R.plan(s,d);assert.equal(new Set(a.route.map(t=>t.i)).size,3);
 for(const t of a.route)seen.add(t.i+'-'+t.v);
 finish(a);assert.equal(R.score(a),6);assert.equal(R.streak(s,d),d-n+1);
}
assert.equal(seen.size,24);
db[R.key]={days:{1000:{step:1,route:null},2000:null}};
assert.deepEqual(R.read(),{days:{}});
console.log('Daily Raid passed. 48 prompts, 90 daily routes, adaptive inputs, score, retry, rollover, streak and XP.');
require('../assets/coach-index.js');
for (const i of C.regions.keys())for(const v of [0,1]){
 const [,file,q]=R.practice(i,v).match(/href="([^?]+)\?q=(\d+)/);
 assert(CF_TOPICS.find(b=>b.path===file)?.items[q-1]);
}
delete db['cf-retest:'+q.path];
assert.match(R.practice(3,0),/acids-and-bases.html\?q=1&retry=1/);
console.log('All 24 topic and variant practice links plus missed-exam routing passed.');
