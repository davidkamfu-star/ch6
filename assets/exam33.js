(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const tiers=[
 ['Level 2–3','Foundation','70% and above',6],
 ['Level 4','Application','55–69%',8],
 ['Level 5+','Challenge','Below 55%',10]
]
const causes={
 concept:['Concept','State the rule and the conditions needed for it. Explain why the nearest alternative fails.'],
 reading:['Question wording','Circle the command word, underline any negative and restate what the answer must show.'],
 maths:['Calculation or units','Write the working with units. Convert volumes to matching units before substituting and check the order of magnitude.'],
 evidence:['Data or experiment','Identify what changed and what was measured. Quote the observation before explaining the conclusion.'],
 slip:['Careless slip','Check the option letter against your final working, including signs, charges and powers of ten.'],
 time:['Time pressure','Try one 90-second question. At 60 seconds, eliminate impossible options and reserve time to record your choice.']
}
const stages=[
 [60,'Core topics','Work through the 12 compulsory topics. Follow one daily MC set with a written question on your weakest topic.'],
 [30,'Electives','Alternate Industrial and Analytical Chemistry. Write a complete response and compare each point with the marking guide.'],
 [7,'Timed practice','Alternate a timed mixed set with a review day. Explain the distractor you chose before trying another question.'],
 [0,'Final review','Review due questions and your most common error first. Keep new sets short and check equations and units.']
]
function clock(now=Date.now()){
 const day=new Date(now+8*3600000).toISOString().slice(0,10)
 const days=(Date.parse('2027-04-16')-Date.parse(day))/C.DAY
 return {day,days,index:days<0?-1:stages.findIndex(a=>days>a[0])}
}
const band=q=>q.r>=70?0:q.r>=55?1:2
const eligible=q=>C.eligible(q)&&!q.alias&&q.mc&&q.s==='HKDSE'&&q.p==='1A'&&Number.isFinite(q.r)
function rank(pool,records,tier,day){
 const sub=new Map(C.groups(pool,records,'sub').map(g=>[g.k,g.priority]))
 const topic=new Map(C.groups(pool,records,'topic').map(g=>[g.k,g.priority]))
 const index=Date.parse(day)/C.DAY
 return pool.map((q,i)=>{
  const s=records[q.id]
  const novelty=s?.ok==null?0:2
  const gap=Math.abs(band(q)-tier)
  const weak=(sub.get(q.sub)||0)*.62+(topic.get(q.t[0])||0)*.38
  const rotate=((i+index*17)%pool.length)/pool.length
  return {q,score:novelty+gap-weak+rotate*.04}
 }).sort((a,b)=>a.score-b.score).map(x=>x.q)
}
function spread(rows,n,day){
 const t=Date.parse(day)/C.DAY%12+1,selected=[],left=rows.slice()
 for(let pass=0;pass<n&&selected.length<n&&left.length;pass++){
  for(let j=0;j<12&&selected.length<n;j++){
   const i=left.findIndex(q=>q.t[0]===(t+j-1)%12+1)
   if(i>=0)selected.push(left.splice(i,1)[0])
  }
 }
 return selected
}
function build(bank,records,tier,now=Date.now()){
 const pool=bank.filter(eligible),{day}=clock(now),limit=tiers[tier][3]
 const {due,later,topics}=C.review(pool,records,now)
 const blocked=new Set([...later,...due].map(q=>q.id))
 const available=rank(pool,records,tier,day).filter(q=>!blocked.has(q.id))
 const reviews=due.slice(0,limit)
 const drill=available.slice(0,limit-reviews.length).sort((a,b)=>b.r-a.r)
 const sets=[...reviews,...drill]
 const focus=topics[0]?.k||drill[0]?.t[0]||reviews[0]?.t[0]||1
 const mix=spread(rank(pool,records,tier,day).filter(q=>!(records[q.id]?.due>now)),36,day)
 return {day,focus,sets,drill,reviews,due:due.length,mix}
}
function repair(bank,records,misses,tier,now=Date.now()){
 const opts=rank(bank.filter(eligible),records,tier,clock(now).day)
 const free=opts.filter(q=>records[q.id]?.ok==null&&!records[q.id]?.due&&!misses.some(m=>m.id===q.id))
 const exact=free.filter(q=>misses.some(m=>q.sub===m.sub))
 const near=free.filter(q=>misses.some(m=>m.t[0]===q.t[0]&&q.sk.some(k=>m.sk.includes(k))))
 return C.unique([...exact,...near]).slice(0,3)
}
function analyse(bank,records,notes){
 const missed=bank.filter(q=>eligible(q)&&records[q.id]?.ok===false).sort((a,b)=>(records[b.id].last||0)-(records[a.id].last||0))
 const tagged=missed.map(q=>notes[q.id]).filter(x=>x&&Object.hasOwn(causes,x))
 const counts=Object.keys(causes).map(k=>[k,tagged.filter(x=>x===k).length]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1])
 return {missed,counts,unlabelled:missed.length-tagged.length}
}
root.Exam33={eligible,tiers,causes,stages,clock,band,build,repair,analyse}
})(typeof window==='object'?window:module.exports)
