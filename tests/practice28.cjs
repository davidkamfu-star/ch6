const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const base=path.resolve(__dirname,'..')
global.window={}
require(path.join(base,'bank28/index.js'))
require(path.join(base,'assets/lessons28.js'))
const {items}=window.CF28
assert.equal(new Set(items.map(x=>x.id)).size,1682)
const packs={},ids=new Set(),years=new Set()
for(const x of items){
 const d=(packs[x.b]??=require(path.join(base,'bank28',x.b+'.json')))[x.id]
 assert.ok(d&&d.credit&&x.t.every(t=>window.lesson28[t].length===7)&&x.c.length&&x.sk.length,x.id)
 assert.equal(/(onerror=|javascript:|<script|onload=)/i.test(JSON.stringify(d)),false)
 if(x.mc&&!x.deleted)assert.match(d.key,/^[A-D]$/)
 if(x.p==='1A'){
  assert.match(d.img,/^data:image\//);assert.equal(d.reasons.length,4)
  assert.equal(d.labels.length,4);assert.ok(d.steps.length&&d.tip&&d.tech)
  if(d.opts)assert.equal(d.opts.length,4)
  for(let o of x.old)assert.equal('ABCD'[o[2]],d.key)
  ids.add(x.id)
  if(x.deleted)assert.equal(x.id,'d2015-33')
  else assert.ok(Number.isFinite(x.r)&&x.r>=0&&x.r<=100)
 }else if(x.legacy){
  assert.equal(x.ref,d.ref);assert.ok(d.question&&d.why)
  if(x.mc)assert.equal(d.opts.length,4)
  else assert.ok(d.work?.length||d.points?.length)
 }else{
  assert.ok(x.m>0&&d.qs.length&&d.ms.length)
  assert.ok([...d.qs,...d.ms].every(v=>v.startsWith('data:image/webp;base64,')))
  if(x.p==='1B')x.years.forEach(y=>years.add(y))
 }
}
for(let y=2012;y<=2026;y++)for(let i=1;i<=36;i++)assert.ok(ids.has('d'+y+'-'+i))
assert.equal(years.size,15)
for(let [n,count] of [['1B',236],['2',2],['1A',540],['HKCEE',804],['HKALE',100]])assert.equal(items.filter(q=>q.p===n||q.s===n).length,count)
assert.equal(items.filter(q=>q.deleted).length,1)
assert.equal(items.filter(q=>q.a==='D').length,10)
assert.equal(items.flatMap(q=>q.old||[]).length,528)
assert.equal(items.filter(q=>q.old?.length).length,527)
assert.equal(items.filter(q=>q.old?.length===2)[0].id,'d2026-6')
assert.equal(fs.readFileSync(path.join(base,'bank28/coverage.csv'),'utf8').trim().split('\n').length,1683)
console.log('Question records, answer links, topic coverage and annual totals verified')
