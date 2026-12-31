'use strict';
const MathRecords=(()=>{
 const reasons=[['概念未清','計算失誤','方法不當','看錯題目','漏寫步驟','時間不足'],['Concept','Calculation','Method','Misreading','Missing steps','Time']],advice=[['先說出定義和適用條件，再代入數值。','保留中間值至最後一步，代回原式驗算。','從所求倒推，寫出連接已知量的公式。','圈出所求、單位和取近似值的要求。','每次列式後補上理由，逐步對照評分。','限時再做，先完成有把握的部分。'],['State the definition and its conditions before substituting.','Round only at the end. Substitute back to check.','Work backwards from the unknown and choose a connecting formula.','Underline the unknown, units and rounding instructions.','Give a reason for each step and compare with the scheme.','Set a time limit and do the familiar parts first.']];
 reasons[0].push('公式選錯','代數運算','讀圖錯誤')
 reasons[1].push('Wrong formula','Algebraic manipulation','Diagram reading')
 advice[0].push('先寫出公式和適用條件，再代入數值。','逐行化簡，檢查負號及每一項的指數。','圈出已知角和長度，標示所求，切勿憑比例猜測。')
 advice[1].push('Check the conditions of the formula before substituting.','Simplify one line at a time and check every sign and exponent.','Label the known angles and lengths. Do not assume a diagram is drawn to scale.')
 const keys={corrections:'math.corrections.v10',one:'dse-math-study-v1',two:'wongsir.math.p2.v1',bank:'dse-topic-bank-v1',mc:'math.practice.v2.2'};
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
   attempts.push({id:a.id,at:a.time,answer:a.answer||'',score,reason:score?null:a.reason??null,seconds:Number.isSafeInteger(a.seconds)&&a.seconds>0?a.seconds:0})
  }
  const bookmarks=[...new Set([...(bank.favs||[]),...(mc.stars||[])])].filter(id=>questions.has(id));
  const corrections=Object.fromEntries(Object.entries(read('corrections')).filter(([id,v])=>questions.has(id)&&typeof v==='string'&&v.length<=600&&v.trim()));
  return {type:'hkdse-maths-progress',version:1,attempts:attempts.sort((a,b)=>a.at-b.at),bookmarks,corrections}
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
 function setReason(a,value,questions,correction){
  check(value===null||Number.isInteger(value)&&value>=0&&value<reasons[0].length)
  const q=questions.get(a.id);
  if(!q||a.score===q.max||(q.p===1&&value===null))throw Error();
  const k=q.p===1?'one':'two',db=read(k);
  const entry=k==='one'?db.attempts.find(x=>x.id===a.id&&x.at===a.at):
   db.log?.[a.id]?.time===a.at?db.log[a.id]:db.past?.find(x=>x.id===a.id&&x.time===a.at);
  if(!entry)throw Error();
  const changes={[k]:db}
  if(correction!==undefined){
   check(typeof correction==='string'&&correction.length<=600)
   const notes=read('corrections')
   if(correction.trim())notes[q.id]=correction.trim()
   else delete notes[q.id]
   changes.corrections=notes
  }
  entry.reason=value;write(changes)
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
   check(a.reason===null||(a.score<q.max&&Number.isInteger(a.reason)&&a.reason>=0&&a.reason<reasons[0].length));
   const row={id:a.id,at:a.at,score:a.score,reason:a.reason};
   if(q.p===1){
    check(typeof a.note==='string'&&a.note.length<=600&&Number.isSafeInteger(a.seconds)&&a.seconds>=0&&(a.score===q.max||a.reason!==null));
    return {...row,note:a.note,seconds:a.seconds}
   }
   check(['','A','B','C','D'].includes(a.answer)&&a.score===Number(a.answer===q.answer));
   check(a.seconds==null||Number.isSafeInteger(a.seconds)&&a.seconds>=0);return {...row,answer:a.answer,seconds:a.seconds||0}
  });
  const corrections=obj.corrections===undefined?{}:obj.corrections
  check(corrections&&typeof corrections==='object'&&!Array.isArray(corrections))
  for(const [id,v] of Object.entries(corrections))check(questions.has(id)&&typeof v==='string'&&v.length<=600&&v.trim())
  return {attempts,bookmarks:obj.bookmarks,corrections}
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
  // Imports never replace a student's local correction for an existing question.
  const corrections={...incoming.corrections,...raw.corrections}
  return {attempts:attempts.sort((a,b)=>a.at-b.at),bookmarks,corrections,notes:Object.keys(corrections).length-Object.keys(raw.corrections||{}).length,added:attempts.length-raw.attempts.length,stars:bookmarks.length-raw.bookmarks.length}
 }
 function restore(obj,questions){
  const merged=combine(snapshot(questions),obj,questions);if(!merged.added&&!merged.stars&&!merged.notes)return merged;
  const one=read('one'),two=read('two'),bank=read('bank'),mc=read('mc');
  one.alias??='';one.run??=null;one.attempts=[];two.log={};two.past=[];
  for(const a of merged.attempts){
   if(questions.get(a.id).p===1){one.attempts.push(a);continue}
   const prev=two.log[a.id];if(prev)two.past.push({id:a.id,...prev});
   two.log[a.id]={wrong:!a.score,answer:a.answer,time:a.at,reason:a.reason,seconds:a.seconds||0}
  }
  bank.completed=[...new Set([...(bank.completed||[]),...one.attempts.map(a=>a.id)])];
  bank.favs=merged.bookmarks.filter(id=>questions.get(id).p===1);
  mc.stars=merged.bookmarks.filter(id=>questions.get(id).p===2);
  write({one,two,bank,mc,corrections:merged.corrections});return merged
 }
 return {reasons,advice,day,date,read,write,mark,analyse,snapshot,bookmark,setReason,combine,validate,restore}
})();

