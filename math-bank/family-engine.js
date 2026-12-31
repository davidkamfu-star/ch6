'use strict'
const Family20=(()=>{
 const R=MathRecords,A=Assign17,B=Report19
 const ym=d=>R.date(d).slice(0,7)
 const day=s=>Date.parse(s+'-01')/864e5
 function shift(month,n){
  const d=new Date(day(month)*864e5)
  d.setUTCMonth(d.getUTCMonth()+n)
  return d.toISOString().slice(0,7)
 }
 function options(source,today){
  const cur=ym(today),months=new Set(Array.from({length:12},(_,j)=>shift(cur,-j)))
  for(const a of source.attempts)if(a.at>0&&R.day(a.at)<=today)months.add(ym(R.day(a.at)))
  for(const j of source.jobs||[])if(j.end<=today)months.add(ym(j.end))
  return [...months].sort().reverse()
 }
 function monthView(source,month,today){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month>ym(today)||month<'1970-01')throw Error('Invalid month')
  const from=day(month),end=day(shift(month,1))-1,to=Math.min(today,end)
  const v=B.analyse(source,{today:to,startDay:from,days:0})
  const rows=(source.jobs||[]).filter(j=>j.end>=from&&j.end<=end&&R.day(j.at)<=to)
   .map(j=>A.track(source,j,to)).sort((a,b)=>a.j.end-b.j.end)
  const jobs=Array.isArray(source.jobs)?A.stats(rows):null
  const next=rows.find(r=>!r.complete)
  const priorEnd=from-1,priorStart=day(shift(month,-1))
  const prior=B.analyse(source,{today:priorEnd,startDay:priorStart,days:0})
  const diff=to===end&&v.n>=3&&prior.n>=3?Math.round(v.rate*100)-Math.round(prior.rate*100):null
  return {...v,month,end,rows,jobs,next,prior,diff,open:jobs?jobs.n-jobs.complete-jobs.late:0}
 }
 function single(source,index,to,en){
  const j=source.jobs[index]
  if(!j||R.day(j.at)>to)throw Error('Invalid assignment')
  const r=A.track(source,j,to)
  const due=R.date(j.end),date=R.date(to)
  const refs=j.ids.filter(id=>!r.last.has(id)).map(id=>Class16.M.get(id)).map(q=>q.year+' '+(en?'P'+q.p:'卷'+(q.p===1?'一':'二'))+' Q'+q.n)
  const status=r.complete?(r.onTime?['準時完成','finished on time']:['逾期完成','completed after the deadline']):r.late?['逾期未完成','overdue']:['進行中','in progress']
  const part=en?'Maths homework due '+due:'數學功課 · 截止日期 '+due
  const items=refs.slice(0,3).join(en?', ':'、')
  const fact=en?'As of '+date+', '+r.done+' of '+j.ids.length+' questions have a recorded attempt. The assignment is '+status[1]+'.':'截至 '+date+'，共 '+j.ids.length+' 題，當中 '+r.done+' 題已有作答紀錄，功課'+status[0]+'。'
  const ask=en?(r.complete?'Please ask your child to explain one solution.':'Please help check '+items+'. If your child has already finished, please let me know so I can check the records.'):(r.complete?'可以請孩子分享其中一題的解題方法。':'請先協助核對 '+items+' 的進度。如已完成，歡迎回覆，讓我核實紀錄。')
  return [en?'Dear parent,':'家長您好！',part,fact,ask,en?'Thank you for your support.':'謝謝您的支持！'].join('\n\n')
 }
 const pct=x=>x==null?'—':Math.round(x*100)+'%'
 function copy(v,en){
  const t=(z,e)=>en?e:z
  const month=new Date(v.from*864e5).toLocaleDateString(t('zh-HK','en-GB'),{year:'numeric',month:'long',timeZone:'UTC'})
  const range=R.date(v.from)+' – '+R.date(v.to)
  const nums=n=>n+t(' 題',n===1?' question':' questions')
  const when=v.to<v.end?t('截至 '+R.date(v.to),'As of '+R.date(v.to)):month
  const ref=q=>t('卷'+(q.p===1?'一':'二'),'Paper '+q.p)+' · '+q.year+' Q'+q.n
  const performance=v.n?t('有 '+v.days+' 天的練習紀錄，共做了 '+v.n+' 道不同題目，得分率為 '+pct(v.rate)+'。','Your child practised on '+v.days+(v.days===1?' day':' days')+' and scored '+pct(v.rate)+' across '+nums(v.n)+'.'):t('這段時間暫未有已評分的練習紀錄。','No marked practice is recorded for this period.')
  const s=v.strength,f=v.focus
  const praise=v.recovered.length?t('有 '+v.recovered.length+' 題曾經失分，最近一次作答已取得滿分，值得肯定。','Your child earned full marks on '+nums(v.recovered.length)+' that previously cost marks. That is worth celebrating.'):s?t('在「'+s.labels[0]+'」的 '+s.n+' 題中，得分率達 '+pct(s.rate)+'，可以請孩子分享一下解題方法。','Your child scored '+pct(s.rate)+' across '+nums(s.n)+' in '+s.labels[1]+'. Ask them to explain one of their methods.'):v.full?t('有 '+v.full+' 題取得滿分，可以請孩子分享其中一題的做法。','Your child earned full marks on '+nums(v.full)+'. Ask them to explain one solution.'):v.n?t('孩子已嘗試了 '+nums(v.n)+'。下一步可集中練習寫出第一個算式。','Your child attempted '+nums(v.n)+'. A useful next step is to write down the first equation.'):t('先請孩子挑選一道熟悉的題目，說出已知條件及所求。','Ask your child to pick a familiar question and identify what is given and what to find.')
  const focus=f?t('建議先重溫「'+f.labels[0]+'」'+(f.n<3?'，再試兩道同類題，看看是否需要多加練習。':'，從失分較多的一題開始。'),'Review '+f.labels[1]+(f.n<3?' and try two similar questions before drawing conclusions.':', starting with the question that cost the most marks.')):v.n?t('可以試做新題，看看能否獨立運用同一方法。','Try a new question to see if the method carries over.'):t('完成一次短練習後，請核對答案並記錄得分。','Check and record the result after a short practice session.')
  const target=v.picks[0],cause=target?.reason
  const action=target?ref(target.q)+' · '+(cause!=null?R.advice[en][cause]:t('先獨立作答，再核對答案。','Try independently, then check the answer.')):focus
  const j=v.jobs,r=v.next
  const homework=!j?'':!j.n?t('沒有記錄顯示有功課於這個月到期。','There are no recorded assignments due this month.'):t('本月到期共 '+j.n+' 份功課。已完成 '+j.complete+' 份（準時 '+j.onTime+' 份），進行中 '+v.open+' 份，逾期未完成 '+j.late+' 份。','Homework due this month ('+j.n+'). Completed '+j.complete+' ('+j.onTime+' on time), in progress '+v.open+', overdue '+j.late+'.')
  const task=r?t('截止日期為 '+R.date(r.j.end)+' 的一份功課尚有 '+(r.j.ids.length-r.done)+' 題未見作答紀錄。若已完成，請協助核對紀錄。','The assignment due '+R.date(r.j.end)+' has '+nums(r.j.ids.length-r.done)+' without a recorded attempt. If already done, please check the records.'):j?.n?t('謝謝家長支持，請孩子挑選一題講解做法。','Thank you for your support. Ask your child to explain one solution.'):focus
  const comment=praise+' '+focus
  const lead=t('家長您好！','Dear parent,')
  const sign=t('謝謝您的支持！','Thank you for your support.')
  const summary=t('請孩子示範一道題目的第一步，並解釋為何選用這個方法。','Ask your child to show the first step of one question and explain why it works.')
  const reply=t('孩子練習時最常在哪一步遇到困難？歡迎回覆，方便我在下堂跟進。','Which step does your child find most difficult? Please let me know so I can follow up in class.')
  const options={month:t('月報','Monthly'),praise:t('鼓勵','Praise'),review:t('溫習','Revision')}
  if(j)options.homework=t('功課','Homework')
  const draft=(kind,note=comment)=>{
   const intro=t('數學學習跟進','Maths update')+' · '+when
   const body=({month:[performance,homework,note,summary],praise:[praise,summary],review:[focus,action,reply],homework:[homework,task]})[kind]
   if(!body||!options[kind])throw Error('Invalid message')
   return [lead,intro,...body,kind==='homework'&&j.n&&!r?'':sign].filter(Boolean).join('\n\n')
  }
  return {month,range,performance,praise,focus,homework,task,comment,summary,action,ref,options,draft}
 }
 return {options,ym,shift,monthView,pct,copy,single}
})()
