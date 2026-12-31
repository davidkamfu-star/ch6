const assert=require('node:assert/strict')
const C=require('../assets/revision-core.js').RevisionCore
const P=require('../assets/path32.js').Path32
global.window={}
require('../bank28/index.js')
const {items,by}=C.catalogue(window.CF28.items),all=P.select(items).pool
const empty=()=>({}),missing=[],now=123456789
assert.equal(all.length,1651)
let combinations=0
for(let topic=1;topic<=14;topic++){
 const pool=P.select(items,{topic}).pool
 const {steps,suggested}=P.route(pool,empty)
 assert.equal(steps.reduce((n,g)=>n+g.items.length,0),pool.length)
 assert.equal(suggested.source,'HKCEE')
 if(!steps[2].items.length)missing.push(topic)
 for(const sub of new Set(pool.map(q=>q.sub))){
  for(const format of ['mc','written']){
   const a=pool.filter(q=>q.sub===sub&&q.mc===(format==='mc'))
   for(const skill of new Set(a.flatMap(q=>q.sk))){
    const path={topic,sub,format,skill,size:3},slice=P.select(pool,path).pool
    assert.deepEqual(slice,a.filter(q=>q.sk.includes(skill)))
    const run=P.route(slice,empty,3)
    assert.ok(run.suggested.items.length)
    for(const step of run.steps){
     const qs=step.selected
     assert.ok(qs.length<=3&&qs.every(q=>slice.includes(q)&&q.s===step.source&&C.eligible(q)))
     assert.equal(C.unique(qs).length,qs.length)
     if(qs.length)assert.deepEqual(C.restore({ids:qs.map(q=>q.id),answers:{},at:0,path},by).path,path)
    }
    combinations++
   }
  }
 }
}
assert.deepEqual(missing,[1,2,3,4,9])
const [a,b,c,d]=all.filter(q=>q.mc&&q.sub==='Volumetric analysis'),w=all.find(q=>!q.mc)
const data={},get=q=>data[q.id]||{}
data[a.id]=C.result({},false,false,now)
data[b.id]=C.result({},true,true,now)
data[w.id]=C.result({},true,false,now,true)
data[c.id]={ok:true,old:true}
const pool=[a,b,c,d,w],plan=()=>P.route(pool,get,5,now)
assert.equal(plan().suggested.kind,'focus')
assert.deepEqual(plan().suggested.items,[d])
assert.equal(plan().later.length,2)
assert.equal(P.stats([w],get,now).mastery,null)
data[d.id]=C.result({},true,false,now)
assert.equal(P.stats(pool,get,now).mastery,25)
assert.equal(P.stats(pool,get,now).coverage,100)
assert.equal(P.route(pool,get,3,now+C.DAY).suggested.kind,'due')
assert.deepEqual(P.route(pool,get,3,now+C.DAY).reviews,[a,b])
let s=data[a.id]=C.result(get(a),true,false,now+1)
assert.equal(s.due,now+C.DAY)
for(const days of [3,7,14,0]){
 const t=s.due
 data[a.id]=s=C.result(s,true,false,t)
 assert.equal(s.due,days?t+days*C.DAY:null)
}
assert.equal(P.stats(pool,get,now).mastery,50)
data[c.id]={ok:false,old:true}
assert.deepEqual(plan().reviews,[c])
assert.equal(P.route(all,empty,200).suggested.items.length,10)
console.log({combinations,missing})
