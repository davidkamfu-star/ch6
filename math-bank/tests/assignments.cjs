'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',c={}
const scripts=[...fs.readFileSync(path+'assignments.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(m=>m[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.C=Class16;this.R=MathRecords;this.X=Diagnosis;this.H=Assign17',c)
const {C,R,X,H}=c,now=Date.now(),d=R.day(now),db=C.demo(d),idxs=[0,1,2,3,4,5,6,7]
assert.equal(db.people.length,12)
const a=H.batches(db,'S6A',d),b=H.batches(db,'S6B',d)
assert.equal(a.filter(x=>x.mode!=='single').length,5)
assert(b.filter(x=>x.mode!=='single').every(x=>x.n===4))
assert.equal(H.stats([]).rate,null)
let n=0
for(const mode of ['tier','personal','shared'])for(let axis=-1;axis<6;axis++)for(let paper=0;paper<3;paper++)for(const size of [3,8,20]){
 const opts={mode,axis,paper,n:size,title:'Checkpoint',end:d+3}
 const plans=H.plan(db,idxs,opts,d,1)
 const unique=new Set(plans.map(x=>x.ids.join(',')))
 if(mode==='shared')assert.equal(unique.size,1)
 if(mode==='tier')assert(unique.size<=3)
 for(const task of plans){
  assert(task.ids.length>0&&task.ids.length<=size)
  assert.equal(new Set(task.ids).size,task.ids.length)
  for(const id of task.ids){
   const q=C.M.get(id);if(axis>=0)assert.equal(X.axis(q.topic),axis)
   if(paper)assert.equal(q.p,paper)
  }
 }
 const next=C.check(H.issue(db,plans,opts,now))
 assert.equal(next.people[9].jobs.length,db.people[9].jobs.length)
 const x=H.batches(next,'S6A',d).find(x=>x.at===now)
 assert.equal(x.n,8);assert.equal(x.complete,0)
 n++
}
const source=a.find(x=>x.need&&x.mode==='tier')
const ids=source.rows.filter(x=>x.errors.length).map(x=>x.idx)
const repairs=H.plan(db,ids,{mode:'repair',axis:-1,n:3,paper:0},d,0,source)
for(const p of repairs){
 const row=source.rows.find(x=>x.idx===p.idx)
 assert(row.errors.includes(p.ids[0]))
 assert(!row.j.ids.includes(p.ids[1]))
 assert(row.errors.some(id=>X.axis(C.M.get(id).topic)===X.axis(C.M.get(p.ids[1]).topic)))
}
const j={at:now-5*864e5,end:d-2,ids:['2026-01','2026-02']}
const s={attempts:[{id:j.ids[0],at:j.at-1,score:1,reason:null},{id:j.ids[1],at:j.at+200,score:0,reason:1}]}
const row=H.track(s,j,d);assert.equal(row.done,1);assert(row.late)
const obj={type:'math-teacher-results',version:1,attempts:[{id:j.ids[0],at:j.at+500,score:0,reason:2},{id:j.ids[0],at:now-1,score:1,reason:null}],work:C.pack(j)}
assert.throws(()=>H.receive(row,{...obj,work:'wrong'}),/match/)
assert.throws(()=>H.receive(row,{...obj,attempts:[{...obj.attempts[0],id:'2026-03'}]}),/match/)
s.attempts=H.receive(row,obj)
assert.equal(H.receive(row,obj).length,4)
const result=H.track(s,j,d)
assert(result.complete&&result.onTime&&!result.late)
assert.equal(result.earned,1);assert.equal(result.errors.length,1)
assert.throws(()=>H.issue(db,[],{},now))
assert.throws(()=>H.issue(db,[repairs[0],repairs[0]],{},now))
console.log('Assignment centre PASS',n,'configurations, group separation, remediation, merging, conflicting returns, latest marks and first completion')
const trig=H.plan(db,idxs,{mode:'tier',axis:4,paper:0,n:5},d)
assert.equal(new Set(trig.map(p=>p.ids.join(','))).size,3)
const one=trig.find(r=>r.level===0),mid=trig.find(r=>r.level===1)
assert(one.ids.filter(id=>C.M.get(id).p===1).length<mid.ids.filter(id=>C.M.get(id).p===1).length)
console.log('Applied trig PASS 3 distinct sets, fewer long questions in foundation set')
