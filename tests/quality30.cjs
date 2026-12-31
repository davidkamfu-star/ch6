const assert=require('node:assert/strict'),fs=require('node:fs')
const C=require('../assets/revision-core.js').RevisionCore
global.window={}
require('../bank28/index.js')
const raw=window.CF28.items,{items,by}=C.catalogue(raw),graded=items.filter(C.eligible)
assert.equal(items.length,1662)
assert.equal(graded.length,1651)
assert.equal(by.size,1682)
assert.equal(C.unique(graded).length,1643)
assert.deepEqual(raw.filter(q=>q.a==='D').map(q=>q.id),[34,94,169,351,615,681,694,718,747,808].map(n=>'l'+n))
let inline=0
for(const q of raw){
 const d=require('../bank28/'+q.b+'.json')[q.id],dst=by.get(q.id)
 if(d.inlineOptions){inline++;assert.ok(q.mc&&q.legacy)}
 if(q.archiveKey)assert.equal(d.key,q.archiveKey)
 if(q.alias){
  assert.equal(dst.ref,q.ref);assert.equal(dst.archiveKey,q.archiveKey)
  assert.ok(q.c.every(c=>dst.c.includes(c))&&q.t.every(t=>dst.t.includes(t)))
 }
 if(!C.eligible(q)){
  assert.equal(C.parse('en.1.'+q.id,by),null)
  if(q.legacy)assert.ok(d.note)
 }
}
assert.equal(inline,74)
const old={l328:{ok:true,last:12,star:true,flag:'question'},l713:{ok:false,last:15,flag:'worked'}}
const next=C.migrate(raw,old)
assert.equal(next.l713.ok,false)
assert.ok(next.l713.star&&next.l713.flag.includes('question')&&!next.l328)
assert.deepEqual(C.migrate(raw,next),next)
assert.equal(C.migrate(raw,{}, {[by.get('l713').legacy]:{choice:'B',checked:true}}).l713.ok,true)
assert.equal(C.parse('en.5.l328',by).ids[0],'l713')
assert.equal(C.parse('en.5.l328.l713',by),null)
assert.equal(C.parse('en.5.l606.l657',by),null)
const trial=C.restore({ids:['l169','l328','l713','x'],lang:'en',at:1,a:{l328:'B'},deadline:99},by,true)
assert.deepEqual(trial.ids,['l713']);assert.equal(trial.a.l713,'B');assert.equal(trial.deadline,99)
assert.equal(C.restore({ids:['l351'],lang:'en'},by,true),null)
assert.equal(C.result({independent:true},true,true).independent,false)
for(let year=2012;year<=2026;year++){
 const annual=graded.filter(q=>q.s==='HKDSE'&&(q.years||[q.y]).includes(year)).sort((a,b)=>C.paperOrder(a,b,year))
 const mc=annual.filter(q=>q.p==='1A')
 assert.deepEqual(annual.slice(0,mc.length),mc)
 assert.deepEqual(mc.map(q=>+q.n),Array.from({length:36},(_,i)=>i+1).filter(n=>year!==2015||n!==33))
}
for(let i=1;i<=14;i++)assert.ok(graded.some(q=>q.t.includes(i)))
for(const file of ['index.html','revision.html','practice.html'])assert.ok(!fs.readFileSync(__dirname+'/../'+file,'utf8').includes('preview.js'))
console.log('PASS · Phase 30 catalogue, notes, imports, links, assignments, paper order, topics')
for(const asset of ['assets/revision.css','assets/practice28.css']){
 const css=fs.readFileSync(__dirname+'/../'+asset,'utf8')
 assert.ok(!css.includes('window.')&&!css.includes('function ')&&css.includes('@media'))
 assert.equal(css.split('{').length,css.split('}').length)
}
