const assert=require('node:assert/strict')
const fs=require('node:fs')
global.window={}
require('../bank28/index.js')
require('../assets/revision-core.js')
require('../assets/written38.js')
require('../assets/hub-data46.js')
const C=window.RevisionCore,D=window.HubData46
const now=Date.parse('2027-01-01T08:15:00+08:00')
function read(store={},at=now){
 const copy=JSON.stringify(store)
 const result=D.snapshot((key,d={})=>store[key]??d,at)
 assert.equal(JSON.stringify(store),copy)
 return result
}
let s=read()
assert.equal(s.days,105)
assert.equal(read({},Date.parse('2027-04-15T16:00:00Z')).days,0)
assert.equal(read({},Date.parse('2027-04-15T15:59:59Z')).days,1)
assert.equal(s.done,0)
assert.equal(s.first.t[0],4)
assert.equal(s.resume,null)
assert.equal(s.weak.length,0)
const a=D.bank.find(q=>q.t[0]===4&&q.mc),b=D.by.get('d2026-1')
const current={'cf28-progress':{[a.id]:C.result(C.result({star:true},true,false,now-300),false,false,now-1),[b.id]:C.result({},true,false,now-200)},
'cf28-session':{ids:[a.id,b.id],at:1,answers:{[a.id]:{ok:false}}}}
s=read(current)
assert.equal(s.done,2)
assert.equal(s.correct,1)
assert.equal(s.weak[0].t,4)
assert.equal(s.weak[0].errors,1)
assert.equal(s.saved[0].id,a.id)
assert.equal(s.q.id,b.id)
assert.equal(s.resume.at,1)
assert.equal(read(current,Date.parse('2027-01-03T15:59:59Z')).done,2)
assert.equal(read(current,Date.parse('2027-01-03T16:00:00Z')).done,0)
current['cf29-work']={lang:'en',at:0,ids:[a.id],title:'Revision'}
current['cf47-last']='session'
assert.equal(read(current).isExam,true)
current['cf29-work'].closed=true
assert.equal(read(current).isExam,false)
current['cf-last-study']={bank:'dse',topic:4,id:2}
current['cf47-last']='reader'
assert.equal(read(current).reader.url,'acids-and-bases.html?q=3')
current['cf47-last']='practice'
assert.equal(read(current).reader,null)
current['cf28-session'].finished=true
assert.equal(read(current).resume,null)
const old=D.bank.find(q=>q.old?.length),[t,i,k]=old.old[0]
assert.ok(read({[D.original[t-1][1]]:{[i]:{checked:true,selected:k}}}).attempted.some(q=>q.id===old.id))
assert.ok(D.bank.every(q=>/^[\w-]+$/.test(q.id)&&q.t.length))
for(const page of ['index','practice','revision','revision-notes','mistakes']){
 const html=fs.readFileSync(__dirname+'/../'+page+'.html','utf8')
 for(const p of ['assets/hub47.css','bank28/index.js','assets/revision-core.js','assets/hub-data46.js','assets/hub47.js'])assert.ok(html.includes(p))
 assert.ok(!html.includes('preview.js'))
}
console.log('PASS • hub, calendar, weekly results, old records, saved questions and resume')
