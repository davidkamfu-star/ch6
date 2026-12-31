const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const C=require('../assets/revision-core.js').RevisionCore,X=require('../assets/exam33.js').Exam33,A=require('../assets/analytics35.js').Analytics35,N=require('../assets/notebook34.js').Notebook34
global.window={}
require('../bank28/index.js')
require('../assets/lessons28.js')
const {items,by}=C.catalogue(window.CF28.items),bank=items.filter(C.eligible)
const [a,b,c,d]=bank.filter(X.eligible),w=bank.find(q=>!q.mc),cross=bank.find(q=>q.mc&&q.t.length>1)
const monday=Date.parse('2026-12-27T16:00:00Z'),now=monday+100
assert.equal(new Date(C.week35(monday)).toISOString().slice(0,10),'2026-12-28')
assert.equal(C.week35(monday-1),C.week35(monday)-7*C.DAY)
const blank=A.analyse(items,{}, {},now)
assert.equal(blank.stats.total,1651)
assert.equal(blank.comparison.mine,null)
assert.equal(blank.weeks[7].rate,null)
assert.equal(blank.topics.length,14)
const r1=C.result({},false,false,monday-1)
const r2=C.result(r1,false,false,monday)
const r3=C.result(r2,true,false,now)
const records={[a.id]:{...r3,star:true},[b.id]:C.result({},false,false,now),[c.id]:C.result({},true,true,now),[d.id]:{ok:true,old:true},[w.id]:C.result({},false,false,now,true)}
const labels={[b.id]:'concept',[c.id]:'reading'},notes={[a.id]:'私人 <tag> & "units"'}
const report=A.analyse(bank,records,labels,now)
assert.equal(report.stats.done,5);assert.equal(report.stats.mastery,0)
assert.equal(report.stats.written,1)
assert.equal(report.comparison.n,2);assert.equal(report.comparison.mine,50)
assert.equal(report.comparison.past,Math.round((a.r+b.r)/2))
assert.equal(report.wrong,2);assert.equal(report.untagged,1)
assert.equal(report.reasons.length,6)
assert.equal(report.weeks[6].rate,0);assert.equal(report.weeks[7].rate,50)
assert.equal(report.weeks[7].help,1);assert.equal(report.weeks[7].written,1)
assert.equal(report.weeks[7].total,4)
assert.ok(report.priorities.length&&report.priorities.length<=3)
for(const g of report.priorities)assert.ok(g.practice.every(q=>q.sub===g.sub&&!(records[q.id]?.due>now)))
const one=A.analyse(bank,{[cross.id]:r3},{},now)
assert.equal(one.stats.done,1);assert.equal(one.topics.filter(v=>v.done===1).length,cross.t.length)
let repeated={}
for(let i=0;i<10;i++)repeated=C.result(repeated,true,false,monday-(9-i)*7*C.DAY)
assert.equal(repeated.weeks35.length,8)
const all=A.analyse(bank,Object.fromEntries(bank.map(q=>[q.id,C.result({},true,false,now,!q.mc)])),{},now)
assert.equal(all.stats.mastery,100);assert.equal(all.comparison.n,539)
const file=A.pack(bank,records,notes,labels,now)
const imported=A.parse(JSON.stringify(file),by,now)
const merged=A.merge(imported,{}, {},{})
assert.deepEqual(merged.notes,notes);assert.deepEqual(merged.labels,labels)
assert.deepEqual(A.analyse(bank,merged.records,merged.labels,now),report)
const same=A.merge(imported,merged.records,notes,labels)
assert.deepEqual(same.records,merged.records)
const receiving={[a.id]:{...r1,flag:'keep me'},[b.id]:C.result({},true,false,now+1)}
const mix=A.merge(imported,receiving,{[a.id]:'local'},{[b.id]:'time'})
assert.equal(mix.newer,1);assert.equal(mix.conflicts,2)
assert.equal(mix.notes[a.id],'local');assert.equal(mix.labels[b.id],'time')
assert.equal(mix.records[a.id].flag,'keep me');assert.equal(mix.records[b.id].ok,true)
for(const edit of [x=>x.format='other',x=>x.entries.push(x.entries[0]),x=>x.entries[0].id='unknown',x=>x.entries[0].cause='other',x=>x.entries[0].state.ok='false',x=>x.entries[0].state.weeks35=[[now,5]],x=>x.entries[0].note='x'.repeat(1401),x=>x.entries[0].state.extra=true]){
 const v=structuredClone(file);edit(v);assert.throws(()=>A.parse(JSON.stringify(v),by,now))
}
const values={first:'original'},store={getItem:k=>values[k]??null,setItem(k,v){if(k==='broken')throw Error();values[k]=v},removeItem:k=>delete values[k]}
assert.throws(()=>A.apply(store,{first:1,second:2,broken:3}));assert.deepEqual(values,{first:'original'})
const els={},handlers={},node=id=>els[id]??={innerHTML:'',textContent:''}
const addEventListener=(name,fn)=>handlers[name]=fn
const location={hash:'#report'}
const ctx={window:{...window,Analytics35:A,Notebook34:N,RevisionCore:C,Exam33:X,addEventListener},document:{getElementById:node,addEventListener},localStorage:store,location,scrollTo(){},clearInterval(){},setTimeout(){},clearTimeout(){},console,Date:class extends Date{static now(){return now}}}
const load=()=>vm.runInNewContext(fs.readFileSync(__dirname+'/../assets/revision.js','utf8'),ctx)
const choose=async v=>handlers.change({target:{id:'import35',files:[{size:v.length,text:async()=>v}],dataset:{}}})
const click=act=>handlers.click({target:{closest:()=>({dataset:{do:act,val:''}})},preventDefault(){}})
;(async()=>{
 load()
 assert.match(node('desk').innerHTML,/Find your starting point/)
 await choose('bad')
 assert.match(node('status35').textContent,/invalid/)
 await choose(JSON.stringify(file))
 assert.match(node('status35').innerHTML,/Review backup/)
 assert.ok(!values['cf28-progress'])
 click('cancel35');assert.ok(!values['cf28-progress'])
 await choose(JSON.stringify(file))
 values['cf34-notes']='{"test":"changed"}'
 click('merge35');assert.ok(!values['cf28-progress'])
 await choose(JSON.stringify(file));click('merge35')
 assert.equal(JSON.parse(values['cf34-notes'])[a.id],notes[a.id])
 for(const [hash,expected] of [['#student35','My next steps'],['#teacher35','Teaching priorities'],['#report','Same-question comparison'],['#breakdown','Detailed results']]){
  location.hash=hash;handlers.hashchange()
  assert.ok(node('desk').innerHTML.includes(expected));assert.doesNotMatch(node('desk').innerHTML,/私人|<tag>/)
 }
 console.log('Matched rates, calendar, review plan, full bank, reports and backup checks passed')
})().catch(err=>{console.error(err);process.exitCode=1})
