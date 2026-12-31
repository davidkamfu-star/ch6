'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=__dirname+'/../',mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const c={localStorage:store}
const scripts=[...fs.readFileSync(path+'report.html','utf8').matchAll(/script defer src="([^?"]+)/g)].map(m=>m[1]).slice(0,-1)
vm.runInNewContext(scripts.map(s=>fs.readFileSync(path+s,'utf8')).join('\n;')+'\nthis.B=Report19;this.H=Prep18;this.C=Class16;this.E=Exam12;this.R=MathRecords',c)
const {B,H,C,E,R}=c,today=R.day(),sample=H.example(today),demo=B.analyse(sample.raw,{db:sample.db,today})
for(const days of B.daysList)for(const paper of [0,1,2]){
 const x=B.analyse(sample.raw,{db:sample.db,today,days,paper})
 assert.equal(x.n,new Set(x.items.map(r=>r.q.id)).size)
 assert.equal(x.max,x.areas.reduce((s,y)=>s+y.max,0))
 assert.equal(x.score,x.byPaper.reduce((s,y)=>s+y.score,0))
 assert.equal(x.causes.reduce((s,y)=>s+y.lost,0),x.lost)
 assert.equal(x.topics.reduce((s,y)=>s+y.n,0),x.n)
 assert.equal(x.series[0].from,x.from);assert.equal(x.series.at(-1).to,today)
 assert.equal(x.series.reduce((s,y)=>s+y.to-y.from+1,0),today-x.from+1)
 assert.equal(new Set(x.picks.map(y=>y.q.id)).size,3)
 assert.ok(x.picks.every(y=>!paper||paper===y.q.p))
 assert.ok(x.mocks.every(y=>(!paper||paper===y.p)&&R.day(y.finish)>=x.from))
}
const one=E.all(1).find(q=>q.max>3),two=E.all(2)[0]
const row=(q,n,score,reason=null)=>({id:q.id,at:(today-n)*864e5-288e5,score,reason})
const raw={attempts:[row(one,7,1,0),row(one,6,2,2),row(one,0,one.max),row(two,0,0),row(two,-1,1),row(one,0,1000)]}
const a=B.analyse(raw,{today,days:7})
assert.equal(a.n,2);assert.equal(a.score,one.max);assert.equal(a.max,one.max+1);assert.equal(a.prior.score,1)
assert.equal(a.recovered.length,1);assert.equal(a.causes[0].code,-1);assert.equal(a.days,2);assert.equal(a.due.length,0)
assert.equal(a.picks[0].q.id,two.id);assert.equal(a.strength,null)
const empty=B.analyse({attempts:[]},{today,days:0})
assert.equal(empty.rate,null);assert.equal(empty.diff,null);assert.equal(empty.picks.length,3)
const db=C.save(store,C.demoKey,C.demo())
assert.throws(()=>B.roster(store,false,0,db.rev,today))
assert.throws(()=>B.roster(store,true,0,db.rev+1,today))
for(const [i,s] of db.people.entries()){
 const person=B.roster(store,true,i,db.rev,today)
 const r=B.analyse(person,{today,person,days:14,db:sample.db})
 assert.equal(r.jobs.n,s.jobs.length);assert.equal(r.mocks.length,0)
 assert.equal(r.rate,C.scores(s,today,14).stats.rate)
}
console.log('PASS 12 scopes, HK boundaries, partial marks, retests, sparse records, unique tasks, 12 student summaries, isolation and stale links')
console.log(demo.n,demo.score,demo.max,demo.diff,demo.areas.map(x=>[x.n,Math.round(x.rate*100)]),demo.picks.map(x=>x.q.id))
