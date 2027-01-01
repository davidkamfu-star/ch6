const A=require('node:assert/strict'),fs=require('node:fs')
global.window={}
for(const src of ['bank28/index','assets/revision-core','assets/hub-data46','assets/path32','assets/discovery49'])require('../'+src+'.js')
const {RevisionCore:C,Discover49:H,HubData46:D,Path32:L,CF28}=window
const items=C.catalogue(CF28.items).items
function parse(v){return H.parse(items,new URLSearchParams(v))}
function select(v,records={},stars=[]){
 const f=parse(v)
 A.deepEqual(parse(H.params(f)),f)
 const result=H.filter(items,f,q=>records[q.id]||{},{...D,saved:new Set(stars)})
 A.ok(result.scored.every(C.eligible))
 A.equal(new Set(result.scored.map(C.identity)).size,result.scored.length)
 return result
}
A.equal(new Set(items.map(q=>q.sub)).size,137)
for(const q of items)for(const k of [q.sub,...q.sk])A.ok(H.names[k],k)
for(let t=1;t<=14;t++){
 const bank=L.select(items,{topic:t}).pool
 A.ok(bank.length)
 for(const sub of new Set(bank.map(q=>q.sub))){
  const set=L.select(items,{topic:t,sub}).pool
  for(const step of L.route(set,()=>({}),3).steps){
   A.ok(step.selected.length<=3)
   A.ok(step.selected.every(q=>q.t.includes(t)&&q.sub===sub&&C.eligible(q)&&q.s===step.source))
  }
 }
}
for(const [source,n] of [['HKDSE',778],['HKCEE',784],['HKALE',100],['Legacy',884]]){
 const all=select({source,year:'all'})
 A.equal(all.results.length,n)
 const seen=new Set()
 for(const year of H.years(all.results)){
  const {results}=select({source,year})
  for(const paper of new Set(results.map(q=>q.p))){
   const sub=select({source,year,paper})
   A.ok(sub.results.length)
   for(const q of sub.results){
    A.ok((q.years||[q.y]).includes(year)&&q.p===paper)
    seen.add(q.id)
   }
  }
 }
 A.equal(seen.size,n)
}
for(let y=2012;y<=2026;y++){
 const set=select({source:'HKDSE',year:y,paper:'1A'})
 A.deepEqual(set.results.map(q=>Number(q.n)),Array.from({length:36},(_,i)=>i+1))
 A.equal(set.scored.length,y===2015?35:36)
}
const dse={source:'HKDSE',year:2026}
A.deepEqual(select({...dse,paper:'2'}).results.map(q=>q.n),['2026 A Q1','2026 C Q3'])
A.deepEqual(select({...dse,paper:'1A',query:'Q1'}).results.map(q=>q.id),['d2026-1'])
A.deepEqual(select({...dse,paper:'1A',query:'第 1 題'}).results.map(q=>q.id),['d2026-1'])
A.equal(select({...dse,year:2015,query:'Q33',paper:'1A'}).scored.length,0)
A.equal(select({...dse,year:'all',format:'mc',topic:4,query:'容量分析'}).scored.length,7)
A.equal(select({...dse,year:2018,paper:'1B'}).results[0].n,'2018 Q1a')
A.ok(select({...dse,year:2018,query:'Q1b',paper:'1B'}).results[0].n.includes('Q1(b)'))
A.ok(select({...dse,paper:'1B',query:'Q5'}).results.every(q=>q.n.includes('2026 Q5')))
A.equal(select({...dse,query:'Q7',paper:'1B'}).results.length,2)
A.equal(select({...dse,skill:'Explanation'}).results.every(q=>q.sk.includes('Explanation')),true)
A.equal(select({...dse,query:'zzzzzz'}).results.length,0)
const records={'d2026-1':{star:true,ok:false,due:Date.now()-500}}
for(const status of ['retry','done','saved','due'])A.equal(select({...dse,status},records).results.length,1)
A.equal(select({...dse,status:'saved'},records,['d2026-2']).results.length,2)
A.equal(parse({year:'2019',paper:'2',topic:'bad'}).paper,'')
A.equal(parse({year:'2019',paper:'2',topic:'bad'}).topic,0)
const html=fs.readFileSync(__dirname+'/../practice.html','utf8')
for(const file of ['discovery49.js','explore49.js','explore49.css'])A.ok(html.includes('assets/'+file))
// A returning browser may still have the Phase 45 scripts in its cache.
const scripts=Array.from(html.matchAll(/<script src="([^"]+)"/g),m=>m[1])
for(const file of ['path32.js','practice28.js']){
 const urls=scripts.filter(x=>x.split('?')[0]==='assets/'+file)
 A.equal(urls.length,1)
 A.ok(new URL(urls[0],'https://example.org/').searchParams.get('v'))
}
console.log('PASS · 14 topics, 137 subtopics, 1,662 entries, original paper order, discussion exclusions, bilingual queries and saved filters')
