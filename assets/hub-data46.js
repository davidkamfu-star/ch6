// A read-only view of existing practice, revision and topic-reader records.
(function(root){
'use strict'
const C=root.RevisionCore, {items:raw,original,topics,roman}=root.CF28
const {items,by}=C.catalogue(raw), bank=items.filter(C.eligible)
const exams=new Map(by)
for(const q of root.Written38||[])exams.set(q.id,q)
const cn=['所有課題','地球','微觀世界 I','金屬','酸和鹽基','化石燃料和碳化合物','微觀世界 II','氧化還原、電化電池和電解','化學反應與能量','反應速率','化學平衡','碳化合物的化學','化學世界中的規律','工業化學','分析化學']
const hk=ms=>new Date(ms+28800000)
const day=ms=>Math.floor((ms+28800000)/C.DAY)*C.DAY
function snapshot(get,now=Date.now()){
 const p=C.migrate(raw,get('cf28-progress'),get('chemistry-legacy-responses-v1'))
 const old=original.map(([path,k])=>[get(k),get('cf-retest:'+path)])
 for(const q of bank){
  if(p[q.id]?.ok!=null)continue
  for(const [t,i,k] of q.old||[]){
   const [s,retry]=old[t-1],r=s[i]
   if(r?.checked){p[q.id]={...p[q.id],ok:+r.selected===k||!!retry[i]?.passed,old:true};break}
  }
 }
 const week=C.week35(now), stats=topics.map((_,t)=>({t,n:0,errors:0,due:0}))
 let done=0,correct=0,due=0
 const attempted=[],saved=[]
 // A few CE/AL extracts share one reference across several topics.
 const latest=new Map()
 for(const q of bank){
  const rec=p[q.id]
  if(rec?.star)saved.push(q)
  if(rec?.ok==null)continue
  const key=C.identity(q),prev=latest.get(key)
  if(!prev||(p[prev.id].last||0)<(rec.last||0))latest.set(key,q)
 }
 for(const q of latest.values()){
  const s=p[q.id]
  attempted.push(q)
  const stamp=(Array.isArray(s.weeks35)?s.weeks35:[]).find(r=>C.week35(r[0])===week)
  if(stamp||C.week35(s.last)===week){done++;correct+=stamp?(stamp[1]&1):+!!s.ok}
  const revisit=s.due>0&&s.due<=now
  if(revisit)due++
  for(const t of new Set(q.t)){
   if(!stats[t])continue
   stats[t].n++
   if(!s.ok)stats[t].errors++
   if(revisit)stats[t].due++
  }
 }
 attempted.sort((a,b)=>(p[b.id].last||0)-(p[a.id].last||0))
 const weak=stats.filter(x=>x.t&&x.errors).sort((a,b)=>b.errors-a.errors||b.errors/b.n-a.errors/a.n||a.t-b.t)
 const practice=C.restore(get('cf28-session'),by), revision=C.restore(get('cf29-work'),exams,true)
 const active=practice&&!practice.finished?practice:null
 const exam=revision&&!revision.closed?revision:null
 const resume=exam&&(!active||get('cf47-last','')==='session')?exam:active
 const q=resume?exams.get(resume.ids[resume.at]):null
 const last=get('cf-last-study'),lastMode=get('cf47-last','')
 const readerAvailable=last.bank==='dse'&&Number.isInteger(last.topic)&&original[last.topic-1]&&Number.isInteger(last.id)&&last.id>=0
 const reader=readerAvailable&&(lastMode==='reader'||!resume&&!lastMode)?{url:original[last.topic-1][0]+'?q='+(last.id+1),n:last.id+1}:null
 const topic=reader?last.topic:q?.t[0]||weak[0]?.t||attempted[0]?.t[0]||4
 const first=bank.find(a=>a.s==='HKDSE'&&a.mc&&a.t.includes(topic)&&!p[a.id]?.ok)||bank.find(a=>a.t.includes(topic))
 const days=(Date.UTC(2027,3,16)-day(now))/C.DAY
 return {done,correct,due,reader,attempted,saved,weak,topic,first,days,stats,resume,q,isExam:!!resume&&resume===exam,active,exam,now}
}
root.HubData46={snapshot,bank,by,hk,topics,roman,cn,original}
})(typeof window==='object'?window:globalThis)
