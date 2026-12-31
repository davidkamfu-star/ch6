const assert=require('node:assert/strict')
const {compose,svg}=require('../assets/dse-layout.js').DSELayout
const {Written38}=require('../assets/written38.js')
const {Paper38}=require('../assets/paper38.js')
const img={src:'data:image/png;base64,AA==',w:1200,h:1450}
function test(p,qs,docs,lang,teacher){
 const cfg={...Paper38.defaults(p),lang,target:qs.reduce((a,q)=>a+q.m,0)}
 const pages=compose({cfg,qs},docs,teacher)
 const pagesOf=kind=>pages.filter(p=>p.kind===kind)
 assert.equal(pages[0].kind,'cover')
 assert.equal(pagesOf('periodic').length,1)
 assert.ok(pagesOf('periodic')[0].ops.some(op=>op.s==='35.5'))
 assert.equal(pagesOf('periodic')[0].ops.filter(op=>op.t==='r').length,105)
 for(const [i,page] of pages.entries()){
  const s=svg(page,i)
  assert.ok(!/undefined|NaN|Infinity/.test(s))
  if(!page.omr)assert.equal(page.ops.some(o=>o.y===(page.wide?296:p==='1A'&&['cover','questions'].includes(page.kind)?782:p==='2'&&['cover','elective'].includes(page.kind)?776:i?809:814)&&o.s===String(["marking","answers"].includes(page.kind)?pagesOf(page.kind).filter(other=>!!other.ms43===!!page.ms43).indexOf(page)+1:i+1)),true)
  if(page.kind==='periodic'){
   assert.equal(page.wide,true)
   assert.match(s,/viewBox="0 0 842 595"/)
  }
  if(page.kind==='book'){
   const sticker=[3,5,7,9].includes(i+1)
   const frame=page.ops.find(o=>o.t==='r'&&o.w===481)
   assert.equal(frame.y,sticker?139:67)
   assert.equal(frame.y+frame.h,sticker?763:767)
   assert.equal(page.ops.some(o=>o.t==='r'&&o.h===85),sticker)
   assert.equal(page.ops.filter(o=>o.angle===-90).length,2)
  }
  if(!teacher)assert.ok(!/Marking [Ss]cheme|評[分卷]參考|ANSWER KEY|Worked solutions|答案解析/.test(s))
  for(const o of page.ops){
   assert.ok(o.x>=0&&o.x<(page.wide?842:595)&&o.y>=0&&o.y<(page.wide?595:842))
   if(o.t==='i'){
    assert.ok(o.y+o.h<=752&&o.x+o.w<552&&o.h>0&&o.w>0)
    assert.ok(o.crop[0]+o.crop[2]<=1&&o.crop[1]+o.crop[3]<=1)
    assert.ok(teacher||!o.src.includes('teacherOnly'))
   }
   if(page.kind==='book'&&o.t==='t'&&o.x===530)assert.ok(o.y<718)
  }
 }
 return pages
}
for(const lang of ['en','zh','both'])for(const teacher of [true,false]){
 const variants=d=>lang==='both'?[d,{...d,zh:true}]:[{...d,zh:lang==='zh'}]
 for(const q of Written38){
  const ps=test(q.p,[q],[],lang,teacher)
  const body=ps[1].ops
  assert.equal(body.filter(o=>o.t==='t'&&o.x===(q.p==='1B'?99:91)&&['(a)','(b)'].includes(o.s)).length,2)
  assert.equal(body.filter(o=>o.t==='t'&&o.x===530).length,2)
  if(q.p==='1B'&&!teacher)assert.equal(body.filter(o=>o.t==='l'&&o.y===o.y2&&o.x>=100&&o.x2>500).length,0)
  if(q.p==='2')assert.equal(ps.filter(x=>x.kind==='answers').length,teacher?0:1)
 }
 for(const n of [1,12,13,25,36]){
  const qs=Array.from({length:n},(_,i)=>({m:1,y:2018,n:i+1}))
  const ds=qs.map((q,i)=>variants({img:{...img,h:i%2?370:2050},steps:['a'],key:'C',tech:'b',reasons:['r']}))
  const ps=test('1A',qs,ds,lang,teacher)
  const bubbles=ps.find(p=>p.kind==='answers').ops.filter(o=>o.t==='mark'&&o.active)
  assert.equal(bubbles.length,n*4)
  assert.equal(bubbles.filter(o=>o.fill).length,teacher?n:0)
  assert.equal(ps.flatMap(p=>p.ops).filter(o=>o.t==='i').length,lang==='both'?n*2:n)
 }
 const docs=variants({qs:[img,img],ms:[{...img,src:'teacherOnly'}]})
 const ps=test('2',[{t:[13],n:'A',m:20},{t:[14],n:'C',m:20}],[docs,docs],lang,teacher)
 assert.equal(ps.filter(x=>x.kind==='answers').length,teacher?0:4)
 const bi=Written38.filter(q=>q.p==='1B').slice(0,15)
 const parts=test('1B',bi,[],lang,teacher)
 assert.equal(parts.filter(x=>x.kind==='book').length,15)
 assert.ok(parts[11].ops.some(o=>o.s?.includes('II')||o.s?.includes('第二部分')))
 const ar=test('1B',[{n:'2023 Q3',m:5}],[[{qs:[{...img,w:1177},img],ms:[img]}]],'en',teacher)
 assert.equal(ar[1].ops.find(o=>o.t==='i').crop[1],171/img.h)
 assert.equal(ar.filter(p=>p.kind==='book').length,2)
}
const fs=require('node:fs'),path=require('node:path')
for(const id of [13,14]){
 const assets=require('../bank38/print-'+id+'.json')
 assert.equal(assets.qs.length,2)
 for(const url of assets.qs)assert.match(url,/^data:image\/jpeg;base64,/)
 const d={printScan:true,qs:[{...img,w:1364,h:1966},img]}
 const pages=test('2',[{t:[id],m:20}],[[d]],'en',false)
 assert.ok(pages[1].ops.some(o=>o.t==='i'&&o.y===50&&o.w>=486))
}
for(const language of ['EN','ZH'])for(const role of ['Student','Teacher']){
 const name='Chemistry_1B_'+language+'_'+role+'.pdf'
 assert.equal(fs.readFileSync(path.join(__dirname,'../bank38',name)).subarray(0,4).toString(),'%PDF')
 assert.ok(fs.readFileSync(path.join(__dirname,'../assets/revision.js'),'utf8').includes(name))
}
console.log('DSE mock layout checks passed')
// The scanned number is covered only on the matching source, never on a replacement of another size.
for(const w of [1129,1200]){
 const ms=test('1A',[{m:1,y:2018,n:'2',s:'HKDSE'}],[[{img:{...img,w,h:265},key:'B'}]],'en',false)
 const marks=ms[1].ops.filter(o=>o.t==='mask')
 assert.equal(marks.length,w===1129?1:0)
 if(marks.length)assert.ok(svg(ms[1],1).includes('fill="#fff"'))
}
