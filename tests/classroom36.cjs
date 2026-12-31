const assert=require('node:assert/strict')
const C=require('../assets/revision-core.js').RevisionCore,T=require('../assets/classroom36.js').Class36,A=require('../assets/analytics35.js').Analytics35,X=require('../assets/exam33.js').Exam33
global.window={}
require('../bank28/index.js')
require('../assets/lessons28.js')
const {items,by}=C.catalogue(window.CF28.items),bank=items.filter(C.eligible)
const now=Date.parse('2026-12-31T04:00Z')
const [q,q2]=bank.filter(X.eligible),w=bank.find(q=>!q.mc)
const rows=T.demo(bank,now),g=T.group(bank,rows,now)
assert.equal(g.people.length,6)
assert.equal(g.focus,4)
assert.equal(g.topics.length,14)
assert.equal(g.mastery,60)
assert.equal(T.group(bank,[],now).mastery,null)
const states={[q.id]:{...C.result({},false,false,now),star:true},[q2.id]:{star:true}}
const raw=A.pack(bank,states,{[q.id]:'private'}, {[q.id]:'reading'},now)
const data=T.limited(raw)
assert.equal(data.entries.length,1)
assert.ok(!/private|star/.test(JSON.stringify(data)))
const a=T.student(JSON.stringify(raw),'A01',by,now)
assert.deepEqual(a.data,data)
assert.throws(()=>T.student(JSON.stringify(raw),'A 01',by,now))
assert.throws(()=>T.student(JSON.stringify({...data,entries:[]}),'A01',by,now))
assert.throws(()=>T.student(JSON.stringify({...data,entries:[...data.entries,...data.entries]}),'A01',by,now))
assert.throws(()=>T.student(JSON.stringify({...data,entries:[{...data.entries[0],id:'not-an-id'}]}),'A01',by,now))
const sample=T.group(bank,[a,{...a,code:'B01'},{code:'B02',data:A.pack(bank,{[q.id]:C.result({},true,false,now)}, {},{},now)}],now)
assert.equal(sample.common[0].miss,2)
assert.equal(sample.common[0].rate,67)
assert.equal(sample.common[0].reason,'reading')
assert.equal(sample.mastery,33)
assert.ok(!T.homework(bank,sample,q.t[0],sample.people[0],'0','en',now).qs.includes(q))
const written=T.group(bank,[{code:'W',data:A.pack(bank,{[w.id]:C.result({},false,false,now,true)}, {},{},now)}],now)
assert.equal(written.mastery,null)
assert.equal(written.common.length,0)
for(const t of g.topics){
 for(const language of ['en','zh','both'])for(const tier of ['auto','0','1','2']){
  const h=T.homework(bank,g,t.id,null,tier,language,now)
  assert.ok(h.qs.length<=[4,6,8][h.band])
  if(t.id<=12||language==='en')assert.ok(h.qs.length)
  else assert.equal(h.qs.length,0)
  assert.equal(C.unique(h.qs).length,h.qs.length)
  assert.ok(h.qs.every(q=>q.t.includes(t.id)&&C.eligible(q)&&!q.alias&&(language==='en'||X.eligible(q))))
  const steps=T.lesson(window.lesson28,t.id,g.common,h.qs,q=>q.id)
  assert.equal(steps.reduce((s,a)=>s+a[0],0),70)
  assert.ok(!JSON.stringify(steps).includes('undefined'))
 }
}
assert.equal(T.homework(bank,sample,q.t[0],null,'auto','en',now).band,0)
console.log('Classroom checks passed')
// Exercise the real script order and rendered dashboard, including report transitions.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const panels={},item=id=>panels[id]??={innerHTML:'',focus(){},scrollIntoView(){}}
const ctx={window:null,document:{getElementById:item,querySelectorAll(){return []},addEventListener(){}},location:{hash:'#demo36'},addEventListener(){},scrollTo(){},clearInterval(){},localStorage:{getItem(){return null}},console}
ctx.window=ctx
vm.createContext(ctx)
for(const [,file] of read('revision.html').matchAll(/<script src="([^"]+)"/g)){
 let code=read(file)
 if(file==='assets/revision.js')code=code.replace(/route\(\)\s*\}\)\(\)\s*$/, 'window.run36=action36;route()\n})()')
 vm.runInContext(code,ctx)
}
const html=()=>item('desk').innerHTML
assert.equal(html().match(/data-do="focus36"/g).length,14)
assert.match(html(),/Class report/)
;(async()=>{
 await ctx.run36('pick36','D01')
 assert.match(item('detail36').innerHTML,/D01 · 8 weeks/)
 await ctx.run36('individual36','1')
 assert.match(html(),/D01 · DEMO · TEACHER/)
 await ctx.run36('return36')
 await ctx.run36('classprint36')
 assert.match(html(),/Class diagnosis/)
 assert.match(html(),/Whole class · Foundation/)
 assert.doesNotMatch(html(),/D01 · Foundation/)
 assert.match(html(),/70-minute lesson/)
 assert.equal(html().match(/class="step36"/g).length,6)
})().catch(err=>{console.error(err);process.exitCode=1})
