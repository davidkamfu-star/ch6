'use strict'
let self6=null
let before6=null
function report6(){
 $('#self6').innerHTML=self6===null?b5('right6',t('核對後正確','Checked • correct'),'','prime')+b5('wrong6',t('加入重溫','Add to review')):self6?t('已記錄為自評正確。','Marked correct by you.'):t('已加入重溫清單。','Added to your review queue.')
}
const teach6={active:args.get('teach')==='1',reveal:false,tool:'move',labels:true,notes:new Map(),drawing:null,ready:false,pose:null}
const covered6=()=>teach6.active&&!teach6.reveal
const points6=new Map()
let redraw6=0
function schedule6(){if(!redraw6)redraw6=requestAnimationFrame(()=>{redraw6=0;draw()})}
function drag6(){
 const [a,b]=points6.values()
 drag=a?[...a,cam.slice(),b?Math.hypot(b[0]-a[0],b[1]-a[1]):0,zoom]:null
}
scene.onpointerdown=e=>{
 if(e.target.closest('[data-v]')||e.button!==0||points6.size>=2)return
 manual();points6.set(e.pointerId,[e.clientX,e.clientY]);scene.setPointerCapture(e.pointerId);drag6()
}
scene.onpointermove=e=>{
 if(!drag||!points6.has(e.pointerId))return
 points6.set(e.pointerId,[e.clientX,e.clientY])
 let [a,b]=points6.values()
 if(b)zoom=Math.max(.6,Math.min(2.8,drag[4]*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(drag[3],1)))
 else cam=[drag[2][0]-(a[0]-drag[0])*.46,Math.max(-80,Math.min(90,drag[2][1]+(a[1]-drag[1])*.42))]
 schedule6()
}
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{if(points6.delete(e.pointerId))drag6()}
const root6=document.createElement('section'),home6=document.createComment('model')
root6.id='present6';root6.hidden=true;document.body.append(root6);scene.before(home6)
root6.innerHTML=`<div id="top6"></div><div id="deck6"><div id="board6"><div id="surface6"><canvas id="paper6"></canvas><i id="laser6" hidden></i></div><div id="tools6"></div></div>
 <div id="card6"><div id="map6"></div><div id="body6"></div><div id="sound6"></div></div></div><div id="base6"></div>`
