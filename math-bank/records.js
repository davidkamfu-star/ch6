'use strict';
const MathRecords=(()=>{
 const keys={one:'dse-math-study-v1',two:'wongsir.math.p2.v1',bank:'dse-topic-bank-v1',mc:'math.practice.v2.2'};
 const day=at=>Math.floor(((at??Date.now())+28800000)/86400000);
 const date=d=>new Date(d*86400000).toISOString().slice(0,10);
 const intervals=[1,3,7,14];
 function read(k){
  const x=JSON.parse(localStorage.getItem(keys[k])||'{}');
  if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Invalid local record');
  return x
 }
 function write(changes){
  const data=Object.entries(changes).map(([k,v])=>[keys[k],JSON.stringify(v),localStorage.getItem(keys[k])]);
  const written=[];
  try{for(const entry of data){localStorage.setItem(entry[0],entry[1]);written.push(entry)}}
  catch(e){for(const [key,,old] of written.reverse())old===null?localStorage.removeItem(key):localStorage.setItem(key,old);throw e}
 }
 // Preserve the previous result before replacing the legacy latest-answer entry.
 function mark(db,id,answer,correct){
  db.log??={};const old=db.log[id];
  if(old?.time)(db.past??=[]).push({id,...old});
  db.log[id]={answer:answer||'',wrong:answer!==correct,time:Math.max(Date.now(),(old?.time||0)+1),reason:null};
  return db.log[id]
 }
 function mcRows(db){
  return [...(db.past||[]),...Object.entries(db.log||{}).map(([id,v])=>({...v,id}))]
 }
 function snapshot(questions){
  const one=read('one'),two=read('two'),bank=read('bank'),mc=read('mc');
  const attempts=(one.attempts||[]).filter(a=>questions.get(a.id)?.p===1).map(a=>({id:a.id,at:a.at,score:a.score,reason:a.reason??null,seconds:a.seconds??0,note:String(a.note||'').slice(0,600)}));
  for(const a of mcRows(two)){
   const q=questions.get(a.id);if(q?.p!==2||!Number.isSafeInteger(a.time)||!a.time)continue;
   const score=Number(q.answer===a.answer);
   attempts.push({id:a.id,at:a.time,answer:a.answer||'',score,reason:score?null:a.reason??null})
  }
  const bookmarks=[...new Set([...(bank.favs||[]),...(mc.stars||[])])].filter(id=>questions.has(id));
  return {type:'hkdse-maths-progress',version:1,attempts:attempts.sort((a,b)=>a.at-b.at),bookmarks}
 }
 function analyse(raw,questions,today=day()){
  const stars=new Set(raw.bookmarks),byId=new Map();
  for(const id of stars)if(questions.has(id))byId.set(id,{q:questions.get(id),history:[],saved:true,level:0,due:null});
  for(const a of raw.attempts){
   const q=questions.get(a.id);if(!q)continue;
   let x=byId.get(a.id)||{q,history:[],level:0,due:null,saved:false};
   x.history.push(a);x.last=a;
   if(a.score<q.max){
    x.error=a;x.due=day(a.at)+1;x.level=0
   }else if(x.due!==null&&day(a.at)>=x.due){
    x.level++;x.due=x.level===4?null:day(a.at)+intervals[x.level]
   }
   byId.set(a.id,x)
  }
  const all=[...byId.values()].sort((a,b)=>(b.last?.at||0)-(a.last?.at||0));
  const graded=all.filter(x=>x.last),errors=graded.filter(x=>x.error);
  const pending=errors.filter(x=>x.due!==null).sort((a,b)=>a.due-b.due);
  const due=pending.filter(x=>x.due<=today);
  const wrong=errors.filter(x=>x.last.score<x.q.max);
  return {byId,all,graded,errors,wrong,pending,due,saved:all.filter(x=>x.saved),today}
 }
 function setReason(a,value,questions){
  const q=questions.get(a.id);
  if(!q||a.score===q.max)throw Error();
  const k=q.p===1?'one':'two',db=read(k);
  const entry=k==='one'?db.attempts.find(x=>x.id===a.id&&x.at===a.at):
   db.log?.[a.id]?.time===a.at?db.log[a.id]:db.past?.find(x=>x.id===a.id&&x.time===a.at);
  if(!entry)throw Error();
  entry.reason=value;write({[k]:db})
 }
 function bookmark(q,on){
  const k=q.p===1?'bank':'mc',prop=q.p===1?'favs':'stars',db=read(k),ids=new Set(db[prop]||[]);
  if(on)ids.add(q.id);else ids.delete(q.id);db[prop]=[...ids];write({[k]:db})
 }
 function check(ok){if(!ok)throw Error('Invalid progress backup')}
 function validate(obj,questions){
  check(obj?.type==='hkdse-maths-progress'&&obj.version===1&&Array.isArray(obj.attempts)&&obj.attempts.length<=100000);
  check(Array.isArray(obj.bookmarks)&&obj.bookmarks.length<=questions.size&&obj.bookmarks.every(id=>questions.has(id)));
  const attempts=obj.attempts.map(a=>{
   const q=questions.get(a?.id);check(q&&Number.isSafeInteger(a.at)&&a.at>0&&a.at<=Date.now()+86400000);
   check(Number.isInteger(a.score)&&a.score>=0&&a.score<=q.max);
   check(a.reason===null||(a.score<q.max&&Number.isInteger(a.reason)&&a.reason>=0&&a.reason<6));
   const row={id:a.id,at:a.at,score:a.score,reason:a.reason};
   if(q.p===1){
    check(typeof a.note==='string'&&a.note.length<=600&&Number.isSafeInteger(a.seconds)&&a.seconds>=0&&(a.score===q.max||a.reason!==null));
    return {...row,note:a.note,seconds:a.seconds}
   }
   check(['','A','B','C','D'].includes(a.answer)&&a.score===Number(a.answer===q.answer));
   return {...row,answer:a.answer}
  });
  return {attempts,bookmarks:obj.bookmarks}
 }
 function combine(raw,obj,questions){
  const incoming=validate(obj,questions);
  const seen=new Map(),bookmarks=[...new Set(raw.bookmarks.concat(incoming.bookmarks))];
  const attempts=[];
  for(const a of raw.attempts.concat(incoming.attempts)){
   const key=a.id+'/'+a.at,prior=seen.get(key);
   if(prior){check(prior.score===a.score&&prior.answer===a.answer);continue}
   seen.set(key,a);attempts.push(a)
  }
  return {attempts:attempts.sort((a,b)=>a.at-b.at),bookmarks,added:attempts.length-raw.attempts.length,stars:bookmarks.length-raw.bookmarks.length}
 }
 function restore(obj,questions){
  const merged=combine(snapshot(questions),obj,questions);if(!merged.added&&!merged.stars)return merged;
  const one=read('one'),two=read('two'),bank=read('bank'),mc=read('mc');
  one.alias??='';one.run??=null;one.attempts=[];two.log={};two.past=[];
  for(const a of merged.attempts){
   if(questions.get(a.id).p===1){one.attempts.push(a);continue}
   const prev=two.log[a.id];if(prev)two.past.push({id:a.id,...prev});
   two.log[a.id]={wrong:!a.score,answer:a.answer,time:a.at,reason:a.reason}
  }
  bank.completed=[...new Set([...(bank.completed||[]),...one.attempts.map(a=>a.id)])];
  bank.favs=merged.bookmarks.filter(id=>questions.get(id).p===1);
  mc.stars=merged.bookmarks.filter(id=>questions.get(id).p===2);
  write({one,two,bank,mc});return merged
 }
 return {day,date,read,write,mark,analyse,snapshot,bookmark,setReason,combine,validate,restore}
})();

