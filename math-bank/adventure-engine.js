'use strict'
const Trail13=(()=>{
 const R=MathRecords, M=Daily.index(rows7,topics7), all=[...M.values()]
 const axis=q=>Diagnosis.axis(q.topic)
 const full=a=>a.score===M.get(a.id).max
 const points=q=>q.p===1?20:10
 const thresholds=[0,30,80,150,250,400,600,900,1300,1800,2500,3500,5000,7000,9500,12470]
 function stats(raw,today=R.day()){
  const rows=raw.attempts.filter(a=>M.has(a.id)&&Number.isSafeInteger(a.at)&&a.at>0&&R.day(a.at)<=today&&Number.isInteger(a.score)&&a.score>=0&&a.score<=M.get(a.id).max).sort((a,b)=>a.at-b.at)
  const won=new Set(),errors=new Set(),fixed=new Set(),days=new Set(),now=new Set(),areas=new Set(),tried=new Set()
  const count=Diagnosis.groups.map(()=>0)
  let xp=0,long=0
  for(const a of rows){
   const q=M.get(a.id),d=R.day(a.at),area=axis(q)
   if(d===today&& (q.p===1||a.answer))tried.add(q.id)
   if(!full(a)){errors.add(q.id);continue}
   if(errors.has(q.id))fixed.add(q.id)
   if(d===today){now.add(q.id);areas.add(area)}
   days.add(d)
   if(won.has(q.id))continue
   won.add(q.id);xp+=points(q);count[area]++
   if(q.p===1)long++
  }
  const past=R.analyse({attempts:rows.filter(a=>R.day(a.at)<today),bookmarks:[]},M,today)
  const due=past.due.map(x=>x.q.id)
  const focus=(today%6+6)%6, third=due.length?due.some(id=>now.has(id)):areas.has(focus)
  const missions=[Math.min(3,now.size),Math.min(2,areas.size),+third]
  const clears=count.filter(n=>n>=3).length
  const badges=[won.size,clears,fixed.size,long,days.size,clears]
  const goals=[1,1,1,1,3,6]
  let level=1;while(level<thresholds.length&&xp>=thresholds[level])level++
  const first=count.findIndex(n=>n<3)
  return {today,won,now,tried,areas,count,xp,long,days,due,focus,missions,clears,badges,goals,level,base:thresholds[level-1],next:thresholds[level],first:first<0?focus:first}
 }
 // Prioritize an overdue retest, then fresh, easier questions. Defer same-day repeats.
 function pick(s,kind,area,p,seen=[]){
  let list=all.filter(q=>!seen.includes(q.id))
  if(kind==='stage')list=list.filter(q=>axis(q)===area&&q.p===p)
  else if(kind===2)list=list.filter(q=>s.due.length?s.due.includes(q.id):axis(q)===s.focus)
  else if(kind===1)list=list.filter(q=>!s.areas.has(axis(q)))
  if(kind!=='stage')list=list.filter(q=>!s.now.has(q.id))
  function rank(q){
   return (s.tried.has(q.id)?1e6:0)+(s.due.includes(q.id)?0:s.won.has(q.id)?20000:10000)+(q.p===1?5000:0)+q.band*1000+q.n*9+((q.year+s.today)%15)
  }
  return list.sort((a,b)=>rank(a)-rank(b))[0]
 }
 function save(q,answer,grade,reason,seconds,raw=null){
  const score=q.p===2?Number(answer===q.answer):grade
  const row={id:q.id,score,at:Date.now(),reason:score===q.max?null:reason,seconds}
  if(q.p===1)row.note=answer
  else row.answer=answer
  const item={type:'hkdse-maths-progress',version:1,bookmarks:[],attempts:[row]}
  if(raw){R.validate(item,M);raw.attempts.push(row)}
  else R.restore(item,M)
  return row
 }
 function example(today=R.day()){
  const attempts=[]
  for(const k of [0,1,2]){
   const qs=all.filter(q=>axis(q)===k&&q.p===2).sort((a,b)=>a.n-b.n)
   for(let j=0;j<3-k;j++){
    const q=qs[j],at=(today-(k===2?0:j+1))*86400000+10000+j
    attempts.push({id:q.id,answer:q.answer,score:1,reason:null,at})
   }
  }
  return {attempts,bookmarks:[]}
 }
 return {M,axis,points,stats,pick,save,example}
})()