const pencil6=$('#paper6')
const icons6={
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M14 21h7',
 mark:'M4 15 16 3l6 6-12 12zM6 17l-4 4h8M5 13l7 7',
 eraser:'M2 14 13 3l9 9-9 9H9ZM7 10l10 10M11 21h11',
 laser:'M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2',
 undo:'M9 4 3 10l6 6M3 10h12q6 0 6 5t-6 5h-3',
 clear:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 eye:'M2 12q10-15 20 0-10 15-20 0M12 9a3 3 0 1 0 .1 0',
 board:'M2 4h20v13H2zM12 17v5M7 13l3-4 3 2 4-4',
 close:'M5 5l14 14M5 19 19 5',
 help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3l-1 1v1M12 17h.01',
 label:'M2 20 8 4l6 16M4 15h8M18 6h4M20 6v14M18 20h4'
}
const ico6=k=>icons6[k]?labSvg('<path d="'+icons6[k]+'"/>'):ico(k,20)
const button6=(k,label,ic='',cls='',shortcut='')=>`<button data-td="${k}" class="${cls}" aria-label="${label}" title="${label}${shortcut?'  ('+shortcut+')':''}">${ic?ico6(ic):''}<span>${label}</span></button>`
const tools6=()=>[['move','旋轉','Rotate','R'],['pen','畫筆','Pen','P'],['mark','螢光筆','Highlight','M'],['eraser','擦膠','Eraser','E'],['laser','雷射筆','Laser','L'],['undo','復原','Undo','Z'],['clear','清除','Clear','C']]
function tool6(k){
 teach6.tool=k;teach6.drawing=null
 $('#laser6').hidden=true
 pencil6.style.pointerEvents=k==='move'?'none':'auto'
 pencil6.style.cursor=k==='laser'?'none':'crosshair'
 for(let b of root6.querySelectorAll('#tools6 button:not(.edit6)'))b.setAttribute('aria-pressed',b.dataset.td===k)
}
function location6(){
 try{let u=new URL(location.href)
 for(let [k,val] of Object.entries({q:key5(),lang:lang5(),step:step+1,teach:'1'}))u.searchParams.set(k,val)
 u.searchParams.delete('mode');history.replaceState(null,'',u)}catch{}
}
function start6(initial=false){
 if(!initial)before6={id:key5(),mode:pathMode,y:window.scrollY,step}
 teach6.active=true
 if(!initial&&pathMode!=='guide')changeMode('guide')
 pause();resetAudio();stopMotion()
 teach6.reveal=false;teach6.ready=true
 document.body.classList.add('present6');root6.hidden=false;$('#surface6').prepend(scene);update()
 v=bounds[q][2];offsetX=3;toView('guide',true);location6();render6();draw()
}
function leave6(){
 if(document.fullscreenElement===document.documentElement)document.exitFullscreen()?.catch(()=>{})
 resetAudio();stopMotion();pause()
 teach6.active=teach6.ready=false;root6.hidden=true;home6.after(scene);document.body.classList.remove('present6','wide6');$('[data-td=play]')?.blur()
 try{const u=new URL(location.href);u.searchParams.delete('teach');history.replaceState(null,'',u)}catch{}
 if(before6&&before6.id===key5()){
  const {mode:savedMode,y}=before6
  if(step!==before6.step)jump(before6.step)
  if(savedMode!=='guide')changeMode(savedMode)
  if(savedMode!=='exam'){lesson();update();url()}
  window.scrollTo({top:y,behavior:'instant'})
 }else{lesson();update();url()}
 before6=null
}
function render6(){
 let B=button6,s=steps(),title=s[step][0],open=teach6.reveal
 $('#top6').innerHTML=`<div class="brand6">${ico6('board')}<b>${t('教師示範','Teach')}</b></div><label id="pick6"><b>${ref(q)}　⌄</b><select aria-label="${t('示範選題','Select lesson')}">${$('#choose').innerHTML}</select></label><div class="space6"></div>`+
 B('read',t('原題','Question'),'','read6','Q')+B('lang',t('EN','繁中'))+B('help',t('快捷鍵','Shortcuts'),'help','tiny6','?')+B('full',t('全螢幕','Full screen'),'max','tiny6','F')+B('close',t('離開','Exit'),'close','exit6')
 $('#pick6 select').value=String(q)
 $('#pick6 select').onchange=e=>{teach6.reveal=false;openQ(+e.target.value,true);start6(true)}
 $('#tools6').innerHTML=tools6().map(([k,z,e,key],i)=>B(k,t(z,e),k,i>=5?'edit6':'',key)).join('')
 tool6(teach6.tool)
 $('#map6').innerHTML=`<div><b>${t('步驟','Step')} ${step+1} / ${s.length}</b><span>${t(open?'解說中':'先想一想',open?'Solution':'Think first')}</span></div><div class="bars6">${s.map((l,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`
 const box=$('#body6');box.replaceChildren()
 if(!open){
  const [rows,opts]=wording[key5()+lang5()]
  box.append(node('h2','',titles()[q]))
  if($('#errata').textContent)box.append(node('p','warn6',$('#errata').textContent))
  for(let r of rows)box.append(node('p','',r))
  const dimensions={'2014-40':'AB = BC = 8 m, BD = 15 m','2016-39':'AB = 16 cm, BC = 12 cm','2018-41':'AB = 12 cm, BC = 8 cm'}
  if(dimensions[key5()])box.append(node('p','given6',t('圖示尺寸　','From the diagram • ')+dimensions[key5()]))
  if(opts.length){const ol=node('div','options6');opts.forEach((x,i)=>ol.append(optionLine(x,i)));box.append(ol)}
  if(step===task().n)box.append(node('p','ask6',setText(task().prompt)))
 }else{
  box.append(node('h2','',title),node('p','',s[step][1]),node('div','formula6',s[step][2]))
  const sub=node('div','sub6');sub.id='sub6';box.append(sub)
  if(s[step][3])box.append(node('p','tip6',s[step][3]))
 }
 box.scrollTop=0
 $('#sound6').innerHTML=open?`<div>${B('play',t('聽解說','Play'),'play','','Space')+B('repeat',t('重播','Replay'),'reset','','A')}<select id="speed6" aria-label="${t('語速','Speed')}">${$('#pace').innerHTML}</select></div><small id="status6"></small>`:`<div class="ask6">${t('先讓學生指出關鍵的點、線或平面。','Ask students to identify the key point, line or plane.')}</div>`
 if(open){
  const slider=node('div','adjust6');slider.id='adjust6'
  const [min,max]=bounds[q]
  const range=(id,label,lo,hi,val,by)=>{let line=node('label','');line.append(node('span','',label));let bar=node('input','');bar.id=id;bar.type='range';bar.min=lo;bar.max=hi;bar.value=val;bar.step=by;line.append(bar,node('b','',val));slider.append(line)
   bar.oninput=()=>{resetAudio();stopMotion();showNarration();if(id==='var6')v=+bar.value;else offsetX=+bar.value;cam=model().view;mode='guide';zoom=1;update()}
  }
  range('var6',model().slider,min,max,v,1)
  if(q===6&&step===5)range('xvar6',t('移動 X','Move X'),-6,6,offsetX,.25)
  const info=node('small','');info.id='info6';slider.append(info)
  $('#sound6').prepend(slider);adjust6()
  $('#speed6').value=$('#pace').value;$('#speed6').onchange=e=>{$('#pace').value=e.target.value;$('#pace').dispatchEvent(new Event('change'))}}
 $('#base6').innerHTML=B('reset',t('重設視角','Reset view'),'reset','view6','0')+B('label',t('標籤','Labels'),'label','view6','T')+B('minus',t('縮小','Zoom out'),'minus','tiny6 zoom6','-')+B('plus',t('放大','Zoom in'),'plus','tiny6 zoom6','+')+'<div class="space6"></div>'+B('back',t('上一步','Back'),'left','prev6','←')+B('reveal',open?t('隱藏解答','Hide'):t('顯示解答','Reveal'),'eye','reveal6','H')+B('next',step===s.length-1?t('下一題','Next Q'):t('下一步','Next'),'right','next6','→')
 $('[data-td=back]').disabled=step===0;$('[data-td=label]').setAttribute('aria-pressed',teach6.labels)
 $('#surface6').setAttribute('aria-label',ref(q));scene.setAttribute('aria-label',ref(q)+' · '+titles()[q]);cue6()
}
function adjust6(){
 if(!teach6.ready||!teach6.reveal||!$('#var6'))return
 $('#var6').value=v;$('#var6').nextSibling.textContent=$('output').textContent
 if($('#xvar6')){$('#xvar6').value=offsetX;$('#xvar6').nextSibling.textContent=offsetX}
 $('#info6').textContent=$('.readout').textContent
 $('#body6 .formula6')?.classList.toggle('example6',over()||offsetX!==3)
}
function cue6(){
 if(!teach6.ready||!teach6.reveal||!$('#sub6'))return
 let l=playing()?t('暫停','Pause'):voiceMode==='paused'?t('繼續','Resume'):track===2?t('播字幕','Captions'):t('聽解說','Play')
 let b=$('[data-td=play]');b.innerHTML=ico6(playing()?'stop':'play')+'<span>'+l+'</span>';b.title=l+' (Space)';b.setAttribute('aria-label',l)
 $('#sub6').textContent=voiceMode==='idle'?'':$('#subtitle').textContent
 $('#status6').textContent=notice||$('#device').textContent
}

