'use strict'
;(()=>{
 const $=id=>document.getElementById(id),args=new URLSearchParams(location.search),C=Concepts,keys=Object.keys(ConceptLinks)
 let en=+(args.get('lang')==='en')
 try{if(!args.has('lang'))en=+(localStorage.getItem('hub.lang')==='en')}catch{}
 const t=(z,e)=>en?e:z,L=()=>t('zh','en'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const map=Daily.index(rows7,topics7),answers={},vals={},kept={}
 let key=keys.includes(args.get('lab'))?args.get('lab'):'vertex',section=0,step=2,timer=null,showing=false,drag=false
 const valsOf=id=>vals[id]??=C.initial(id)
 const origin=valsOf(key)
 if(args.has('v')){
  let a=args.get('v').split(',').map(Number)
  if(a.length===origin.length&&a.every((n,i)=>Number.isInteger(n)&&C.clamp(key,i,n,1)===n))vals[key]=a
 }
 const getModel=(k=key,v=valsOf(k))=>C.model(k,v,en)
 const btn=(id,label,cls='',extra='')=>`<button type="button" class="${cls}" data-action="${id}" ${extra}>${label}</button>`
 const tag=(name,s=18)=>icon(name,s)
 const title=()=>t('公式與概念實驗室','Formula & Concept Lab')
 const params=()=>'?lang='+L()+'&lab='+key+'&v='+valsOf(key).join(',')
 const save=()=>history.replaceState(null,'',params())
 const categories=()=>[t('代數與函數','Algebra & functions'),t('幾何與度量','Geometry & measures'),t('統計與概率','Statistics & probability')]
 const group=i=>i<5?0:i<10?1:2
 const abbr=['x²','m','Δ','%','rⁿ','c²','θ','∠','π','k³','x̄','P']
 const tips=()=>({
 vertex:t('拖動藍點，觀察頂點位置。','Drag the blue point to move the vertex.'),
 line:t('拖動藍點改變縱截距。','Drag the blue point to change the intercept.'),
 roots:t('數一數圖像與 x 軸的交點。','Count the x-axis intersections.'),
 growth:t('橫軸為年期，金色虛線為單利。','Years run horizontally. Gold shows simple interest.'),
 series:t('橫軸是項數，柱高表示項值。','Bar height shows the value of each term.'),
 pythagoras:t('中間正方形的邊長就是斜邊 c。','The inner square has side c.'),
 trig:t('綠色為對邊，金色為鄰邊。','Green is opposite. Gold is adjacent.'),
 circle:t('移動 P，觀察同弧所對的角。','Move P. Watch the angle on the same arc.'),
 sector:t('藍色是弧，綠色是兩條半徑。','The blue arc and two green radii form the perimeter.'),
 scale:t('以左邊的正方體為一個單位。','Use the cube on the left as one unit.'),
 mean:t('綠柱是中位數，金色虛線是平均數。','Green marks the median. Gold marks the mean.'),
 chance:t('B 表示藍球，O 表示橙球。','B means blue. O means orange.')
 })[key]
 function header(){
  document.title=getModel().title+' · '+title()+' · DSE Maths Hub'
  document.documentElement.lang=t('zh-Hant-HK','en')
  const nav=phone=>[['./',t('首頁','Home'),'Home'],['smart.html',phone?t('練習','Practice'):t('智能練習','Smart practice'),'WandSparkles'],['',phone?t('公式','Formulas'):t('公式實驗室','Formula Lab'),'Sigma'],['geometry/index.html',phone?t('3D 幾何','3D Lab'):t('3D 研習室','3D Lab'),'Cube'],['mistakes.html',t('錯題簿','Mistakes'),'BookMarked']].map(([url,text,i])=>`<a href="${url?url+'?lang='+L():'#concepts'}" ${url?'':'class="current" aria-current="page"'}>${phone?tag(i,21):''}${text}</a>`).join('')
  $('top').innerHTML=`<a href="./?lang=${L()}" class="brand"><b>Σ</b><span>DSE Maths <em>Hub</em></span></a><nav>${nav(false)}</nav><div class="toptools">${btn('lang',tag('Globe')+t('EN','繁中'),'lang')+btn('help',tag('CircleHelp',21),'square','aria-label="'+t('使用說明','Help')+'"')}</div>`
  $('dock').innerHTML=nav(true)
  $('labHead').innerHTML=`<h1>${title()}</h1><span>${tag('Shapes',20)}${t('12 個互動實驗','12 experiments')}</span>`
  let menu='',opts=''
  categories().forEach((cat,i)=>{
   menu+='<h3>'+cat+'</h3>';opts+='<optgroup label="'+cat+'">'
   keys.forEach((k,j)=>{
    if(group(j)!==i)return
    const name=getModel(k).title
    menu+=btn('pick:'+k,'<i>'+abbr[j]+'</i><span>'+name+'</span>'+(answers[k]?.every(q=>q.ok)?tag('CircleCheck',16):''),'', 'aria-label="'+name+'" aria-pressed="'+(k===key)+'"')
    opts+='<option value="'+k+'" '+(key===k?'selected':'')+'>'+name+'</option>'
   });opts+='</optgroup>'
  })
  $('subjects').innerHTML=`<div id="menu11">${menu}</div><label>${tag('Grid',20)}<select id="choose" aria-label="${t('選擇實驗','Select experiment')}">${opts}</select>${tag('ChevronDown')}</label>`
  $('help11').innerHTML=`<h2 id="intro">${t('怎樣做實驗？','Using the lab')}</h2><p>${t('先預測改變一個數值後的結果。按「保留比較」，再拖動滑桿，觀察圖像和答案。','Predict the effect of changing one value. Select “Compare”, then move a slider to compare the graphs and results.')}</p><p>${t('按「播放推導」逐步看解釋。完成概念小測後，選一道相關試題練習。','Play the steps to see the reasoning. After the quick check, practise with a past question.')}</p><p>${t('小測只在本頁暫存，不計入考試紀錄。連結保留目前實驗和參數。','Quick checks last only on this page and do not affect exam records. The URL keeps the current experiment and its parameters.')}</p>${btn('close',t('知道了','Got it'),'primary11')}`
 }
 function controls(){
  const m=getModel()
  $('controls').innerHTML=`<div class="result11"><strong>${m.formula}</strong><div id="substitution"></div><div id="interpret"></div></div>
  <div id="ranges">${m.params.map(([label,min,max,val,unit],i)=>`<div class="range11"><label for="r${i}">${label}<output for="r${i}" id="o${i}"></output></label><div>${btn('minus:'+i,tag('Minus'),'nudge','aria-label="'+t('減少 ','Decrease ')+label+'"')}<input id="r${i}" type="range" min="${min}" max="${max}" step="1" data-i="${i}">${btn('plus:'+i,tag('Plus'),'nudge','aria-label="'+t('增加 ','Increase ')+label+'"')}</div></div>`).join('')}</div>
  <div id="actions11">${btn('compare',tag('PanelsTopLeft')+t('保留比較','Compare'),'primary11')+btn('reset',tag('RotateCcw')+t('重設','Reset'),'pale11')}</div>`
  $('caption').innerHTML='<h2>'+m.title+'</h2><span>'+tag('SlidersHorizontal',16)+t('互動圖解','Interactive')+'</span>'
  $('transport').innerHTML='<span></span>'+btn('play','', 'play11')
  transport()
 }
 function transport(){
  $('transport').classList.toggle('step11',showing)
  $('transport').firstElementChild.textContent=showing?(step+1)+' / 3  ·  '+getModel().steps[step]:tips()
  const play=$('transport').lastElementChild
  play.innerHTML=timer?tag('Pause',16)+t('暫停','Pause'):tag('Play',16)+(showing&&step<2?t('繼續','Resume'):t('播放推導','Play steps'))
 }
 function paint(){
  const v=valsOf(key),m=getModel(),old=kept[key]
  const displayed=key==='vertex'&&showing&&step<2?getModel(key,step?[v[0],v[1],0]:[1,0,0]):m
  $('substitution').textContent=displayed.result;$('interpret').textContent=displayed.summary
  m.params.forEach(([name,min,max,init,unit],i)=>{
   const el=$('r'+i)
   const skip=key==='vertex'&&i===0
   el.max=skip?max-1:max
   el.value=skip&&v[i]>0?v[i]-1:v[i]
   el.style.setProperty('--frac',100*(+el.value-min)/(+el.max-min)+'%')
   $('o'+i).textContent=C.fmt(v[i])+unit
   el.setAttribute('aria-valuetext',$('o'+i).textContent)
   el.parentNode.firstElementChild.disabled=v[i]===min
   el.parentNode.lastElementChild.disabled=v[i]===max
  })
  const chart=$('chart')
  chart.innerHTML=Figure11(key,v,en,showing?step:2)
  if(showing)chart.firstElementChild.classList.add('reveal')
  chart.setAttribute('role','img')
  chart.setAttribute('aria-label',m.title+' · '+displayed.result+' · '+displayed.summary)
  $('diff').hidden=!old
  $('actions11').firstElementChild.innerHTML=tag('PanelsTopLeft')+(old?t('結束比較','Close comparison'):t('保留比較','Compare'))
  if(old){
   $('diff').innerHTML=[old,v].map((p,i)=>{
    const r=getModel(key,p)
    return `<article class="paper"><b>${i?t('現在','Now'):t('保留數值','Saved case')}</b>${Figure11(key,p,en)}<small>${r.params.map(([n,,,,u],j)=>n+' '+C.fmt(p[j])+u).join(' · ')}</small><strong>${r.result}</strong><p>${r.summary}</p></article>`
   }).join('')

  }
  transport()
 }
 function tabs(){
  $('switcher').innerHTML=[t('逐步推導','Steps'),t('概念小測','Quick check'),t('歷屆試題','Past papers')].map((s,i)=>btn('tab:'+i,tag(['Layers','SquareCheckBig','FileText'][i])+s,'','aria-pressed="'+(i===section)+'"')).join('')
 }
 function hint(id,i){
  const hints={
   vertex:[['先令括號內的式子等於零。','Set the bracket equal to zero.'],['檢查 h 和 k 有沒有改變。','Check whether h or k changed.']],
   line:[['計算 y 的改變除以 x 的改變。','Divide the change in y by the change in x.'],['比較 x 的係數。','Compare the coefficients of x.']],
   roots:[['重根代表 Δ = 0。','A double root means Δ = 0.'],['找出 Δ 為負的方程。','Look for negative Δ.']],
   growth:[['第二年要計算第一年的利息所產生的利息。','The first year’s interest earns interest too.'],['由 100% 扣除折舊率。','Subtract the rate from 100%.']],
   series:[['由首項到第 5 項要乘公比多少次？','How many times do you multiply to reach term 5?'],['公比是 1，每一項都相同。','Ratio 1 means every term stays the same.']],
   pythagoras:[['先求兩直角邊的平方和。','Add the squares of the legs.'],['由斜邊平方減去已知直角邊的平方。','Subtract the known leg squared from the hypotenuse squared.']],
   trig:[['所求的是對邊。','You need the opposite side.'],['找出不涉及斜邊的比。','Choose the ratio that does not use the hypotenuse.']],
   circle:[['圓心角是圓周角的兩倍。','The central angle is twice the inscribed angle.'],['直徑所對的圓心角是 180°。','A diameter subtends 180° at the centre.']],
   sector:[['面積需要用半徑的平方。','Use the square of the radius for area.'],['周界包括一條直徑。','Include the diameter in the perimeter.']],
   scale:[['體積有三個長度因子。','Volume has three length factors.'],['長度倍率是面積倍率的平方根。','Take the square root of the area factor.']],
   mean:[['總和的變化要除以數據個數。','Divide the change in the sum by the count.'],['找出排在最中間的一項。','Locate the middle observation.']],
   chance:[['第二次只剩 4 個球。','There are only 4 balls left for draw two.'],['放回後第二次的概率不變。','With replacement the probability stays the same.']]
  }
  return hints[id][i][en]
 }
 function content(){
  const m=getModel()
  if(section===0){
   $('content').innerHTML=`<div class="explain">${m.steps.map((s,i)=>btn('step:'+i,'<i>'+(i+1)+'</i><span>'+s+'</span>','','aria-pressed="'+(showing&&step===i)+'"')).join('')}</div>`
  }else if(section===1){
   const log=answers[key]??=[{},{}]
   $('content').innerHTML=`<div class="quiz11">${m.quiz.map(([q,choices,right,ex],i)=>{
    const rec=log[i]
    return `<article><h3>${i+1}. ${q}</h3><div>${choices.map((s,j)=>btn('answer:'+i+':'+j,s,rec.pick===j?(rec.ok?'right11':'wrong11'):'','aria-pressed="'+(rec.pick===j)+'"')).join('')}</div><p role="status">${rec.ok?t('答對了！','Correct! ')+ex:rec.pick!=null?t('再試一次。','Try again. ')+hint(key,i):''}</p></article>`
   }).join('')}</div><div class="bottom11"><b>${t('答對','Correct')} ${log.filter(v=>v.ok).length} / 2</b>${btn('again',t('重試','Retry'),'pale11')+btn('tab:2',t('試做真題','Try a question'),'primary11')}</div>`
  }else{
   let stats
   try{stats=MathRecords.analyse(MathRecords.snapshot(map),map).byId}catch{}
   $('content').innerHTML=ConceptLinks[key].map(id=>{
    const q=map.get(id),r=stats?.get(id)?.last
    return `<a class="past11" href="${Daily.url(id,L())}"><b>${q.p===1?t('卷一','Paper 1'):t('卷二','Paper 2')} · ${q.year} Q${q.n}</b><span>${esc(q.name[en])}</span><em>${r?r.score+' / '+q.max:t('練習','Practise')} ${tag('PenLine',17)}</em></a>`
   }).join('')+`<small>${t('選題後會進入原有練習頁，作答按原有方式記錄。','These links open the practice page and use its usual scoring rules.')}</small>`
  }
 }
 function stop(){clearInterval(timer);timer=null}
 function show(i,playing=false){
  if(!playing)stop()
  showing=true;step=i;section=0;tabs();content();paint()
 }
 function play(){
  if(timer){stop();transport();return}
  const start=showing&&step<2?step:0
  timer=setInterval(()=>{if(step===1)stop();show(step+1,true)},4600)
  show(start,true)
 }
 function change(i,value){
  stop();showing=false;step=2
  const v=valsOf(key)
  v[i]=C.clamp(key,i,value,v[i])
  paint();if(section===0)content()
 }
 function render(){header();controls();paint();tabs();content();save()}
 function select(k){
  stop();key=k;step=2;showing=false;section=0;render()
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el)return
  const [op,id,n]=el.dataset.action.split(':'),i=+id
  const restore=()=>document.querySelector('[data-action="'+el.dataset.action+'"]')?.focus({preventScroll:true})
  switch(op){
   case 'lang':en=1-en;render();restore();break
   case 'help':stop();transport();$('help11').showModal();break
   case 'close':$('help11').close();break
   case 'pick':select(id);restore();break
   case 'play':play();break
   case 'step':show(i);restore();break
   case 'tab':stop();showing=false;section=i;paint();tabs();content();$('switcher').children[i].focus({preventScroll:true});break
   case 'plus':case 'minus':change(i,valsOf(key)[i]+(op==='plus'?1:-1));save();break
   case 'compare':stop();showing=false;if(kept[key])delete kept[key];else kept[key]=[...valsOf(key)];paint();if(!section)content();break
   case 'reset':stop();showing=false;vals[key]=C.initial(key);delete kept[key];paint();if(!section)content();save();break
   case 'answer':answers[key][i]={pick:+n,ok:+n===getModel().quiz[i][2]};content();header();restore();break
   case 'again':delete answers[key];content();header();restore();break
  }
 })
 $('subjects').addEventListener('change',e=>{select(e.target.value);$('choose').focus({preventScroll:true})})
 $('controls').addEventListener('input',e=>{if(e.target.type==='range'){const i=+e.target.dataset.i,x=+e.target.value;change(i,key==='vertex'&&i===0&&x>=0?x+1:x)}})
 $('controls').addEventListener('change',save)
 const plot=$('chart')
 function move(e){
  const r=plot.firstElementChild.getBoundingClientRect()
  const x=Math.round((480*(e.clientX-r.left)/r.width-240)/29)
  const y=Math.round((150-300*(e.clientY-r.top)/r.height)/(key==='line'?22:29))
  if(key==='vertex'){vals[key][1]=C.clamp(key,1,x);change(2,y)}else change(1,y)
 }
 plot.addEventListener('pointerdown',e=>{
  if(!e.target.closest('[data-drag]')||!e.isPrimary)return
  plot.setPointerCapture(e.pointerId);drag=true;move(e)
 })
 plot.addEventListener('pointermove',e=>{if(drag&&e.isPrimary)move(e)})
 plot.addEventListener('lostpointercapture',()=>{if(drag){drag=false;save()}})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();transport()}})
 window.addEventListener('pageshow',()=>{if(section===2)content()})
 render()
})()
