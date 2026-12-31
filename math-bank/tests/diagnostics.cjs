const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8'),mem=new Map()
const ctx={localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}}
vm.runInNewContext(['records','daily','topics7','diagnostics'].map(read).join('\n;')+'\nthis.X=Diagnosis;this.R=MathRecords;this.D=Daily;this.m=Daily.index(rows7,topics7)',ctx)
const {m,R,D,X}=ctx,now=Date.now(),day=R.day(now),ago=n=>now-n*86400000
const check=(attempts=[],p=0,d=0)=>X.dataset(m,{attempts},day,p,d)
assert.equal(m.size,961)
const empty=check()
assert.equal(empty.topics.length,57);assert.equal(empty.n,0);assert.equal(empty.avg,null)
assert.equal(empty.axes.filter(a=>a.rate===null).length,6)
assert.equal(empty.priority.length,0);assert.equal(empty.bands.length,3)
assert.equal(new Set(X.groups.flatMap(x=>x[2])).size,57)
assert.equal(X.groups.flatMap(x=>x[2]).length,57)
let combos=0
for(const [id,q] of m){
 assert(X.axis(q.topic)>=0&&X.axis(q.topic)<6,id)
 const a=check([{id,score:0,at:ago(0)}])
 assert.equal(a.active,X.axis(q.topic))
 assert.equal(a.axes[a.active].n,1)
 assert.equal(a.axes[a.active].rate,0)
 assert.equal(a.priority.length,0)
}
for(let paper of [0,1,2])for(let days of [0,7,30]){
 const demo=X.dataset(m,X.example(m),day,paper,days)
 assert(demo.axes.every(a=>a.n>0));assert.equal(demo.n,demo.axes.reduce((a,x)=>a+x.n,0))
 assert.equal(demo.n,demo.topics.reduce((a,x)=>a+x.n,0))
 assert.equal(demo.max,demo.bands.reduce((a,x)=>a+x.max,0))
 assert(demo.topics.every(x=>x.pool.every(q=>!paper||q.p===paper)))
 for(const item of demo.topics){
  const ids=X.choose(m,[],3,String(item.name))
  assert.equal(ids.length,Math.min(item.pool.length,3))
  assert(ids.every(k=>m.get(k).topic===item.name))
  assert.equal(ids.length,new Set(ids).size)
  combos++
 }
 for(let axis=0;axis<6;axis++){
  const ids=X.choose(m,[],3,null,axis,paper)
  assert.equal(ids.length,3);assert(ids.every(k=>X.axis(m.get(k).topic)===axis&&(!paper||m.get(k).p===paper)))
  combos++
 }
}
assert.equal(mem.size,0)
const id='2026-01',id2='A1-2026-2',a=(id,at,score,seconds)=>({id,at,score,seconds})
let l=[a(id,ago(7),0),a(id,ago(6),1,45),a(id2,ago(5),2,90),a(id2,ago(2),0)]
let u=check(l,0,7)
assert.equal(u.n,2);assert.equal(u.max,4);assert.equal(u.score,1)
assert.equal(u.initial,0);assert.equal(u.full,1)
assert.equal(u.repeated.length,1);assert.equal(u.avg,45)
assert.equal(u.periods.reduce((n,r)=>n+r.n,0),3)
assert.equal(check([...l,a(id2,ago(0),3)]).repeated.length,0)
assert.equal(check([a(id2,ago(0),4),a(id,ago(0),-1)]).n,0)
const same=[...m.values()].filter(q=>q.topic===3).slice(0,3)
const answers=same.map((q,i)=>a(q.id,ago(2),+(i===0)))
assert.equal(check(answers.slice(1)).priority.length,0)
assert.equal(check(answers).priority.length,1)
assert.equal(check([...answers,a(same[2].id,ago(1),1)]).priority.length,0)
const test=X.choose(m,[])
assert.equal(test.length,6);assert.equal(new Set(test.map(id=>X.axis(m.get(id).topic))).size,6)
assert(test.every(id=>m.get(id).p===2))
const daily=D.prefs();D.save(daily,D.make(daily,m,R.analyse({attempts:[],bookmarks:[]},m)))
const old=JSON.stringify(D.active())
const run=X.start(test,'quick');assert.equal(X.activeRun().uid,run.uid)
assert.equal(JSON.stringify(D.active()),old)
const two={}
for(let j=0;j<test.length;j++){
 const q=m.get(test[j]),rec=R.mark(two,q.id,'Z',q.answer)
 rec.answer=q.answer==='A'?'B':'A';rec.seconds=60+j
}
R.write({two})
assert.equal(D.graded(run).size,6)
const oldAttempt=R.snapshot(m).attempts[0]
for(let j=0;j<9;j++){
 R.setReason(oldAttempt,j,m);assert.equal(R.snapshot(m).attempts[0].reason,j)
}
const backup=R.snapshot(m)
R.validate(backup,m);mem.clear();R.restore(backup,m)
assert.equal(R.snapshot(m).attempts[0].reason,8)
assert.equal(R.snapshot(m).attempts[0].seconds,60)
for(const a of backup.attempts){delete a.seconds;a.reason=null}
assert.equal(R.validate(backup,m).attempts.length,6)
for(let r of [9,10,-1,'3']){
 backup.attempts[0].reason=r;assert.throws(()=>R.validate(backup,m))
}
assert.equal(R.reasons[0].length,R.reasons[1].length)
console.log('OK: 961 items, 57 topics, 6 areas,',combos,'filtered sets. First/latest, marks, time, misses, eligibility, example isolation, run, backup checks passed.')
