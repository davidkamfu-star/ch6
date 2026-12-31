'use strict'
const Tutor14=(()=>{
 const map=Daily.index(rows7,topics7),mc=new Map(DATA.items.map(q=>[q.id,q])),labs=new Map(BANK.map(q=>[q.paper+'-'+q.key,q.key]))
 const all=[...map.values()].sort((a,b)=>b.year-a.year||a.p-b.p||a.n-b.n)
 const longTips={'A1-0':8,'A1-1':11,'A1-2':13,'A1-3':14,'A1-4':18,'A1-5':2,'A1-6':9,'A1-7':26,'A1-8':17,'A1-9':25,'A1-10':29,'A1-11':52,'A1-12':45,'A1-13':36,'A1-14':58,'A1-15':62,'A2-16':27,'A2-17':16,'A2-18':19,'A2-19':55,'A2-20':57,'A2-21':64,'A2-22':58,'A2-23':34,'A2-35':62,'A2-36':48,'A2-37':24,'B-24':7,'B-25':21,'B-26':7,'B-27':32,'B-28':30,'B-29':56,'B-30':49,'B-31':46,'B-32':65,'B-33':59,'B-34':60}
 function lesson(q,l){
  const t=(a,b)=>l?b:a,lab=labs.get(q.p+'-'+q.year+'-'+String(q.n).padStart(2,'0'))
  const custom=q.year===2026?TutorLessons[q.p+'.'+q.n]?.[l]:null
  const tip=q.p===2?mc.get(q.id).tip:longTips[q.topic],check=TutorChecks[tip][l]
  const steps=[]
  if(custom){
   steps.push([t('第一步','First step'),custom[3]],[t('接着做','Next move'),custom[4]],[t('易錯點','Watch out'),custom[5]])
  }else if(lab){
   for(const [h,body,eq] of coaching[lab][l].slice(0,-1))steps.push([h,body,eq])
   steps.push([t('檢查圖形','Check your diagram'),t('把新加的點標回原圖。每一條垂線、等長線段或角平分線，你能寫出理由嗎？','Mark each new point on the original diagram. Can you justify each perpendicular, equal length or angle bisector?')])
  }else if(q.p===1){
   const [formula,guide,example,trap]=TutorNotes[q.topic][l]
   steps.push([t('課題概念','Topic idea'),guide,formula],[t('同課題例子','Related example'),example],[t('易錯點','Watch out'),trap])
  }else{
   const tips=DATA.tips[tip],f=references[tip]
   steps.push([t('課題提示','Topic hint'),tips[2*l]],[t('相關公式','Related rule'),t('先核對公式的條件。這道題需要哪些已知量？','Check the assumptions. Which quantities would you need here?'),Array.isArray(f)?f[l]:f],[t('易錯點','Watch out'),tips[2*l+1]])
  }
  const [ask,right,wrong,why]=custom||check
  const good=(q.year+q.n+q.p)%2
  return {lab,concept:conceptForQuestion(q.id),type:custom?'guided':lab?'geometry':'topic',steps,ask,why,good,options:good?[wrong,right]:[right,wrong]}
 }
 function sheet(q,l,key){
  const id=q.id+(l?'EN':'ZH')
  return q.p===1?ExamSheets[id][+key]:[[id+(key?'m':'')]]
 }
 function related(q){
  const same=all.filter(x=>x.p===q.p&&q.topic===x.topic&&x.id!==q.id)
  const rank=x=>(q.p===2&&mc.get(q.id).tip===mc.get(x.id).tip?0:100)+Math.abs(q.n-x.n)*2+Math.abs(q.year-x.year)
  return same.sort((a,b)=>rank(a)-rank(b))[0]
 }
 function log(q,r){
  if(r.logged)return
  if(!r.submitted||q.p===2&&!/^[A-D]$/.test(r.answer))throw Error('No attempt')
  const score=q.p===2?Number(q.answer===r.answer):r.score
  const attempt={id:q.id,at:r.at,score,reason:score===q.max?null:r.reason,seconds:r.seconds}
  if(q.p===1)attempt.note=r.note.slice(0,600)
  else attempt.answer=r.answer
  MathRecords.restore({type:'hkdse-maths-progress',version:1,bookmarks:[],attempts:[attempt]},map)
  r.logged=true
 }
 return {map,all,lesson,sheet,related,log}
})()
