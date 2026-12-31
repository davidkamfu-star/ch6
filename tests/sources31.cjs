const assert=require('node:assert/strict'),fs=require('node:fs')
const C=require('../assets/revision-core.js').RevisionCore
global.window={}
require('../bank28/index.js')
require('../assets/audit31.js')
const raw=window.CF28.items,{items,by}=C.catalogue(raw)
const review=window.audit31
assert.equal(new Set(review.map(r=>r.id)).size,24)
const restored=review.filter(r=>r.mode==='restored')
assert.deepEqual(restored.map(r=>r.id).sort(),[24,57,148,152,175,197,259,480,534,568,660,867].map(n=>'l'+n).sort())
const mc=items.filter(q=>q.s==='HKCEE'&&q.mc)
assert.equal(mc.length,577)
assert.equal(new Set(mc.map(q=>q.y+'-'+Number(q.n))).size,577)
assert.equal(mc.filter(q=>q.comparison==='Matched').length,573)
assert.deepEqual(mc.filter(q=>q.comparison==='Conflict').map(q=>q.id),['l34','l808'])
assert.deepEqual(mc.filter(q=>q.comparison==='No letter').map(q=>q.id),['l169','l718'])
for(const q of mc)if(q.comparison!=='Matched')assert.ok(!C.eligible(q))
for(const r of review){
 const q=by.get(r.id),d=require('../bank28/'+q.b+'.json')[r.id]
 assert.equal(q.ref,r.ref)
 assert.equal(q.originalRef||q.ref,r.old)
 assert.equal(r.mode,q.review31)
 assert.ok(r.student&&r.teacher&&r.zh&&r.en&&d.note)
 if(C.eligible(q))assert.ok(r.url.startsWith('https://'))
 if(r.mc&&C.eligible(q))assert.equal(q.comparison,'Matched')
 assert.equal(C.eligible(q),['restored','corrected'].includes(r.mode))
 assert.ok(d.credit.includes(q.ref))
}
for(const [id,ref] of [[24,'87/II/1'],[197,'91/II/16'],[534,'91/II/6'],[152,'96/I/9a'],[568,'96/I/9b'],[660,'97/I/9a'],[148,'97/II/9'],[75,'02/II/26'],[466,'02/II/6'],[57,'05/II/9'],[867,'05/II/19'],[175,'10/II/45']]){
 assert.equal(by.get('l'+id).ref,'CE/'+ref)
}
const sheet=restored.map(r=>by.get(r.id))
assert.equal(C.unique(sheet).length,12)
assert.equal(sheet.filter(q=>!q.mc).reduce((a,q)=>a+q.m,0),25)
const sets=[...fs.readFileSync(__dirname+'/../qa.html','utf8').matchAll(/href="revision.html#set=([^"]+)"/g)].map(x=>C.parse(x[1],by).ids)
assert.deepEqual(sets.map(x=>x.length),[8,4])
assert.ok(sets[0].every(id=>by.get(id).mc)&&sets[1].every(id=>!by.get(id).mc))
assert.deepEqual(sets.flat().sort(),sheet.map(q=>q.id).sort())
assert.equal(C.restore({ids:['l169','l197'],a:{l169:'B',l197:'C'},lang:'en'},by,true).ids.join(','),'l197')
assert.equal(C.restore({ids:['l259'],answers:{l259:{checked:true,shown:true}}},by).answers.l259.checked,false)
assert.equal(by.get('l465'),by.get('l148'))
console.log('PASS · Phase 31 sources, status, history and teacher sets')
for(const [mode,n,marks] of [['mc',8,8],['written',4,25],['all',12,33],['unknown',0,0]]){
 const chosen=C.reviewedWorksheet(items,mode)
 assert.equal(chosen.length,n)
 assert.ok(chosen.every(q=>C.eligible(q)&&q.s==='HKCEE'&&q.review31==='restored'))
 assert.equal(chosen.reduce((sum,q)=>sum+q.m,0),marks)
 if(n){
  const ids=chosen.map(q=>q.id)
  assert.deepEqual(C.parse('en.0.'+ids.join('.'),by).ids,ids)
  assert.deepEqual(ids.slice().sort(),(mode==='all'?sets.flat():sets[mode==='mc'?0:1]).slice().sort())
 }
}
assert.deepEqual(C.reviewedWorksheet([{...by.get('l24'),a:'D'}],'all'),[])
