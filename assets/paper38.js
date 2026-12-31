(function(root){
'use strict'
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const ids=p=>p==='2'?[13,14]:Array.from({length:12},(_,i)=>i+1)
const max={'1A':36,'1B':84,'2':40}
const defaults=p=>({p,target:max[p],minutes:{'1A':45,'1B':105,'2':60}[p],lang:'en',source:p==='1B'?'original':'archive',difficulty:'mix',weights:Object.fromEntries(ids(p).map(t=>[t,1])),avoid:false})
function pool(all,cfg,excluded=[]){
 return C.unique(all.filter(q=>C.eligible(q)&&!q.alias&&q.p===cfg.p&&(cfg.source==='archive'?q.s==='HKDSE':q.custom38)&&(!cfg.avoid||!excluded.includes(q.id))&&
  (cfg.lang==='en'||q.p!=='1B'||q.custom38)&&cfg.weights[q.t[0]]>0&&Number.isInteger(q.m)&&q.m>0))
}
function cost(q,cfg,random){
 let distance=0
 if(cfg.difficulty!=='mix'){
  const d=Number(cfg.difficulty)
  distance=q.mc?Math.abs(q.r-[0,80,62,41][d])/15:Math.abs(q.l-d)
 }
 return q.m*(distance+random()*.45)
}
// Keep the least costly subset for each attainable mark total inside a topic.
// Combine those subsets across topics, preferring the requested proportions.
function build(all,cfg,excluded=[],random=Math.random){
 const {target,p,minutes,weights}=cfg,ts=ids(p)
 if(!Number.isInteger(target)||target<1||target>max[p])throw Error('Choose a total from 1 to '+max[p]+'.')
 if(!Number.isInteger(minutes)||minutes<0||minutes>180)throw Error('Use 0–180 whole minutes.')
 if(ts.some(t=>!Number.isInteger(weights[t])||weights[t]<0||weights[t]>100))throw Error('Use whole weights from 0 to 100.')
 const sum=ts.reduce((n,t)=>n+weights[t],0)
 if(!sum)throw Error('Give at least one topic a positive weight.')
 let rows=pool(all,cfg,excluded)
 // Some complete structured questions are indexed under two topics.
 if(p==='1B'&&cfg.source==='archive'){
  const used=new Set(cfg.avoid?all.filter(q=>q.p===p&&excluded.includes(q.id)).map(q=>q.n):[])
  const chosen=new Map()
  for(const q of rows){
   if(used.has(q.n))continue
   const prior=chosen.get(q.n)
   if(!prior||weights[q.t[0]]>weights[prior.t[0]])chosen.set(q.n,q)
  }
  rows=[...chosen.values()]
 }
 let dp=new Map([[0,{cost:0,qs:[]}]])
 for(const t of ts){
  const want=target*weights[t]/sum,sub=new Map([[0,{cost:0,qs:[]}]])
  for(const q of rows.filter(q=>q.t[0]===t)){
   const weight=cost(q,cfg,random)
   for(const [n,prev] of [...sub]){
    const total=n+q.m,value=prev.cost+weight
    if(total<=max[p]&&(!sub.has(total)||sub.get(total).cost>value))sub.set(total,{cost:value,qs:prev.qs.concat(q)})
   }
  }
  const next=new Map()
  for(const [n,a] of dp)for(const [m,b] of sub){
   const total=n+m,value=a.cost+b.cost+5*(m-want)**2
   if(total<=max[p]&&(!next.has(total)||next.get(total).cost>value))next.set(total,{cost:value,qs:a.qs.concat(b.qs)})
  }
  dp=next
 }
 if(!dp.has(target)){
  const near=[...dp.keys()].filter(Boolean).sort((a,b)=>Math.abs(a-target)-Math.abs(b-target)).slice(0,4)
  throw Error(near.length?'No exact set. Available totals include '+near.join(', ')+'.':'No available questions. Adjust the topics, source or exclusion setting.')
 }
 const qs=dp.get(target).qs.sort((a,b)=>a.l-b.l||a.t[0]-b.t[0])
 const breakdown=ts.filter(t=>weights[t]).map(t=>({t,want:target*weights[t]/sum,marks:qs.reduce((n,q)=>n+(q.t[0]===t?q.m:0),0)}))
 return {qs,breakdown,rate:p==='1A'?Math.round(qs.reduce((n,q)=>n+q.r,0)/qs.length):null}
}
function report(qs,marks,points={},all=[]){
 const rows=new Map(),seen=new Set(qs.map(C.identity))
 let earned=0,assessed=0,total=0
 for(const q of qs){
  const t=q.t[0],r=rows.get(t)||{t,earned:0,assessed:0,total:0,missed:[]}
  total+=q.m;r.total+=q.m
  const val=q.mc?(marks[q.id]===true?1:marks[q.id]===false?0:null):points[q.id]
  if(Number.isInteger(val)&&val>=0&&val<=q.m){
   earned+=val;assessed+=q.m;r.assessed+=q.m;r.earned+=val
   if(val<q.m)r.missed.push(q)
  }
  rows.set(t,r)
 }
 const topics=[...rows.values()].sort((a,b)=>(b.assessed-b.earned)-(a.assessed-a.earned))
 const practice=[]
 for(const row of topics.filter(x=>x.missed.length)){
  const q=row.missed[0]
  const next=all.filter(v=>v.t[0]===row.t&&v.p===q.p&&!seen.has(C.identity(v))&&C.eligible(v)&&!v.alias&&(v.s==='HKDSE'||v.custom38)&&(q.p!=='1B'||!!q.custom38===!!v.custom38))
  next.sort((a,b)=>Number(b.sub===q.sub)-Number(a.sub===q.sub)||a.l-b.l)
  practice.push(next[0]||q)
 }
 return {earned,assessed,total,topics,practice:practice.slice(0,6)}
}
root.Paper38={build,pool,defaults,report,ids,max}
})(typeof window==='object'?window:module.exports)

