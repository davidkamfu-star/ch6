'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const c={localStorage:store}
const scripts=[...fs.readFileSync(path+'family.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(m=>m[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.F=Family20;this.C=Class16;this.E=Exam12;this.R=MathRecords;this.B=Report19',c)
const {F,R,C,E,B}=c
const d=s=>Date.parse(s)/864e5,m=d('2024-03-01'),feb=d('2024-02-01'),last=m-1
const q=E.all(1).find(x=>x.max>3),q2=E.all(2)[0],q3=E.all(2)[1]
const at=n=>n*864e5-8*36e5
const row=(x,n,score,offset=0)=>({id:x.id,at:at(n)+offset,score,reason:score<x.max?1:null})
const job=(end,ids)=>({end,ids,at:at(feb)})
const source={name:'Sensitive Demo',group:'Test Group',attempts:[row(q,feb-1,q.max),row(q,feb,1),row(q2,feb+1,1),row(q3,last,0,864e5-1),row(q,last,3),row(q,m,q.max)],jobs:[job(feb,[q.id]),job(feb,[q2.id]),job(last,[q3.id]),job(feb+2,[q.id,q2.id,q3.id,'2025-05']),job(m,[q2.id])]}
const febr=F.monthView(source,'2024-02',m)
assert.equal(febr.from,feb);assert.equal(febr.to,last);assert.equal(febr.n,3);assert.equal(febr.score,4);assert.equal(febr.days,3)
assert.equal(febr.jobs.complete,3);assert.equal(febr.jobs.n,4);assert.equal(febr.jobs.late,1);assert.equal(febr.jobs.onTime,2)
assert.equal(febr.diff,null);assert.equal(febr.recovered.length,0)
const mid=F.monthView(source,'2024-02',feb+1)
assert.equal(mid.n,2);assert.equal(mid.open,2);assert.equal(mid.jobs.late,0)
const mar=F.monthView(source,'2024-03',m)
assert.equal(mar.recovered.length,1);assert.equal(mar.score,q.max)
assert.equal(mar.jobs.n,1);assert.equal(mar.prior.n,3)
assert.equal(F.shift('2027-01',-1),'2026-12');assert.equal(F.shift('2026-12',1),'2027-01')
assert.throws(()=>F.monthView(source,'2025-01',m))
assert.throws(()=>F.monthView(source,'2024-13',m))
const empty=F.monthView({attempts:[]},'2024-01',m)
assert.equal(empty.rate,null);assert.equal(empty.jobs,null)
assert.equal(F.copy(empty,0).options.homework,undefined)
const db=C.demo(),now=R.day()
for(const s of db.people)for(const month of F.options(s,now).slice(0,3)){
 const v=F.monthView(s,month,now)
 assert.equal(v.jobs.n,v.jobs.complete+v.jobs.late+v.open)
 for(const lang of [0,1]){
  const copy=F.copy(v,lang)
  for(const type of Object.keys(copy.options)){
   const message=copy.draft(type)
   assert.ok(!message.includes(s.name)&&!message.includes('undefined')&&!message.includes('NaN'))
   assert.ok(!message.includes(s.group))
   assert.ok(message.length<1800)
   if(lang)assert.ok(!/[\u4e00-\u9fff]/.test(message),message)
  }
 }
}
console.log('Family PASS: 12 sample students, 2 languages, 4 templates, calendar cutoffs, leap year, partial marks, homework completion, anonymous defaults')
assert.match(F.single(source,4,last,0),/2024-03-01/)
assert.match(F.single(source,4,last,1),/finished on time/)
assert.match(F.single(source,3,last,1),/overdue/)
assert.match(F.single(source,3,last,0),/2025 卷二 Q5/)
assert.throws(()=>F.single(source,3,feb-1,1))
for(const s of db.people)for(const [i,j] of s.jobs.entries()){
 const msg=F.single(s,i,now,1)
 assert.ok(msg.includes(R.date(j.end)))
 assert.ok(!msg.includes(s.name)&&!msg.includes(s.group))
}
console.log('PASS exact homework selection, cross-month follow-up, no names in homework drafts')
