'use strict'
const Exam12=(()=>{
 const R=MathRecords,map=Daily.index(rows7,topics7),bank=[...map.values()],key='math.exam.v12'
 const total=(a,f)=>a.reduce((s,x)=>s+f(x),0)
 const all=p=>bank.filter(x=>x.p===p)
 function pool(cfg,raw){
  const {p,mode,year,topic,count}=cfg,items=all(p),sort=(a,b)=>a.n-b.n
  if(mode==='year')return items.filter(q=>q.year===year).sort(sort)
  let choices=items.slice()
  if(mode==='topic')choices=choices.filter(q=>String(q.topic)===topic)
  for(let i=choices.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
  if(mode==='weak'){
   const s=R.analyse(raw,map),scores=new Map()
   for(const x of s.graded.filter(x=>x.q.p===p)){
    let k=x.q.topic,o=scores.get(k)||{lost:0,n:0}
    o.lost+=1-x.last.score/x.q.max;o.n++;scores.set(k,o)
   }
   const loss=q=>{let x=scores.get(q.topic);return x?x.lost/x.n:0}
   const rank=q=>{let x=s.byId.get(q.id);return (x?.due!=null&&x.due<=s.today?4:0)+(x?.last?x.last.score<q.max?2:0:1)+loss(q)}
   choices=choices.filter(q=>loss(q)>0||s.byId.get(q.id)?.due!=null).sort((a,b)=>rank(b)-rank(a))
  }
  if(mode==='mix'){
   const slots=p===1?19:45,n=Math.min(count,slots)
   return Array.from({length:n},(_,i)=>choices.find(q=>q.n===Math.floor((i+.5)*slots/n)+1))
  }
  return choices.slice(0,count).sort((a,b)=>a.band-b.band||sort(a,b))
 }
 function create(cfg,qs,now=Date.now()){
  if(!qs.length||qs.some(q=>!map.has(q.id)||q.p!==cfg.p)||new Set(qs.map(q=>q.id)).size!==qs.length||!(cfg.mins>0))throw Error('Invalid paper')
  return {cfg:{...cfg},ids:qs.map(q=>q.id),start:now,end:now+cfg.mins*60000,i:0,stamp:now,flags:{},answers:{},manual:{},ms:{},grades:{},causes:{},status:'live'}
 }
 const left=(s,now=Date.now())=>Math.max(0,Math.ceil((s.end-now)/1000))
 const answered=(s,id)=>!!(s.answers[id]?.trim()||s.manual[id])
 function tick(s,now=Date.now()){
  if(s.status!=='live')return
  const id=s.ids[s.i],cut=Math.min(s.end,Math.max(s.stamp,now))
  s.ms[id]=(s.ms[id]||0)+(cut-s.stamp);s.stamp=cut
 }
 function submit(s,now=Date.now()){
  if(s.status!=='live')return
  tick(s,now);s.finish=s.stamp;s.timeout=s.finish>=s.end
  if(s.cfg.p===2){
   for(const id of s.ids)s.grades[id]=Number(s.answers[id]===map.get(id).answer)
   s.status='done'
  }else{s.i=0;s.status='mark'}
 }
 function results(s){
  const qs=s.ids.map(id=>map.get(id)),groups=new Map()
  for(let q of qs){
   const u=groups.get(q.topic)||{topic:q.topic,labels:q.labels,items:[],score:0,max:0,ms:0}
   u.items.push(q);u.score+=s.grades[q.id]||0;u.max+=q.max;u.ms+=s.ms[q.id]||0;groups.set(q.topic,u)
  }
  return {got:total(qs,q=>s.grades[q.id]||0),max:total(qs,q=>q.max),groups:[...groups.values()].sort((a,b)=>(b.max-b.score)-(a.max-a.score)||b.ms-a.ms),flags:qs.filter(q=>s.flags[q.id]),blank:qs.filter(q=>!answered(s,q.id)),miss:qs.filter(q=>s.grades[q.id]<q.max),qs}
 }
 function log(s){
  if(s.status!=='done'||s.demo||s.logged)return
  const attempts=s.ids.map(id=>{
   const q=map.get(id),score=s.grades[id]
   return {id,at:s.finish,answer:s.answers[id]||'',note:(s.answers[id]||'').slice(0,600),score,reason:s.causes[id]??null,seconds:Math.round((s.ms[id]||0)/1000)}
  })
  R.restore({type:'hkdse-maths-progress',version:1,bookmarks:[],attempts},map)
  s.logged=true
 }
 const empty=()=>({rev:0,history:[],session:null})
 function read(){
  const str=localStorage.getItem(key)
  if(!str)return empty()
  const d=JSON.parse(str)
  if(!Array.isArray(d.history)||!Number.isInteger(d.rev))throw Error('Invalid record')
  for(const s of [d.session,...d.history].filter(Boolean)){
   if(!s.ids.length||s.ids.some(id=>map.get(id)?.p!==s.cfg.p)||!Number.isFinite(s.end)||!s.ids[s.i]||!['live','mark','done'].includes(s.status))throw Error('Invalid session')
  }
  return d
 }
 function save(db){
  if(read().rev!==db.rev)throw Error('Changed in another tab')
  localStorage.setItem(key,JSON.stringify({...db,rev:db.rev+1}));db.rev++
 }
 // Retain a compact latest result per full paper even after the ten reports rotate.
 function fullResult(s){
  if(!s||s.status!=='done'||!s.logged||s.demo||s.cfg.mode!=='year'||!Number.isSafeInteger(s.finish))return null
  const {p,year}=s.cfg
  const qs=all(p).filter(q=>q.year===year)
  if(!qs.length||s.ids.length!==qs.length||!qs.every(q=>s.ids.includes(q.id)&&Number.isInteger(s.grades[q.id])&&s.grades[q.id]>=0&&s.grades[q.id]<=q.max))return null
  const r=results(s)
  return {p,year,finish:s.finish,got:r.got,max:r.max,blank:r.blank.length,seconds:Math.round((s.finish-s.start)/1000)}
 }
 function summary(db){
  const out={}
  const add=x=>{
   if(!x||![1,2].includes(x.p)||!Number.isInteger(x.year)||x.year<2012||x.year>2026||!Number.isSafeInteger(x.finish))return
   const qs=all(x.p).filter(q=>q.year===x.year)
   if(x.max!==total(qs,q=>q.max)||!Number.isInteger(x.got)||x.got<0||x.got>x.max||!Number.isInteger(x.blank)||x.blank<0||x.blank>qs.length||!Number.isSafeInteger(x.seconds)||x.seconds<0)return
   const k=x.year+'-'+x.p
   if(!out[k]||out[k].finish<x.finish)out[k]={p:x.p,year:x.year,got:x.got,max:x.max,finish:x.finish,blank:x.blank,seconds:x.seconds}
  }
  Object.values(db.fullPapers||{}).forEach(add)
  for(const s of db.history)add(fullResult(s))
  return out
 }
 function archive(db){
  let s=db.session
  if(!s||s.status!=='done'||!s.logged)return false
  const history=[s,...db.history.filter(x=>x.start!==s.start)]
  db.fullPapers=summary({...db,history})
  db.history=history.slice(0,10)
  db.session=null;return true
 }
 return {all,map,pool,total,key,create,answered,submit,tick,results,log,read,save,empty,archive,left,summary,fullResult}
})()