// A set code stores the source and difficulty. Language and copy type never change the draw.
;(function(root){
'use strict'
const paper=root.Paper38
function create(all,{lang='en',source='original',difficulty='mix',code=''}={}){
 if(!['en','zh','both'].includes(lang))throw Error('請選擇試卷語言。')
 code=code.trim().toUpperCase()
 if(!code){
  const tag=(source==='archive'?'A':'M')+(difficulty==='mix'?'0':difficulty)
  code=tag+'-'+Math.floor(Math.random()*36**6).toString(36).padStart(6,'0').toUpperCase()
 }
 if(!/^[MA][0-3]-[A-Z0-9]{6}$/.test(code))throw Error('卷碼格式應為 M0-26DEMO。請核對所有字母及數字。')
 source=code[0]==='A'?'archive':'original'
 difficulty=code[1]==='0'?'mix':code[1]
 if(source==='archive'&&lang!=='en')throw Error('此卷碼使用英文歷屆卷一乙，請選 English。')
 const parts=['1A','1B','2'].map(p=>{
  const cfg={...paper.defaults(p),lang,full:p!=='2'}
  if(p==='1B')cfg.source=source
  if(p!=='2')cfg.difficulty=difficulty
  // Independent streams keep the MC order unchanged when switching the 1B source.
  let state=parseInt(code.slice(3),36)^(p==='1A'?0x6834:0x91ad)
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const result=paper.build(all,cfg,[],random)
  if(p==='2')result.qs.sort((a,b)=>a.t[0]-b.t[0])
  if(result.qs.reduce((sum,q)=>sum+q.m,0)!==cfg.target)throw Error('請檢查全卷配分。')
  return {cfg,qs:result.qs}
 })
 return {full42:true,parts,qs:parts.flatMap(part=>part.qs),cfg:{p:'Full',target:160,lang,code,source,difficulty}}
}
function compose(layout,set,docs,teacher){
 if(set.qs.length!==docs.length)throw Error('Incomplete full paper')
 let offset=0
 const [a,b,c]=set.parts.map(part=>{
  const slice=docs.slice(offset,offset+part.qs.length)
  offset+=slice.length
  return layout.compose(part,slice,teacher)
 })
 const pages=[]
 function section(title,group){
  if(!group.length)return
  group[0].bookmark=title
  pages.push(...group)
 }
 const core=g=>g.filter(p=>p.kind!=='answers'&&p.kind!=='marking')
 const scheme=g=>g.filter(p=>p.ms43)
 section('Paper 1A - 36 marks',core(a))
 section('Paper 1B - 84 marks',core(b))
 section(teacher?'Paper 1A - answer key':'Paper 1A - answer sheet',a.filter(p=>p.omr))
 section('Paper 2 - 40 marks',core(c))
 section('Paper 2 - answer book',c.filter(p=>p.kind==='answers'))
 section('Paper 1A - marking scheme',scheme(a))
 section('Paper 1B - marking scheme',scheme(b))
 section('Paper 2 - marking scheme',scheme(c))
 section('Paper 1A - worked solutions',a.filter(p=>p.kind==='marking'&&!p.ms43))
 // The embedded and separately downloaded schemes share one continuous folio.
 let markPage=0
 for(const page of pages){
  const footer=page.ops.find(op=>op.t==='t'&&op.x===296&&op.s===String(page.folio)&&op.y>760)
  if(page.ms43){
   page.folio=++markPage
   footer.s=String(page.folio)
  }
  page.ops.push({t:'t',s:'SET '+set.cfg.code,x:page.wide?31:page.omr?458:374,y:page.wide?435:page.omr?831:footer?.y||809,size:8.5,b:true,align:'middle',angle:page.wide?90:0})
 }
 return pages
}
root.Full42={create,compose}
})(typeof window==='object'?window:module.exports)
