const assert=require('node:assert/strict')
const {DSELayout:D}=require('../assets/dse-layout.js')
const {Paper38:H}=require('../assets/paper38.js')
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
function check(p,qs,lang){
 const cfg={...H.defaults(p),lang,target:qs.reduce((s,q)=>s+q.m,0)}
 const docs=qs.map(q=>(lang==='both'?[false,true]:[lang==='zh']).map(l=>record(q,l)))
 const sets=[false,true].map(teacher=>D.compose({cfg,qs},docs,teacher))
 for(const [i,pages] of sets.entries()){
  const forms=pages.filter(p=>p.kind==='answers')
  assert.ok(pages[0].ops.some(o=>o.s==='2026-MOCK'))
  const table=pages.findIndex(p=>p.kind==='periodic')
  assert.ok(table>1)
  const marks=pages.findIndex(p=>p.kind==='marking')
  if(marks!==-1)assert.ok(i&&marks>table)
  for(const [j,page] of pages.entries()){
   if(!page.omr&&j<=table)assert.equal(page.folio,j+1)
   for(const o of page.ops){
    if(o.t==='i'){
     // Marking scans include the entire marks column, centred on x=508.
     if(page.ms43&&p==='2'){
      assert.ok(o.x>=54&&o.x+o.w<=525&&o.y>=page.top-10&&o.y+o.h<=752.01)
      assert.ok(o.crop[0]>=0&&o.crop[2]>0&&o.crop[0]+o.crop[2]<=1.00000001)
     }else assert.ok(o.y+o.h<=752.01&&o.x+o.w<=542)
     assert.ok(o.crop[1]>=0&&o.crop[3]>0&&o.crop[1]+o.crop[3]<=1.00000001)
    }
    if(o.t==='mask')assert.ok(o.y>=0&&o.y+o.h<=752.01)
   }
  }
  if(p==='1A'){
   assert.equal(forms.length,1)
   const sheet=forms[0]
   assert.doesNotMatch(D.svg(sheet,0),/SPECIMEN|樣本|18A/)
   assert.ok(!sheet.ops.some(o=>o.t==='r'&&o.x>=509&&o.y<40))
   const cells=sheet.ops.filter(o=>o.t==='mark'&&!o.demo)
   assert.equal(cells.length,400)
   for(const cell of cells)assert.equal(cell.fill,!!i&&cell.number<=qs.length&&cell.choice===docs[cell.number-1][0].key)
   assert.equal(pages.flatMap(p=>p.ops).filter(o=>o.t==='i').length,qs.length*(lang==='both'?2:1))
  }else if(p==='2'){
   assert.equal(forms.length,i?0:qs.reduce((s,q)=>s+Math.ceil(q.m/10),0))
   forms.forEach((b,j)=>assert.equal(b.folio,j+1))
  }else{
   const books=pages.filter(p=>p.kind==='book')
   for(const [index,b] of books.entries()){
    const y=[1,3,5,7].includes(index)?139:67
    assert.ok(b.ops.some(o=>o.t==='r'&&o.w===481&&o.y===y))
    assert.equal(b.ops.filter(o=>o.angle===-90).length,2)
   }
  }
 }
 assert.equal(sets[0].findIndex(p=>p.kind==='periodic'),sets[1].findIndex(p=>p.kind==='periodic'))
 return sets[0]
}
for(const lang of ['en','zh','both']){
 for(const n of [1,5,11,12,18,24,35,36]){
  const cfg={...H.defaults('1A'),lang,target:n}
  check('1A',H.build(all,cfg,[],()=>.4).qs,lang)
 }
 for(const p of ['1B','2'])for(const source of ['original','archive']){
  if(p==='1B'&&source==='archive'&&lang!=='en')continue
  const cfg={...H.defaults(p),lang,source}
  if(p==='2'&&source==='original')cfg.target=20
  const {qs}=H.build(all,cfg,[],()=>.25)
  check(p,qs,lang)
  if(p==='2')for(const q of qs)check('2',[q],lang)
 }
}
const pool=H.pool(all,{...H.defaults('1B'),source:'archive'})
let images=0
for(const q of pool){
 const paper=check('1B',[q],'en')
 const pics=paper.flatMap(p=>p.ops).filter(o=>o.t==='i')
 images+=pics.length
 if(['Set05-S1','Set06-S16','Set07-S11','Set07-S19','Set07-S25'].includes(q.id)){
  const [,top,,height]=pics.at(-1).crop
  assert.ok(top+height<.8)
 }
}
assert.equal(images,296)
console.log('2026 layouts, custom totals, separate booklets, student/teacher keys and all '+images+' archive extracts passed.')

