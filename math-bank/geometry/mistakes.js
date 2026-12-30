const Mistakes=(()=>{
 // Two drawings use the same coordinates. Only the student's construction changes.
 const ink='#2c528d',red='#bc3143',green='#007654'
 function diagram(id,ok){
  const color=ok?green:red
  let svg=''
  const ln=(a,b,c=ink,w=2,d='')=>svg+=`<path d="M${a}L${b}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${d||'none'}"/>`
  const dot=(p,c=ink,r=3)=>svg+=`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${c}"/>`
  const text=(p,s,c=ink,size=15)=>svg+=`<text x="${p[0]}" y="${p[1]}" fill="${c}" text-anchor="middle" font-size="${size}" font-family="Georgia,serif" font-weight="bold" paint-order="stroke" stroke="white" stroke-width="2">${s}</text>`
  const tri=([a,b,c])=>{svg+=`<polygon points="${a} ${b} ${c}" fill="#eef4ff" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`}
  const path=(str)=>svg+=`<path d="${str}" fill="none" stroke="${color}" stroke-width="3"/>`
  if(id===0||id===2){
   const Q=[38,75],R=[136,75-98/Math.sqrt(3)],S=[136,75+98/Math.sqrt(3)],M=[136,75],O=[38+196/3,75],D=[87,75]
   tri([Q,R,S]);ln(Q,M,ink,1.5,'4 3')
   const pos=ok?O:id===0?R:D
   ln(Q,pos,color,4);dot(pos,color,4)
   text([24,81],'Q');text([149,21],'R');text([149,137],'S');text([151,80],'M')
   dot(O,ok?color:ink);text([O[0],65],'O')
   if(!ok&&id===2)text([88,94],'½',color)
  }else if(typeof id==='number'){
   const P=[57,22],O=[57,127],Q=[57+105/Math.sqrt(2),127]
   tri([P,O,Q]);ln([57,117],[67,117]);ln([67,117],[67,127])
   text([46,18],'P');text([42,139],'O');text([143,138],'Q')
   if(!ok&&id===1){
    ln(P,O,color,3.4);ln(P,Q,color,3.4);path('M57 49A27 27 0 0 0 72.59 44.05');text([71,66],'θ',color)
   }else{
    ln(Q,P,color,3.4);ln(Q,O,color,3.4);path('M106.25 127A25 25 0 0 1 116.81 106.59')
    text([96,113],'θ',color)
    if(id===3){text([114,64],'a');text([90,144],'a/√3',color,14)}
    if(id===4)text([92,144],ok?'1/√3':'0.6',color,14)
   }
  }else{
   const v=id==='H'?[[68,63],[21,110],[160,110]]:[[66,13],[27,112],[154,112]]
   const g=Geometry.calc(v),[A,B,C]=v
   tri(v)
   if(id==='I'||id==='O'){
    const K=(id==='O')===ok?'O':'I'
    const P=g[K]
    svg+=`<circle cx="${P[0]}" cy="${P[1]}" r="${K==='O'?g.R:g.r}" stroke="${color}" stroke-width="2.6" fill="none"/>`
    ;(K==='O'?v:g.T).forEach(p=>{ln(P,p,color,1.8,'4 3');dot(p,color,2.8)})
    dot(P,color,4);text([P[0]+10,P[1]-6],K,color)
   }else if(id==='G'){
    const m=g.M[0],pt=ok?g.G:Geometry.lerp(A,m,.5)
    ln(A,m,color,3.5);dot(pt,color,4);text([pt[0]+13,pt[1]+2],ok?'G':'?',color)
    text([m[0],130],'M');text([67,53],ok?'2':'1',color);text([72,106],'1',color)
   }else{
    const h=ok?g.H:g.G
    if(ok){g.F.forEach((f,i)=>{ln(v[i],h,color,2.5);ln(h,f,color,2,'4 3');if(i)ln(A,f,ink,1.7,'3 3')})}
    else v.forEach((p,i)=>ln(p,g.M[i],color,2))
    dot(h,color,4);text([h[0]+13,h[1]+3],ok?'H':'G',color)
   }
   text([A[0]-12,A[1]+1],'A');text([B[0]-10,B[1]+9],'B');text([C[0]+10,C[1]+9],'C')
  }
  return `<svg viewBox="0 0 185 154" aria-hidden="true">${svg}</svg>`
 }
 const records={
  0:['投影的端點|Projection endpoints','PQ → QR','PQ → QO','R 是底面的頂點，卻不是 P 的垂足。Q 留在底面，P 投影至 O，所以投影連接 Q 和 O。|R is on the base, but P projects to O. Q stays where it is. Join Q to O.','P 在底面的正投影是哪一點？|Which point is directly below P?',['R','O','M'],1,'PO 垂直於整個底面。|PO is perpendicular to the base.'],
  1:['角的頂點|Vertex of the angle','∠QPO ≈ 35°','∠PQO ≈ 55°','在 P 量度的是斜線與垂線的夾角。線面角由 PQ 和它的投影 QO 夾成，頂點是 Q。兩個角互餘。|At P you measure the angle with the normal. PQ meets its projection QO at Q. The two acute angles add to 90°.','哪個角是所求的線面角？|Which is the line–plane angle?',['∠PQO','∠QPO','∠POQ'],0,'角的中間字母是頂點。|The middle letter gives the vertex.'],
  2:['重心分割中線|Dividing a median','QO = ½ QM','QO = ⅔ QM','M 平分 RS，O 卻以 2 比 1 分割中線 QM。由頂點 Q 開始量度的部分較長。|M bisects RS. The centroid O divides QM in the ratio 2 to 1, with the longer part next to Q.','若 QM = 12，QO 是多少？|If QM = 12, find QO.',['4','6','8'],2,'三份中取兩份。|Take two of the three equal parts.'],
  3:['選擇三角比|Choosing a ratio','sin θ = QO / PQ','cos θ = QO / PQ','相對於 Q 點的角，QO 是鄰邊，PQ 是斜邊。正弦所用的對邊是 PO。|Relative to the angle at Q, QO is adjacent and PQ is the hypotenuse. Sine would use PO as the opposite side.','PO / PQ 等於甚麼？|Which ratio equals PO / PQ?',['cos θ','tan θ','sin θ'],2,'想一想對邊和斜邊。|Use opposite over hypotenuse.'],
  4:['過早取近似值|Early rounding','cos⁻¹(0.6) ≈ 53°','cos⁻¹(1/√3) ≈ 55°','設稜長為 1。過早把 QO 取為 0.6，會令角度相差約 1.6°。在度數模式直接輸入準確值，最後才取最接近的度。|Set the edge to 1. Rounding QO to 0.6 changes the angle by about 1.6°. Enter the exact value in degree mode and round at the end.','按反餘弦前應保留哪個數？|What should go into inverse cosine?',['0.6','1/√3','0.58'],1,'保留根號，不要先取小數。|Keep the radical until the final calculation.'],
  O:['外心到哪裏等距？|What is equidistant from O?','內切圓|Incircle','外接圓|Circumcircle','內切圓與三邊相切。外接圓要經過三個頂點，所以外心在三邊的垂直平分線上。|The incircle touches the sides. The circumcircle passes through all three vertices, so O lies on the perpendicular bisectors.','外心的性質是甚麼？|Which is true of the circumcentre?',['OA = OB = OC','AG = 2GM'],0,'比較三條半徑。|Compare the three radii.'],
  I:['內心到哪裏等距？|Distances from I','外接圓|Circumcircle','內切圓|Incircle','連接三個頂點得到的是外接圓。內切圓的半徑是內心到各邊的垂直距離。|A circle through all vertices is the circumcircle. An inradius meets a side at right angles.','哪種線相交於內心？|Which lines meet at I?',['中線|Medians','內角平分線|Angle bisectors'],1,'角平分線上的點到角的兩邊等距。|A point on the angle bisector is equidistant from the two sides.'],
  G:['重心是中點嗎？|Is G a midpoint?','AG = GM','AG = 2GM','M 是 BC 的中點。重心 G 把中線分成 2 比 1，較長的一段靠近頂點 A。|M is the midpoint of BC. G divides the median in the ratio 2 to 1. The longer part is next to A.','若 AM = 15，GM 是多少？|If AM = 15, find GM.',['10','7.5','5'],2,'GM 佔整條中線的三分之一。|GM is one third of the whole median.'],
  H:['垂心一定在內部嗎？|Is H always inside?','中線交於 G|Medians meet at G','高線交於 H|Altitudes meet at H','圖中是鈍角三角形。把頂點連到對邊中點只會得到重心。要找垂心，先把對邊延長，再作高線並延長至相交。|In this obtuse triangle, joining vertices to midpoints gives G. Extend the sides when necessary and draw the altitudes. Their extensions meet outside at H.','若 ∠A = 90°，H 在哪裏？|If angle A is 90°, where is H?',['BC 中點|Midpoint of BC','A','G'],1,'兩條直角邊也是高線。|Both legs are altitudes.']
 }
 function open(t,group,first=0){
  const modal=document.createElement('dialog')
  modal.className='misDialog';modal.setAttribute('aria-labelledby','misTitle');document.body.append(modal)
  const tx=s=>s.includes('|')?t(...s.split('|')):s
  const ids=group==='q'?[0,1,2,3,4]:['O','I','G','H']
  const names=group==='q'?t(['投影','夾角','中線','三角比','取近似值'],['Projection','Angle','Median','Ratio','Rounding']):t(['外心','內心','重心','垂心'],['O','I','G','H'])
  function show(id){
   const [title,bad,good,why,q,options,correct,hint]=records[id]
   modal.innerHTML=`<div class="misHead"><b>${iconText(t)}</b><button data-m="close" aria-label="${t('關閉','Close')}">${Tutor.icon('x')}</button></div>
    <nav>${ids.map((k,i)=>`<button data-m="${i}" aria-pressed="${id===k}">${names[i]}</button>`).join('')}</nav>
    <h2 id="misTitle">${tx(title)}</h2>
    <div class="pairs">${[false,true].map(ok=>`<figure class="${ok?'yes':'no'}"><b>${ok?t('✓ 正確做法','✓ Correct'):t('✕ 常見誤解','✕ Mistake')}</b>${diagram(id,ok)}<figcaption>${tx(ok?good:bad)}</figcaption></figure>`).join('')}</div>
    <p>${tx(why)}</p><section><b>${t('再試一次','Try again')}</b><h3>${tx(q)}</h3><div>${options.map((op,i)=>`<button data-opt="${i}">${tx(op)}</button>`).join('')}</div><output aria-live="polite"></output></section>`
   modal.scrollTop=0
   modal.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.m==='close'){modal.close();return}
    if(b.dataset.m!==undefined){show(ids[+b.dataset.m]);return}
    const ok=+b.dataset.opt===correct
    modal.querySelectorAll('[data-opt]').forEach(x=>x.className=x===b?(ok?'yes':'no'):'')
    const out=modal.querySelector('output')
    out.textContent=(ok?t('答對了！','Correct. '):t('再想一想。','Try again. '))+tx(hint)
   }
  }
  function iconText(t){return Tutor.icon('warn')+t('常見錯誤','Common mistakes')}
  show(group==='q'?first:group)
  modal.addEventListener('close',()=>modal.remove(),{once:true})
  modal.showModal()
 }
 return {open}
})()
