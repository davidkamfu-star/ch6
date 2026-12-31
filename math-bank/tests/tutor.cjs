'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',mem=new Map(),localStorage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
const c={localStorage}
const scripts=[...fs.readFileSync(path+'tutor.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(x=>x[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.T=Tutor14;this.R=MathRecords;this.C=TutorChecks;this.D=TutorLessons',c)
const {T,R,C,D}=c
assert.equal(C.length,67);assert.equal(Object.keys(D).length,64)
let n=0,geo=0,total=0,media=0,exact=0,schools=0
for(const q of T.all){
 const other=T.related(q)
 if(other){assert.notEqual(q.id,other.id);assert.equal(q.topic,other.topic);assert.equal(q.p,other.p)}
 for(let l of [0,1]){
  let a=T.lesson(q,l)
  assert(a.steps.length>=3)
  const vals=[a.ask,a.why,...a.options,...a.steps.flat()]
  for(const v of vals){
   assert.equal(typeof v,'string',q.id)
   assert(v.trim().length>0)
   if(l&&/[\u3400-\u9fff]/.test(v)){console.log('Mixed language',q.id,v.slice(0,65));n++}
  }
  assert.notEqual(...a.options)
  assert([0,1].includes(a.good))
  if(a.type==='guided'){assert.equal(q.year,2026);exact++;assert.equal(a.options[a.good],D[q.p+'.'+q.n][l][1])}
  if(a.lab)geo++
  if(a.type==='topic')schools++
  for(let k=0;k<=1;k++)for(const [f] of T.sheet(q,l,k)){assert(fs.existsSync(path+'exam-media/'+f+'.webp'));media++}
  total++
 }
}
assert.equal(total,1922);assert.equal(exact,128);assert.equal(geo,102)
assert.equal(T.map.get('2026-40').name[0],'兩平面的夾角')
for(const paper of [1,2])for(let year=2012;year<=2026;year++){
 const list=T.all.filter(q=>q.p===paper&&q.year===year)
 assert(list.every((q,i)=>q.n===i+1));assert.equal(list.length,paper===2?45:year===2016?20:19)
 const q=list[0],run={answer:q.answer==='A'?'B':'A',score:0,reason:1,note:'test',submitted:true,at:Date.now(),seconds:7}
 T.log(q,run);T.log(q,run)
}
const raw=R.snapshot(T.map)
assert.equal(raw.attempts.length,30);assert.equal(R.analyse(raw,T.map).wrong.length,30)
assert.throws(()=>T.log(T.all[0],{submitted:false}))
console.log({total,geo,exact,schools,media,n})
assert.equal(n,0)
