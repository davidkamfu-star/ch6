const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8'),mem=new Map()
const ctx={localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}}
vm.runInNewContext(['records','daily','topics7','diagnostics','smart-engine'].map(read).join('\n;')+'\nthis.S=Smart;this.X=Diagnosis;this.R=MathRecords;this.D=Daily;this.m=Daily.index(rows7,topics7)',ctx)
const {m,R,D,X,S}=ctx,now=Date.now(),day=R.day(now),ago=n=>now-n*86400000

const blank=S.context({attempts:[]}),sample=S.context(X.example(m))
let combinations=0
for(const state of [blank,sample]){
 for(const filter of [{},{paper:1},{paper:2}, ...X.groups.flatMap((x,i)=>[0,1,2].map(p=>({area:i,paper:p}))),...[...state.topics.keys()].map(topic=>({topic}))]){
  for(const mode of S.modes)for(const count of [3,10,20]){
   const p=S.make(state,{...filter,mode,count}),all=[...m.values()].filter(q=>S.eligible(state,p.c,q))
   assert.equal(p.ids.length,Math.min(count,all.length))
   assert.equal(p.ids.length,new Set(p.ids).size)
   for(const id of p.ids){
    let q=m.get(id)
    assert(all.includes(q))
    if(filter.paper)assert.equal(q.p,filter.paper)
    if(filter.topic!=null)assert.equal(q.topic,filter.topic)
    if(filter.area!=null)assert.equal(X.axis(q.topic),filter.area)
    if(mode==='due')assert(state.due.find(r=>r.q.id===id))
    assert(p.why[id])
   }
   combinations++
  }
 }
}
assert(S.make(blank,{mode:'auto'}).ids.some(id=>m.get(id).p===1))
assert(S.make(sample,{}).ids.some(id=>sample.weak.has(m.get(id).topic)))
assert.equal(S.make(blank,{mode:'due'}).ids.length,0)
for(let mode of ['base','stretch'])assert(S.make(blank,{mode,count:10}).ids.every(id=>m.get(id).band===(mode==='base'?0:2)))
const p=S.make(blank,{mode:'auto',paper:2,count:10})
const ids=p.ids.slice()
p.drafts[ids[2]]={pick:'A'}
assert(S.record(p,ids[0],1,blank));assert(!S.record(p,ids[0],0,blank))
assert(S.record(p,ids[1],1,blank));assert.equal(p.changes,1)
assert.equal(p.band,1);assert.equal(p.ids[2],ids[2]);assert.equal(m.get(p.ids[3]).band,1)
assert(S.record(p,p.ids[3],0,blank));assert.equal(p.band,0)
assert.equal(S.result(p).score,2);assert.equal(S.result(p).n,3)
const run=S.start(S.make(blank,{count:3})),id=run.ids[0]
assert(S.patch(run.uid,id,{pick:'B'}));assert.equal(S.read().drafts[id].pick,'B')
assert(!S.submit('other',id,0));assert(S.submit(run.uid,id,0));assert(S.submit(run.uid,id,1))
assert.equal(S.read().results[id].score,0)
const history=[{id,score:0,at:ago(25)}]
for(let [offset,due] of [[25,24],[24,21],[21,14],[14,0],[0,null]]){
 const state=S.context({attempts:history})
 assert.equal(state.byId.get(id).due,due===null?null:day-due)
 if(due!==null)history.push({id,score:1,at:ago(due)})
}
history.push({id,score:0,at:now})
const missed=S.context({attempts:history})
assert.equal(missed.byId.get(id).due,day+1)
assert(!S.eligible(missed,S.config(),m.get(id)))
assert.equal(S.make(S.context({attempts:history},day+1),{mode:'due'}).ids[0],id)
assert.equal(S.make(missed,{mode:'due'}).ids.length,0)
assert.equal(S.read().uid,run.uid)
assert.equal(S.config({area:0,topic:'B-30',paper:2}).topic,'')
console.log('OK',combinations,'sets, adaptive changes, draft preservation, first scoring, interval scheduling and filters')
