'use strict'
let pathMode='guide',switching=false,singleCue=false,manualCue=false,holdNext=false
let chosen='',hintN=0,passed=null,trialCount=0,examDraft='',examChoice='',examSent=false,restoreStep=0
const task=()=>TASKS[ids[q]],key5=()=>ids[q],practice=()=>pathMode==='practice',constructing=practice,setText=x=>x[+en],lang5=()=>en?'en':'zh'
const b5=(a,label,i='',c='',props='')=>`<button type="button" data-do="${a}" class="${c}" ${props}>${i?icon5(i):''}${label}</button>`
const codeName=s=>s.startsWith('^')?'∠'+s.slice(1):s.length===3?'△'+s:s
const letters=s=>s.replace('^','')
function saveBtn(){let btn=$('#saveQ');btn.innerHTML=icon5('save');btn.setAttribute('aria-pressed',records.starred(key5()));btn.title=records.starred(key5())?t('取消收藏','Unsave'):t('收藏','Bookmark');btn.setAttribute('aria-label',btn.title)}
$('#saveQ').onclick=()=>{records.star(key5());saveBtn()}
function remember(x={}){if(teach6.active)return;records.update(key5(),{step:step+1,mode:pathMode,lang:lang5(),lastAt:Date.now(),...x})}
function resetClass(){
 self6=null;pathMode='guide';chosen='';passed=null;hintN=restoreStep=trialCount=0;examDraft=examChoice='';examSent=false
 document.body.className='guide';$('#experiment').open=false;$('#testBox').replaceChildren();$('#pop').close()
}
function nav5(){
 const modes=[['guide','逐步教學','Learn','book'],['explore','自由探索','Explore','cube'],['practice','圖上練習','Construct','practice'],['exam','考試模式','Exam','exam']]
 $('#modes').innerHTML=modes.map(([a,z,e,i])=>b5(a,t(z,e),i,'','aria-pressed="'+(pathMode===a)+'"')).join('')
 $('nav').innerHTML=`<a href="index.html?lang=${lang5()}&cat=${solid(q)?0:1}">${icon5(solid(q)?'cube':'tri')}${solid(q)?t('立體三角','3D trigonometry'):t('三角形的心','Triangle centres')}</a><a href="centres.html?lang=${lang5()}&c=${centre5()}">${t('四心實驗室','Centres lab')} ↗</a>`
 $('#modes').insertAdjacentHTML('beforeend',b5('teach',t('教師','Teach'),'practice'))
 $('#teach6Launch').setAttribute('href','index.html?progress=1&lang='+lang5())
 $('#teach6Launch').innerHTML=icon5('exam')+'<span>'+t('進度','Progress')+'</span>';$('#teach6Launch').setAttribute('aria-label',t('我的進度','My progress'))
 $('#tryIt').target='_blank';$('#tryIt').rel='noopener';$('#tryIt').title=t('前往正式題庫練習，需連線','Online practice in Maths Hub')
 $('#tryIt').innerHTML=t('題庫練習 ↗','Hub ↗')
 saveBtn()
}
function centre5(){return ({circ:'O',ortho:'H',in:'I',mixed:'G'})[BANK.find(x=>x.key===key5()).topic]||'I'}
function changeMode(a){
 resetAudio();pause();stopMotion();chosen='';hintN=0;passed=null;trialCount=0
 const was=pathMode;switching=true
 if(was==='guide'||was==='explore')restoreStep=step
 pathMode=a;document.body.className=a
 $('#stepsPanel').open=true;$('#paper').open=a==='exam'||(!smallLab.matches&&a==='guide'&&was!=='exam')
 $('#experiment').open=a==='explore'
 if(a==='practice'){jump(task().n);stopMotion();offsetX=3;v=bounds[q][2];toView('guide',true);update()}
 else if(a==='exam'){nav5();buildExam();url()}
 else{
  if(was==='practice'||was==='exam'){jump(restoreStep);stopMotion();v=bounds[q][2];toView('guide',true)}
  lesson();update();url()
 }
 switching=false
 if(smallLab.matches&&$('#modes').getBoundingClientRect().top<0)$('#modes').scrollIntoView({block:'start'})
}
function syncLine(){
 const chunks=document.querySelectorAll('#mathParts span'),n=spokenParts().length
 chunks.forEach((x,i)=>x.classList.toggle('reading',Math.round(sentence*(chunks.length-1)/Math.max(1,n-1))===i&&voiceMode!=='idle'))
 $('#voicePlus').innerHTML=b5('once',t('重聽本句','Replay line'),'again')+b5('manual',manualCue?t('逐句停頓 ✓','Pause each ✓'):t('連續播放','Continuous'),'play','',`aria-pressed="${manualCue}"`)+b5('mute',track===2?t('開啟語音','Unmute'):t('靜音','Mute'),'sound')
 if(holdNext)$('#listen').textContent=t('下一句','Continue')
}
const nativeListen=$('#listen').onclick
$('#listen').onclick=()=>{
 if(!holdNext)return nativeListen()
 holdNext=singleCue=false
 if(sentence===spokenParts().length-1&&step===steps().length-1){beginNarration(true);return}
 seekCue(1);beginNarration(false,false,true)
}
$('#repeat').onclick=()=>{singleCue=holdNext=false;beginNarration(false,true)}
function decorate(){
 nav5();$('#mission').innerHTML='';$('#pointRow').innerHTML='';$('#trial').innerHTML=''
 if(practice()){showTask();return}
 if(pathMode==='exam')return
 const a=task(),s=steps()[step],hint=$('#lesson .tip'),last=step===steps().length-1
 $('#lesson .math').innerHTML='<small id="warning"></small><div id="mathParts"></div>'
 for(let l of s[2].split('\n'))$('#mathParts').append(node('span','',l))
 syncLine()
 if(pathMode==='explore'){
  chosen='';$('#mission').innerHTML=`<b>${t('點選頂點，在圖上連線或標示平面。','Tap vertices to draw a line or a face.')}</b>`
  chooseButtons()
 }
 const special=key5()==='2025-40'?`<a href="q40.html?build=1&lang=${lang5()}">${icon5('cube')}${t('正四面體專課','Tetrahedron lab')}</a>`:!solid(q)?`<a href="centres.html?c=${centre5()}&lang=${lang5()}">${icon5('tri')}${t('拖動四心','Drag vertices')}</a>`:''
 hint.insertAdjacentHTML('afterend',`<div class="assist">${b5('slice',t('抽出 △','Extract △')+a.tri,'cube')+b5('compare',t('常見錯法','Common error'),'compare')+special}</div>`)
 if(last)$('#lesson .bottom').insertAdjacentHTML('beforebegin',`<div class="finish">${b5('practice',t('在圖上試一次','Try constructing it'),'practice')+b5('exam',t('獨立作答','Attempt exam'),'exam')}</div>`)
}
function concept5(a){
 const topic=BANK.find(x=>x.key===key5()).topic
 if(['2015-19','2014-17','2020-19','2013-40'].includes(key5()))return t('高度按垂直方向量度。先決定以哪一邊或哪一面為底。','Height is measured along a perpendicular. Decide which edge or face is the base.')
 if(['2024-40','2016-39','2025-19'].includes(key5()))return t('對邊不經過所選角的頂點。','The opposite side does not touch the vertex of the chosen angle.')
 if(['2024-41','2019-41','2015-42','2021-41'].includes(key5()))return t('每一條高都由頂點出發，垂直於對邊或其延長線。','An altitude starts at a vertex and meets the opposite side or its extension at right angles.')
 if(['2025-18','2024-17','2019-19','2018-18','2013-43','2022-19'].includes(key5()))return t('直角所對的弦是直徑。','A chord that subtends a right angle at the circumference is a diameter.')
 if(['2023-17','2012-18','2013-18','2017-19','2018-17','2019-18','2021-18','2012-40','2022-40','2023-40','2026-40','2014-40'].includes(key5()))return t('兩條截線要在同一點垂直於兩面的交線。','The two section lines must meet the common edge at the same point, both at right angles.')
 if(['2026-16','2018-19','2021-19'].includes(key5()))return t('圓心與切點的連線垂直於切線。','The radius to a point of contact is perpendicular to the tangent.')
 if(topic==='in')return t('內心在角平分線上，至三邊的垂直距離相等。','The incentre lies on the angle bisectors and has equal distances to all three sides.')
 if(topic==='circ')return t('外心在各邊的垂直平分線上，與三個頂點等距。','The circumcentre lies on the perpendicular bisectors and is equidistant from all three vertices.')
 if(key5()==='2020-38')return t('海倫公式從同一個三角形的三條邊長求面積。','Heron’s formula finds area from the lengths of three sides of one triangle.')
 if(key5()==='2019-40')return t('視線的夾角在兩條視線的交點量度。','Measure a sight-line angle at the intersection of the two sight lines.')
 if(solid(q))return t('正投影沿垂直於指定平面的方向進行，面上的點保持不動。','Project normal to the specified plane. Points already on the plane stay fixed.')
 return t('先分辨圓心、頂點和邊的中點，再找出所需的線段。','Distinguish the centres, vertices and midpoints before choosing a segment.')
}
function showTask(){
 const a=task(),p=letters(a.target),isAng=a.target[0]==='^',n=p.length,solved=passed===true
 const msg=isAng?t('依次選三點，角頂放在中間。','Tap three points with the vertex second.'):n===3?t('選三個頂點，次序不限。','Pick three vertices in any order.'):n===2?t('選兩個端點，次序不限。','Choose the two endpoints in either order.'):t('點選一個位置。','Select one point.')
 $('#mission').innerHTML=`<b>${setText(a.prompt)}</b><span>${msg}</span>`;chooseButtons()
 const hints=[n===1?t('留意輔助線的交點或中點。','Check intersections and midpoints.'):isAng?t('先找出兩條線相交的位置。','Locate where the two rays meet.'):t('先分清題目所指的平面、已知點和垂足。','Identify the plane, given points and perpendicular feet.'),n===1?t('排除 ','Rule out ')+a.error:isAng?t('角頂是 ','The vertex is ')+p[1]:t('其中一個端點是 ','One endpoint is ')+p[0],setText(a.reason),t('在圖上依次點選 ','Tap in this order ')+[...p].join(' → ')]
 const see=steps()[task().n]
 hints[0]=concept5(a)
 hints[3]=see[2]
 let note=solved?t('正確！','Correct! ')+codeName(a.target):passed===false?t('再想一想','Try again'):t('你的作圖','Your construction')
 $('#trial').innerHTML=`<div class="trialCard"><div class="result ${solved?'yes':passed===false?'no':''}" role="status"><strong>${note}</strong><b>${Array.from({length:n},(_,i)=>chosen[i]||'·').join(' → ')}</b></div>
 ${passed!==null?`<p>${passed?setText(a.reason):chosen===letters(a.error)||chosen.split('').reverse().join('')===letters(a.error)?setText(a.reason):hints[Math.min(2,Math.max(0,trialCount-1))]}</p>`:''}
 <div class="buttons5">${solved?b5('solve',t('看這一步','See this step'),'book','prime')+b5('slice',t('抽出三角形','Extract triangle'),'cube'):b5('hint',t('提示 ','Hint ')+hintN+'/4','light','prime',hintN===4?'disabled':'')+b5('undo',t('復原','Undo'),'again','',chosen?'':'disabled')}${b5('reset',t('重試','Retry'))+b5('compare',t('錯法對照','Compare'),'compare','see')}</div>
 ${hintN?`<ol class="hints">${hints.slice(0,hintN).map((x,i)=>`<li>${i===3?'<div class="cal5"></div>':x}</li>`).join('')}</ol>`:''}
 </div>`
 if(hintN===4)$('#trial .cal5').textContent=hints[3];$('#workTitle').textContent=t('圖上練習','Construction');$('#tally').textContent=passed===true?'✓':chosen.length+' / '+n
 $('#quickSteps').innerHTML=b5('question',t('題目','Question'),'book')+b5('compare',t('對照','Compare'),'compare')+b5('solve',t('解說','Explain'),'sound')
}
function chooseButtons(){
 const m=model(),all=Object.keys(m.P).filter(k=>!m.skip.includes(k)&&(!practice()||alias5(k)===k))
 $('#pointRow').innerHTML=all.map(k=>b5('point'+k,k,'','',`aria-pressed="${chosen.includes(k)}"`)).join('')+(practice()?'':b5('reset',t('清除','Clear')))
}
function correct5(a,c){
 let p=letters(a.target)
 return a.target.startsWith('^')?(c===p||c===[...p].reverse().join('')):[...c].sort().join('')===[...p].sort().join('')
}
function alias5(k){
 if(key5()==='2019-41'&&k==='H')return 'B'
 if(key5()==='2019-17'&&k==='P')return 'I'
 return k
}
function point(k){
 if(practice())k=alias5(k)
 if(!practice()&&pathMode!=='explore')return
 const a=task(),n=practice()?letters(a.target).length:3
 if(chosen.length>=n||passed!==null){chosen='';passed=null}
 if(chosen.includes(k))return
 chosen+=k
 if(practice()&&chosen.length===n){
  passed=correct5(a,chosen);trialCount++;journal6.add(key5(),'practice',passed,chosen);remember(passed?{constructed:true,needsWork:false}:{missed:true,needsWork:true})
 }
 if(practice())showTask();else chooseButtons()
 draw()
}
function extendScene(g,visible,xy,plan){
 if(!practice()&&pathMode!=='explore')return g
 const keys=[...chosen].filter(k=>visible.includes(k)),col=passed===null?'#ffdc5a':passed?'#48ffd3':'#ff8e98'
 if(practice()&&hintN>=2&&passed!==true){
  let a=task(),p=letters(a.target),c=hintN>=3?[...p]:[a.target.startsWith('^')?p[1]:p[0]]
  if(c.length>1)g+=`<polyline points="${c.map(k=>xy(k).join(',')).join(' ')}" stroke="#7affd3" fill="none" stroke-width="4" stroke-dasharray="6 5"/>`
  for(let k of c){let [x,y]=xy(k);g+=`<circle cx="${x}" cy="${y}" r="15" stroke="#75ffca" stroke-width="3" fill="none"/>`}
 }
 if(keys.length>1){
  const tag=keys.length===3&&(!practice()||!task().target.startsWith('^'))?'polygon':'polyline'
  g+=`<${tag} points="${keys.map(x=>xy(x).join(',')).join(' ')}" stroke="${col}" stroke-linejoin="round" stroke-width="5" fill="${tag==='polygon'?col:'none'}" fill-opacity=".21"/>`
 }
 for(let k of visible){
  let [x,y]=xy(k)
  g+=`<circle data-v="${k}" cx="${x}" cy="${y}" r="12" stroke="${keys.includes(k)?col:'#b8e1ff'}" stroke-opacity="${keys.includes(k)?1:.55}" stroke-width="2" fill="${keys.includes(k)?col:'#fff'}" fill-opacity="${keys.includes(k)?.48:.08}"/>`
 }
 for(let z of plan)if(!z.tag)g+=`<rect data-v="${z.k}" x="${z.X-z.width/2}" y="${z.Y-z.height/2}" width="${z.width}" height="${z.height}" fill="transparent"/>`
 return g
}
scene.addEventListener('click',e=>{let k=e.target.closest('[data-v]')?.dataset.v;if(k)point(k)})
function open5(title,content){
 if(playing())haltNarration()
 pause();stopMotion()
 let pop=$('#pop');pop.innerHTML=`<div class="popTitle"><b>${title}</b>${b5('close','×','','',`aria-label="${t('關閉','Close')}"`)}</div>${content}`
 if(!pop.open)pop.showModal();pop.scrollTop=0
}
function targetModel(){
 const a=task(),old=[step,v,mode,offsetX,bounds[q]]
 try{
  step=a.n;mode='guide';offsetX=3
  if(key5()==='2015-19')bounds[q]=[0,100,100]
  v=bounds[q][2];return model()
 }finally{[step,v,mode,offsetX,bounds[q]]=old}
}
