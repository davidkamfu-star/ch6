'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=__dirname+'/../',mem=new Map(),localStorage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
const c={localStorage}
vm.runInNewContext(['records','daily','topics7','exam-sheets','exam-engine','paper2/bank'].map(n=>fs.readFileSync(dir+n+'.js','utf8')).join('\n;')+'\nthis.E=Exam12;this.S=ExamSheets;this.R=MathRecords;this.items=DATA.items',c)
const {E,S,R,items}=c
const empty=R.snapshot(E.map),cfg=(p,mode='year')=>({p,mode,year:2026,count:3,mins:5}),now=Date.now()-800000
let assets=0
for(let q of E.map.values()){
 if(q.p===2)assert.equal(q.answer,items.find(u=>u.id===q.id).answer)
 for(let lang of ['ZH','EN']){
  const id=q.id+lang
  const files=q.p===2?[id,id+'m']:S[id].flat().map(x=>x[0])
  assert(files.length>=2)
  for(let f of files){
   const src=fs.readFileSync(dir+'exam-media/'+f+'.webp')
   assert.equal(src.subarray(8,12).toString(),'WEBP')
   assert.equal(src.readUInt32LE(4)+8,src.length)
   assets++
  }
 }
}
for(let p of [1,2]){
 for(let year=2012;year<=2026;year++){
  const qs=E.pool({...cfg(p),year},empty)
  assert.equal(qs.length,p===1?(year===2016?20:19):45)
  assert(qs.every((q,i)=>q.n===i+1&&q.year===year&&q.p===p))
  assert.equal(E.total(qs,x=>x.max),p===1?105:45)
 }
 assert.equal(E.pool(cfg(p,'weak'),empty).length,0)
 for(const topic of new Set(E.all(p).map(q=>String(q.topic)))){
  const qs=E.pool({...cfg(p,'topic'),topic},empty)
  assert(qs.length&&qs.every(q=>q.p===p&&String(q.topic)===topic))
 }
 for(let count of [1,3,5,10,15,19,30,45]){
  const qs=E.pool({...cfg(p,'mix'),count},empty)
  assert.equal(qs.length,Math.min(count,p===1?19:45))
  assert.equal(new Set(qs).size,qs.length)
 }
}
let db=E.empty(),x=cfg(2,'mix'),s=db.session=E.create(x,E.pool(x,empty),now)
let [u,v,w]=s.ids;s.answers[u]=E.map.get(u).answer;s.answers[v]=E.map.get(v).answer==='A'?'B':'A'
s.flags[v]=true;E.tick(s,now+9000);s.i=1;E.save(db)
let other=E.read();db=E.read();s=db.session
assert.equal(s.flags[v],true);assert.equal(s.answers[u],E.map.get(u).answer)
assert.equal(E.left(s,now+2000),298);assert.equal(E.left(s,now+302000),0)
E.submit(s,now+512000);E.submit(s,now+550000)
assert.equal(s.finish,s.end);assert(s.timeout);assert.equal(s.ms[v],291000)
assert.equal(E.results(s).got,1);assert.equal(E.results(s).blank.length,1)
E.log(s);E.log(s);assert(E.archive(db));E.save(db);assert.throws(()=>E.save(other))
assert.equal(R.snapshot(E.map).attempts.length,3);assert.equal(R.snapshot(E.map).attempts.filter(a=>!a.score).length,2)
assert(E.pool(cfg(2,'weak'),R.snapshot(E.map)).some(q=>q.id===v))
x=cfg(1,'mix');s=db.session=E.create(x,E.pool(x,empty),now+400000)
s.answers[s.ids[0]]='x = 2';s.manual[s.ids[1]]=true
E.submit(s,now+470000);assert.equal(s.status,'mark');assert.equal(s.timeout,false)
assert.equal(E.results(s).blank.length,1);E.log(s);assert.equal(R.snapshot(E.map).attempts.length,3);s.status='done';assert.throws(()=>E.log(s))
for(let id of s.ids){s.grades[id]=0;s.causes[id]=1}
s.grades[s.ids[0]]=E.map.get(s.ids[0]).max;delete s.causes[s.ids[0]]
E.log(s);assert(E.archive(db));E.save(db)
const snapshot=R.snapshot(E.map);assert.equal(snapshot.attempts.length,6);assert.equal(R.validate(snapshot,E.map).attempts.length,6)
assert.equal(R.analyse(snapshot,E.map).wrong.length,4);assert.equal(E.read().history.length,2)
assert(E.pool(cfg(1,'weak'),snapshot).length>=2)
console.log('PASS',assets,'bilingual media, 30 full papers, all topics, mixed & weakness selection, draft restore, timing, flags, blanks, MC, self-marks, stale tabs, notebook and backups')
