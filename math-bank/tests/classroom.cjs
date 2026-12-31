'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const c={localStorage:store}
const scripts=[...fs.readFileSync(path+'classroom.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(m=>m[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.C=Class16;this.R=MathRecords;this.X=Diagnosis',c)
const {C,R,X}=c,now=Date.now(),d=R.day(now),demo=C.demo()
assert.equal(C.M.size,961);assert.equal(demo.people.length,12)
assert.equal(new Set(demo.people.map(s=>s.group)).size,2)
const sample=C.save(store,C.demoKey,demo)
assert.throws(()=>C.save(store,C.demoKey,demo),/stale/)
assert.equal(C.read(store,C.key).people.length,0)
assert.throws(()=>C.check({...sample,people:[sample.people[0],sample.people[0]]}),/duplicate/)
assert.equal(C.summary([],d).stats.rate,null)
assert.equal(C.summary([],d).series.length,7)
let n=0
for(const s of sample.people)for(let p=0;p<=2;p++)for(let a=-1;a<6;a++){
 const list=C.suggest(s,d,a,p,10)
 assert(list.length>0&&list.length<=10)
 const ids=list.map(x=>x.q.id)
 assert.equal(new Set(ids).size,list.length)
 for(const x of list){
  if(p)assert.equal(p,x.q.p)
  if(a!==-1)assert.equal(a,X.axis(x.q.topic))
 }
 const str=C.pack({ids,at:now,end:d+7})
 assert(!str.includes(s.name)&&!str.includes(s.group));assert.equal(C.pack(C.unpack(str)),str)
 n++
}
const first=[...C.M.values()].find(q=>q.p===1&&q.max>2),second=[...C.M.values()].find(q=>q.p===2)
const attempts=[{id:first.id,score:1,at:now-864e5*5,reason:0,note:'Private',seconds:30},{id:first.id,score:first.max,at:now-200,reason:null,note:'Private',seconds:32},{id:second.id,score:0,at:now-100,answer:'',reason:2,seconds:20}]
const rows=C.incoming({type:'hkdse-maths-progress',version:1,attempts,bookmarks:[],corrections:{[first.id]:'Private'}})
assert(!JSON.stringify(rows).includes('Private'));assert(!JSON.stringify(rows).includes('answer'))
assert.equal(C.incoming({type:'math-teacher-results',version:1,attempts:rows}).length,3)
assert.equal(C.merge(rows,rows).length,3)
assert.throws(()=>C.merge(rows,[{...rows[0],score:0}]),/conflict/)
assert.throws(()=>C.merge(rows,[{...rows[0],id:'unknown'}]))
assert.throws(()=>C.merge(rows,[{...rows[0],score:99}]))
assert.throws(()=>C.unpack([now,d,first.id,first.id].join(',')))
const s={name:'Example',group:'S6',level:1,attempts:rows,jobs:[{at:now-150,end:d+1,ids:[first.id,second.id]}]}
const m=C.summary([s],d,7)
assert.equal(m.stats.rate,first.max/(first.max+1));assert.equal(m.stats.n,2)
assert.equal(m.attempts,3);assert.equal(m.rows[0].jobs[0].done.length,1)
assert.equal(m.rows[0].jobs[0].done[0],second.id);assert.equal(m.rows[0].late,false)
assert(C.scores(s,d+2).late);assert.equal(C.scores(s,d+9,7).stats.rate,null)
assert.equal(C.save(store,C.key,{...C.empty(),people:[s]}).people.length,1)
assert.equal(C.read(store,C.demoKey).people.length,12)
assert.equal(mem.size,2)
console.log('Classroom PASS',n,'homework configurations, dedupe, conflicts, data minimisation, demo isolation, weighted marks, cutoffs, dates, stale tabs')
vm.runInNewContext(['exam-sheets','classroom-media','worksheet'].map(f=>fs.readFileSync(path+f+'.js','utf8')).join('\n;')+'\nthis.W=Worksheets',c)
const seen=new Set()
for(const lang of ['ZH','EN'])for(const teacher of [false,true]){
 const plan=c.W.plan([...C.M.values()],{},lang,teacher,{localSheets:true,compact:true})
 assert.equal(plan.entries.length,961)
 for(const page of plan.pages)for(const {part,top,h} of page.blocks){
  assert(part.src.startsWith('exam-media/'))
  assert(fs.existsSync(path+part.src))
  assert(teacher||!part.key)
  assert(h>0&&top+h+78<=1986&&part.width>0&&part.width<=1326)
  seen.add(part.src)
 }
}
assert.equal(seen.size,3861)
console.log('Class worksheets OK: all 3861 local images accounted for, 4 editions')
