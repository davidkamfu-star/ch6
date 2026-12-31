'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const mem=new Map(),localStorage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
const c={localStorage}
vm.runInNewContext(['records','daily','topics7','diagnostics','adventure-engine'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n;')+'\nthis.T=Trail13;this.R=MathRecords',c)
const {T,R}=c,day=R.day(),stamp=d=>d*86400000,qs=[...T.M.values()]
assert.equal(qs.length,961)
const raw={attempts:[],bookmarks:[]}
let s=T.stats(raw)
assert.equal(s.level,1);assert.equal(s.clears,0)
const demo=T.example();let d=T.stats(demo)
assert.equal(d.clears,1);assert.equal(d.xp,60);assert.equal(d.first,1)
const a=T.pick(d,'stage',d.first,2)
T.save(a,a.answer,null,null,1,demo)
assert.equal(T.stats(demo).clears,2)
assert.equal(mem.size,0)
for(let i=0;i<6;i++){
 for(let p of [2,1]){
  const seen=[]
  for(let j=0;j<3;j++){
   const q=T.pick(s,'stage',i,p,seen)
   assert(q&&q.p===p&&T.axis(q)===i&&!seen.includes(q.id))
   seen.push(q.id);raw.attempts.push({id:q.id,at:stamp(day),score:q.max,answer:q.answer})
  }
 }
}
s=T.stats(raw)
assert.equal(s.xp,540);assert.equal(s.clears,6);assert.equal(s.next,600)
assert.deepEqual([...s.missions],[3,2,1])
const max=T.stats({attempts:qs.map(q=>({id:q.id,score:q.max,at:stamp(day)}))})
assert.equal(max.xp,12470);assert.equal(max.next,undefined)
const q=T.pick(s,'stage',0,2)
let first={id:q.id,answer:q.answer==='A'?'B':'A',score:0,reason:null,at:stamp(day-1)}
R.restore({type:'hkdse-maths-progress',version:1,attempts:[first],bookmarks:[]},T.M)
const real=()=>T.stats(R.snapshot(T.M))
assert.equal(real().missions[2],0);assert.equal(T.pick(real(),2).id,q.id)
T.save(q,q.answer,null,null,2)
assert.equal(real().missions[2],1);assert.equal(real().badges[2],1)
assert.equal(real().xp,10)
const m=T.pick(real(),'stage',3,1)
T.save(m,'',0,1,12)
assert.equal(real().xp,10)
assert(R.analyse(R.snapshot(T.M),T.M).wrong.some(x=>x.q.id===m.id))
const rep=R.snapshot(T.M)
rep.attempts.push({...rep.attempts.find(a=>a.score===1),at:Date.now()-1000})
assert.equal(T.stats(rep).xp,10)
assert.equal(T.stats(rep,day+1).missions[0],0)
assert.equal(T.stats(rep,day+1).xp,10)
assert.equal(T.pick(real(),1).p,2)
assert.equal(R.day(stamp(day)-28800000),day);assert.equal(R.day(stamp(day)-28800001),day-1)
console.log('PASS 961 items · 6 stages x both papers · 3 daily quests · retests · XP and badges · day changes · demo isolation · record integration')
