const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const C=require('../assets/revision-core.js').RevisionCore,X=require('../assets/exam33.js').Exam33,N=require('../assets/notebook34.js').Notebook34
global.window={}
require('../bank28/index.js')
const {items,by}=C.catalogue(window.CF28.items),pool=items.filter(X.eligible)
assert.equal(pool.length,539)
assert.deepEqual([0,1,2].map(i=>pool.filter(q=>X.band(q)===i).length),[229,202,108])
const date=Date.parse('2026-12-31T02:00:00Z'),exam=Date.parse('2027-04-15T16:00:00Z')
assert.equal(X.clock(date).days,106)
for(const [days,stage] of [[61,0],[60,1],[31,1],[30,2],[8,2],[7,3],[1,3],[0,-1],[-1,-1]]){
 const t=exam-days*C.DAY
 assert.equal(X.clock(t).index,stage);assert.equal(X.clock(t-1).days,days+1)
}
for(let day=0;day<=106;day++){
 for(let i=0;i<=2;i++){
  const p=X.build(items,{},i,date+day*C.DAY)
  assert.equal(p.sets.length,[6,8,10][i])
  assert.ok(p.sets.every(q=>X.band(q)===i))
  assert.equal(C.unique(p.mix).length,36)
  for(let j=1;j<=12;j++)assert.equal(p.mix.filter(q=>q.t[0]===j).length,3)
  assert.equal(new Set(p.mix.slice(0,12).map(q=>q.t[0])).size,12)
 }
}
const [a,b,c]=pool,records={[a.id]:{ok:false,due:date},[b.id]:{ok:false,due:date+1},[c.id]:{ok:true,due:date-100}}
const p=X.build(items,records,1,date)
assert.deepEqual(p.reviews,[c,a])
assert.ok(![...p.mix,...p.sets].includes(b))
assert.deepEqual(X.analyse(items,records,{[a.id]:'reading',[b.id]:'bad'}).counts,[['reading',1]])
assert.equal(X.analyse(items,records,{}).unlabelled,2)
const repair=X.repair(items,records,[a,b],1,date)
assert.ok(repair.length&&repair.every(q=>!records[q.id]&&[a,b].some(m=>m.sub===q.sub||m.t[0]===q.t[0]&&m.sk.some(k=>q.sk.includes(k)))))
const booked=Object.fromEntries(pool.map(q=>[q.id,{ok:false,due:date+1000}]))
assert.equal(X.build(items,booked,0,date).sets.length,0)
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const handlers={},values={},els={},node=id=>els[id]??={innerHTML:'',focus(){},querySelector(){return {focus(){}}}}
const store={getItem:k=>values[k],setItem:(k,v)=>values[k]=v},addEventListener=(name,f)=>handlers[name]=f
const location={hash:'#exam'}
let now=date
const ctx={window:{...window,Exam33:X,RevisionCore:C,Notebook34:N,addEventListener},document:{getElementById:node,addEventListener},localStorage:store,location,scrollTo(){},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},console,confirm:()=>true,Date:class extends Date{static now(){return now}},fetch:async url=>({ok:true,json:()=>JSON.parse(read(url))})}
// Use the same Hong Kong test date in the exam planner and the page it renders.
vm.runInNewContext(read('assets/exam33.js'),ctx)
const load=()=>vm.runInNewContext(read('assets/revision.js'),ctx)
const press=async(k,v='')=>{handlers.click({target:{closest:()=>({dataset:{do:k,val:v}})},preventDefault(){}});await new Promise(setImmediate)}
const route=async(hash)=>{location.hash=hash;handlers.hashchange();await new Promise(setImmediate)}
;(async()=>{
 load()
 assert.match(node('desk').innerHTML,/106<\/strong>/)
 await press('tier33','2')
 handlers.change({target:{id:'language33',value:'both',dataset:{}}})
 await press('daily33')
 await route('#session')
 assert.match(node('exam').innerHTML,/zh-Hant/)
 const task=JSON.parse(values['cf29-work'])
 assert.equal(task.ids.length,10)
 const q=by.get(task.ids[0])
 task.a[q.id]=JSON.parse(read('bank28/'+q.b+'.json'))[q.id].key
 values['cf29-work']=JSON.stringify(task)
 load();await new Promise(setImmediate)
 await press('submit')
 assert.match(node('desk').innerHTML,/1 \/ 10 MC correct/)
 assert.doesNotMatch(node('desk').innerHTML,/0 of 0 written/)
 assert.equal(JSON.parse(values['cf33-daily'])[2].score,1)
 const reason={dataset:{reason:task.ids[1]},value:'reading',parentElement:{nextElementSibling:{}}}
 handlers.change({target:reason})
 assert.match(node('summary33').innerHTML,/Question wording/)
 await route('#exam')
 assert.match(node('desk').innerHTML,/Daily set complete/)
 await press('mock33','36')
 await route('#session')
 const timed=JSON.parse(values['cf29-work'])
 assert.equal(timed.ids.length,36);assert.equal(timed.deadline,now+54*60000)
 assert.ok(!timed.ids.some(id=>task.ids.slice(1).includes(id)))
 now=timed.deadline
 load();await new Promise(setImmediate)
 assert.match(node('desk').innerHTML,/0 \/ 36 MC correct/)
 assert.ok(JSON.parse(values['cf29-work']).ended)
 await press('repair33')
 assert.ok(JSON.parse(values['cf29-work']).ids.length<=3)
 console.log('321 plans, HK dates, bilingual resume, scoring, notes, timer and repair passed')
})().catch(err=>{console.error(err);process.exitCode=1})
