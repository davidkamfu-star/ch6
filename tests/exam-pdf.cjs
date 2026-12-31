const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {ExamPDF}=require('../assets/exam-pdf.js')
const {DSELayout}=require('../assets/dse-layout.js')
const {Paper38}=require('../assets/paper38.js')
const {RevisionCore:C}=require('../assets/revision-core.js')
const {Written38}=require('../assets/written38.js')
global.window={}
require('../bank28/index.js')
const {items}=C.catalogue(window.CF28.items)
const fonts=ExamPDF.fontNames.map(n=>require('../assets/exam-fonts/'+n+'.json'))
const rows=items.filter(q=>q.s==='HKDSE'&&q.p==='1A'&&C.eligible(q)&&!q.alias)
const byYear=rows.filter(q=>q.y===2025).sort((a,b)=>+a.n-b.n)
function get(q,lang){
 const d=require('../'+(lang==='zh'?'bank29':'bank28')+'/'+q.b+'.json')[q.id]
 const bytes=Buffer.from(d.img.split(',')[1],'base64')
 assert.equal(bytes[24],8)
 assert.equal(bytes[25],0)
 return {...d,zh:lang==='zh',img:{src:d.img,w:bytes.readUInt32BE(16),h:bytes.readUInt32BE(20)}}
}
function checkFonts(entries){
 for(const p of entries)for(const o of p.ops){
  if(o.t==='t')for(const ch of o.s)assert.ok(fonts.some(f=>Object.hasOwn(f.table,ch)),ch+' in '+o.s)
 }
}
async function run(){
 assert.equal(byYear.length,36)
 for(const n of [36,100]){
  const sheet=DSELayout.answerPage(n)
  const pdf=await ExamPDF.build([sheet],fonts)
  const file='Chemistry_Answer_Sheet_'+n+'.pdf'
  assert.ok(Buffer.from(await pdf.arrayBuffer()).equals(fs.readFileSync(path.join(__dirname,'../bank38',file))),file)
 }
 for(const n of [0,101,2.5])assert.throws(()=>DSELayout.answerPage(n))
 assert.throws(()=>DSELayout.answerPage(2,['A','X']))
 assert.throws(()=>DSELayout.answerPage(2,['A']))
 for(const lang of ['en','zh']){
  const cfg={...Paper38.defaults('1A'),lang}
  const docs=byYear.map(q=>[get(q,lang)])
  for(const teacher of [false,true]){
   const pages=DSELayout.compose({cfg,qs:byYear},docs,teacher)
   assert.deepEqual(pages.filter(x=>x.kind==='questions').map(x=>x.ops.filter(o=>o.t==='i').length),[5,4,6,2,3,4,4,2,3,3])
   assert.ok(pages[7].ops.some(o=>o.s===(lang==='en'?'PART II':'第二部分')))
   assert.equal(pages[11].wide,true)
   const bubbles=pages[12].ops.filter(o=>o.t==='mark'&&o.active)
   assert.equal(bubbles.length,144)
   for(const [i,q] of byYear.entries())for(let j=0;j<4;j++)assert.equal(bubbles[i*4+j].fill,teacher&&q.old[0][2]===j)
   assert.equal(pages.some(p=>p.kind==='marking'),teacher)
   const file='Chemistry_1A_2025_'+lang.toUpperCase()+'_'+(teacher?'Teacher':'Student')+'.pdf'
   const pdf=await ExamPDF.build(pages,fonts)
   const bytes=Buffer.from(await pdf.arrayBuffer())
   assert.ok(bytes.equals(fs.readFileSync(path.join(__dirname,'../bank38',file))),file+' should match the current generator')
   assert.match(bytes.subarray(-120).toString(),/startxref\n\d+\n%%EOF/)
  }
  const latest=rows.filter(q=>q.y===2026).sort((a,b)=>+a.n-b.n)
  assert.equal(latest.length,36)
  const data=latest.map(q=>[get(q,lang)])
  for(const teacher of [false,true]){
   const pages=DSELayout.compose({cfg,qs:latest},data,teacher)
   assert.deepEqual(pages.filter(x=>x.kind==='questions').map(x=>x.ops.filter(o=>o.t==='i').length),[5,4,5,4,2,4,4,4,2,2])
   const figures=pages[7].ops.filter(o=>o.t==='i')
   assert.equal(figures[2].crop[1],0)
   assert.ok(figures[3].crop[1]>0)
   const sheet=pages.find(p=>p.omr)
   const marks=sheet.ops.filter(o=>o.t==='mark'&&!o.demo)
   assert.equal(marks.length,400)
   for(const [i,o] of marks.entries()){
    assert.equal(o.number,1+Math.floor(i/4))
    assert.equal(o.choice,'ABCD'[i%4])
    assert.equal(o.fill,teacher&&i<144&&latest[o.number-1].old[0][2]===i%4)
    assert.ok(o.w>2*o.h&&o.ink==='#cf697e')
   }
   checkFonts(pages)
   const file='Chemistry_1A_2026_'+lang.toUpperCase()+'_'+(teacher?'Teacher':'Student')+'.pdf'
   const pdf=await ExamPDF.build(pages,fonts)
   assert.ok(Buffer.from(await pdf.arrayBuffer()).equals(fs.readFileSync(path.join(__dirname,'../bank38',file))),file)
  }
  const complete=DSELayout.compose({cfg:{...cfg,full:true},qs:latest},data,false)
  assert.equal(complete.length,12)
  assert.equal(complete[11].omr,true)
  for(let i=0;i<rows.length;i+=36){
   const qs=rows.slice(i,i+36)
   const pages=DSELayout.compose({cfg,qs},qs.map(q=>[get(q,lang)]),true)
   checkFonts(pages)
   const images=pages.filter(p=>p.kind==='questions').flatMap(p=>p.ops.filter(o=>o.t==='i'))
   assert.equal(images.length,qs.length)
   assert.equal(pages.flatMap(p=>p.ops.filter(o=>o.t==='mask')).length,qs.length)
   for(const a of images)assert.ok(a.x+a.w<=540&&a.y+a.h<=743)
  }
 }
 for(const lang of ['en','zh','both'])for(const p of ['1B','2']){
  const qs=Written38.filter(q=>q.p===p)
  const cfg={...Paper38.defaults(p),lang}
  checkFonts(DSELayout.compose({cfg,qs},[],true))
 }
 console.log('All 1,078 bilingual scans, 2025 and 2026 page breaks, answer grids, font coverage and eight annual PDF samples passed')
}
run().catch(error=>{console.error(error);process.exitCode=1})
