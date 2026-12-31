const assert=require('node:assert/strict')
const {Credits43,Widths43}=require('../assets/marking43-data.js')
const {Marking43}=require('../assets/marking43.js')
const {ExamPDF}=require('../assets/exam-pdf.js')
const {Written38}=require('../assets/written38.js')
const {RevisionCore:C}=require('../assets/revision-core.js')
const art=require('../bank38/marking43-figures.json')
const fonts=ExamPDF.fontNames.map(n=>require('../assets/exam-fonts/'+n+'.json'))
global.window={}
require('../bank28/index.js')
const archive=C.catalogue(window.CF28.items).items.filter(q=>q.p==='1B'&&q.s==='HKDSE'&&C.eligible(q)&&!q.alias)
assert.equal(archive.length,236)
assert.equal(Object.keys(Credits43).length,archive.length+Written38.length)
const score=pages=>pages.flatMap(p=>p.ops).reduce((v,x)=>v+(x.award||0),0)
const images=new Map()
for(const pics of Object.values(art))for(const f of pics){
 images.set(f.src,{width:f.w,height:f.h,colors:f.colors,chunks:[Buffer.from(f.src.split(',')[1],'base64')],filter:'/DCTDecode'})
}
function inspect(qs,lang){
 const cfg={lang,p:qs[0].p}
 const pages=Marking43.compose({cfg,qs},qs.map(q=>[{figures:art[q.id]}]))
 assert.equal(score(pages),qs.reduce((a,q)=>a+q.m,0))
 for(const p of pages){
  assert.equal(p.ms43,true)
  assert.equal(p.ops.filter(op=>['Marks','分數'].includes(op.s)).length,1)
  for(const op of p.ops){
   assert.ok((op.y>=35&&op.y+(op.h||0)<=780)||op.y===809,JSON.stringify([op.t,op.x,op.y,op.h]))
   if(op.award)assert.equal(op.x,508)
   if(op.t!=='t')continue
   assert.ok(!/Teacher notes|Teaching notes|FULL KEY|BOOK REF|Follow-up|undefined|SPECIMEN|樣本 SPECIMEN/.test(op.s),op.s)
   for(const ch of op.s)assert.ok(fonts.some(f=>f.table[ch]),ch+' in '+op.s)
   if(op.x>=97&&op.x<493){
    const right=op.x+[...op.s].reduce((v,ch)=>v+(Widths43[ch]??1000)*op.size/1000,0)
    assert.ok(right<496,right+' '+op.s)
   }
  }
 }
 return pages
}
async function run(){
 for(const q of archive.concat(Written38)){
  const lines=Credits43[q.id]
  assert.equal(lines.reduce((a,r)=>a+r[2],0),q.m,q.id)
  if(q.custom38)for(const [i,m]of q.parts.entries()){
   const first=lines.findIndex(r=>r[0]==='('+'ab'[i]+')')
   assert.ok(first>=0)
   assert.equal(lines.slice(first,first+m.m).filter(r=>r[2]===1&&r[3]).length,m.m)
  }
  const pages=inspect([q],'en')
  assert.equal(pages.length,1)
  assert.equal(pages[0].ops.filter(o=>o.t==='i').length,art[q.id]?.length||0)
 }
 const pages=inspect(archive,'en')
 for(const p of ['1B','2'])for(const lang of ['en','zh','both']){
  const list=Written38.filter(q=>q.p===p)
  inspect(list,lang)
 }
 const pdf=await ExamPDF.build(pages,fonts,()=>{},src=>images.get(src))
 if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],Buffer.from(await pdf.arrayBuffer()))
 console.log('PASS',archive.length,'archived groups,',Written38.length,'original questions,',Object.values(art).flat().length,'diagrams,',score(pages),'archived marks')
}
run().catch(err=>{console.error(err.stack?.slice(0,650));process.exitCode=1})
