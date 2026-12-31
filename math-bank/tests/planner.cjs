'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',mem=new Map(),localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const c={localStorage},scripts=[...fs.readFileSync(path+'planner.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(x=>x[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.P=Planner15;this.R=MathRecords;this.X=Diagnosis',c)
const {P,R,X}=c,now=Date.parse('2026-12-31T09:00:00+08:00'),day=R.day(now),cfg=P.defaults(day)
assert.equal(P.M.size,961)
assert.equal(P.weekday(day),3);assert.equal(R.day(now-9*36e5-1),day-1)
const empty=P.source({attempts:[]},day),demo=P.source(X.example(P.M,day),day)
let n=0
for(const mins of P.minutes)for(const level of [0,1,2])for(const paper of [0,1,2]){
 const opts={...cfg,level,mins,paper,end:day+13}
 const plan=P.create(opts,day,demo)
 assert(P.check(plan))
 assert.equal(P.total(plan.days).days,12)
 for(const d of plan.days){
  assert.equal(d.items.length>0,opts.days.includes(P.weekday(d.day)))
  assert(P.sum(d.items)<=mins)
  for(const x of d.items){
   assert(!paper||P.M.get(x.id).p===paper)
   const due=demo.state.byId.get(x.id)?.due
   assert(due==null||due<=d.day)
  }
 }
 n++
}
const p=P.create(cfg,day,empty,null,'new',now)
assert.equal(p.days.length,28);assert.equal(P.week(p,day+8)[0].day,day+7)
assert.equal(P.total(p.days).days,24)
assert.equal(P.total(p.days).done,0)
assert(p.days[0].items.some(x=>P.M.get(x.id).p===1))
assert(p.days[0].items.some(x=>P.M.get(x.id).p===2))
assert.equal(P.create({...cfg,focus:4},day,empty).days[0].items[0].reason,'focus')
assert.equal(P.create(cfg,day,demo).days[0].items[0].reason,'due')
const i=p.days[0].items[0],id=i.id
const score=at=>P.source({attempts:[{id,at,score:0}]},day)
assert(!P.reconcile(p,score(now-1),day))
const s=score(now+1000)
assert(P.reconcile(p,s,day));assert(!P.reconcile(p,s,day));assert.equal(i.done,0);assert.equal(P.total(p.days).done,1)
for(const mode of ['refresh','edit']){
 const res=P.create(cfg,day,s,p,mode)
 assert.equal(res.days[0].items[0].done,0)
 assert(res.days[1].items.some(x=>x.reason==='due'&&x.id===id))
}
const after=P.create(cfg,day+1,s,p,'refresh')
assert(after.days[1].items.some(x=>x.reason==='carry'))
assert(P.check(after))
P.write(localStorage,p)
const old=P.read(localStorage);P.write(localStorage,p)
assert.throws(()=>P.write(localStorage,old),/Stale/)
assert.throws(()=>P.read({getItem:()=>'{'}))
assert(!P.valid({...cfg,days:[]},day));assert(!P.valid({...cfg,end:day+366},day))
assert.equal(P.create(P.defaults(day+28),day+28,empty,p,'edit').start,day+28)
assert.equal(P.create(cfg,day+28,empty,p,'refresh').days.length,28)
assert.equal(P.create({...cfg,end:day+365},day,empty).days.length,366)
console.log('Planner OK',n,'settings, 961 questions, retests, storage, calendar and scoring')
