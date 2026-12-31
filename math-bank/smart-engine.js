'use strict'
// Session scores are snapshots of the first mark submitted inside this set.
// Normal practice, imports and corrections continue to update MathRecords independently.
const Smart=(()=>{
 const R=MathRecords,D=Daily,X=Diagnosis,key='math.smart.v9',map=D.index(rows7,topics7)
 const modes=['auto','base','stretch','due'],counts=[3,5,10,15,20]
 function config(input={}){
  const paper=[1,2].includes(+input.paper)?+input.paper:0
  const area=/^[0-5]$/.test(String(input.area))?String(input.area):''
  let topic=String(input.topic??'')
  if(![...map.values()].some(q=>String(q.topic)===topic&&(!paper||paper===q.p)&&(!area||X.axis(q.topic)===+area)))topic=''
  return {mode:modes.includes(input.mode)?input.mode:'auto',count:counts.includes(+input.count)?+input.count:5,area,paper,topic}
 }
 const inScope=(q,c)=>(!c.paper||q.p===c.paper)&&(!c.area||X.axis(q.topic)===+c.area)&&(!c.topic||String(q.topic)===c.topic)
 function context(raw=R.snapshot(map),today=R.day()){
  const attempts=raw.attempts.filter(a=>{
   const q=map.get(a.id)
   return q&&Number.isSafeInteger(a.at)&&a.at>0&&R.day(a.at)<=today&&Number.isInteger(a.score)&&a.score>=0&&a.score<=q.max
  }).sort((a,b)=>a.at-b.at)
  const s=R.analyse({attempts,bookmarks:raw.bookmarks||[]},map,today)
  const dx=X.dataset(map,{attempts},today)
  s.weak=new Map(dx.priority.map((x,i)=>[x.name,i]))
  s.topics=new Map(dx.topics.map(x=>[x.name,x]))
  return s
 }
 const due=(s,q)=>{let d=s.byId.get(q.id)?.due;return d!=null&&d<=s.today}
 function eligible(s,c,q){
  if(!inScope(q,c))return false
  if(due(s,q))return true
  return c.mode!=='due'&&s.byId.get(q.id)?.due==null
 }
 const reason=(s,q)=>due(s,q)?'due':s.byId.get(q.id)?.last?'again':s.weak.has(q.topic)?'weak':s.byId.get(q.id)?.saved?'saved':'new'
 function initial(s,c){
  if(c.mode==='base')return 0
  if(c.mode==='stretch')return 2
  const recent=s.graded.filter(r=>inScope(r.q,c)).slice(0,6)
  if(recent.length<3)return Math.min(D.prefs().level,1)
  const rate=recent.reduce((v,r)=>v+r.last.score/r.q.max,0)/recent.length
  return rate>=.8?2:rate>=.5?1:0
 }
 function jitter(q,n){
  let h=17
  for(let a of q.id+':'+n)h=Math.imul(h,31)+a.charCodeAt(0)|0
  return ((Math.imul(h^(h>>>12),2654435761)>>>0)%10000)/10000
 }
 function make(s,input,seed=0){
  const c=config(input),band=initial(s,c),pool=[...map.values()].filter(q=>eligible(s,c,q))
  const ids=[],why={},topics=new Map(),areas=new Map(),n=Math.min(c.count,pool.length)
  // Reserve at most one third for due items while fresh questions are available.
  const quota=c.mode==='due'?n:Math.ceil(n/3)
  const rank=q=>{
   let x=s.byId.get(q.id),w=s.weak.get(q.topic)
   if(due(s,q))return (ids.length<quota?-10000:10000)+Math.max(-3000,x.due-s.today)+jitter(q,seed)*.1
   const aim=ids.length%3===2&&!ids.slice(-2).some(id=>map.get(id).p===1)?1:2,dist=Math.abs(q.band-band)
   const repeat=x?.last?500:0,weight=c.mode==='auto'?11:100
   return repeat+dist*weight+(w==null?35:Math.min(20,w*3))+(q.p===aim?0:c.mode==='auto'&&aim===1?74:14)
    +(topics.get(q.topic)||0)*18+(areas.get(X.axis(q.topic))||0)*6
    -(x?.saved?4:0)+jitter(q,seed+13*s.today)*6+(2026-q.year)*.17
  }
  while(ids.length<n){
   let chosen,low=Infinity
   for(let q of pool){
    if(ids.includes(q.id))continue
    let v=rank(q)
    if(v<low){low=v;chosen=q}
   }
   ids.push(chosen.id);why[chosen.id]=reason(s,chosen)
   topics.set(chosen.topic,1+(topics.get(chosen.topic)||0))
   const k=X.axis(chosen.topic);areas.set(k,1+(areas.get(k)||0))
  }
  return {ids,why,c,seed,band,initial:band,results:{},drafts:{},streak:0,changes:0}
 }
 const left=p=>p.ids.filter(id=>!p.results[id])
 const result=p=>Object.entries(p.results).reduce((a,[id,r])=>{
  const m=map.get(id).max
  a.n++;a.score+=r.score;a.max+=m;if(r.score===m)a.full++
  return a
 },{n:0,score:0,max:0,full:0})
 function read(){
  const p=D.get(key,null)
  if(!D.valid(p)||p.ids.length>20||!p.ids.every(id=>map.has(id))||!p.c||!p.results||!p.drafts||!p.why||!/^[a-z0-9]{6,26}$/.test(p.uid)||![0,1,2].includes(p.band))return null
  if(Object.entries(p.results).some(([id,r])=>!p.ids.includes(id)||!Number.isInteger(r?.score)||r.score<0||r.score>map.get(id).max))return null
  p.c=config(p.c)
  return p
 }
 function write(p){
  try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}
 }
 function start(plan){
  if(!plan.ids.length)return null
  const start=Date.now(),p={...plan,start,uid:start.toString(36)+Math.random().toString(36).slice(2,7)}
  return write(p)?p:null
 }
 function patch(uid,id,work){
  let p=read()
  if(!p||p.uid!==uid||!p.ids.includes(id))return false
  p.drafts[id]={...p.drafts[id],...work}
  return write(p)
 }
 function record(p,id,score,s){
  const q=map.get(id)
  if(!q||!p.ids.includes(id)||p.results[id]||!Number.isInteger(score)||score<0||score>q.max)return false
  const full=score===q.max
  p.results[id]={score,at:Date.now()}
  if(p.c.mode!=='auto')return true
  const old=p.band
  if(!full){p.band=Math.max(0,old-1);p.streak=0}
  else if(++p.streak===2){p.band=Math.min(2,old+1);p.streak=0}
  if(old===p.band)return true
  // Keep every started question and scheduled retest in place. Retain each paper's slot.
  for(let next of left(p)){
   const prev=map.get(next)
   if(p.drafts[next]||p.why[next]==='due'||prev.band===p.band)continue
   const candidates=[...map.values()].filter(v=>v.p===prev.p&&v.band===p.band&&eligible(s,p.c,v)
    &&!p.ids.includes(v.id)&&!s.byId.get(v.id)?.last)
   const weight=v=>(v.topic===prev.topic?0:X.axis(v.topic)===X.axis(prev.topic)?3:5)
    -(s.weak.has(v.topic)?4:0)+jitter(v,p.seed)
   candidates.sort((a,b)=>weight(a)-weight(b))
   if(!candidates.length)continue
   const hit=candidates[0]
   p.ids[p.ids.indexOf(next)]=hit.id;delete p.why[next];p.why[hit.id]=reason(s,hit)
   p.changes++;p.results[id].to=p.band;p.results[id].swap=hit.id
   break
  }
  return true
 }
 function submit(uid,id,score){
  const p=read()
  if(!p||p.uid!==uid)return false
  if(p.results[id])return true
  try{return record(p,id,score,context())&&write(p)}catch{return false}
 }
 const url=(p,id,lang)=>D.url(id,lang)+'&smart='+p.uid
 return {map,modes,counts,key,config,inScope,context,make,eligible,read,start,left,result,record,submit,patch,url}
})()