// Store ink in the orthographic plane of the model so a resize preserves alignment.
function align6(W,H,cx,cy,scale){
 if(!teach6.ready||!scale)return
 const id=[key5(),step,v,offsetX,...cam.map(c=>c.toFixed(3))].join(':')
 const old=teach6.pose
 const ratio=Math.min(window.devicePixelRatio||1,2)
 if(old&&old.id===id&&old.scale===scale&&old.W===W&&old.H===H&&old.ratio===ratio)return
 teach6.pose={id,W,H,cx,cy,scale,ratio}
 let w=Math.round(W*ratio),h=Math.round(H*ratio)
 if(pencil6.width!==w||pencil6.height!==h){pencil6.width=w;pencil6.height=h}
 paint6()
}
function strokes6(){
 const id=teach6.pose.id
 if(!teach6.notes.has(id))teach6.notes.set(id,[])
 return teach6.notes.get(id)
}
function paint6(){
 if(!teach6.pose)return
 const {W,H,cx,cy,scale,ratio}=teach6.pose,ctx=pencil6.getContext('2d'),strokes=teach6.notes.get(teach6.pose.id)||[]
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H)
 let first=strokes.findLastIndex(a=>a.tool==='clear')
 ctx.lineCap=ctx.lineJoin='round'
 for(let i=first+1;i<strokes.length;i++){
  const {tool,path}=strokes[i]
  ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over'
  ctx.strokeStyle=tool==='mark'?'rgba(255,218,55,.53)':tool==='pen'?'#fff8ea':'#000'
  ctx.lineWidth=tool==='mark'?21:tool==='pen'?(W<500?3:4):30
  ctx.beginPath()
  for(let [x,y] of path)ctx.lineTo((x-cx)*scale+W/2,(y-cy)*scale+H/2)
  ctx.stroke()
 }
}
function pointer6(e){
 if(!teach6.pose)return
 let rect=pencil6.getBoundingClientRect(),u=e.clientX-rect.left,w=e.clientY-rect.top
 if(teach6.tool==='laser'){
  const l=$('#laser6');l.hidden=false;l.style.transform='translate('+u+'px,'+w+'px)';return
 }
 if(teach6.drawing!==e.pointerId)return
 const {W,H,cx,cy,scale}=teach6.pose
 const line=strokes6().at(-1)?.path
 if(!line)return
 let x=(u-W/2)/scale+cx,y=(w-H/2)/scale+cy
 if(!line.length)line.push([x-.01/scale,y])
 line.push([x,y]);if(!teach6.frame)teach6.frame=requestAnimationFrame(()=>{teach6.frame=0;paint6()})
}
pencil6.onpointerdown=e=>{
 if(teach6.drawing!==null||e.button!==0||!teach6.pose)return
 if(teach6.tool!=='laser'){stopMotion();draw();strokes6().push({tool:teach6.tool,path:[]})}
 teach6.drawing=e.pointerId;pencil6.setPointerCapture(e.pointerId);pointer6(e)
}
pencil6.onpointermove=pointer6
pencil6.onpointerleave=()=>{$('#laser6').hidden=true}
pencil6.onlostpointercapture=pencil6.onpointercancel=pencil6.onpointerup=e=>{if(teach6.drawing===e.pointerId){teach6.drawing=null;$('#laser6').hidden=true}}
function action6(k){
 if(!teach6.active)return
 const T=teach6
 switch(k){
  case 'move':case 'pen':case 'mark':case 'eraser':case 'laser':tool6(k);break
  case 'undo':strokes6().pop();paint6();break
  case 'clear':strokes6().push({tool:'clear'});paint6();break
  case 'full':
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   else if(document.documentElement.requestFullscreen&&document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('wide6'))
   else document.body.classList.toggle('wide6')
   break
  case 'label':T.labels=!T.labels;$('[data-td=label]').setAttribute('aria-pressed',T.labels);draw();break
  case 'reset':v=bounds[q][2];offsetX=3;toView('guide',true);update();break
  case 'plus':case 'minus':zoom=Math.max(.6,Math.min(2.8,zoom*(k==='plus'?1.2:1/1.2)));draw();break
  case 'close':leave6();break
  case 'lang':renderLanguage();render6();draw();break
  case 'reveal':
   if(T.reveal){resetAudio();stopMotion()}
   T.reveal=!T.reveal;showNarration();render6();draw();break
  case 'back':case 'next':
   if(k==='back'&&!step)return
   T.reveal=false
   if(k==='next'&&step===steps().length-1){openQ(order[(order.indexOf(q)+1)%order.length],true);start6(true)}
   else{jump(step+(k==='back'?-1:1));render6()}
   break
  case 'play':case 'repeat':
   if(!T.reveal){T.reveal=true;render6()}
   if(k==='play'&&playing()){haltNarration();stopMotion();draw();break}
   if(k==='play'&&voiceMode==='paused'){readSingle=true;beginNarration(false,true,true)}
   else beginNarration(false,true)
   break
  case 'read':
   open5(ref(q),'<div id="original6" class="popInner"><p></p><img></div>')
   $('#original6 p').textContent=$('#errata').textContent;$('#original6 img').alt=ref(q);$('#original6 img').src=embedded[key5()+lang5()];break
  case 'help':
   open5(t('示範工具','Presentation tools'),'<div class="popInner keys6">'+[...tools6(),['','上／下一步','Back / next','← →'],['','顯示或隱藏解答','Reveal / hide','H'],['','播放或暫停','Play / pause','Space'],['','重播這一步','Replay step','A'],['','標籤','Labels','T'],['','原題','Original','Q'],['','全螢幕','Fullscreen','F'],['','重設視角','Reset view','0']].map(([,z,e,key])=>'<div><kbd>'+key+'</kbd>'+t(z,e)+'</div>').join('')+'<p>'+t('筆記只保留在當前頁面，按題目、步驟及視角分開。旋轉後可重設視角查看原來的筆記。按復原可還原清除的筆記。','Ink stays on this page for each question, step and view. Reset the view to see ink drawn at the original angle. Undo also reverses Clear.')+'</p></div>');break
 }
}
root6.onclick=e=>{let b=e.target.closest('[data-td]');if(b)action6(b.dataset.td)}
document.addEventListener('keydown',e=>{
 if(!teach6.active||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('select,input,textarea')||$('#pop').open)return
 if(e.key===' '&&e.target.matches('button:focus-visible')&&e.target.dataset.td!=='play')return
 const k=({' ':'play',arrowleft:'back',arrowright:'next','0':'reset','-':'minus','+':'plus','=':'plus',p:'pen',m:'mark',l:'laser',e:'eraser',z:'undo',c:'clear',r:'move',h:'reveal',q:'read',t:'label',a:'repeat',f:'full','?':'help'})[e.key.toLowerCase()]
 if(k){e.preventDefault();if(!e.repeat)action6(k)}
})
