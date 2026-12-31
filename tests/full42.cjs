const assert=require('node:assert/strict')
const {DSELayout:D}=require('../assets/dse-layout.js')
const {Paper38:H,Full42:F}=require('../assets/paper38.js')
const {Written38:original}=require('../assets/written38.js')
const {RevisionCore:C}=require('../assets/revision-core.js')
global.window={}
require('../bank28/index.js')
const {items}=C.catalogue(window.CF28.items)
const all=items.concat(original)
function figure(src){
 const a=Buffer.from(src.split(',')[1],'base64')
 let w,h
 if(src.startsWith('data:image/png')){
  w=a.readUInt32BE(16);h=a.readUInt32BE(20)
 }else if(src.startsWith('data:image/webp')){
  const type=a.toString('ascii',12,16)
  if(type==='VP8X'){w=a.readUIntLE(24,3)+1;h=a.readUIntLE(27,3)+1}
  else if(type==='VP8L'){w=(a.readUInt32LE(21)&16383)+1;h=(a.readUInt32LE(21)>>14&16383)+1}
  else{w=a.readUInt16LE(26)&16383;h=a.readUInt16LE(28)&16383}
 }else throw Error('Missing asset')
 return {src:'test',w,h}
}
function record(q,zh){
 if(q.custom38)return {}
 const d=require('../'+(zh?(q.p==='2'?'bank38':'bank29'):'bank28')+'/'+q.b+'.json')[q.id]
 return q.mc?{zh,img:figure(d.img),key:d.key,steps:[],reasons:[],tech:''}:{zh,qs:d.qs.map(figure),ms:d.ms.map(figure)}
}

const ids=set=>set.qs.map(q=>q.id)
const simple=F.create(all,{code:'m0-26demo'})
const draw=lang=>F.create(all,{lang,code:'M0-26DEMO'})
assert.deepEqual(ids(simple),ids(draw('zh')))
assert.deepEqual(ids(simple),ids(draw('both')))
assert.throws(()=>F.create(all,{lang:'zh',code:'A0-26DEMO'}))
assert.throws(()=>F.create(all,{code:'BAD-CODE'}))
assert.notDeepEqual(ids(simple),ids(F.create(all,{code:'M0-26DEMP'})))
for(const source of ['archive','original'])for(const difficulty of ['mix','1','2','3']){
 for(let i=0;i<10;i++){
  const set=F.create(all,{source,difficulty})
  assert.equal(set.cfg.difficulty,difficulty)
  assert.equal(set.cfg.source,source)
  assert.deepEqual(ids(set),ids(F.create(all,{code:set.cfg.code})))
  assert.equal(new Set(ids(set)).size,set.qs.length)
  assert.deepEqual(set.parts.map(s=>s.qs.reduce((a,q)=>a+q.m,0)),[36,84,40])
  assert.deepEqual(set.parts[2].qs.map(q=>q.t[0]),[13,14])
  assert.equal(new Set(set.parts[0].qs.map(q=>q.t[0])).size,12)
  if(source==='archive'){
   const b=set.parts[1].qs
   assert.equal(new Set(b.map(q=>q.n)).size,b.length)
  }
 }
}
for(const set of [simple,draw('zh'),draw('both'),F.create(all,{code:'A0-26DEMO'})]){
 const {lang,code}=set.cfg
 const docs=set.qs.map(q=>(lang==='both'?[false,true]:[lang==='zh']).map(l=>record(q,l)))
 for(const teacher of [false,true]){
  const result=F.compose(D,set,docs,teacher)
  assert.equal(result.filter(p=>p.kind==='periodic').length,2)
  assert.equal(result.filter(p=>p.kind==='cover').length,3)
  assert.equal(result.filter(p=>p.kind==='answers'&&!p.omr).length,teacher?0:4)
  assert.equal(result.filter(p=>p.omr).length,1)
  assert.equal(result.some(p=>p.kind==='marking'),teacher)
  const sheet=result.find(p=>p.omr)
  assert.ok(!sheet.ops.some(o=>/樣本|SPECIMEN|18A/.test(o.s)))
  const marks=sheet.ops.filter(o=>o.t==='mark'&&!o.demo)
  assert.equal(marks.filter(o=>o.active).length,144)
  assert.deepEqual(marks.filter(o=>o.fill).map(o=>o.choice),teacher?docs.slice(0,36).map(d=>d[0].key):[])
  assert.equal(result.filter(p=>p.bookmark).length,teacher?8:5)
  if(teacher){
   const start=result.findIndex(p=>p.ms43)
   const end=result.findIndex(p=>p.bookmark==='Paper 1A - worked solutions')
   const ms=result.filter(p=>p.ms43)
   assert.ok(start>result.findIndex(p=>p.bookmark==='Paper 2 - 40 marks'))
   assert.equal(end-start,ms.length)
   assert.deepEqual(result.slice(start,end),ms)
   for(const group of [ms,result.slice(end)])group.forEach((p,i)=>{
    assert.equal(p.folio,i+1)
    assert.equal(p.ops.find(o=>o.t==='t'&&o.x===296&&o.y===809).s,String(i+1))
   })
  }
  for(const p of result)assert.equal(p.ops.filter(o=>o.s==='SET '+code).length,1)
 }
}
console.log('PASS 160 marks, same draw in all languages, teacher answer keys, forms and navigation')
