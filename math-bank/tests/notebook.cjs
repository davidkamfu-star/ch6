const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const mem=new Map()
const localStorage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
const ctx={localStorage}
vm.runInNewContext(['records','daily','topics7','diagnostics','smart-engine','notebook-engine'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n;')+'\nthis.R=MathRecords;this.N=Notebook;this.S=Smart;',ctx)
const {N,R,S}=ctx,map=S.map,today=R.day(),blank=N.build({attempts:[]})
assert.equal(blank.items.length,0)
const sample=N.sample(),s=N.build(sample)
assert.equal(s.items.length,12)
assert.equal(s.items[0].q.id,'2025-40')
assert.equal(N.filter(s.items,{search:'2025 Q40'}).length,1)
assert.equal(N.filter(s.items,{search:'k²'}).length,1)
assert.equal(N.filter(s.items,{reason:'na'}).length,1)
for(const [kind,n] of Object.entries({repeat:3,wrong:7,due:5,mastered:2,corrected:3,notes:2,blank:1})){
 assert.equal(N.filter(s.items,{kind}).length,n,kind)
}
assert.equal(N.breakdown(s.items).reduce((a,x)=>a+x[1],0),12)
assert.equal(mem.size,0)
let targets=0
for(const q of map.values()){
 const drill=N.drill(blank,{q})
 assert.equal(drill.length,3,q.id)
 assert.equal(new Set(drill.map(x=>x.id)).size,3)
 for(const v of drill){
  assert.notEqual(q.id,v.id)
  assert.equal(N.topic(q),N.topic(v))
  assert.notEqual(N.topic(v),undefined)
  targets++
 }
}
for(const x of s.items){
 const plan=N.plan(s,x)
 assert.equal(plan.source,x.q.id)
 assert(plan.ids.every(id=>s.s.byId.get(id)?.due==null))
 assert.equal(S.start(plan).uid,S.read().uid)
 assert.equal(S.read().source,x.q.id)
}
mem.clear()
const now=Date.now(),at=d=>now+d*86400000
let attempts=[],id='2025-40',row=(day,ok)=>{attempts.push({id,at:at(day),answer:ok?'B':'D',score:+ok,reason:ok?null:8,seconds:15});return N.build({attempts},today+day).items[0]}
assert(row(-40,false).wrong);assert(row(-39,false).repeat)
assert.equal(row(-38,true).level,1)
assert.equal(row(-36,true).level,1)
assert.equal(row(-35,true).level,2)
assert.equal(row(-28,true).level,3)
const pass=row(-14,true)
assert(pass.mastered&&!pass.repeat&&!pass.wrong)
assert(row(0,false).repeat)
assert.equal(N.build({attempts}).items[0].due,today+1)
const backup={version:1,type:'hkdse-maths-progress',attempts,bookmarks:[]}
R.restore(backup,map)
const before=R.snapshot(map),miss=before.attempts.at(-1)
R.setReason(miss,6,map,'Check the angle <test>')
const result=R.snapshot(map)
assert.equal(result.corrections[id],'Check the angle <test>')
assert.equal(result.attempts.at(-1).reason,6)
assert.equal(result.attempts.at(-2).reason,null)
assert.throws(()=>R.setReason(miss,99,map,'bad'))
assert.throws(()=>R.setReason(miss,1,map,'x'.repeat(601)))
assert.throws(()=>R.validate({...result,corrections:{missing:'oops'}},map))
assert.equal(R.combine(result,before,map).notes,0)
assert.equal(R.combine(before,result,map).notes,1)
const write=localStorage.setItem
localStorage.setItem=(k,v)=>{if(k==='math.corrections.v10')throw Error();write(k,v)}
assert.throws(()=>R.setReason(miss,3,map,'failure'))
localStorage.setItem=write
assert.equal(JSON.stringify(R.snapshot(map)),JSON.stringify(result))
mem.clear()
R.restore(result,map)
assert.equal(R.snapshot(map).corrections[id],result.corrections[id])
R.setReason(miss,4,map,'new')
R.restore(result,map)
assert.equal(R.snapshot(map).corrections[id],'new')
R.setReason(miss,4,map,'')
assert.equal(R.snapshot(map).corrections[id],undefined)
assert.equal(R.restore(result,map).notes,1)
assert.equal(R.snapshot(map).corrections[id],result.corrections[id])
console.log('PASS',targets,'drill links, statuses, retests, sample isolation, note storage, JSON merge and rollback')
