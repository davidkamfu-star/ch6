'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const base=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(path.join(base,f),'utf8')
const ctx={URL,URLSearchParams}
const modules=['exam-sheets','classroom-media','media22','paper2/bank','topics7','index21','hub21','geometry/bank','geometry/wording','paper2/pdf','worksheet','concept-links','concept-models']
const {A,B,C,D,F,G,H,I,L,M,P,W}=vm.runInNewContext(modules.map(f=>read(f+'.js')).join('\n;\n')+';({A:ExamSheets,B:BANK,C:ClassMedia,D:DATA,F:MathsMedia22,G:wording,H:Hub21,I:Index21,L:ConceptLinks,M:rows7,P:Paper2PDF,W:Worksheets})',ctx)
const zh=JSON.parse(read('bank.json')),en=JSON.parse(read('bank-en.json')),index=H.catalogue(I)
const set=new Set(),bank=new Map(M.map(r=>[r[0],r]))
assert.equal(bank.size,961)
assert.equal(JSON.stringify(I.rows),JSON.stringify(M.map(r=>r.slice(0,4))))
const menus=JSON.parse(read('revision/topics.json')),lessons=JSON.parse(read('revision/lessons.json'))
const rows=[]
for(const q of zh.questions){
 const twin=en.questions.find(r=>r.id===q.id)
 for(const k of ['marks','section','year','number','topic'])assert.equal(q[k],twin[k],q.id+' '+k)
 assert(menus[q.topic]&&lessons[q.topic])
 assert(!set.has(q.year+'/'+q.number))
 set.add(q.year+'/'+q.number)
 const entry=bank.get(q.id)
 assert.equal(entry[1],q.topic);assert.equal(entry[4],q.marks)
 assert.equal(entry[2],q.subtopic);assert.equal(entry[3],twin.subtopic)
 rows.push({id:q.id,p:1,max:q.marks})
}
assert.equal(Object.keys(menus).length,38)
assert.equal(set.size,286)
assert.equal(Object.keys(L).length,12)
assert.equal(new Set(D.items.map(x=>x.id)).size,675)
for(let y=2012;y<=2026;y++){
 const paper=D.items.filter(x=>x.y===y)
 assert.equal(paper.length,45)
 for(let n=1;n<=45;n++){
  const q=paper.find(r=>r.n===n),r=bank.get(q.id)
  assert.equal(q.answer,r[4]);assert.equal(q.t,r[1])
  assert('ABCD'.includes(q.answer))
  rows.push({id:q.id,p:2,max:1})
 }
}
for(const lab of B){
 const q=index.find(r=>r.kind==='3d'&&r.file.endsWith(lab.key))
 assert(q&&q.p===lab.paper)
 assert(index.some(r=>r.year===q.year&&r.num===q.num&&r.kind==='p'+q.p))
 for(const l of ['zh','en']){
  const data=G[lab.key+l]
  assert(data&&data[0]?.length)
  if(lab.paper===2)assert.equal(data[1]?.length,4)
  if(data[2])assert(fs.existsSync(path.join(base,'geometry/originals/'+lab.key+l+'.webp')))
 }
}
for(const html of fs.readdirSync(base,{recursive:true}).filter(f=>f.endsWith('.html')&&!f.includes('check22'))){
 for(const m of read(html).matchAll(/<(?:link|script|img)\b[^>]*?\b(?:src|href)="([^"?#]+)(?:[^"]*)"/g)){
  const f=m[1]
  if(!/^(?:https?:|data:)/.test(f)&&!f.includes('$')&&!f.includes("'")&&/\.(?:png|svg|webp|jpg|js|css)$/.test(f))
   assert(fs.existsSync(path.join(base,path.dirname(html),f)),html+' '+f)
 }
}
const media=new Set()
for(const lang of ['ZH','EN']){
 for(const q of rows){
  const key=q.id+lang
  if(q.p===1){
   assert.equal(A[key].length,2)
   for(const [i,files] of A[key].entries()){
    assert(files.length)
    for(const [id,w,h] of files){
     assert(id.startsWith(key+(i?'m':'q'))&&h>0&&w>0,id);media.add(id+'.webp')
    }
   }
  }else{
   const ask=F.crop(key,'q'),diagram=F.crop(key,'diagram'),solution=F.crop(key,'steps')
   assert.equal(ask.file,key+'.webp')
   assert.equal(diagram.file,key+'m.webp');assert.equal(solution.file,diagram.file)
   assert.equal(diagram.h,solution.top);assert.equal(solution.h+diagram.h,C[key+'m'][1])
   assert(ask.h>0&&diagram.h>0&&solution.h>0)
   media.add(ask.file);media.add(solution.file)
  }
 }
 for(const teacher of [false,true]){
  const {pages,entries,offset}=P.plan(D.items,lang,teacher)
  assert.equal(entries.length,675)
  for(const [page,group] of pages.entries()){
   let end=94
   for(const e of group){
    assert.equal(e.page,page+offset);assert(e.y>=end)
    end=e.y+e.height+(teacher?0:59)
    assert(end<1610,'P2 '+e.q.id+' '+end)
    assert.equal(e.parts.length,teacher?2:1)
    assert.equal(e.parts[0].key,false)
    if(teacher)assert.equal(e.parts[1].key,true)
   }
  }
  const m=W.plan(rows,null,lang,teacher,{localSheets:true,compact:true})
  assert.equal(m.entries.length,961)
  for(const [i,e] of m.entries.entries()){
   const target=m.pages[e.to]
   assert(target.blocks.some(b=>b.i===i&&b.top===e.top&&!b.part.key))
  }
  for(const p of m.pages){
   let prevEnd=135
   for(const b of p.blocks){
    assert(b.top>=prevEnd)
    assert(media.has(b.part.src.split('/').at(-1)),b.part.src)
    if(!teacher)assert(!b.part.key)
    prevEnd=b.top+b.h+78
    assert(prevEnd<=1986)
   }
  }
 }
}
assert.equal(media.size,3861)
assert.deepEqual([...media].sort(),fs.readdirSync(path.join(base,'exam-media')).sort())
for(const token of ['2025年卷二第40題','HKDSE 2025 P2 Q40','DSE2025卷二Q40','2025-40'])assert.equal(H.find(index,token).length,2,token)
console.log('Phase 22 content, media and print plans passed',rows.length,media.size)

const lessons22=fs.readdirSync(base,{recursive:true}).filter(f=>f.endsWith('.html')&&f!=='bank.html')
assert.equal(lessons22.length,24)
for(const page of lessons22){
 const src=read(page)
 for(const shared of page==='guide/index.html'?['guide.css','hub21.js','tour.js']:['mobile22.css','hub21.js','nav21.js'])assert(src.includes(shared),page+' lacks '+shared)
 for(const match of src.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"?#]+)[^"]*"/gi)){
  if(!/^(?:https?:|data:|\/\/)/i.test(match[1]))assert(fs.existsSync(path.resolve(base,path.dirname(page),match[1])),page+' -> '+match[1])
 }
}
