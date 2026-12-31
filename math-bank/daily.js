'use strict';
const Daily=(()=>{
 const R=MathRecords,KEY='math.hub.daily.v7',targets=['2–3','4','5+'],durations=[5,10,20,45,75],goals=['mixed','mc','long','review'],safeId=id=>/^(?:A[12]-|B-)?20\d\d-\d{1,2}$/.test(id);
 const memory={};let local=true;
 const get=(key,def={})=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{local=false;return memory[key]??def}};
 function put(key,data){memory[key]=data;try{localStorage.setItem(key,JSON.stringify(data))}catch{local=false}}
 function prefs(){
  let a=get(KEY),now=R.day()
  const mins=durations.includes(a.mins)?a.mins:10,level=[0,1,2].includes(a.level)?a.level:0,goal=goals.includes(a.goal)?a.goal:'mixed',focus=/^(?:[AB][12]?-\d+|[0-9]{1,2})$/.test(a.focus)?a.focus:''
  let plans=a.day===now&&a.plans&&typeof a.plans==='object'&&!Array.isArray(a.plans)?a.plans:{}
  return {day:now,level,mins,goal,focus,plans}
 }
 function key(s){return [s.level,s.mins,s.goal,s.focus].join('.')}
 const valid=p=>p&&Number.isSafeInteger(p.start)&&Array.isArray(p.ids)&&p.ids.length>0&&p.ids.length<50&&p.ids.every(safeId)&&new Set(p.ids).size===p.ids.length;
 function active(s=prefs()){let p=s.plans[key(s)];return valid(p)?p:null}
 function save(s,plan){if(plan)s.plans[key(s)]=plan;put(KEY,s)}
 function graded(p){
  const found=new Map(),one=get('dse-math-study-v1'),two=get('wongsir.math.p2.v1')
  if(!valid(p))return found
  function add(id,at,score){if(Number.isFinite(at)&&at>=p.start&&p.ids.includes(id)&&(!found.has(id)||found.get(id).at<at))found.set(id,{at,score})}
  for(let x of (Array.isArray(one.attempts)?one.attempts:[]))if(x&&Number.isInteger(x.score))add(x.id,x.at,x.score)
  for(let x of (Array.isArray(two.past)?two.past:[]))if(x)add(x.id,x.time,Number(!x.wrong))
  for(let [id,x] of Object.entries(two.log||{}))if(x)add(id,x.time,Number(!x.wrong))
  return found
 }
 function url(id,lang,daily=false){return 'practice.html?paper='+(/^[AB]/.test(id)?1:2)+'&lang='+lang+'&item='+encodeURIComponent(id)+(daily?'&daily=1':'')}
 function index(rows,topics){
  return new Map(rows.map(([id,k,zh,en,a])=>{
   let [yr,n]=id.split('-').slice(-2).map(Number),p=typeof a==='number'?1:2
   let band=p===2?(n<=10?0:n<=30?1:2):id.startsWith('A1')?0:id.startsWith('A2')?1:2
   return [id,{id,n,p,year:yr,band,topic:k,labels:topics[k],name:[zh,en],max:p===1?a:1,answer:p===2?a:null,cost:p===2?2:Math.max(4,Math.ceil(a*1.35))}]
  }))
 }
 function insights(state){
  const group=new Map()
  for(let x of state.graded){
   let k=x.q.topic
   if(!group.has(k))group.set(k,{topic:k,p:x.q.p,labels:x.q.labels,items:[],earned:0,total:0,loss:0})
   let row=group.get(k)
   row.items.push(x);row.total+=x.q.max;row.earned+=x.last.score
   if(x.last.score<x.q.max)row.loss++
  }
  const all=[...group.values()].map(x=>({...x,rate:x.earned/x.total}))
  return all.filter(x=>x.items.length>=3&&x.loss>=2).sort((a,b)=>a.rate-b.rate||b.loss-a.loss).slice(0,3)
 }
 function make(s,map,state,seed=0){
  if(s.mins===75)return null
  const long=s.goal==='long',mc=s.goal==='mc',rev=s.goal==='review'
  const weak=insights(state),pool=[...map.values()].filter(q=>(!mc||q.p===2)&&(!long||q.p===1)&&(!s.focus||String(q.topic)===s.focus))
  if(!pool.length)return null
  const rank=(q)=>{
   let x=state.byId.get(q.id),due=x?.due!=null&&x.due<=s.day,missing=x?.last&&x.last.score<q.max,weakN=weak.findIndex(v=>v.topic===q.topic)
   if(due)return 0
   if(rev&&missing)return 1
   if(!x?.last&&weakN>=0)return 2
   if(!x?.last&&x?.saved)return 3
   if(!x?.last)return 4
   return missing?5:6
  }
  function shuffle(q){
   let h=String(q.id+'#'+s.day+'#'+seed),x=2166136261
   for(let c of h)x=Math.imul(x^c.charCodeAt(0),16777619)
   x=Math.imul(x^(x>>>16),2246822507);return (x>>>0)/4294967296
  }
  let a=pool.map(q=>({q,r:rank(q),j:shuffle(q)+(2026-q.year)*.06}))
  let ids=[],topics=new Map(),reasons={},budget=s.mins,limit=({5:2,10:4,20:8,45:18})[s.mins],used=0
  if(long)limit=10
  const mix=!s.focus&&!mc&&!long
  while(a.length&&budget>=2&&ids.length<limit){
   const aim=mix&&s.mins>=10&&used>=1&&ids.length>0&&ids.length%3===1?1:2
   let candidates=a.filter(x=>x.q.cost<=budget&&(!ids.length||s.mins!==5||mc||long||s.focus||x.q.p===2))
   if(!candidates.length){
    if(ids.length)break
    candidates=a.filter(x=>x.q.cost===Math.min(...pool.map(q=>q.cost)))
   }
   const weight=x=>x.r*100+(x.q.p===aim?0:15)+(topics.get(x.q.topic)||0)*3+Math.abs(x.q.band-s.level)*4+x.j
   candidates.sort((x,y)=>weight(x)-weight(y))
   const {q,r}=candidates[0]
   ids.push(q.id);topics.set(q.topic,(topics.get(q.topic)||0)+1);reasons[q.id]=r;budget-=q.cost
   a=a.filter(v=>v.q.id!==q.id);used+=q.p===2?1:0
  }
  return {ids,reasons,minutes:s.mins-budget,start:Date.now(),seed}
 }
 return {targets,durations,goals,get,put,prefs,key,active,save,graded,url,index,insights,make,valid,get local(){return local}}
})()
