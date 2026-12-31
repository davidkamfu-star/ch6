const assert=require('node:assert/strict')
const H=require('../assets/paper38.js').Paper38,C=require('../assets/revision-core.js').RevisionCore,custom=require('../assets/written38.js').Written38
global.window={};require('../bank28/index.js')
const {items,by}=C.catalogue(window.CF28.items)
for(const q of custom)by.set(q.id,q)
const all=items.concat(custom)
const build=(o,ex=[])=>H.build(all,{...H.defaults(o.p),...o},ex)
const sum=qs=>qs.reduce((n,q)=>n+q.m,0)
for(const q of custom){
 assert.equal(sum(q.parts),q.m)
 for(const part of q.parts)for(const a of [part.text,part.answer]){
  assert.ok(/[a-zA-Z]/.test(a[0]))
  assert.ok(a[1].length>=8)
 }
}
for(const p of ['1A','1B','2']){
 const cfg=H.defaults(p)
 for(const lang of ['en','zh','both']){
  const r=build({p,lang}),ids=r.qs.map(q=>q.id)
  assert.equal(sum(r.qs),cfg.target)
  assert.equal(C.unique(r.qs).length,ids.length)
  assert.equal(r.breakdown.reduce((s,t)=>s+t.marks,0),cfg.target)
  assert.deepEqual(C.restore({paper38:p,lang,ids},by,true).ids,ids)
  if(p==='1A')assert.ok(r.breakdown.every(t=>t.marks===3))
  if(p==='2')for(const q of r.qs)for(const folder of ['bank28','bank38']){
   const d=require('../'+folder+'/'+q.b+'.json')[q.id]
   assert.ok(d.qs.length>=2&&d.ms.length>=2)
   for(const img of d.qs.concat(d.ms))assert.match(img,/^data:image\//)
  }
 }
}
assert.equal(H.pool(all,{...H.defaults('1B'),source:'archive'}).length,236)
assert.equal(sum(build({p:'1B',source:'archive'}).qs),84)
assert.throws(()=>build({p:'1B',source:'archive',lang:'both'}))
assert.throws(()=>build({p:'1B',target:1}),/exact/)
assert.throws(()=>build({p:'2',target:30}),/exact/)
assert.throws(()=>build({p:'1A',minutes:-1}))
assert.throws(()=>build({p:'1A',weights:Object.fromEntries(H.ids('1A').map(t=>[t,0]))}))
assert.equal(sum(build({p:'2',source:'original',target:20}).qs),20)
const x=build({p:'1A',difficulty:'1'}),y=build({p:'1A',difficulty:'3'})
assert.ok(x.rate>y.rate+20)
const previous=x.qs.map(q=>q.id)
assert.ok(build({p:'1A',avoid:true},previous).qs.every(q=>!previous.includes(q.id)))
const weighted=build({p:'1A',target:20,weights:Object.fromEntries(H.ids('1A').map(t=>[t,t===4?3:t===7?1:0]))})
assert.deepEqual(weighted.breakdown.map(t=>t.marks),[15,5])
const [a,b]=custom
const r=H.report([a,b],{},{[a.id]:3},all)
assert.equal(r.earned,3);assert.equal(r.assessed,5);assert.equal(r.total,11)
const mixed=H.report([a,b,x.qs[0]],{[x.qs[0].id]:true},{[a.id]:0,[b.id]:6},all)
assert.equal(mixed.earned,7);assert.equal(mixed.assessed,12)
const elective=H.report(build({p:'2'}).qs,{},{"paper2-13":13,"paper2-14":20},all)
assert.equal(elective.practice[0].id,'ws38-25')
console.log('Paper selection, bilingual assets, partial scoring, restoration, exclusions and repairs passed.')
const fs=require('node:fs'),path=require('node:path')
for(const role of ['Student','Teacher']){
 const f='bank38/Chemistry_1B_'+role+'.pdf'
 assert.ok(fs.readFileSync(path.join(__dirname,'..',f)).subarray(0,4).toString()==='%PDF')
 assert.ok(fs.readFileSync(path.join(__dirname,'../assets/revision.js'),'utf8').includes('href="'+f+'"'))
}
