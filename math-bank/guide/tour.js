'use strict'
const modal=$('#tour')
const tours={
 student:[
 ['home','#mission [data-action="time:10"]','選擇溫習時間','Choose a duration','按亮起的 10 分鐘，試一次短練習。示例作答不會寫入成績。','Tap 10 min for a short session. Demo answers stay out of your records.'],
 ['home','#mission .actions a','開啟示例練習','Open practice','按「開始練習」。導覽會固定開啟 2026 卷二第 1 題。','Tap Start practice. This tour uses 2026 Paper 2 Q1.'],
 ['p2','#answer .choices','試選一個答案','Choose an answer','試把兩個分式通分。點一下 A 至 D 的其中一項，下一步再提交。','Use a common denominator. Tap one of A to D. You will submit it next.'],
 ['p2','#actions [data-do=send]','提交答案','Submit your choice','核對選項，再按亮起的「提交答案」。','Check your choice and tap the highlighted Submit button.'],
 ['p2','#feedback .result','比較計算步驟','Check your working','通分後，分子是 (5k − 6) + 3(k + 2) = 8k，所以選 D。','The numerator becomes (5k − 6) + 3(k + 2) = 8k, so the answer is D.'],
 ['mistakes','#focus10 .actions10 button','為下一次做準備','Plan your next attempt','這是另一道示例錯題。按亮起的按鈕看改正筆記欄。','This is a different sample mistake. Tap the highlighted button to see the correction field.'],
 ['note','#note10','記下檢查方法','Record a check','改正時寫一項下次能做到的檢查，再按到期日重做。完成後會清除示例。','Write one check for next time and retry when due. Finishing clears the demo.']
 ],
 teacher:[
 ['teacher','#group21','核對班級','Check the class','這是示例班級。先看班別，再檢查跟進名單。','This is a sample class. Check the class before following up.'],
 ['teacher','.banner21 .actions .ghost','打開功課中心','Open assignments','按「管理功課」，查看這一班的題單。','Tap Assignments to view work for this class.'],
 ['assign','[data-act=new]','新增一份功課','Start an assignment','點按新增功課。導覽只使用示例學生。','Tap New assignment. This tour uses sample students only.'],
 ['sets','#mode17','選擇派發方式','Choose a grouping','示例採用按程度分層。核對截止日和範疇，再決定題量。','The demo groups by level. Check the due date and area before setting the length.'],
 ['sets','#size17','調整每人題數','Set the length','按亮起的題數，在 3 題和 5 題之間切換。題單預覽會同步更新。','Tap the highlighted count to switch between 3 and 5 questions. The preview updates with it.'],
 ['sets','#count17','核對題單','Review the sets','核對人數和組數。正式使用時才確認建立、複製連結並自行派發。','Check recipients and sets. In your own class, confirm and copy the links to distribute.'],
 ['msg','[data-f=preview]','向家長報告進度','Prepare an update','收回並匯入成績後，按預覽查看家長訊息。','After importing results, tap Preview to review the family update.'],
 ['preview','.preview20','檢查示例訊息','Check the sample message','檢查月份和個人資料，再自行複製。網站不會自動傳送。','Check the month and personal details before copying. Nothing is sent automatically.']
 ],
 parent:[
 ['report','#period19','選擇報告時段','Check the reporting period','這是示例報告。先核對卷別和時段，再比較表現。','This is a sample report. Check the paper and period before comparing scores.'],
 ['report','.total19','從練習量看得分','Read beyond the score','先看做了多少題，再看得分率。請孩子示範一道已改正的題目。','Check how much work was graded first. Ask your child to explain one correction.'],
 ['report','.actions19 a[href*="family"]','查看家長月報','Open the family report','按「家長月報」一起查看本月摘要。','Tap Parent report to read this month’s summary together.'],
 ['family','[data-f=preview]','預覽示例訊息','Preview the update','按預覽查看月報摘要。示例不會發送。','Tap Preview to see the summary. Nothing is sent.'],
 ['familyview','.preview20','定下小目標','Agree on a small goal','一起定一個下週目標，例如獨立重做三題。','Agree on a goal such as three independent retries next week.']
 ]
}
const toursPages={preview:'family.html?demo=1&student=0&rev=1',familyview:'family.html?mine=1&demo=1',home:'index.html?mode=student',p2:'practice.html?paper=2&item=2026-01',mistakes:'mistakes.html?demo=1',note:'mistakes.html?demo=1',teacher:'index.html?mode=teacher&demo=1',assign:'assignments.html?demo=1',sets:'assignments.html?demo=1',msg:'family.html?demo=1&student=0&rev=1',report:'report.html?demo=1',family:'family.html?mine=1&demo=1'}
function memory(){
 const v=new Map()
 return {getItem:k=>v.get(String(k))??null,setItem:(k,x)=>v.set(String(k),String(x)),removeItem:k=>v.delete(String(k)),clear:()=>v.clear(),key:i=>[...v.keys()][i]??null,get length(){return v.size}}
}
let stepNo=0,answer='',size23=5,cycle=0,observer,slow
const itinerary=()=>tours[role]
function startTour(){
 stepNo=0;answer='';size23=5
 write('math.guide.welcome23.'+role,'1')
 modal.showModal()
 drawStep()
}
function tidy(){
 cycle++;clearTimeout(slow);observer?.disconnect()
 modal.replaceChildren();delete window.walkthrough23
}
function leaveTour(){
 tidy();modal.close();answer='';size23=5
}
modal.addEventListener('cancel',e=>{e.preventDefault();leaveTour()})
function advance(){
 if(stepNo===itinerary().length-1){leaveTour();return}
 if(role==='student'&&stepNo===2&&!answer){answer='D';drawStep();return}
 stepNo++;drawStep()
}
function drawStep(){
 tidy()
 const seq=cycle,list=itinerary(),info=list[stepNo],id=info[0],last=stepNo===list.length-1
 const name=pair(info,2)
 modal.setAttribute('aria-label',t('互動導覽','Guided tour'))
 modal.innerHTML=`<div class="tourtop"><strong>${icon('Sparkles')} ${t('示例導覽','Demo tour')}</strong><button data-do="switch" class="lang">${t('EN','繁中')}</button><button data-do="skip">${t('略過','Skip')}${icon('X',18)}</button></div>
 <div class="stage"><div class="loading">${t('正在準備示例…','Preparing the demo…')}</div><div class="spot" hidden></div></div>
 <section class="tourtip"><div class="meter" aria-hidden="true">${list.map((a,i)=>'<i class="'+(i<=stepNo?'lit':'')+'"></i>').join('')}</div>
 <div class="tourtext" aria-live="polite"><h2><small>${stepNo+1} / ${list.length}</small> ${name}</h2><p>${pair(info,4)}</p><span class="response"></span></div>
 <div class="footsteps"><button data-do="restart" aria-label="${t('重新開始','Restart')}">${icon('RotateCcw',18)}</button><button data-do="prev" ${stepNo===0?'disabled':''}>${t('上一步','Back')}</button><button data-do="next" class="primary">${last?t('完成','Finish'):role==='student'&&stepNo===2&&!answer?t('示範答案','Show answer'):t('下一步','Next')}${icon(last?'Check':'ChevronRight',17)}</button></div></section>`
 const stage=$('.stage'),frame=document.createElement('iframe'),spot=$('.spot')
 frame.title=name;frame.tabIndex=-1;frame.inert=true;frame.setAttribute('aria-hidden','true')
 frame.setAttribute('sandbox','allow-scripts allow-same-origin')
 window.walkthrough23={frame,localStorage:memory(),sessionStorage:memory()}
 const active=()=>seq===cycle&&modal.open
 const fallback=()=>{
  if(!active())return
  const k=({note:'mistakes',preview:'msg',familyview:'family'})[id]||id
  stage.innerHTML=`<img class="fallback" src="shots/${k}-${lang}.jpg" alt="${name}">`
  $('.response').textContent=t('示例暫未載入，請參考截圖或按下一步。','Using a screenshot. Select Next to continue.')
 }
 slow=setTimeout(fallback,8500)
 frame.onload=async()=>{
  if(!active()||!frame.isConnected)return
  try{
   if(!frame.contentWindow.guideSample23)throw Error('storage')
   const doc=frame.contentDocument,q=s=>doc.querySelector(s)
   doc.head.insertAdjacentHTML('beforeend','<style>*,body,html{scroll-behavior:auto!important;transition:none!important;animation:none!important;scroll-margin:0!important;scroll-padding:0!important}#dock,.h21-dock{display:none!important}body{padding-bottom:35vh!important}header{position:relative!important;top:auto!important}html{scrollbar-width:none}::-webkit-scrollbar{display:none!important}.preview20{max-height:49vh;overflow:auto}#source{display:grid;justify-items:center}#source .clip{width:auto;max-height:62vh;height:min(62vh,330px);max-width:100%!important}#source img{max-height:none}#note10{height:100px!important;min-height:80px!important}</style>')
   if(id==='sets'){
    q('[data-act=new]').click()
    const count=q('#size17')
    count.value=size23;count.dispatchEvent(new Event('change',{bubbles:true}))
   }
   if(id==='preview'||id==='familyview')q('[data-f=preview]').click()
   if(id==='note'){
    q('#focus10 .actions10 button').click()
    if(q('#note10'))q('#note10').value=t('下次先畫出投影，再標示線面角。','Draw the projection first, then mark the line–plane angle.')
   }
   if(id==='p2'&&q('#source .clip')){
    const e=q('#source .clip'),ar=e.style.aspectRatio.split('/').map(Number)
    e.style.width='min(100%, '+(62*ar[0]/ar[1])+'vh, '+(335*ar[0]/ar[1])+'px)'
    e.style.height='auto'
   }
   if(id==='p2'&&answer)q('[data-do="pick:'+answer+'"]').click()
   if(id==='p2'&&stepNo===4)q('#actions [data-do=send]').click()
   const tick=()=>new Promise(r=>requestAnimationFrame(r))
   for(let n=0;n<45&&active()&&!q(info[1]);n++)await tick()
   if(!active())return
   const target=q(info[1])
   if(!target)throw Error('target')
   const indicate=()=>{
    $('.response').textContent=t('已選 ','Selected ')+answer
    modal.querySelector('[data-do=next]').innerHTML=t('下一步','Next')+icon('ChevronRight',17)
   }
   if(id==='p2'&&stepNo===2&&answer)indicate()
   const selectButton=(v,k)=>{answer=v;k.click();indicate();position()}
   function position(){
    if(!active()||!frame.isConnected)return
    const target=q(info[1]);if(!target)return
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
    if(id==='p2'&&stepNo===2){
     const diff=target.getBoundingClientRect().bottom-frame.clientHeight+15
     frame.contentWindow.scrollBy(0,diff)
    }
    const rect=target.getBoundingClientRect()
    if(!rect.width||!rect.height)return

    const style=(el,r)=>Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
    style(spot,rect);spot.hidden=false
    const oldFocus=stage.querySelector('.hit:focus')?.getAttribute('aria-label')
    stage.querySelectorAll('.hit').forEach(x=>x.remove())
    function hit(node,label,fn){
     const key=document.createElement('button')
     key.className='hit';key.setAttribute('aria-label',label);style(key,node.getBoundingClientRect())
     key.onclick=fn;stage.append(key)
     if(oldFocus===label)key.focus({preventScroll:true})
    }
    if(id==='preview'||id==='familyview'){
      const field=doc.querySelector('.preview20')
      const overlay=document.createElement('div')
      overlay.className='readpreview'
      overlay.tabIndex=0
      overlay.textContent=field.innerText
      stage.querySelector('.readpreview')?.remove()
      style(overlay,rect);stage.append(overlay)
    }
    else if(id==='p2'&&stepNo===2)target.querySelectorAll('button').forEach(el=>{
     const v=el.dataset.do.at(-1);hit(el,t('選擇 ','Select ')+v,()=>selectButton(v,el))
    })
    else if(info[1]==='#size17')hit(target,name,()=>{
      size23=size23===5?3:5;target.value=size23;target.dispatchEvent(new Event('change',{bubbles:true}))
      $('.response').textContent=size23+t(' 題',' questions');position()
    })
    else if(!last&&!['#feedback .result','#count17','.total19'].includes(info[1]))hit(target,name,advance)
   }
   await tick();await tick()
   if(!active())return
   position()
   if(spot.hidden)throw Error('missing')
   clearTimeout(slow);$('.loading')?.remove()
   frame.style.opacity=1
   observer=new ResizeObserver(()=>requestAnimationFrame(position));observer.observe(stage);observer.observe(target)
  }catch{clearTimeout(slow);fallback()}
 }
 frame.src='../'+toursPages[id]+'&walk23=1&lang='+lang
 stage.prepend(frame);modal.querySelector('[data-do=next]').focus({preventScroll:true})
}
modal.addEventListener('click',e=>{
 const k=e.target.closest('[data-do]')?.dataset.do
 if(k==='skip')leaveTour()
 if(k==='next')advance()
 if(k==='prev'&&stepNo>0){stepNo--;drawStep()}
 if(k==='switch'){language();drawStep()}
 if(k==='restart'){stepNo=0;answer='';size23=5;drawStep()}
})
if(params.get('tour')==='1'){addr();startTour()}
