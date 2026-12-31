const assert=require('node:assert/strict')
const C=require('../assets/revision-core.js').RevisionCore
global.window={}
require('../bank28/index.js')
const all=window.CF28.items,by=new Map(all.map(q=>[q.id,q])),items=all.filter(C.eligible),d=C.diagnostic(items)
assert.equal(d.length,12)
assert.equal(new Set(d.map(q=>q.t[0])).size,12)
let r=C.result({star:true,flag:'diagram'},false,false,100)
assert.equal(r.due,100+C.DAY)
assert.equal(C.result(r,true,false,200).due,r.due)
for(const wait of [3,7,14,0]){
 const when=r.due;r=C.result(r,true,false,when)
 assert.equal(r.due,wait?when+C.DAY*wait:null)
}
assert.ok(r.star&&r.flag==='diagram'&&r.ok&&r.stage===4)
assert.equal(C.result(r,true,true,5).due,C.DAY+5)
assert.equal(C.result({ok:false,due:5200},true,false,5000).due,5200)
const progress=Object.fromEntries(d.map((q,i)=>[q.id,C.result({},i>=5,false,0)]))
assert.equal(C.review(items,progress,100).later.length,5)
assert.equal(C.review(items,progress,C.DAY).due.length,5)
assert.equal(C.review(items,progress,100).topics.length,3)
assert.deepEqual(C.review(items,{},0).topics,[])
for(const key of ['topic','type','skill','source','sub'])assert.ok(C.groups(items,progress,key).length>0)
const acid=C.plan(items,progress,4)
assert.ok(!!acid.ce.length&&!!acid.dse.length)
assert.ok([...acid.ce,...acid.dse].every(q=>!progress[q.id]?.due&&q.t.includes(4)))
assert.equal(C.parse('both.10.'+d.map(q=>q.id).join('.'),by).ids.length,12)
for(const bad of ['en.0.d2015-33','en.0.<b>','both.10.l0','en.3.l0.l0','zh.0.Set03-S1','zh.-1.d2012-1','en.181.l0'])assert.equal(C.parse(bad,by),null)
const legacy=items.find(q=>q.ref&&items.some(x=>x.id!==q.id&&x.ref===q.ref))
assert.equal(C.unique(items.filter(q=>q.ref===legacy.ref)).length,1)
let count=0
for(const q of items.filter(q=>q.p==='1A')){
 const zh=require('../bank29/'+q.b+'.json')[q.id],en=require('../bank28/'+q.b+'.json')[q.id]
 assert.equal(zh.key,en.key)
 assert.ok(zh.img.startsWith('data:image/')&&zh.steps[0]&&zh.reasons.length===4&&zh.reasons.every(Boolean),q.id)
 count++
}
assert.equal(count,539)
console.log('PASS · 539 bilingual records, 12-topic diagnostic, 5 comparison axes, queue, 1/3/7/14 days, duplicate and homework filters')
