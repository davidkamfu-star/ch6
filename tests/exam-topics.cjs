const A=require('node:assert/strict')
global.window={}
for(const name of ['bank28/index','assets/revision-core','assets/path32','assets/hub-data46','assets/discovery49'])require('../'+name+'.js')
const {RevisionCore:C,Path32:L,Discover49:H,HubData46:D,CF28}=window
const {items,by}=C.catalogue(CF28.items)
const expected={HKDSE:[778,777,539,14],HKCEE:[784,775,568,14],HKALE:[100,99,4,9]}
const parse=o=>L.topicPath(items,new URLSearchParams(o))
const blank=()=>({}), ids=qs=>qs.map(q=>q.id).sort()
let filters=0,covered=0
A.equal(parse({topic:6}).exam,'HKDSE')
A.equal(parse({exam:'Legacy',topic:'bogus'}).topic,0)
A.equal(parse({exam:'Legacy'}).exam,'HKDSE')
A.deepEqual(L.exams,Object.keys(expected))
for(const exam of L.exams){
 const {all,pool,indexed,available}=L.forExam(items,exam)
 A.deepEqual([all.length,pool.length,pool.filter(q=>q.mc).length,available.length],expected[exam])
 A.ok(pool.every(q=>q.s===exam&&C.eligible(q)))
 A.deepEqual(ids(pool),ids(L.select(items,{exam}).pool))
 if(exam==='HKALE')A.deepEqual(available.map(d=>d.t),[5,6,7,8,10,11,12,13,14])
 A.equal(L.stats(pool,q=>q.s===exam?{}:{ok:false,due:1}).ready,0)
 A.equal(L.sessionExam({ids:ids(pool)},by),exam)
 A.equal(L.sessionExam({ids:[pool[0].id,items.find(q=>q.s!==exam).id]},by),'')
 for(const {t:topic,qs,mc,subs} of indexed){
  A.deepEqual(ids(qs),ids(pool.filter(q=>q.t.includes(topic))))
  A.equal(mc,qs.filter(q=>q.mc).length)
  A.equal(subs.length,new Set(qs.map(q=>q.sub)).size)
  const base={exam,topic,size:3}
  const opt=parse({...base,sub:'x',skill:'bogus',format:'junk'})
  A.deepEqual(opt,{...base,sub:'',format:'',skill:''})
  if(!qs.length){ A.equal(L.select(items,opt).pool.length,0);continue }
  covered++
  for(const sub of ['',...subs]){
   for(const format of ['','mc','written']){
    const exact=qs.filter(q=>(!sub||q.sub===sub)&&(!format||q.mc===(format==='mc')))
    const p=parse({...base,sub,format})
    if(!exact.length){ A.equal(p.format,'');continue }
    A.deepEqual(parse(L.topicParams(p)),p)
    const selected=L.select(items,p).pool
    A.deepEqual(ids(selected),ids(exact))
    const f=H.parse(items,new URLSearchParams({source:exam,topic,year:'all',sub,format}))
    const {results,scored}=H.filter(items,f,blank,D)
    A.ok(results.every(q=>q.s===exam&&q.t.includes(topic)))
    A.deepEqual(ids(results.filter(C.eligible)),ids(selected))
    A.equal(scored.length,C.unique(selected).length)
    for(const state of [blank,q=>({ok:false,due:1}),q=>({ok:true})]){
     const route=L.route(selected,state,3)
     const picked=route.suggested.items
     A.ok(picked.length<=3&&picked.every(q=>exact.includes(q)))
     A.ok(route.steps.every(step=>step.source===exam||!step.items.length))
     A.ok(route.reviews.every(q=>q.s===exam))
     if(state===blank)A.ok(picked.length)
    }
    for(const skill of new Set(exact.flatMap(q=>q.sk))){
     const s=parse({...p,skill})
     A.equal(s.skill,skill)
     A.deepEqual(ids(L.select(items,s).pool),ids(exact.filter(q=>q.sk.includes(skill))))
    }
    filters++
   }
  }
 }
}
A.equal(covered,37)
console.log('Verified',covered,'exam/topic groups and',filters,'subtopic and format combinations')
