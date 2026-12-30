(()=>{
'use strict'
const {calc,presets,location:place,allowed,add,sub,mul,len,unit,lerp,dot,dist,cross}=Geometry
const $=id=>document.getElementById(id)
const ids='OIGH',letters='ABC',col={O:'#ffe075',I:'#62f3d3',G:'#a4d7ff',H:'#ffa79d'}
const query=new URLSearchParams(location.search)
let english=query.get('lang')==='en',key=[...ids].includes(query.get('c'))?query.get('c'):'I'
const t=(z,e)=>english?e:z,T=s=>s.split('|')[+english],lang=()=>english?'en':'zh'
const name=k=>T(({O:'外心|Circumcentre',I:'內心|Incentre',G:'重心|Centroid',H:'垂心|Orthocentre'})[k])
const short=k=>T(({O:'垂直平分線|Perpendicular bisectors',I:'角平分線|Angle bisectors',G:'中線|Medians',H:'高線|Altitudes'})[k])
const shapes=['銳角|Acute','直角|Right','鈍角|Obtuse','等腰|Isosceles','等邊|Equilateral']
const pos=k=>T(['內部|Inside','斜邊中點|Hypotenuse midpoint','直角頂點|Right vertex','外部|Outside'][place(g,k)])
const qbase='classroom.html'
const paths={back:'M19 12H5m6-6-6 6 6 6',world:'M2 12h20M12 2a10 10 0 1 0 .01 0M12 2Q4 12 12 22Q20 12 12 2',book:'M12 7Q9 4 2 5v14q7-1 10 2 3-3 10-2V5q-7-1-10 2v14',reset:'M3 9a9 9 0 1 1 1 9M3 3v6h6',expand:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',close:'M5 5l14 14M19 5 5 19',pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',next:'M9 5l7 7-7 7',measure:'M3 16 16 3l5 5L8 21zM8 11l3 3m0-6 2 2m1-5 3 3',line:'M3 20 21 4M4 5l2 2m3 2 2 2m3 2 2 2m3 2 2 2',compare:'M3 19 11 4l10 15ZM7 12h10M12 5v14',quiz:'M4 5h16v16H4ZM8 3v4m8-4v4M8 13l3 3 5-5',hand:'M7 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6q0 7-7 7-4 0-7-5l-2-4q0-3 2-2l2 2',open:'M13 4h7v7M20 4 10 14M10 5H4v15h15v-6',eye:'M2 12q10-16 20 0-10 16-20 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'}
const ic=k=>k?`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${k==='pause'?3.2:1.9}" fill="${k==='play'?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`:''
const button=(act,body,icon='',cls='',title='',attr='')=>`<button type="button" data-act="${act}" class="${cls}" ${title?'title="'+title+'" aria-label="'+title+'"':''} ${attr}>${ic(icon)}${body}</button>`
const toggle=(act,label,on,icon='',title='')=>button(act,label,icon,on?'chosen':'',title,'aria-pressed="'+on+'"')
const glyphs=['M3 25 18 3 43 25Z','M5 25V3L42 25ZM5 19H11V25','M2 25 14 10 44 25Z','M7 25 23 2 39 25ZM12 12l6 4m10 0 6-4','M9 26 23 1.751 37 26ZM12 12l6 4m10 0 6-4M23 22v7']
function shape(i){return `<svg aria-hidden="true" viewBox="0 -1 46 31" class="shape"><path d="${glyphs[i]}" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>`}
let preset=0,pts=presets[0].map(a=>a.slice()),g=calc(pts),compare=query.get('compare')==='1'
let tilt=0,yaw=0,aux=true,measures=true,playing=false,progress=4,animId=0,noticeTimer,drag=null,view,canvasW,canvasH
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const fmt=(x,k=2)=>Number(x.toFixed(k)).toString()
const locationTag=k=>`<span class="badge ${place(g,k)===3?'out':place(g,k)>0?'side':''}">${pos(k)}</span>`
const kind=()=>english?(g.eq===3?'Equilateral':(g.eq?'Isosceles · ':'')+T(shapes[g.kind])):(g.eq===3?'等邊':T(shapes[g.kind])+(g.eq?'等腰':''))+'三角形'
let cueStart=0,trackLang=lang()
const narration=Tutor.make($('remote'),{t,
 equation(row,i){
  if(key==='H'&&i<3)return t(['過 A 的高','過 B 的高','過 C 的高'],['Altitude from A','Altitude from B','Altitude from C'])[i]+' ⊥ '+['BC','CA','AB'][i]
  if(key==='H')return g.kind===1?'H = '+letters[g.right]:'H · '+pos(key)
  if(key==='O'&&i<3)return t('垂直平分線','Perpendicular bisector')+' · '+row.eq
  if(key==='G'&&i>0&&i<3)return (i===1?'B':'C')+' → '+row.eq+t(' 的中點',' midpoint')
  if(key==='I'&&i<3)return row.eq+' ≈ '+fmt(g.angles[i]/2,2)+'°'
  if(i===3&&key!=='G')return row.eq+' ≈ '+(key==='I'?g.r:g.R).toFixed(2)
  return row.eq
 },
 cue(row,i){
  stop();aux=measures=true;cueStart=i
  progress=i+.001;tools();progressUI();$('stepNow').hidden=true
 },
 frame(row,i,f){
  if(i!==cueStart)return
  const to=i+Math.max(.001,reduced?1:Math.min(1,f*1.92))
  if(progress!==to||f===0){progress=to;render()}
 },
 close(){complete();notes();tools();render()}
})
function closeTalk(){
 if(!narration.visible)return
 trackLang=narration.lang;narration.stop();complete();progressUI();render()
}
function menu(){
 document.querySelector('.logo').href='index.html?lang='+lang();document.documentElement.lang=english?'en':'zh-Hant-HK'
 document.title=t('三角形四心實驗室','Triangle Centres Lab')+' · HKDSE Maths Hub'
 $('brand').innerHTML=t('3D 幾何研習室','3D Geometry Lab')+'<small>HKDSE MATHS HUB</small>'
 $('navigation').innerHTML=`<a href="index.html?lang=${lang()}" aria-label="${t('返回題庫','Collection')}">${ic('back')}${t('題庫','Library')}</a>`+button('questions',t('試題','Exam')+' <strong>24</strong>','book')+button('language',t('EN','繁中'),'world')
 $('title').textContent=t('三角形四心實驗室','Triangle Centres Lab')
 $('lead').textContent=tilt?t('拖動空白位置旋轉，拖動頂點改變形狀。','Drag the plane to rotate, or move a vertex.'):t('拖動 A、B、C，觀察四心的位置變化。','Drag A, B or C to see how the centres move.')
 $('presets').innerHTML=shapes.map((k,i)=>toggle('shape:'+i,shape(i)+T(k),preset===i)).join('')
 $('tabs').innerHTML=Array.from(ids,k=>toggle('point:'+k,`<i>${k}</i>${name(k)}`,key===k&&!compare,'',name(k)+' '+k)).join('')
 $('endlinks').innerHTML=`<span>${ic('hand')}${t('拖動頂點，或選取頂點後按方向鍵微調。','Drag vertices or focus one and use the arrow keys to adjust it.')}</span>`+button('questions',t('前往 24 道相關試題','Explore 24 exam questions')+ic('next'),'book')
 tools();vertexTools()
}
function tools(){
 document.querySelectorAll('.listenTop').forEach(el=>el.remove())
 $('view').innerHTML=toggle('flat','2D',!tilt)+toggle('tilt','3D',!!tilt)
 $('options').innerHTML=button('reset','','reset','',t('重設圖形','Reset diagram'))+button('full','',$('board').classList.contains('full')?'close':'expand','',t('切換全螢幕','Toggle full screen'))
 if(!compare&&!narration.visible)$('view').insertAdjacentHTML('afterend',button('listen',t('聽講解','Listen'),'play','listenTop'))
 $('board').classList.toggle('tilt',!!tilt)
 $('boardbar').innerHTML=toggle('lines',t('輔助線','Lines'),aux,'line')+toggle('measures',t('量度','Values'),measures,'measure')+toggle('compare',t('四心比較','Compare'),compare,'compare')+(compare?button('single',t('返回','Back'),'back','gold'):button('play',playing?t('暫停','Pause'):progress>0&&progress<4?t('繼續','Resume'):t('作圖動畫','Animate'),playing?'pause':'play','gold'))
}
function vertexTools(){
 if(!$('handles').children.length)$('handles').innerHTML=[...'ABC'].map((k,i)=>`<button data-vertex="${i}" type="button"></button>`).join('')
 Array.from($('handles').children).forEach((el,i)=>el.setAttribute('aria-label',t('拖動頂點 ','Drag vertex ')+letters[i]))
}
function steps(k){
 const rv=letters[g.right]||''
 return ({
 O:['找出 BC 的中點，作垂直平分線。|Bisect BC at right angles.','再作 CA 的垂直平分線。|Draw the perpendicular bisector of CA.','第三條垂直平分線也經過 O。|The bisector of AB also passes through O.','以 O 為圓心、OA 為半徑畫外接圓。|Draw the circumcircle with radius OA.'],
 I:['平分 ∠A，比較兩個相等的小角。|Bisect ∠A. Its two halves are equal.','平分 ∠B，兩線相交於 I。|Bisect ∠B. The two lines meet at I.','平分 ∠C，第三條線也經過 I。|The bisector of ∠C also passes through I.','從 I 向三邊作垂線，再畫內切圓。|Drop three perpendiculars and draw the incircle.'],
 G:['找出 BC 的中點 M，連接 AM。|Join A to M, the midpoint of BC.','由 B 連到 CA 的中點。|Join B to the midpoint of CA.','由 C 作第三條中線，三線交於 G。|Draw the third median. They meet at G.','比較 AG 和 GM，長度比為 2 比 1。|Compare AG and GM. Their ratio is 2 to 1.'],
 H:['從 A 向直線 BC 作垂線。|Drop a perpendicular from A to line BC.','從 B 向直線 CA 作垂線。|Drop a perpendicular from B to line CA.','從 C 向直線 AB 作垂線。|Drop a perpendicular from C to line AB.',g.kind===2?'延長高線，找出三線的交點 H。|Extend the altitudes to find H outside.':g.kind===1?'兩條直角邊也是高線，H 與 '+rv+' 重合。|Two legs are altitudes. H coincides with '+rv+'.':'三條高線交於三角形內的 H。|The three altitudes meet inside at H.']
 })[k].map(T)
}
function definition(){
 return T(({O:'三邊的垂直平分線相交於外心。外心到三個頂點的距離相等。|The perpendicular bisectors meet at O, equally far from the three vertices.',I:'三條內角平分線相交於內心。內心到三邊的垂直距離相等。|The internal angle bisectors meet at I, equally far from all three sides.',G:'連接頂點和對邊中點，便得到中線。三條中線相交於重心。|Each median joins a vertex to the midpoint of the opposite side. The three medians meet at G.',H:'高線由頂點垂直引向對邊所在的直線。三條高線的交點就是垂心。|Each altitude is perpendicular to the opposite side or its extension. All three meet at H.'})[key])
}
function valueBox(){
 const units=t(' 單位',' units')
 const values={
  O:['OA = OB = OC ≈ '+g.R.toFixed(2),t('外接圓半徑 R','Circumradius R')+' ≈ '+g.R.toFixed(2)+units],
  I:['ID = IE = IF ≈ '+g.r.toFixed(2),t('D、E、F 是切點，r 為內切圓半徑。','D, E and F are the points of tangency.')],
  G:['AG ∶ GM = 2 ∶ 1','AG ≈ '+dist(pts[0],g.G).toFixed(2)+'　 GM ≈ '+dist(g.M[0],g.G).toFixed(2)],
  H:[g.kind===1?'H = '+letters[g.right]:t('高線 ⊥ 對邊所在直線','Altitude ⊥ opposite side'),t('由 A 作高的長度','Altitude from A')+' ≈ '+dist(pts[0],g.F[0]).toFixed(2)+units]
 }[key]
 return `<div class="equation">${values[0]}</div><p>${values[1]}</p>`
}
function summary(){
 if(g.eq===3)return t('等邊三角形的四心重合。拖動一個頂點，觀察它們如何分開。','All four centres coincide in an equilateral triangle. Move a vertex to separate them.')
 if(g.kind===1)return t('外心在斜邊中點，垂心與直角頂點重合。內心和重心仍在內部。','O bisects the hypotenuse and H is the right-angle vertex. I and G remain inside.')
 if(g.kind===2)return t('外心和垂心移到三角形外，內心與重心仍在內部。','O and H lie outside. I and G are still inside.')
 if(g.eq)return t('等腰三角形的四心都在對稱軸上，位置可以不同。','All four lie on the axis of symmetry, possibly at different positions.')
 return t('銳角三角形的四心都在內部。試把三角形拉成鈍角，觀察哪兩個心移到外面。','All four centres lie inside an acute triangle. Make it obtuse. Which two move outside?')
}
function notes(){
 if(compare){
  $('stepNow').hidden=true
  $('note').innerHTML=`<div class="cardHead"><h2>${t('四心位置比較','Compare centres')}</h2><span class="badge">${kind()}</span></div><div class="compareTable">${[...ids].map(k=>button('point:'+k,`<i class="centreSymbol" style="--tone:${col[k]}">${k}</i><span>${name(k)}<small>${short(k)}</small></span>${locationTag(k)}`)).join('')}</div><p class="summary">${summary()}${aux&&g.eq!==3?t(' 虛線連接 O 和 H，並通過 G。',' The dashed line from O to H passes through G.'):''}</p>`
 }else{
  $('note').innerHTML=`<div class="cardHead"><h2>${name(key)} <i>${key}</i></h2>${locationTag(key)}</div><p class="definition">${definition()}</p><div class="values">${valueBox()}</div><div class="stephead"><h3>${t('逐步作圖','Construction')}</h3><span id="counter"></span></div><div class="steps">${steps(key).map((l,i)=>button('step:'+(i+1),`<b>${i+1}</b><span>${l}</span>`)).join('')}</div>`
  progressUI()
 }
 $('actions').innerHTML=(!compare?'<div class="lessonAccess">'+button('listen',t('同步講解','Guided audio'),'play','listenStart')+button('mistakes',t('常見錯誤','Mistakes'),'','wrongBtn')+'</div>':'')+button('quiz',quizOpen?t('繼續挑戰','Resume quiz')+' '+(quizIndex+1)+'/6':t('小挑戰','Quick quiz'),'quiz','primary')+button('related',t('相關試題','Exam bank'),'book','secondary')
}
function progressUI(){
 if(!$('counter'))return
 const n=Math.min(4,Math.max(1,Math.ceil(progress)))
 $('counter').textContent=n+' / 4'
 const caption=$('stepNow')
 caption.hidden=narration.visible||progress>=4&&!playing
 const copy=n+' / 4  ·  '+steps(key)[n-1]
 if(caption.textContent!==copy)caption.textContent=copy
 document.querySelectorAll('.steps button').forEach((b,i)=>{b.className=n===i+1?'now':n>i+1?'done':'';b.setAttribute('aria-current',n===i+1?'step':'false')})
}
function measuresUI(){
 $('measure').innerHTML=`<strong>${kind()}</strong>${measures?'<span class="barline"></span>'+g.angles.map((d,i)=>'<span>∠'+letters[i]+' '+(d.toFixed(1)==='90.0'&&g.right!==i?(d>90?'&gt;90':'&lt;90'):fmt(d,1))+'°</span>').join(''):''}`
}


// Orthographic projection of a rotatable plane. Measurements always use plane coordinates.
function rotate([x,y]){
 const s=Math.sin(yaw),c=Math.cos(yaw)
 return [c*x-s*y,(s*x+c*y)*Math.cos(tilt)]
}
function fit(){
 const bounds=pts.slice()
 if(compare||key==='H')bounds.push(g.H,...g.F)
 if(compare||key==='O')bounds.push(g.O)
 if(!compare&&key==='O'){
  const p=rotate(g.O),ry=g.R*Math.cos(tilt)
  bounds.push(unrotate(add(p,[g.R,ry])),unrotate(sub(p,[g.R,ry])))
 }
 const cloud=bounds.map(rotate),min=axis=>Math.min(...cloud.map(p=>p[axis])),max=axis=>Math.max(...cloud.map(p=>p[axis]))
 const gap=canvasW<460||canvasH<315?30:39
 const k=Math.min((canvasW-2*gap)/(max(0)-min(0)),(canvasH-2*gap)/(max(1)-min(1)))
 return {k,origin:[canvasW/2-(max(0)+min(0))*k/2,canvasH/2-(max(1)+min(1))*k/2]}
}
function unrotate([x,y]){
 const s=Math.sin(yaw),c=Math.cos(yaw),v=y/Math.cos(tilt)
 return [c*x+s*v,-s*x+c*v]
}
const scr=p=>add(view.origin,mul(rotate(p),view.k)),plane=q=>unrotate(mul(sub(q,view.origin),1/view.k))
const str=([x,y])=>x.toFixed(2)+','+y.toFixed(2)
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
function render(keep=false){
 if(!(canvasW>100&&canvasH>90))return
 if(!keep||!view)view=fit()
 const W=canvasW,H=canvasH,small=W<480||H<300,fs=small?17:23
 const gold='#ffdc63',green='#61f5d0',light='#c6e7ff',orange='#ffb260',white='#ffffff'
 const v=pts.map(scr),[A,B,C]=pts,vertexSize=small?6.3:8
 const tracks=[],markers=[],labels=[],nodes=[]
 let art=`<defs><linearGradient id="glass" x1=".2" x2=".8" y1=".1" y2="1"><stop stop-color="#88eeff" stop-opacity=".27"/><stop offset="1" stop-color="#a4c7ff" stop-opacity=".09"/></linearGradient><radialGradient id="sun"><stop stop-color="#ffe366" stop-opacity=".26"/><stop offset="1" stop-color="#ffc94a" stop-opacity=".06"/></radialGradient></defs>`
 const dotMark=(x,c,r,ring=false)=>{const p=scr(x);if(ring)art+=`<circle cx="${p[0]}" cy="${p[1]}" r="${r+5}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-opacity=".7"/>`;art+=`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${c}" stroke="#083589" stroke-width="1.75"/>`;markers.push({p,r})}
 function line(a,b,c,width=2,dash='',opacity=1,part=1,noHit=false){
  if(part<=0||dist(a,b)<1e-7)return
  const x=scr(a),y=scr(lerp(a,b,Math.min(part,1)))
  art+=`<path d="M${str(x)}L${str(y)}" stroke="${c}" fill="none" stroke-width="${width}" stroke-dasharray="${dash||'none'}" stroke-linecap="round" opacity="${opacity}"/>`
  if(!noHit)tracks.push([x,y])
 }
 function circle(centre,r,c,u=1,fill='none',faint=false){
  if(u<=0)return
  const p=scr(centre)
  art+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${r*view.k}" ry="${r*view.k*Math.cos(tilt)}" stroke="${c}" stroke-width="${faint?1.7:small?2.3:3}" pathLength="1" stroke-dasharray="${u<1?u+' 1':faint?'.012 .009':'none'}" fill="${fill}" fill-opacity="${u}" opacity="${faint?.65:1}"/>`
 }
 function right(p,a,b,c='#fff'){
  const scale=Math.min((small?9:13)/view.k,dist(a,p)*.32,dist(b,p)*.32)
  if(scale*view.k<3.5)return
  const u=mul(unit(sub(a,p)),scale),q=mul(unit(sub(b,p)),scale)
  line(add(p,u),add(add(p,u),q),c,1.6)
  line(add(p,q),add(add(p,u),q),c,1.6)
 }
 function ticks(x,y,i){
  const z=lerp(x,y,.5),d=unit(sub(x,y)),n=mul([-d[1],d[0]],(small?4.2:5.2)/view.k)
  for(let j=0;j<=i;j++){const p=add(z,mul(d,(j-i/2)*4/view.k));line(add(p,n),sub(p,n),white,1.8)}
 }
 function arc(p,a,b,r,c,n){
  const start=Math.atan2(a[1]-p[1],a[0]-p[0]),delta=Math.atan2(cross(sub(a,p),sub(b,p)),dot(sub(a,p),sub(b,p)))
  for(let i=0;i<n;i++){
   const radius=(r+i*4)/view.k
   const ps=Array.from({length:19},(_,j)=>{const t=start+delta*j/18;return str(scr(add(p,[radius*Math.cos(t),radius*Math.sin(t)])))})
   art+=`<path d="M${ps.join('L')}" fill="none" stroke="${c}" stroke-width="1.8"/>`
  }
 }
 function textAt(x,name,c,theta,priority=0,size=fs){
  labels.push({p:scr(x),name,c,theta,priority,size})
 }
 function finishLabels(){
  const boxes=[]
  const toLine=(p,a,b)=>{const d=sub(b,a);return dist(p,lerp(a,b,clamp(dot(sub(p,a),d)/(dot(d,d)||1),0,1)))}
  for(const {p,name,c,theta,priority,size} of labels.sort((x,y)=>y.priority-x.priority)){
   const w=size*(name.length===1?1.09:.83*name.length+.26),h=size*1.53
   let best=Infinity,tgt
   for(let d of [size*1.21,size*1.9,size*2.72,size*3.8,size*5])for(let j of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]){
    const a=theta+j*Math.PI/8,x=clamp(p[0]+d*Math.cos(a),w/2+2,W-w/2-2),y=clamp(p[1]+d*Math.sin(a),h/2+1,H-h/2-1)
    let score=dist([x,y],p)*.11+Math.abs(j)*1.9+d*.035
    for(const b of boxes)if(Math.abs(x-b.x)<(b.w+w)/2+4&&Math.abs(y-b.y)<(b.h+h)/2+3)score+=10000
    for(const m of markers)if(Math.abs(x-m.p[0])<w/2+m.r+1&&Math.abs(y-m.p[1])<h/2+m.r+1)score+=700
    for(const lineSeg of tracks)if(toLine([x,y],...lineSeg)<Math.max(h*.38,w*.35))score+=11
    if(score<best){tgt={x,y,w,h};best=score}
   }
   const {x,y}=tgt;boxes.push(tgt)
   if(dist(p,[x,y])>size*1.72){
    const unitV=unit(sub([x,y],p))
    art+=`<path d="M${str(add(p,mul(unitV,7)))}L${str(sub([x,y],mul(unitV,size*.45)))}" stroke="${c}" stroke-width="1.25" opacity=".84"/>`
   }
   art+=`<text x="${x}" y="${y+size*.34}" font-size="${size}" font-family="Georgia,serif" font-weight="bold" font-style="italic" stroke="#0b3691" stroke-width="3.7" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" fill="${c}">${name}</text>`
  }
 }
 if(tilt){
  const [x,y]=g.G
  for(let i=-11;i<=11;i++){
   line([x+i,y-10],[x+i,y+10],light,1,'',.19,1,true)
   line([x-11,y+i],[x+11,y+i],light,1,'',.19,1,true)
  }
 }
 const k4=clamp(progress-3,0,1)
 if(!compare&&key==='O')circle(g.O,g.R,gold,k4)
 art+=`<polygon points="${v.map(str).join(' ')}" fill="url(#glass)" stroke="#effbff" stroke-linejoin="round" stroke-width="${small?2.4:3.1}"/>`
 g.sides.forEach(([p,q])=>tracks.push([scr(p),scr(q)]))
 if(g.right!==-1)right(pts[g.right],...g.sides[g.right])
 if(compare){
  if(aux){
   if(g.eq===3)pts.forEach((p,i)=>line(p,g.M[i],light,1.7,'5 5',.8))
   if(dist(g.O,g.H)>.00001)line(g.O,g.H,light,2,'6 6',.8)
  }
 }else{
  g.sides.forEach(([p,q],i)=>{
   const u=clamp(progress-i,0,1),m=g.M[i],a=pts[i]
   if(u<=0)return
   if(key==='O'){
    if(aux){
     const edge=unit(sub(p,q)),normal=[-edge[1],edge[0]],s=dot(sub(g.O,m),normal),offset=.6
     const x=add(m,mul(normal,Math.min(0,s)-offset)),y=add(m,mul(normal,Math.max(0,s)+offset))
     line(x,y,green,small?1.9:2.4,'6 4',1,u)
     if(u>.8){right(m,p,Math.abs(s)<.65?add(m,normal):g.O);ticks(p,m,i);ticks(q,m,i);dotMark(m,green,3.4)}
    }
    if(measures)line(g.O,a,gold,1.8,'5 4',.97,k4)
   }else if(key==='I'){
    if(aux){
     line(a,g.D[i],green,small?1.9:2.35,'6 4',1,u)
     if(u>.55){
      const r=Math.min(small?21:30,dist(a,g.I)*view.k*.59)
      arc(a,p,g.I,r,green,i+1);arc(a,g.I,q,r,green,i+1)
     }
    }
    if(k4){
     const m=g.T[i]
     if(measures||aux){
      line(g.I,m,gold,small?1.8:2.2,'',.98,k4)
      if(k4>.9){
       right(m,dist(p,m)<dist(q,m)?q:p,g.I)
       dotMark(m,gold,3.8)
       if(measures){
        const outward=sub(scr(m),scr(g.I))
        textAt(m,'DEF'[i],gold,Math.atan2(outward[1],outward[0]),1,fs*.82)
       }
      }
     }
    }
   }else if(key==='G'){
    if(aux||i===0){
     line(a,m,i?green:gold,i?2:3,i?'6 4':'',1,u)
     if(u>.86){
      dotMark(m,i?green:gold,3.7)
      if(aux){ticks(p,m,i);ticks(q,m,i)}
      if(!i){
       const outward=sub(scr(m),scr(g.G))
       textAt(m,'M',gold,Math.atan2(outward[1],outward[0]),1,fs*.9)
       if(k4&&measures){
        const u=lerp(a,g.G,.5);textAt(u,'2',gold,-.25,0,fs*.85)
        textAt(lerp(m,g.G,.5),'1',gold,-.25,0,fs*.85)
       }
      }
     }
    }
   }else if(key==='H'){
    const m=g.F[i]
    if(aux||!i){
     const start=dot(sub(m,p),sub(q,p))<0?p:dot(sub(m,q),sub(p,q))<0?q:null
     if(start)line(start,m,orange,1.9,'5 4',1,u)
     line(a,m,green,2.3,'6 4',1,u)
     if(k4&&g.kind===2){
      const tip=dist(a,g.H)<dist(m,g.H)?a:m
      line(tip,g.H,orange,2.1,'5 4',1,k4)
     }
     if(u>.85){
      if(g.right<0||i===g.right)right(m,dist(m,p)>dist(m,q)?p:q,a)
      if(dist(m,p)>.0001&&dist(m,q)>.0001)dotMark(m,green,3.7)
     }
    }
   }
  })
  if(key==='I')circle(g.I,g.r,gold,k4,'url(#sun)')
 }
 const groups=[]
 if(compare||progress>=(key==='H'&&g.kind===2?3.97:1.98)){
  for(const k of compare?ids:key){
   const e=groups.find(o=>dist(o.p,g[k])<1e-6)
   if(e)e.title+=k
   else groups.push({title:k,p:g[k]})
  }
 }
 for(const e of groups){
  const j=pts.findIndex(a=>dist(e.p,a)<1e-6)
  const c=compare?col[e.title[0]]:gold
  if(j<0){
   const gap=Math.min(...groups.filter(k=>k!==e).map(k=>dist(scr(k.p),scr(e.p))))
   dotMark(e.p,c,Math.min(small?5.3:6.4,Math.max(2.2,gap*.43)),gap>19)
   textAt(e.p,e.title.length===1?e.title:'O=I=G=H',c,-.55,2,e.title.length>1?fs*.79:fs)
  }
 }
 const all=[...$('handles').children]
 v.forEach(([x,y],i)=>{
  const name=letters[i],eq=groups.find(o=>dist(o.p,pts[i])<1e-6)
  all[i].style.left=x+'px';all[i].style.top=y+'px'
  dotMark(pts[i],eq?col.H:white,vertexSize,true)
  const d=sub(v[i],scr(g.G))
  textAt(pts[i],eq?name+'=H':name,eq?col.H:white,Math.atan2(d[1],d[0]),3,eq?fs*.8:fs)
 })
 finishLabels()
 $('plot').innerHTML=art
 $('plot').setAttribute('aria-label',kind()+' ABC · '+Array.from(compare?ids:key,k=>name(k)+' '+k+' '+pos(k)).join(' · '))
}


function message(text){
 clearTimeout(noticeTimer);$('status').textContent=text
 noticeTimer=setTimeout(()=>$('status').textContent='',1900)
}
function resetViews(){tilt=yaw=0;aux=measures=true}
function refresh(){
 menu();notes();measuresUI();render()
}
function stop(){
 playing=false;animId++
}
function complete(){
 stop();progress=4
}
function choose(k){
 complete();compare=false;aux=true;measures=true;key=k
 refresh()
}
function play(){
 if(playing){stop();tools();return}
 compare=false;aux=measures=true
 if(progress>=4)progress=0
 if(reduced){progress=Math.min(4,Math.floor(progress)+1);refresh();return}
 playing=true
 const from=progress,id=++animId,start=performance.now()
 tools();progressUI();render()
 function frame(now){
  if(id!==animId)return
  progress=Math.min(4,from+(now-start)/1480)
  render(true);progressUI()
  if(progress<4)requestAnimationFrame(frame)
  else{stop();tools();progressUI()}
 }
 requestAnimationFrame(frame)
}
function setPoint(i,p,hold){
 const n=pts.slice();n[i]=p
 const next=calc(n)
 if(!allowed(next)||g.z*next.z<=0){
  message(t('請把頂點移回一點，讓三角形保持清晰。','Move back a little to keep the triangle readable.'))
  return
 }
 if(hold){
  const pixel=scr(p)
  if(pixel[0]<12||pixel[0]>canvasW-12||pixel[1]<12||pixel[1]>canvasH-12)return
 }
 g=next;pts=n;preset=-1
 document.querySelectorAll('#presets button.chosen').forEach(x=>{x.classList.remove('chosen');x.setAttribute('aria-pressed','false')})
 notes();measuresUI();render(hold)
}
const plot=$('drawing')
function local(e){
 const b=plot.getBoundingClientRect()
 return [e.clientX-b.left,e.clientY-b.top]
}
plot.addEventListener('pointerdown',e=>{
 if(drag||e.button!==0)return
 const target=e.target.closest('button[data-vertex]')
 if(!target&&!tilt)return
 e.preventDefault()
 closeTalk()
 const p=local(e),v=target?+target.dataset.vertex:-1
 complete();tools();progressUI()
 drag={id:e.pointerId,v,p,offset:v>=0?sub(pts[v],plane(p)):null,yaw,tilt}
 plot.setPointerCapture(e.pointerId)
})
plot.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const p=local(e)
 if(drag.v<0){
  yaw=drag.yaw+(p[0]-drag.p[0])*.009;tilt=clamp(drag.tilt-(p[1]-drag.p[1])*.007,.1,1.14);render()
 }else setPoint(drag.v,add(plane(p),drag.offset),true)
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])plot.addEventListener(type,e=>{
 if(!drag||drag.id!==e.pointerId)return
 drag=null;render()
})
$('handles').addEventListener('keydown',e=>{
 const dir=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]})[e.key]
 if(!dir)return
 const i=+e.target.dataset.vertex
 e.preventDefault();closeTalk();complete();tools()
 setPoint(i,add(pts[i],unrotate(mul(dir,e.shiftKey?.5:.1))),false)
})
function modal(title,copy){
 const pop=$('popup')
 pop.innerHTML=`<div class="pophead"><h2 id="popTitle">${title}</h2>${button('close','','close','',t('關閉','Close'))}</div>`+copy
 pop.setAttribute('aria-labelledby','popTitle')
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
const filters=['all','circ','in','mixed','ortho']
function questions(group='all'){
 const names=t(['全部','外心','內心','綜合','垂心'],['All','Circumcentre','Incentre','Mixed','Orthocentre'])
 const items=BANK.filter(x=>x.cat===1&&(group==='all'||group===x.topic))
 modal(t('三角形的心','Triangle centres')+' · '+items.length,`<p class="hint">${t('按課題選擇試題，進入逐步教學。','Choose a question to open a guided lesson.')}</p><div class="toolbar">${filters.map((k,i)=>toggle('filter:'+k,names[i],group===k)).join('')}</div>`+items.map(x=>`<a class="listline" href="classroom.html?lang=${lang()}&amp;q=${x.key}"><div>${english?x.en:x.zh}<small>${x.key.slice(0,4)}　${t('卷'+(x.paper===1?'一':'二'),'Paper '+x.paper)}　Q${x.key.slice(5)}</small></div>${ic('open')}</a>`).join(''))
}
let quizIndex=0,quizAnswer=null,quizOpen=false
function quizData(){
 return [
 ['哪一個心到三個頂點的距離都相等？|Which centre is equidistant from the vertices?',0,'垂直平分線上的點到線段兩端等距，所以 OA = OB = OC。|Every point on a perpendicular bisector is equidistant from the endpoints. Thus OA = OB = OC.'],
 ['哪一個心到三邊的垂直距離相等？|Which centre is equally far from all three sides?',1,'角平分線上的點到角的兩邊等距。這個距離就是內切圓半徑。|The angle bisectors meet at I. Its distance from each side is the inradius.'],
 ['M 是 BC 的中點。哪一個心把 AM 從 A 起按 2 比 1 分割？|M bisects BC. Which centre divides AM in the ratio 2 to 1 from A?',2,'重心在每條中線上，AG 是 GM 的兩倍。|The centroid lies on every median. AG is twice GM.'],
 ['若 ∠A = 90°，哪一個心會與 A 重合？|If ∠A = 90°, which centre coincides with A?',3,'AB 和 AC 互相垂直，兩條高線在 A 相交。|AB and AC are perpendicular. Two altitudes meet at A.'],
 ['鈍角三角形中，哪兩個心都在三角形外？|Which two centres lie outside an obtuse triangle?',2,'外心在最長邊的另一側，垂心在鈍角頂點外。內心和重心始終在內部。|O and H lie outside. I and G stay inside.',['I + G','O + I','O + H','G + H']],
 ['若三角形的四心重合，它是哪一種三角形？|All four centres coincide. What must the triangle be?',1,'等邊三角形的高線、中線、內角平分線和垂直平分線重合。|In an equilateral triangle, each median is also an altitude and an angle and perpendicular bisector.',t(['直角','等邊','鈍角','只有兩邊等長'],['Right','Equilateral','Obtuse','Only two equal sides'])]]
}
function quiz(){
 const [q,answer,reason,opts]=quizData()[quizIndex]
 modal(t('小挑戰','Quick quiz')+'　'+(quizIndex+1)+' / 6',`<h3>${T(q)}</h3><div class="quizbuttons" style="margin-top:16px">${(opts||Array.from(ids,k=>k+'　'+name(k))).map((s,i)=>button('ans:'+i,'ABCD'[i]+'.　'+s)).join('')}</div><div id="quizNote" aria-live="polite"></div><div id="qfooter" class="toolbar"></div>`)
}
function respond(ans){
 quizAnswer=ans
 const [,right,reason]=quizData()[quizIndex],ok=ans===right
 document.querySelectorAll('.quizbuttons button').forEach((b,i)=>b.className=i===ans?(ok?'yes':'no'):'')
 $('quizNote').textContent=ok?t('答對了！','Correct. ')+T(reason):t('再試一次。','Try again. ')+T(['留意「頂點」與「邊」的分別。|Distinguish the vertices from the sides.','哪一個圓與三邊都相切？|Which circle touches all three sides?','想想三條中線的交點。|Think of where the medians meet.','畫出兩條直角邊，看看它們是否高線。|Check whether the two legs are altitudes.','內心和重心都不能在外面。|I and G cannot be outside.','想想三條對稱軸相交於同一點的情況。|Think of a triangle with three axes of symmetry.'][quizIndex])
 $('qfooter').innerHTML=button('showQuiz',t('在圖上驗證','Show on diagram'),'eye')+(ok?button('nextQuiz',quizIndex===5?t('完成','Finish'):t('下一題','Next'),'next','chosen'):'')
}
function full(){
 $('board').classList.toggle('full');tools()
}
document.addEventListener('keydown',e=>{if(!document.querySelector('dialog[open]')&&e.key==='Escape'&&!$('popup').open&&$('board').classList.contains('full'))full()})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 const [cmd,arg]=b.dataset.act.split(':')
 if(cmd==='listen'){
  if(!narration.visible){
   const start=progress===4?0:Math.max(0,Math.ceil(progress)-1)
   stop();narration.set(key,start,trackLang);narration.jump(start,true)
  }else narration.play()
  if($('drawing').getBoundingClientRect().bottom<165)$('board').scrollIntoView({block:'start'})
  return
 }
 if(cmd==='mistakes'){narration.pause();if(playing){complete();progressUI();render()}tools();Mistakes.open(t,key);return}
 if(cmd==='step'&&narration.visible){narration.jump(+arg-1,true);return}
 if(['questions','related','quiz','filter'].includes(cmd))narration.pause()
 if(['play','point','language','lines','measures','compare','single','shape','reset','showQuiz'].includes(cmd))closeTalk()
 if(cmd==='play'){play();return}
 if(cmd==='close'){$('popup').close();return}
 if(cmd==='full'){full();return}
 if(cmd==='step'){
  stop();aux=true;measures=true;progress=+arg;tools();progressUI();render();return
 }
 if(['questions','related','quiz','filter'].includes(cmd)&&playing){stop();tools()}
 if(cmd==='questions'||cmd==='filter'){questions(arg);return}
 if(cmd==='related'){questions(compare?'all':({O:'circ',I:'in',H:'ortho',G:'mixed'})[key]);return}
 if(cmd==='quiz'){quizOpen=true;quiz();if(quizAnswer!==null)respond(quizAnswer);notes();return}
 if(cmd==='ans'){respond(+arg);return}
 if(cmd==='nextQuiz'){
  quizAnswer=null
  if(++quizIndex<6)quiz()
  else{quizIndex=0;quizOpen=false;$('popup').close()}
  notes();return
 }
 if(cmd==='showQuiz'){
  $('popup').close();complete();resetViews();preset=[0,0,0,1,2,4][quizIndex];pts=presets[preset].map(p=>p.slice());g=calc(pts)
  compare=quizIndex>=4;if(!compare)key=ids[quizIndex];refresh();$('board').scrollIntoView({block:'nearest'});return
 }
 if(cmd==='point'){choose(arg);return}
 if(cmd==='language'){english=!english;trackLang=lang();refresh();return}
 if(cmd==='lines'){aux=!aux;tools();if(compare)notes();render();return}
 if(cmd==='measures'){measures=!measures;tools();render();return}
 if(cmd==='flat'||cmd==='tilt'){tilt=cmd==='tilt'?.76:0;yaw=tilt?-.2:0;menu();render();return}
 complete()
 if(cmd==='compare')compare=!compare
 if(cmd==='single')compare=false
 if(cmd==='shape'||cmd==='reset'){
  if(cmd==='reset')resetViews()
  preset=cmd==='reset'?0:+arg;pts=presets[preset].map(p=>p.slice());g=calc(pts)
 }
 refresh()
})
const resize=new ResizeObserver(()=>{
 canvasW=plot.clientWidth;canvasH=plot.clientHeight
 $('plot').setAttribute('viewBox','0 0 '+canvasW+' '+canvasH)
 render()
})
refresh();resize.observe(plot)
})()

