import {Vector3 as V, Quaternion, Euler, OrthographicCamera,PerspectiveCamera} from './three.js'
const $=s=>document.getElementById(s),qkey='2025-40',base='https://davidkamfu-star.github.io/ch6/math-bank/',args=new URLSearchParams(location.search)
const symbols={
 book:'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',board:'M3 3h18v14H3zM12 17v4M8 21h8M7 12l3-4 3 2 4-4',globe:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M2 12h20M12 2q-9 10 0 20Q21 12 12 2',bookmark:'M5 3h14v18l-7-5-7 5Z',play:'M6 3v18l15-9Z',pause:'M7 4h3v16H7zM15 4h3v16h-3z',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',reset:'M3 5v6h6M3 11a9 9 0 1 1 1 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',hand:'M5 12V6a1.6 1.6 0 0 1 3.2 0v4-6a1.6 1.6 0 0 1 3.2 0v6-7a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7l1-2a1.7 1.7 0 0 1 3.1 1.5L18 20q-1 2-5 2H9q-2 0-4-3l-3-6q-1-3 2-2l2 3',
 tri:'M12 3 2 20h20zM12 4v16M12 16h4v4',cube:'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5m-9 5v10',voice:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6',headset:'M3 14v-2a9 9 0 1 1 18 0v2M3 13h5v7H5q-2 0-2-2zM21 13h-5v7h3q2 0 2-2z',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',clear:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',undo:'M3 10h12q6 0 6 5t-6 5H9M9 4l-6 6 6 6',laser:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v2m10 8h-2m-8 10v-2M2 12h2',eraser:'M2 14 13 3l8 8-10 10H9zM6 10l8 8M9 21h13',mark:'M4 16l4 4 3-3 2 1 9-9-7-7-9 9 1 2zM2 22h14',close:'M5 5l14 14M5 19 19 5',eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',hide:'M2 2l20 20M10 5q6-2 12 7l-3 4M5 8l-3 4q5 9 14 6',spin:'M3 12a9 5 0 1 0 4-4M3 5v6h6M12 3v18',check:'M4 12l5 5L20 6',note:'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',tune:'M2 7h6m4 0h10M2 17h11m4 0h5M8 4h4v6H8zM13 14h4v6h-4z',prev:'M5 5v14M19 5 8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',tag:'M3 5h18M6 5V3m12 2V3M5 9h14v12H5zM8 13h8m-8 4h5'}
function ic(name){return name?`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path class="fill" d="${symbols[name]}" ${['play','pause','prev','next'].includes(name)?'fill="currentColor"':''}/></svg>`:''}
const btn=(action,name='',icon='',cls='',title='',extra='')=>`<button type="button" data-act="${action}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${extra}>${ic(icon)}${name}</button>`
const pick=(id,label,opts,val)=>`<select aria-label="${label}" id="${id}">${opts.map(([v,l])=>`<option value="${v}" ${v==val?'selected':''}>${l}</option>`).join('')}</select>`
let saved={},key='geometry.lab.preview.2025-40.v1',volatile=false
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{volatile=true}
let prefs={step:0,stars:[],answers:[],practice:[],hints:0,speed:1,lang:'zh',...saved}
function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{volatile=true}}
let en=(args.get('lang')||prefs.lang)==='en',t=(z,e)=>en?e:z,lang=()=>t('zh','en')
let mode=args.get('build')==='1'?'build':'guide',step=0,quiz=0,answer='',result=false,hints=0,teacher=false,conceal=false,expanded=false,inkTool='',active='',moving=false,labels=true,spin=false,showPlane=true
let angle=.26,tilt=.45,zoom=1,extract=0,edge=3,opacity=.61,view='std',persp=false,autoTime,notifyTime,selectionTimer
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const toast=s=>{clearTimeout(notifyTime);$('notice').textContent=s;notifyTime=setTimeout(()=>$('notice').textContent='',2400)}
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b)),PI=Math.PI,lerp=(a,b,k)=>a+(b-a)*k
const dot=(a,b)=>a.x*b.x+a.y*b.y
const gold='#ffda58',mint='#5dffcc',orange='#ff9f49',ice='#d5f5ff',rose='#ff8b8f',violet='#cab7ff'
let scene=$('scene'),W,H,points={},hits=[],lastTarget='',activity=0
const v=(x=0,y=0,z=0)=>new V(x,y,z),a=Math.sqrt(1/3),b=Math.sqrt(2/3)
const world={P:v(0,b),Q:v(a),R:v(-a/2,0,-.5),S:v(-a/2,0,.5),O:v(),M:v(-a/2)}
const faces=['QRS','PRS','PQR','PQS'],edges=['RS','QR','QS','PR','PS','PQ']
const seg=(x,y)=>x.clone().sub(y)
function cartesian(rx,ry){return new Quaternion().setFromEuler(new Euler(ry,rx,0,'XYZ'))}
const defs=`<defs>
<radialGradient id="aura"><stop stop-color="#69dffc" stop-opacity=".6"/><stop offset="1" stop-color="#628aff" stop-opacity="0"/></radialGradient>
<linearGradient id="side0" x1=".05" y1=".22" x2=".9" y2=".7"><stop stop-color="#816eff"/><stop offset=".65" stop-color="#c3acff"/><stop offset="1" stop-color="#8a59ff"/></linearGradient>
<linearGradient id="side1" x2=".4" y2=".8"><stop stop-color="#c0fcff"/><stop offset=".65" stop-color="#1fc3ff"/><stop offset="1" stop-color="#4288ff"/></linearGradient>
<linearGradient id="side2" x2=".83" y2=".62"><stop stop-color="#9de9ff"/><stop offset="1" stop-color="#2847dc"/></linearGradient>
<linearGradient id="side3" x2="1" y2=".7"><stop stop-color="#c6f9ff"/><stop offset="1" stop-color="#4fdfff" stop-opacity=".45"/></linearGradient>
<linearGradient id="slice" x2=".8" y2="1"><stop stop-color="#fff39a" stop-opacity=".56"/><stop offset="1" stop-color="#ffcb32" stop-opacity=".12"/></linearGradient>
<radialGradient id="bead" cx=".3" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".54" stop-color="#effdff"/><stop offset="1" stop-color="#61baff"/></radialGradient>
</defs>`
const xy=p=>p.x.toFixed(2)+','+p.y.toFixed(2),list=(k,map)=>k.split('').map(x=>xy(map[x])).join(' ')
function line(i,j,c,w=2,d='',alpha=1){
 return `<path d="M${xy(i)} L${xy(j)}" stroke="${c}" stroke-linecap="round" stroke-width="${w}" opacity="${alpha}" ${d?'stroke-dasharray="'+d+'"':''}/>`
}

// Interactive construction: jumping to a later step never earns a check mark.
const buildTargets=['QRS','PO','QO','PQO','Q','cos']
const work={index:0,choices:Array(6).fill(''),tips:Array(6).fill(0),drag:null,spots:{},anim:0,play:false,time:0,direction:1,compare:'pair',pulse:0}
Object.assign(symbols,{bulb:'M9 18v-2c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7v2zM10 21h4M12 17v-5m-2-2 2 2 2-2',check2:'M4 12l5 5 11-11',cross:'M5 5l14 14M19 5 5 19',back:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7'})
const isBuild=()=>mode==='build',isFilm=()=>isBuild()&&work.index===5
const picked=(n=work.index)=>work.choices[n],hintNo=()=>work.tips[work.index]
const passed=(n=work.index)=>n===5?picked(n)==='cos':picked(n).length===buildTargets[n].length&&[...buildTargets[n]].every(k=>picked(n).includes(k))
const missed=()=>!passed()&&picked().length===buildTargets[work.index].length
const keysNow=()=>work.index===0?'PQRS':work.index===4?'PQO':'PQRSO'
function activities(){
 return [
 ['底面|Base','找出題目指定的平面|Identify the given plane','點選組成底面的三個頂點。試轉動正四面體，看看哪個面包含這三點。|Tap the three vertices of the named base. Rotate the solid to see which face contains all three.','底面是 △QRS。Q 在底面上，P 在底面外。|The base is QRS. Q lies on it and P is above it.',
 '三個不共線的點可以確定一個平面。先看題目中的三角形名稱。|Three non-collinear points determine a plane. Read the triangle name.','從斜線與底面共用的端點 Q 開始。|Start at Q, the endpoint on the plane.','沿 QR、RS、SQ 圍成三角形。|Trace QR, RS and SQ back to the start.','選 Q、R、S。底面三邊均等於稜長 a。|Select Q, R and S. Each base edge has length a.'],
 ['垂線|Normal','從 P 向底面作垂線|Drop a perpendicular','O 是等邊底面的中心。從 P 拖到垂足，或依次點選兩個端點。|O is the centre of the equilateral base. Drag from P to the foot, or tap both endpoints.','PO ⊥ 平面 QRS。P 的正投影就是垂足 O。|PO is normal to QRS. The projection of P is O.',
 '點到平面的最短距離是垂直距離。|The shortest path from a point to a plane is perpendicular.','由 P 出發，垂足到 Q、R、S 的距離相等。|Start at P. The foot is equally far from Q, R and S.','把 P 連到底面中心 O，觀察直角記號。|Join P to centre O. Look for the right-angle mark.','選 P、O。由 PO ⊥ 平面 QRS，可得 ∠POQ = 90°。|Choose P and O. PO is normal to QRS, so ∠POQ = 90°.'],
 ['投影|Project','畫出 PQ 在底面的投影|Project PQ onto the base','把 PQ 兩個端點的投影連起來。可以直接在圖上拉線。|Join the projections of both endpoints of PQ. Drag between the two points.','P 投影到 O，Q 留在原位。因此 PQ 的投影是 QO。|P projects to O and Q stays in place. PQ projects onto QO.',
 '先找兩個端點各自投影到哪裏，再把它們連起來。|Project each endpoint separately, then join the projected points.','Q 已在底面上，另一端要沿垂線向下找。|Q lies on the plane. Follow the perpendicular from the other end.','沿 PO 把 P 投影到 O，再連接 Q 和 O。|Project P down PO to O, then join Q to O.','選 Q、O。若稜長為 a，則 QO² = a² − PO²。|Choose Q and O. For edge length a, QO² = a² − PO².'],
 ['三角形|Triangle','找出解題用的直角三角形|Find the right triangle','點選三個頂點，使三角形同時包含斜線、垂線和投影。|Tap three vertices to include the sloping edge, the perpendicular and the projection.','△PQO 在 O 處有直角，PQ 是斜邊。|△PQO has a right angle at O. PQ is the hypotenuse.',
 '先確定斜線與投影，再找出閉合三角形的第三邊。|Find the edge and its projection. Which side closes the triangle?','找出斜線的兩端及底面上的垂足。|Find both endpoints of the sloping edge and the foot on the base.','沿 PQ、QO、OP 走一圈，把截面圈出來。|Trace PQ, QO and OP to outline the slice.','選 P、Q、O。由畢氏定理可得 PQ² = PO² + QO²。|Choose P, Q and O. Pythagoras gives PQ² = PO² + QO².'],
 ['夾角|Angle','所求的角在哪一點？|Where is the required angle?','在 △PQO 中，點選斜線與投影相交的頂點。|Tap the vertex where the sloping edge meets its projection in △PQO.','交點是 Q。∠PQO 是線面角，∠QPO 則是它的餘角。|They meet at Q. ∠PQO is the line–plane angle. ∠QPO is its complement.',
 '線面角是斜線與它在平面上的正投影所成的銳角。|Look for the acute angle between the edge and its projection.','觀察金色斜線和綠色投影的共同端點。|Find the common endpoint of the gold edge and the green projection.','由 Q 分別向 P 和 O 畫兩條射線。|Trace two rays from Q towards P and O.','選 Q。θ = ∠PQO，而 cos θ = QO / PQ。|Choose Q. θ = ∠PQO and cos θ = QO / PQ.'],
 ['計算|Solve','從立體圖抽出 △PQO|Extract △PQO','設稜長為 a。已知 QO 是鄰邊、PQ 是斜邊，哪個三角比等於 QO / PQ？|Let each edge be a. QO is adjacent and PQ is the hypotenuse. Which ratio equals QO / PQ?','用餘弦。稜長 a 約去後，用度數模式求反餘弦。|Use cosine. The edge length cancels. Take the inverse cosine in degree mode.',
 '以 Q 為頂點，找出對邊、鄰邊和斜邊。|With Q as vertex, identify the opposite, adjacent and hypotenuse.','QO 貼着 θ，PQ 對着直角。|QO is adjacent to θ. PQ lies opposite the right angle.','設 M 是 RS 的中點。重心 O 把中線 QM 按 2 比 1 分割。|Let M be the midpoint of RS. The centroid O divides median QM in the ratio 2 to 1.','QM = √3 a / 2，QO = ⅔ QM = a / √3。鄰邊除以斜邊，選 cos θ。|QM = √3 a / 2 and QO = ⅔ QM = a / √3. Adjacent over hypotenuse gives cos θ.']
 ].map(row=>row.map(l=>l.split('|')[+en]))
}
function correction(){
 const p=picked()
 if(work.index===0)return t('這個面包含頂點 P，指定的底面不經過 P。','That face contains P. The named base excludes P.')
 if(work.index===1)return p.includes('P')?t('這是斜稜，跟底面不成直角。試找底面內的垂足。','This edge slopes. Find the foot inside the base.'):t('垂線要由底面外的 P 出發。','Start at P, outside the base.')
 if(work.index===2)return p.includes('P')?t('P 不在底面，投影的兩端都要落在底面上。','P is off the plane. Both projected endpoints must lie on the base.'):!p.includes('Q')?t('Q 已在底面上，投影後仍然是 Q。','Q lies on the base. Its projection stays at Q.'):t('這是底面的稜。沿 PO 找 P 的投影。','This is a base edge. Follow PO to find the projection of P.')
 if(work.index===3)return !p.includes('O')?t('少了垂足 O，三角形沒有包含垂線。','The foot O is missing, so the triangle leaves out the perpendicular.'):t('要包含斜線 PQ，請保留它的兩個端點。','Include both endpoints of PQ.')
 if(work.index===4)return p==='P'?t('∠QPO 是斜線與垂線的夾角，與所求角互餘。','∠QPO measures the angle to the normal. It complements the angle you need.'):t('O 處是直角。斜線與它的投影相交在哪裏？','The angle at O is 90°. Where does PQ meet its projection?')
 return p==='sin'?t('sin θ = PO / PQ。PO 是對邊，這次用的是鄰邊 QO。','sin θ = PO / PQ uses the opposite side. QO is adjacent.'):t('tan θ = PO / QO。正切的分母是鄰邊，這裏的分母是斜邊。','tan θ = PO / QO divides by the adjacent side. Here PQ is the hypotenuse.')
}
function constructionPanel(){
 const n=work.index,rows=activities(),[,title,ask,praise,...tips]=rows[n],level=hintNo()
 const good=passed(),bad=missed()
 const progress=rows.map(([label],i)=>btn('stage:'+i,`<span>${passed(i)?ic('check2'):i+1}</span><small>${label}</small>`,'',i===n?'now':passed(i)?'solved':'',t('第','Step ')+(i+1)+t('步 ',' ')+label,i===n?'aria-current="step"':'')).join('')
 const choose=isFilm()?['sin','cos','tan'].map(k=>btn('node:'+k,k+' θ','','ratioBtn '+(picked()===k?good?'hit':'miss':''),'','aria-pressed="'+(picked()===k)+'"')).join(''):[...keysNow()].map(k=>btn('node:'+k,k,'','vertex '+(picked().includes(k)?bad?'miss':good?'hit':'selected':''),t('點 ','Point ')+k,'aria-pressed="'+picked().includes(k)+'"')).join('')+btn('deleteDot','','undo','eraseDot',t('撤回一點','Undo last point'),picked()?'':'disabled')
 const label=t(['概念','觀察','作圖','計算'],['Concept','Observe','Construct','Calculate'])[level-1]
 const tip=level&&!good?`<div class="tipBox"><b>${ic('bulb')} ${label} · ${level}/4</b> ${tips[level-1]}</div>`:''
 const feedback=good||bad?`<div class="response ${good?'correct':'incorrect'}">${ic(good?'check2':'cross')}<div><b>${good?t('正確！','Correct. '):t('再試一次。','Try again. ')}</b>${good?praise:correction()}</div></div>`:''
 const annotation=(!good&&!bad&&!level)?`<div class="micro">${ic(isFilm()?'tri':'hand')}${isFilm()?t('拖動時間軸，對照兩圖中的同一條邊。','Scrub the timeline to match the same sides in both views.'):t('點選圖中的頂點或字母按鈕，重按可取消。','Tap a point or its letter. Tap again to deselect.')}</div>`:''
 const bottom=good?btn('restartStep',t('重做本步','Retry'),'reset','outline')+btn(n===5?'mode:exam':'forward',n===4?t('抽出三角形','Extract'):n===5?t('試做原題','Try exam'):t('下一步','Next'),n===4?'tri':'right','primary'):btn('buildHint',t('提示 ','Hint ')+level+'/4','bulb','outline','',level===4?'disabled':'')+btn('tryExample',bad?t('重新選擇','Clear'):isFilm()?t('看推導','Derive QO'):t('示範這一步','Demo step'),bad?'reset':isFilm()?'book':'play','primary')
 return `<div class="pathways">${progress}</div><div class="taskHeading"><h2>${title}</h2>${btn('restart','', 'reset','startOver',t('重新開始作圖','Restart construction'))}</div><p class="explain">${ask}</p>
 <div class="picker ${isFilm()?'ratios':''}">${choose}</div>
 <div class="messages" aria-live="polite">${feedback}${tip}${annotation}</div>
 ${isFilm()?(good?`<div class="proof"><div>cos θ = ${frac('QO','PQ')} = ${frac('a/√3','a')} = ${f}</div><div>θ = cos⁻¹(1/√3) ≈ 54.74°</div><div><b>${t('答案 B　55°','B　55°')}</b></div></div>`:'')+btn('derive',t('為何 QO = a/√3？','Why is QO = a/√3?'),'book','derive') : ''}
 <div class="spacer"></div><div class="foot buildFoot">${bottom}</div>`
}
function clearBuild(){
 stopFilm();work.index=0;work.choices.fill('');work.tips.fill(0);work.drag=null;work.pulse=0;work.time=0;work.compare='pair'
}
function buildGo(i){
 stopFilm();resetView();work.drag=null;work.pulse=0;work.index=i;extract=0;work.compare='pair';work.time=0
 controls();renderLesson();draw()
 if(i===5)runFilm(1)
}
function buildSelect(k){
 if(!isBuild()||(!isFilm()&&!keysNow().includes(k)))return
 const n=work.index,was=picked(),end=passed()||missed()
 if(!isFilm())stopFilm()
 work.drag=null;work.pulse=0
 if(isFilm())work.choices[n]=k
 else if(end)work.choices[n]=k
 else if(was.includes(k))work.choices[n]=was.replace(k,'')
 else work.choices[n]=was+k
 if(passed()||missed()){
  const log=prefs.construction??=[]
  log.push({at:Date.now(),part:n,selection:picked(),correct:passed(),hints:hintNo()})
  // Keep prior attempts available to the revision list.
  prefs.opened=true;save()
 }
 renderLesson();controls();draw()
 if(passed()&&[1,2].includes(n))demoLine()
}
function derive(){
 if(work.play){stopFilm();controls()}
 dialog(t('投影長度從哪裏來？','Deriving the projection'),`<div class="derivePage">
 <svg viewBox="0 0 360 240" aria-label="${t('等邊三角形 QRS 的中線 QM 經過重心 O','Median QM through centroid O')}" role="img">
 <path d="M70 210.526 180 20 290 210.526Z" fill="#dfeaff" stroke="#2253c7" stroke-width="2.4"/>
 <path d="M180 20V210.526" stroke="#d47d13" stroke-dasharray="6 5" stroke-width="3"/>
 <path d="M70 210.526 235 115.263M290 210.526 125 115.263" stroke="#7189bc" stroke-width="1.5" stroke-dasharray="4 5"/>
 <path d="M180 20V147.017" stroke="#008262" stroke-width="4"/><path d="M193 210.526v-13h-13M125 204.526v12M235 204.526v12" stroke="#123992" fill="none" stroke-width="2"/>
 <circle cx="180" cy="147.017" r="5" fill="#008262"/><g font-size="17" fill="#102759" font-family="Georgia,serif" font-style="italic" font-weight="bold">
 <text x="173" y="15">Q</text><text x="49" y="222">R</text><text x="295" y="222">S</text><text x="173" y="234">M</text><text x="197" y="143">O</text><text x="103" y="115">a</text><text x="111" y="235">a/2</text></g></svg>
 <p>${t('M 是 RS 的中點。等邊三角形的中線 QM 也是高，所以 △QMR 在 M 處有直角。','M is the midpoint of RS. The median of an equilateral triangle is also an altitude, so ∠QMR is a right angle.')}</p>
 <div class="formula">QM = √(a² − (a/2)²) = √3 a / 2</div>
 <p>${t('由於 PQ、PR、PS 等長，O 到 Q、R、S 的距離相等。等邊三角形的外心也是重心，所以 QO 與 OM 的長度比為 2 比 1。','Equal sloping edges imply OQ = OR = OS. In an equilateral triangle the circumcentre is also the centroid, so QO is twice OM.')}</p>
 <div class="formula">QO = ⅔ QM = a / √3</div>
 ${btn('close',t('返回作圖','Back to construction'),'back','primary')}</div>`)
}



const ramp=(x,low,high)=>clamp((x-low)/(high-low),0,1)
const ease=u=>u*u*(3-2*u)
function stopFilm(){work.play=false;work.anim++;work.pulse=0}
function runFilm(direction=1){
 stopFilm();work.compare='pair';work.direction=direction
 if(direction>0&&work.time>=.999)work.time=0
 if(direction<0&&work.time<=.001)work.time=1
 const seq=work.anim,start=performance.now(),from=work.time
 work.play=true;controls()
 function frame(now){
  if(!isFilm()||!work.play||seq!==work.anim)return
  work.time=reduce?(direction<0?0:1):clamp(from+direction*(now-start)/5400,0,1)
  const done=direction>0?work.time>=1:work.time<=0
  if(done){stopFilm();controls()}
  draw()
  if(!done)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function demoLine(){
 stopFilm()
 const seq=work.anim,start=performance.now()
 function frame(now){
  if(seq!==work.anim||!isBuild())return
  work.pulse=reduce?1:clamp((now-start)/1050,.0001,1)
  draw()
  if(work.pulse<1)requestAnimationFrame(frame)
  else{work.pulse=0;draw()}
 }
 requestAnimationFrame(frame)
}
function buildControls(){
 const n=work.index,film=isFilm()
 if(!film){
  $('modelbar').innerHTML=`<small>${ic('hand')}${t('拖動空白位置旋轉','Drag to rotate')}</small>${btn('labels',t('標註','Labels'),labels?'eye':'hide','','','aria-pressed="'+labels+'"')}${btn('stage:5',t('觀看抽出動畫','Play extraction'),'play','gold')}`
  const tags=[['PQ',gold],[t('底面','Base'),violet]]
  if(n>=2||n===1&&passed())tags.push(['PO',mint])
  if(n>=3||n===2&&passed())tags.push(['QO',mint])
  $('legend').innerHTML=tags.map(([title,c])=>`<span><i class="${title==='PO'?'dash':''}" style="--c:${c}"></i>${title}</span>`).join('')
  scene.setAttribute('aria-label',t('可點選頂點、拉線或拖動旋轉，也可用下方字母作答。','Select vertices, drag lines or rotate. You can also use the letter buttons.'))
  return
 }
 const playing=work.play
 $('toolbar').innerHTML=`<div class="switchViews">${[['solid','3D'],['pair',t('對照','Compare')],['flat','2D']].map(([id,label])=>btn('filmview:'+id,label,'',work.compare===id?'live':'','','aria-pressed="'+(work.compare===id)+'"')).join('')}</div><div class="spacer"></div>${btn('full','',expanded?'exit':'full','icon',expanded?t('離開全螢幕','Exit full screen'):t('全螢幕','Full screen'))}`
 $('zoom').innerHTML='';$('legend').innerHTML='<span id="filmText"></span>'
 scene.setAttribute('aria-label',t('正四面體與抽出的直角三角形。下方可控制動畫進度。','Tetrahedron and the extracted triangle. Use the timeline to move through the construction.'))
 $('modelbar').innerHTML=`${btn('pausefilm','',playing?'pause':work.time>=1?'reset':'play','gold filmBtn',playing?t('暫停動畫','Pause animation'):work.time>=1?t('重播動畫','Replay animation'):t('播放動畫','Play animation'))}<input type="range" min="0" max="1000" step="1" value="${Math.round(work.time*1000)}" aria-label="${t('抽出進度','Extraction timeline')}" id="timeBar">${btn('returnFilm',t('放回','Return'),'cube','restore')}`
}
function buildActions(act,k){
 const n=work.index
 if(act==='stage')buildGo(+k)
 if(act==='forward'&&passed())buildGo(n+1)
 if(act==='restart'){clearBuild();buildGo(0)}
 if(act==='node')buildSelect(k)
 if(act==='deleteDot'||act==='restartStep'||act==='tryExample'&&missed()){
  if(!isFilm())stopFilm()
  work.choices[n]=act==='deleteDot'?picked().slice(0,-1):'';work.drag=null
  if(act==='restartStep'){work.tips[n]=0;if(isFilm()){stopFilm();work.compare='pair';work.time=1}}
  controls();renderLesson();draw()
 }
 else if(act==='buildHint'||act==='tryExample'){
  if(act==='tryExample'&&isFilm()){derive();return}
  const next=act==='tryExample'?Math.max(3,hintNo()):Math.min(4,hintNo()+1)
  if(next>hintNo()){prefs.hints++;save()}
  work.tips[n]=next
  if(act==='tryExample')work.choices[n]=''
  renderLesson();draw()
  if(next>=3&&!isFilm())demoLine()
 }
 if(act==='derive')derive()
 if(act==='pausefilm'){
  if(work.play){stopFilm();controls();draw()}
  else runFilm(work.time===0||work.time===1?1:work.direction)
 }
 if(act==='returnFilm')runFilm(-1)
 if(act==='filmview'){
  stopFilm();work.compare=k;work.time=1;work.direction=1;controls();draw()
 }
}
function drawBuild({pts,segment,tight,mark}){
 const n=work.index,good=passed(),bad=missed(),hint=hintNo(),sel=picked()
 const now=work.pulse||1,show=good||hint>=3&&!bad
 const pointsOn=keysNow()

 const p=pts
 let g=''
 const poly=(names,c,fill,op)=>`<polygon points="${list(names,p)}" fill="${fill}" fill-opacity="${op}" stroke="${c}" stroke-width="2.7" stroke-linejoin="round"/>`
 function path(key,c,width,dash,amt=1){
  const from=p[key[0]],to=p[key[1]]
  if(amt===1)return segment(key,c,width,dash||'')
  const cur=from.clone().lerp(to,amt)
  return line(from,cur,c,width+6,'',.17)+line(from,cur,c,width,dash||'')+`<circle cx="${cur.x}" cy="${cur.y}" r="5" fill="${c}"/>`
 }
 const triangle=n>=4||n===3&&show
 if(n>0||show)g+=poly('QRS',violet,'#9e8bff',.26)
 if(triangle)g+=poly('PQO',gold,'url(#slice)',.9)
 g+=path('PQ',gold,tight?3.5:4.5)
 if(n>=2||n===1&&show)g+=path('PO',mint,3.4,'7 5',n===1?now:1)
 if(n>=3||n===2&&show)g+=path('QO',mint,4,'',n===2?now:1)
 if((n>=2||n===1&&show&&now>.9)&&Math.hypot(p.P.x-p.O.x,p.P.y-p.O.y)>20&&Math.hypot(p.Q.x-p.O.x,p.Q.y-p.O.y)>18)g+=mark(p.O,p.P,p.Q)
 if(n===2&&work.pulse&&now<1){
  const movingPoint=p.P.clone().lerp(p.O,now)
  g+=line(p.Q,movingPoint,orange,2.4,'5 4')+`<circle cx="${movingPoint.x}" cy="${movingPoint.y}" r="5" fill="#ffda58"/>`
 }
 if(hint>=3&&!good&&!bad){
  const target=buildTargets[n]
  if(target.length===3)for(let j=0;j<3;j++){
   const u=clamp(now*3-j,0,1);if(u>0)g+=path(target[j]+target[(j+1)%3],orange,3.5,'6 5',u)
  }
 }
 if(!good&&sel.length===2)g+=path(sel,bad?rose:orange,4.5,bad?'7 3':'')
 if(bad&&sel.length===3)g+=poly(sel,rose,rose,.32)
 if(work.drag)g+=line(p[work.drag.start],work.drag.to,gold,3,'5 4')
 if(n===4&&(bad||show)){
  const k=bad?sel:'Q',vertex=p[k],ends=[...'PQO'].filter(j=>j!==k).map(j=>p[j])
  const c=bad?rose:gold,r=tight?21:34
  const [a,b]=ends.map(x=>v(x.x-vertex.x,x.y-vertex.y).normalize().multiplyScalar(r))
  const cross=a.x*b.y-a.y*b.x
  if(Math.abs(cross)>.08*r*r){
   g+=`<path d="M${xy(vertex)}l${xy(a)} A${r} ${r} 0 0 ${cross>0?1:0} ${xy(vertex.clone().add(b))}Z" stroke="${c}" stroke-width="2.4" fill="${c}" fill-opacity=".35"/>`
   if(!bad)p.θ=vertex.clone().add(a.add(b).normalize().multiplyScalar(r+14))
  }
 }
 for(const key of pointsOn){
  const q=p[key],on=sel.includes(key),showTip=hint>=2&&!good&&!bad&&(hint>=3?buildTargets[n].includes(key):['Q','P','Q','O','P',''][n]===key)
  const col=on?(bad?rose:good?mint:gold):showTip?orange:'#d3edff'
  const r=tight?10:13
  g+=`<circle cx="${q.x}" cy="${q.y}" r="${r}" fill="${col}" fill-opacity="${on?.38:.10}" stroke="${col}" stroke-width="${on||showTip?2.7:1.3}" stroke-opacity="${on||showTip?1:.67}"/>`
  if(showTip)g+=`<circle cx="${q.x}" cy="${q.y}" r="${r+5}" fill="none" stroke="${col}" stroke-dasharray="3 3" stroke-width="2"/>`
 }
 return g
}
function nearestKey(x,y,r=23){
 let tag='',dist=r
 for(const key of keysNow())for(const p of [points[key],work.spots[key]]){
  if(!p)continue
  const d=Math.hypot(x-p.x,y-p.y)
  if(d<dist){tag=key;dist=d}
 }
 return tag
}
function constructionTap(x,y){
 const key=nearestKey(x,y)
 if(work.drag){
  const from=work.drag.start
  work.drag=null
  if(key&&key!==from){work.choices[work.index]=from;buildSelect(key);return}
  draw()
 }
 if(key)buildSelect(key)
}



// Rigid motion of PQO. All vertices share one quaternion, translation and scale.
function drawFilm(){
 const time=work.time,solo=work.compare==='flat',solid=work.compare==='solid',small=W<535||H<350
 const detach=solo?1:solid?0:ease(ramp(time,.50,.91)),perp=ramp(time,.08,.22),project=ramp(time,.22,.39),shine=ramp(time,.39,.49)
 const initial=cartesian(.26,.45),rotation=initial.clone().slerp(new Quaternion(),detach)
 const labelSize=small?16:22,topLabel=H<277?0:W<510?64:80
 const y0=(W<510?53:64)+(topLabel&&detach>.0&&!solo?32*detach:0),y1=H-(small?43:60),cy=(y0+y1)/2+2
 const height=Math.max(62,y1-y0-2.45*labelSize),half=Math.min(W/2-3.55*labelSize,height),full=Math.min(W-3.6*labelSize,height)
 const unit=lerp(full,half,detach)
 const screen=(rot,scale,cx,focus)=>{
  const m=Object.fromEntries(Object.entries(world).map(([k,p])=>{let q=p.clone().applyQuaternion(rot);return [k,v(q.x,-q.y)]}))
  const box=axis=>{let values=Array.from(focus,k=>m[k][axis]);return (Math.min(...values)+Math.max(...values))/2}
  const centre=v(box('x'),box('y'))
  for(const q of Object.values(m))q.sub(centre).multiplyScalar(scale).add(v(cx,cy))
  return m
 }
 const original=screen(initial,unit,W*(.5-.25*detach),'PQRS')
 const finalScale=solo?Math.min((W-84)/a,height/b):Math.min((W/2-3.8*labelSize)/a,height/b)
 const copy=screen(rotation,lerp(unit,finalScale,detach),solo?W/2:W*(.5+.24*detach),'PQO')
 const shift=original.O.clone().sub(copy.O).multiplyScalar(1-detach)
 for(const q of Object.values(copy))q.add(shift)
 let g=defs
 const label=(p,str,dx,dy,col='#fff',size=labelSize,math=true)=>`<text x="${p.x+dx}" y="${p.y+dy+size*.32}" fill="${col}" font-family="${math?'Georgia,serif':'Arial,sans-serif'}" font-style="${math?'italic':'normal'}" font-size="${size}" font-weight="bold" stroke-width="3.5" stroke="#0a308b" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${str}</text>`
 const dot=(q,c)=>`<circle cx="${q.x}" cy="${q.y}" r="${small?3.8:5.2}" fill="${c}" stroke="#092158" stroke-width="1.6"/>`
 const arrow=(q1,q2,d)=>v(q2.x-q1.x,q2.y-q1.y).normalize().multiplyScalar(d)
 function slice(p,main){
  const {P,Q,O}=p,s=small?2.8:4
  let result=''
  if(shine) result+=`<polygon points="${list('PQO',p)}" fill="url(#slice)" opacity="${shine}"/>`
  const lineTo=(x,y,c,u,d='')=>{
   if(u<=0)return ''
   const z=x.clone().lerp(y,u)
   return line(x,z,c,s+6,d,.13)+line(x,z,c,s,d)+(u<1?dot(z,c):'')
  }
  result+=lineTo(P,Q,gold,1)
  result+=lineTo(P,O,mint,perp,'6 4')
  if(project>0&&project<1){
   const travelling=P.clone().lerp(O,project)
   result+=line(Q,travelling,orange,2.8,'6 4')+dot(travelling,orange)
  }
  result+=lineTo(Q,O,mint,project)
  if(perp===1){
   const u=small?8:13,x=arrow(O,P,u),y=arrow(O,Q,u)
   result+=`<polyline points="${[O.clone().add(x),O.clone().add(x).add(y),O.clone().add(y)].map(xy).join(' ')}" fill="none" stroke="white" stroke-width="1.8"/>`
  }
  if(shine===1&&(main||detach>.91)){
   const radius=Math.min(Q.distanceTo(O)*.30,small?22:36),i=arrow(Q,P,radius),j=arrow(Q,O,radius)
   result+=`<path d="M${xy(Q)} l${xy(i)} A${radius} ${radius} 0 0 0 ${xy(Q.clone().add(j))}Z" stroke="${gold}" stroke-width="1.7" fill="#ffcf474d"/>`
   if(!main||detach<.2||!small)result+=label(Q.clone().add(i.add(j).normalize().multiplyScalar(radius+labelSize*.56)),'θ',0,0,gold,labelSize*.91)
  }
  for(const key of main?'PQRSO':'PQO'){
   if(key==='O'&&perp<1)continue
   const q=p[key],c=key==='O'?mint:'#fff'
   let [dx,dy]=({P:[.68,-.55],Q:[.92,0],R:[-.88,0],S:[-.7,.54],O:[-.42,.99]})[key]
   result+=dot(q,c)
   if(main||detach>.95)result+=label(q,key,dx*labelSize,dy*labelSize,c)
  }
  if(!main&&detach>.95){
   result+=label(P.clone().lerp(Q,.46),'a',labelSize*.78,-labelSize*.45,gold)
   result+=label(O.clone().lerp(Q,.55),'a/√3',0,labelSize*1.05,mint,labelSize*.89,false)
  }
  return result
 }
 if(!solo){
  faces.forEach((key,i)=>{g+=`<polygon points="${list(key,original)}" fill="url(#side${i})" opacity="${(i===0?.64:.32)*(1-.36*shine)}"/>`})
  for(let key of edges)g+=line(original[key[0]],original[key[1]],ice,small?1.5:2.2,key==='QR'?'6 5':'',1-.4*shine)
  g+=slice(original,true)
 }
 if(detach>0&&!solo){
  g+=`<g opacity="${detach}">${line(v(W/2,y0+6),v(W/2,y1-4),'#c8e5ff',1,'4 6',.5)}<circle cx="${W/2}" cy="${cy}" r="${small?11:16}" fill="#103894" stroke="#739bff"/>${label(v(W/2,cy),'→',0,0,gold,labelSize,false)}</g>`
 }
 if(detach>0)g+=`<g opacity="${Math.min(1,detach*4)}">${slice(copy,false)}</g>`
 if(detach>.95&&!solo&&topLabel){
  g+=label(v(W*.25,topLabel),t('立體圖','3D'),0,0,'#e0f2ff',small?12:15,false)
  g+=label(v(W*.75,topLabel),t('平面圖','2D'),0,0,gold,small?12:15,false)
 }
 scene.innerHTML=g
 const range=$('timeBar')
 if(range)range.value=Math.round(time*1000)
 const desc=$('filmText')
 if(desc)desc.textContent=time<.08?t('找出斜線 PQ 和底面 QRS','Find edge PQ and base QRS'):time<.22?t('從 P 作垂線 PO','Drop perpendicular PO'):time<.39?t('P 落在 O，Q 留在原位','P projects to O. Q stays fixed.'):time<.50?t('找出直角三角形 PQO','Find right triangle PQO'):time<.9?t('轉動 △PQO，邊長和角度不變','Rotate △PQO. Lengths and angles stay fixed.'):t('∠POQ = 90°　·　θ = ∠PQO','∠POQ = 90°　·　θ = ∠PQO')
}


function draw(){
 if(!W||!H)return
 if(isFilm()){drawFilm();return}
 work.spots={}
 hits=[]
 const tight=W<510||H<355, exam=mode==='exam'&&!result,hide=conceal||exam
 const learn=mode==='guide'&&!hide,practice=mode==='quiz'&&!hide,part=learn?step:mode==='exam'&&result?4:practice?(quiz>1?1:0):0
 const shift=teacher?Math.min(16,W*.03):0
 const h=H-92,w=W- (expanded?172:tight?93:135),e=extract
 const fromAbove=!isBuild()&&tilt>1.52&&e<.03&&!hide
 const orientation=cartesian(angle,tilt),flat=new Quaternion(),camera=persp?new PerspectiveCamera(2*Math.atan(1/3.6)*180/PI,1,.01,10):new OrthographicCamera(-1,1,1,-1,.01,10)
 camera.position.z=3.6;camera.updateMatrixWorld()
 const rot=orientation.clone().slerp(flat,e)
 const top=53
 function coords(r,flatRatio,focus,ghost=false){
  let rel={},loX=1e4,loY=1e4,hiX=-1e4,hiY=-1e4
  for(let [key,m] of Object.entries(world)){
   const vec=m.clone().sub(v(0,b*.35,0)).applyQuaternion(r)
   const c=vec.clone().project(camera)
   let pt=v(lerp(c.x,vec.x,flatRatio),-lerp(c.y,vec.y,flatRatio),vec.z)
   rel[key]=pt
   if(focus.includes(key)){loX=Math.min(loX,pt.x);hiX=Math.max(hiX,pt.x);loY=Math.min(loY,pt.y);hiY=Math.max(hiY,pt.y)}
  }
  const maxW=Math.max(w-10,90),maxH=Math.max(h-(tight?39:55),82)
  const s=Math.min(maxW/(hiX-loX||1),maxH/(hiY-loY||1),maxH*1.46)*zoom
  const cx=W/2-8+shift,cy=top+h/2+3
  const k=ghost?1-.36*e:1
  for(const p of Object.values(rel)){p.x=(p.x-(loX+hiX)/2)*s*k+cx-(ghost?e*w*.27:0);p.y=(p.y-(loY+hiY)/2)*s*k+cy}
  return rel
 }
 const orig=coords(orientation,0,'PQRS'),copy=coords(rot,e,'PQO')
 let pts={};for(let id of Object.keys(orig)){pts[id]=orig[id].clone().lerp(copy[id],e);if(e>0&&e<1){
  const m=world[id].clone().sub(v(0,b*.35,0)).applyQuaternion(rot)
  const x=m.clone().project(camera);pts[id]=v(lerp(x.x,m.x,e),-lerp(x.y,m.y,e),m.z)
 }}
 if(e>0&&e<1){
  const oc=orig.O.clone().lerp(copy.O,e),fs=(sel,obj)=>{let num=0,den=0;for(let k of 'PQO'){for(let j of 'PQO'){let p1=obj[k],p2=obj[j];num+=Math.hypot(p1.x-p2.x,p1.y-p2.y);let n1=sel[k],n2=sel[j];den+=Math.hypot(n1.x-n2.x,n1.y-n2.y)}}return num/(den||1)}
  const raw=(q,ratio)=>Object.fromEntries(Object.entries(world).map(([k,p])=>{let u=p.clone().sub(v(0,b*.35,0)).applyQuaternion(q),z=u.clone().project(camera);return [k,v(lerp(z.x,u.x,ratio),-lerp(z.y,u.y,ratio))]}))
  const scale=lerp(fs(raw(orientation,0),orig),fs(raw(rot,e),copy),e)
  const origin=pts.O.clone()
  for(let id of Object.keys(pts))pts[id].sub(origin).multiplyScalar(scale).add(oc)
 }
 let main=e>0?coords(orientation,0,'PQRS',true):orig
 let region=`<ellipse cx="${W*.48}" cy="${H*.71}" rx="${W*.43}" ry="${H*.23}" fill="url(#aura)" opacity=".59"/>`
 const baseCenter=main.O
 if(e<1)region+=`<g opacity="${(1-e)*.6}" transform="translate(${xy(baseCenter)})"><ellipse rx="${Math.min(w*.50,h*.67)}" ry="${Math.min(w*.50,h*.67)*Math.abs(Math.sin(tilt))}" fill="none" stroke="#9fe4ff" stroke-width="1" stroke-dasharray="3 7" /></g>`
 function segment(tag,color,width,dash='',pt=pts,dim=1,hit=true){
  const [i,j]=tag.split('').map(u=>pt[u])
  if(hit)hits.push({tag,i,j})
  let path=line(i,j,color,width,dash,dim)
  if(width>=3)path=line(i,j,color,width+8,dash,.105*dim)+line(i,j,color,width+3,dash,.18*dim)+path
  return path
 }
 let highlight=hide?'':active|| (practice&&!result&&hints<2?'':part===2||part===3?'QM':'PQ')
 let shell='',back=new Set(),front=new Set()
 for(let face of faces.slice().sort((u,k)=>u.split('').reduce((s,n)=>s+main[n].z,0)-k.split('').reduce((s,n)=>s+main[n].z,0))){
  if(fromAbove&&face!=='QRS')continue
  const [l,m,n]=[...face].map(i=>world[i]),norm=seg(m,l).cross(seg(n,l)),center=l.clone().add(m).add(n).multiplyScalar(1/3)
  if(norm.dot(seg(center,v(0,b/4,0)))<0)norm.negate()
  norm.normalize().applyQuaternion(orientation)
  const facing=norm.dot(persp?seg(v(0,0,3.6),center.sub(v(0,.35*b,0)).applyQuaternion(orientation)):v(0,0,1))>=0
  for(const key of edges)if([...key].every(n=>face.includes(n)))(facing?front:back).add(key)
  let ix=faces.indexOf(face),alpha=opacity*(ix===0?.79:facing?.63:.28)
  if(face===highlight||learn&&noteIndex===0&&face==='QRS')alpha=.87
  if(isBuild()&&work.index===0&&ix===0)alpha=.31
  shell+=`<polygon points="${list(face,main)}" fill="url(#side${ix})" opacity="${alpha}" stroke="#ccedff" stroke-width="1"/>`
 }
 for(let key of edges){
  if(fromAbove&&key.includes('P'))continue
  let behind=!fromAbove&&!front.has(key)
  if(behind&&!showPlane)continue
  shell+=segment(key,key===highlight&&key!=='PQ'?(practice&&result?rose:gold):behind?'#b9d5f6':ice,key===highlight&&key!=='PQ'?4:behind?1.9:2.3,behind?'7 6':'',main,behind?.73:.96,e<.4)
 }
 const ghost=(1-e)*.9+.1
 if(e>0)shell+=`<polygon points="${list('PQO',main)}" fill="url(#slice)" stroke="#fbe687" stroke-width="2" stroke-dasharray="5 6"/>`
 region+=`<g opacity="${ghost}">${shell}</g>`
 let mid=(part===2||part===3||active==='QM'||active==='M')&&e<.5&&!hide
 let cue=(!hide&&(!practice||result||hints>1))
 if(!hide){
  if(!isBuild()){
  if(mid){
   region+=segment('QM',orange,3.2,'7 4')+segment('OR',ice,1.7,'5 5')+segment('OS',ice,1.7,'5 5')
   for(let n of ['R','S']){
    let m=pts.M.clone().lerp(pts[n],.5),d=seg(pts[n],pts.M);d=v(-d.y,d.x).normalize().multiplyScalar(5)
    region+=line(m.clone().sub(d),m.clone().add(d),ice,2)
   }
  }
  if(!fromAbove&&((part>0&&cue&&!mid)||e>.01))region+=`<polygon points="${list('PQO',pts)}" fill="url(#slice)"/>`
  const stroke=(k,c,n,d='')=>fromAbove&&k.includes('P')?'':segment(k,active===k&&practice&&result?rose:active===k&&mode==='explore'?gold:c,n+(active===k?2.4:0),d)
  region+=stroke('PQ',cue?gold:ice,tight?3.6:4.5)
  if(!(learn&&noteIndex===0))region+=stroke('PO',cue?mint:ice,3.2,'7 5')
  if(!(learn&&[0,1].includes(noteIndex)))region+=stroke('QO',cue?mint:ice,3.6)
  }
  const along=(a,o,n)=>{const d=seg(a,o);d.z=0;return d.normalize().multiplyScalar(n)}
  const mark=(o,a,b)=>{
   const r=tight?10:15,i=along(a,o,r),j=along(b,o,r)
   if(Math.abs(i.x*j.y-i.y*j.x)<r*r*.3)return ''
   return `<polyline points="${[o.clone().add(i),o.clone().add(i).add(j),o.clone().add(j)].map(xy).join(' ')}" stroke="#f6ffff" stroke-width="2" fill="none"/>`
  }
  if(isBuild())region+=drawBuild({pts,segment,tight,mark})
  else if(!(learn&&noteIndex===0)&&!fromAbove&&Math.hypot(pts.P.x-pts.O.x,pts.P.y-pts.O.y)>22)region+=mark(pts.O,pts.P,pts.Q)
  if(mid)region+=mark(pts.M,pts.Q,pts.R)
  if(!isBuild()&&!fromAbove&&!(learn&&step===0&&e<.4)&&((cue&&!mid)||e>.4)){
   const r=clamp(Math.min(pts.Q.distanceTo(pts.O)*.28,pts.Q.distanceTo(pts.P)*.27),13,tight?27:43)
   const i=along(pts.P,pts.Q,r),j=along(pts.O,pts.Q,r),turn=i.x*j.y-i.y*j.x
   if(Math.abs(turn)>r*r*.12&&Math.hypot(pts.Q.x-pts.O.x,pts.Q.y-pts.O.y)>r*1.48){
    region+=`<path d="M${xy(pts.Q)}l${xy(i)} A${r} ${r} 0 0 ${turn>0?1:0} ${xy(pts.Q.clone().add(j))}Z" fill="#ffcf44" fill-opacity=".31" stroke="${gold}" stroke-width="2"/>`
    pts.θ=pts.Q.clone().add(i.add(j).normalize().multiplyScalar(r+16))
   }
  }
 }
 points=Object.fromEntries([...(hide||isBuild()&&work.index===0?'PQRS':fromAbove?(mid?'QRSOM':'QRSO'):e>.55?'PQO':mid?'PQRSOM':'PQRSO')].map(i=>[i,e>.55||'PQO'.includes(i)?pts[i]:main[i]]))
 if(learn&&noteIndex===0)delete points.O
 let zones=[{x:W-54,y:H/2-49,w:54,h:98}],centroid=Object.values(points).reduce((a,b)=>a.add(b),v()).multiplyScalar(1/Object.keys(points).length)
 if(teacher)zones.push({x:0,y:54,w:57,h:256})
 let font=teacher?(tight?21:29):(tight?18:24)
 function bubble(p,name,size,col,dir=null,number=false){
  const w=size*(number?.62*name.length+.45:1.35),h=size*1.25
  const rot=dir??Math.atan2(p.y-centroid.y,p.x-centroid.x)
  let best=1e9,at
  const d=name==='θ'?0:number?19:font*(isBuild()?1.22:.99)
  for(let dist of [d,d+17,d+34,d+52])for(let k of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]){
   const x=clamp(p.x+dist*Math.cos(rot+k*PI/8),6+w/2,W-8-w/2),y=clamp(p.y+dist*Math.sin(rot+k*PI/8),56+h/2,H-36-h/2)
   let risk=Math.abs(k)+dist*.15
   for(let r of zones)if(x+w/2>r.x&&x-w/2<r.x+r.w&&y+h/2>r.y&&y-h/2<r.y+r.h)risk+=10000
   for(let q of Object.values(points))if(Math.abs(q.x-x)<w/2+4&&Math.abs(q.y-y)<h/2+3)risk+=600
   for(let {i,j} of hits)if(distTo(i,j,x,y)<h*.43)risk+=20
   if(risk<best){at={x,y};best=risk}
   if(risk===0)break
  }
  if(isBuild()&&name.length===1)work.spots[name]=at
  zones.push({x:at.x-w/2-1,y:at.y-h/2-1,w:w+2,h:h+2})
  if(Math.hypot(at.x-p.x,at.y-p.y)>font*(isBuild()?1.47:1.68))region+=line(p,at,ice,1,'',.76)
  if(number)region+=`<rect x="${at.x-w/2}" y="${at.y-h/2}" width="${w}" height="${h}" rx="6" fill="#102f82"/>`
  region+=`<text x="${at.x}" y="${at.y+size*.34}" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-style="${number?'normal':'italic'}" font-size="${size}" fill="${col}" paint-order="stroke" stroke="#113685" stroke-width="3.3" stroke-linejoin="round">${name}</text>`
 }
 for(let [key,p] of Object.entries(points)){
  const tone=active===key?gold:key==='O'?mint:key==='M'?orange:'url(#bead)'
  region+=`<circle cx="${p.x}" cy="${p.y}" r="${active===key?12:8}" fill="${tone}" opacity=".29"/><circle cx="${p.x}" cy="${p.y}" r="${active===key?6:4.8}" fill="${tone}" stroke="#103579" stroke-width="1.3"/>`
 }
 if(labels){
  if(pts.θ)bubble(pts.θ,'θ',font,gold)
  for(let [key,p] of Object.entries(points))bubble(p,key,font,key==='O'?mint:key===active?gold:'#fff',key==='O'?PI*.63:key==='M'?PI*.5:undefined)
  if(e>.95){bubble(pts.P.clone().lerp(pts.Q,.5),mode==='explore'?String(edge):'a',font*.86,gold,-.6,true);if(part===4||mode==='explore')bubble(pts.Q.clone().lerp(pts.O,.5),mode==='explore'?(edge*a).toFixed(2):'a/√3',font*.81,mint,PI*.5,true)}
 }
 if(learn&&noteIndex>=0){
  const n=noteIndex,k=lastFrame<0?1:Math.max(.06,lastFrame)
  const lineGlow=(ab,c=gold)=>{
   const p=pts[ab[0]],q=pts[ab[1]]
   if(!p||!q||fromAbove&&ab.includes('P'))return ''
   const end=p.clone().lerp(q,k)
   return line(p,end,c,12,'',.2)+line(p,end,c,tight?4:5)
  }
  const tags=[['PQ'],['PO'],['QO'],['PO','PQ','QO'],['PQ','QO'],['OQ','OR','OS'],['QR','RS','QS'],['QM'],['RM','QM','QR'],['QO'],['PQ','QO'],['QO','PQ'],['PQ','QO'],['PQ','QO']][n]
  let glow=tags.map(tag=>lineGlow(tag,['PO','QO','OQ','OR','OS'].includes(tag)?mint:tag==='QM'?orange:gold)).join('')
  const pt=pts[['P','O','Q','Q','Q','O','O','M','M','O','Q','Q','Q','Q'][n]]
  if(pt)glow+=`<circle cx="${pt.x}" cy="${pt.y}" r="${tight?11:15}" fill="none" stroke="${gold}" stroke-width="2.5"/>`
  const at=region.indexOf('<circle cx=')
  region=at<0?region+glow:region.slice(0,at)+glow+region.slice(at)
 }
 scene.innerHTML=defs+region
}
function distTo(a,b,x,y){
 let u=b.x-a.x,v=b.y-a.y,k=clamp(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v||1),0,1)
 return Math.hypot(a.x+k*u-x,a.y+k*v-y)
}

const fraction=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`
const frac=fraction,rt='√3',f=frac('1',rt)
function slides(){
 return [
 [t('找出斜線的投影','Project the sloping edge'),t('從 P 向底面 QRS 作垂線，垂足是 O。Q 已在底面上，所以 <b>PQ 的投影是 QO</b>。','Drop the perpendicular from P to the base QRS at O. Q is already on the base, so <b>PQ projects onto QO</b>.'),`<div>PO ⊥ ${t('平面','plane')} QRS</div>`,
 ['由 P 點向底面畫一條垂線，垂足就係 O。','Q 點本身喺底面，所以 PQ 嘅投影就係 QO。'],['Drop a perpendicular from P to the base. Call its foot O.','Q is on the base, so the projection of P Q is Q O.'],'PO QO'],
 [t('夾角在哪個頂點？','Which vertex gives the angle?'),t('線面角是斜線和它在平面上的投影所夾的銳角。PQ 和 QO 相交於 <b>Q</b>，所以要找的是 ∠PQO。','The line–plane angle is the acute angle between PQ and its projection QO. They meet at <b>Q</b>. Read the angle from the triangle.'),'θ = ∠PQO',
 ['將直角三角形抽出嚟，睇吓斜線同投影喺邊度相交。','兩條線喺 Q 點相交，所以要搵嘅角係 P、Q、O。'],['Bring the right triangle out of the solid. Look at the edge and its projection.','They meet at Q. The angle we need is P Q O.'],'PQ QO'],
 [t('為甚麼 O 是底面的中心？','Why is O the centre?'),t('PQ、PR、PS 等長，三個直角三角形又有共同邊 PO。由畢氏定理，<b>OQ = OR = OS</b>。等邊三角形 QRS 的外心與重心重合。','PQ, PR and PS are equal and the three right triangles share PO. Pythagoras gives <b>OQ = OR = OS</b>. In an equilateral triangle the circumcentre is also the centroid.'),`<div>QO = ${frac('2','3')} QM</div><small>${t('M 是 RS 的中點，QM 是中線。','M is the midpoint of RS. QM is a median.')}</small>`,
 ['三條側稜一樣長。垂足 O 去到底面三個頂點嘅距離都一樣。','等邊三角形嘅外心亦都係重心，所以 QO 係中線 QM 嘅三分之二。'],['The three edges are equal. O is equally far from all three base vertices.','O is also the centroid, so Q O is two thirds of the median Q M.'],'O QM'],
 [t('用中線求出 QO','Find QO from the median'),t('設每條稜長為 <i>a</i>。QM 同時是底面的高，RM = <i>a</i>/2。用畢氏定理求 QM，再取它的三分之二。','Let the edge length be <i>a</i>. QM is also an altitude, with RM = <i>a</i>/2. Use Pythagoras in QMR, then take two thirds.'),`<div>QM = √(a² − (a/2)²) = ${frac('√3','2')} a</div><div>QO = ${frac('2','3')} · ${frac('√3','2')} a = ${frac('a','√3')}</div>`,
 ['設稜長係 a。用畢氏定理計出底面嘅高，係二分之根號三乘 a。','再乘三分之二，得出 QO 等於 a 除以根號三。'],['Call the edge length a. The altitude of the base is root three over two, times a.','Multiply by two thirds. Q O equals a divided by root three.'],'QM QO'],
 [t('用餘弦求線面角','Use cosine to find the angle'),t('在直角三角形 PQO 中，QO 是鄰邊，PQ 是斜邊。<b>稜長 a 會約去</b>，以度數模式計算，最後才取最接近的度。','In triangle PQO, QO is adjacent and PQ is the hypotenuse. <b>The edge length cancels.</b> Use degree mode and round only at the end.'),`<div>cos θ = ${frac('QO','PQ')} = ${frac('a/√3','a')} = ${f}</div><div>θ ≈ 54.7356° ≈ <b>55°</b>　(B)</div>`,
 ['鄰邊除以斜邊，稜長 a 可以約走，得到根號三分之一。','用反餘弦計出大約五十四點七四度，四捨五入係五十五度，答案係 B。'],['Divide the adjacent side by the hypotenuse. The edge length cancels.','Take the inverse cosine in degrees. To the nearest degree we get fifty five degrees. The answer is B.'],'QO PQ']
 ]
}
function quizzes(){
 return [
 [t('哪條線垂直於底面 QRS？','Which line is normal to QRS?'),['PQ','PO','QO','QR'],1,'PO',t('P 到底面的最短路徑是 PO。','PO is the shortest route from P to the base.')],
 [t('PQ 在底面上的投影是哪條線？','Which line is the projection of PQ?'),['QO','PO','RS','QS'],0,'QO',t('P 投影到 O，Q 的位置不變。','P projects to O while Q stays in place.')],
 [t('哪一個角才是所求的線面角？','Which is the requested angle?'),['∠QPO','∠POQ','∠PQO','∠PQR'],2,'Q',t('斜線 PQ 和投影 QO 的交點是 Q。','The line and its projection meet at Q.')],
 [t('已知 QO 和 PQ，應該用哪個比？','Given QO and PQ, which ratio fits?'),['sin θ = QO/PQ','tan θ = QO/PQ','cos θ = PQ/QO','cos θ = QO/PQ'],3,'QO',t('鄰邊除以斜邊，正是 cos θ。','Adjacent divided by hypotenuse is cos θ.')]
 ]
}
function why(i){
 if(mode==='exam')return [t('35° 是 ∠QPO 的近似值。留意所求角在 Q，兩角互餘。','35° is approximately ∠QPO. It is complementary to the angle at Q.'),'',t('60° 是等邊三角形一個面上的內角，QR 並非 PQ 的投影。','60° is a face angle. QR is not the projection of PQ.'),t('先核對投影長度。QO 是 QM 的三分之二。','Check the projection length. QO is two thirds of QM.')][i]
 return [t('找出從 P 直落底面、帶直角記號的線段。','Look for the right-angle mark at the foot of the perpendicular.'),t('投影應在底面上，並以 Q 和垂足為端點。','Both endpoints must lie in the base. Join Q to the foot of the perpendicular.'),t('角的中間字母是頂點。找出斜線與投影的交點。','The middle letter names the vertex. Find where the line meets its projection.'),t('先找出斜邊。餘弦值不會大於 1。','Find the hypotenuse first. Cosine cannot exceed one.')][quiz]
}
const stepName=()=>t('步驟','Step')+' '+(step+1)+' / 5'
function top(){
 document.documentElement.lang=t('zh-Hant-HK','en');document.querySelector('.identity').href='index.html?lang='+lang()
 $('brandText').textContent=t('3D 幾何研習室','3D Geometry Lab')
 document.title=t('正四面體的線面角','Line–plane angle')+' · 3D Geometry Lab 2.0'
 $('headerButtons').innerHTML=`<a class="go-centres" href="centres.html?lang=${lang()}">${ic('tri')}<span>${t('四心','Centres')}</span></a>`+btn('bank',`<span class="desk">${t('全部題目','Questions')}</span><span class="pill">51</span>`,'grid','',t('全部 51 題','All 51 questions'))+btn('teacher',`<span class="hide">${teacher?t('結束示範','Exit teaching'):t('教師示範','Teach')}</span>`,'board','',teacher?t('結束教師示範','Exit teaching'):t('教師示範','Teacher mode'),`id="teacher" aria-pressed="${teacher}"`)+btn('lang',t('EN','繁中'),'globe')
 document.body.classList.toggle('teaching',teacher)
 const full=mode==='exam'
 $('question').innerHTML=`<div class="qhead"><div class="source">2025 ${t('卷二','P2')} <b>Q40</b></div><h1>${t('正四面體的線面角','Line–plane angle')}</h1>${btn('star:'+qkey,`<span>${prefs.stars.includes(qkey)?t('已收藏','Saved'):t('收藏','Save')}</span>`,'bookmark','bookmark'+(prefs.stars.includes(qkey)?' on':''),t('收藏本題','Bookmark'),`aria-pressed="${prefs.stars.includes(qkey)}"`)}</div><div class="row"><p>${Q40[+en][0][0].replace(/PQRS|QRS|PQ/g,k=>'<i class="math">'+k+'</i>')}</p>${full?'':`<details><summary>${ic('next')+t('選項','Options')}</summary><div class="answerlist">A. 35°　B. 55°　C. 60°　D. 71°</div></details>`}</div>`
 $('below').innerHTML=`<div class="links"><a class="go-lab" href="centres.html?lang=${lang()}">${ic('tri')}${t('四心實驗室','Triangle centres')}</a>${btn('bank',t('所有 51 題','All 51 questions'),'grid')}<a href="${base}practice.html?paper=2&lang=${lang()}&item=2025-40" target="_blank" rel="noopener">${ic('edit')}${t('到題庫作答','Open in Hub')}</a></div><small>${volatile?t('暫時紀錄','Session only'):t('預覽紀錄只保留在此瀏覽器','Preview progress stays in this browser')}</small>`
}
const views=()=>[['std',t('解題視角','Guided')],['top',t('俯視圖','Top')],['front',t('正面圖','Front')],['side',t('側面圖','Side')],['free',t('自由視角','Free')]]
function controls(){
 document.body.classList.toggle('builder',isBuild());document.body.classList.toggle('movie',isFilm())
 const hidden=conceal||mode==='exam'&&!result
 $('toolbar').innerHTML=pick('camera',t('視角','View'),views(),view)+btn('spin','',spin?'pause':'spin','icon'+(spin?' active':''),spin?t('停止旋轉','Stop rotation'):t('自動旋轉','Auto rotate'))+'<div class="spacer"></div>'+btn('reset','','reset','icon',t('重設模型','Reset model'))+btn('full','',expanded?'exit':'full','icon',expanded?t('離開全螢幕','Exit full screen'):t('全螢幕','Full screen'))
 $('zoom').innerHTML=btn('plus','','plus','icon',t('放大','Zoom in'))+btn('minus','','minus','icon',t('縮小','Zoom out'))
 let ks=hidden?[[ice,t('拖動旋轉模型','Drag to rotate')]]:mode==='quiz'&&!result&&hints<2?[[ice,t('觀察圖中的線段','Inspect the lines')]]:mode==='guide'&&[2,3].includes(step)&&extract<.5?[[orange,t('中線 QM','Median QM'),1],[mint,t('投影 QO','Projection QO')],[violet,'△QRS']]:tilt>1.52&&extract<.03?[[mint,t('投影 QO','Projection QO')],[violet,'△QRS'],[ice,t('P 正下方是 O','O is below P')]]:[[gold,t('斜線 PQ','Edge PQ')],[mint,t('垂線 PO','Normal PO'),1],[mint,t('投影 QO','Projection QO')]]
 $('legend').innerHTML=ks.map(([c,l,d])=>`<span><i class="${d?'dash':''}" style="--c:${c}"></i>${l}</span>`).join('')
 scene.setAttribute('aria-label',t('正四面體 PQRS，拖動或按方向鍵旋轉，按加減鍵縮放。','Tetrahedron PQRS. Drag or use arrow keys to rotate. Use plus and minus to zoom.'))
 $('modelbar').innerHTML=`<small>${ic('hand')}${t('拖動旋轉','Drag to rotate')}</small>${btn('labels',labels?t('標註','Labels'):t('顯示標註','Labels'),labels?'eye':'hide','','',`aria-pressed="${labels}"`)}${hidden?teacher&&conceal?btn('hide',t('顯示解說','Reveal'),'eye','gold'):btn('scratch',t('草稿','Scratchpad'),'edit','gold'):btn('slice',extract>.5?t('放回立體圖','Restore solid'):t('抽出 △PQO','Extract △PQO'),extract>.5?'cube':'tri','gold')}${expanded&&teacher?btn('fnext',step===4?t('重播','Replay'):t('下一步','Next')):''}`
 $('tools').innerHTML=teacher?['edit','mark','eraser','laser','undo','clear'].map((v,i)=>btn('ink:'+v,'',v,inkTool===v?'active':'',t(['畫筆','螢光筆','擦膠','雷射筆','復原','清除'][i],['Pen','Highlight','Eraser','Pointer','Undo','Clear'][i]))).join(''):''
 $('board').style.pointerEvents=inkTool?'auto':'none'
 if(isBuild())buildControls()
 if(mode==='guide'&&!hidden&&noteIndex>=0&&noteIndex<2){
  $('legend').innerHTML=`<span><i style="--c:${gold}"></i>PQ</span>`+(noteIndex?`<span><i style="--c:${mint}"></i>PO ⊥ △QRS</span>`:`<span><i style="--c:${violet}"></i>△QRS</span>`)
 }
}
const foot=(a,b)=>'<div class="foot">'+a+b+'</div>'
function renderLesson(){
 $('modes').innerHTML=[['build',t('作圖','Build')],['guide',t('解題','Steps')],['explore',t('探索','Explore')],['quiz',t('練習','Practice')],['exam',t('考試','Exam')]].map(([k,x])=>btn('mode:'+k,x,'',k===mode?'active':'','',`aria-pressed="${mode===k}"`)).join('')
 let html=''
 if(isBuild())html=constructionPanel()
 else if(mode==='guide'){
  const s=slides()[step]
  html=`<div class="stepmeta"><span>${stepName()}</span>${teacher?btn('hide',conceal?t('揭示','Reveal'):t('遮蓋','Hide'),conceal?'eye':'hide','soft'):`<small>${t('線與平面的夾角','Line and plane')}</small>`}</div><div class="progress">${slides().map((u,i)=>btn('step:'+i,'','',i<step?'done':i===step?'active':'',t('步驟 ','Step ')+(i+1),'aria-current="'+(step===i?'step':'false')+'"')).join('')}</div>`
  if(conceal)html+=`<h2>${t('先讓同學試一試','Let the class try')}</h2><p class="explain">${t('解說與輔助線已隱藏。用左方工具在圖上標示，再揭示這一步。','The construction is hidden. Use the pens to draw, then reveal this step.')}</p><div class="spacer"></div>`
  else html+=`<h2>${s[0]}</h2><p class="explain">${s[1]}</p><div class="formula">${s[2]}</div>
   <div class="phrases">${lessons.q.map((line,i)=>line.step===step?btn('line:'+i,`<i>${ic('play')}</i><span>${line[lang()]}</span>`,'','lineBtn','','data-line="'+i+'"'):'').join('')}</div>
   <div class="extra">${btn('mistake',t('常見錯誤','Mistakes'),'bulb','wrongBtn')+btn('numbers',t('代入數值','Calculate'),'edit','calcBtn')}</div>`
  html+=foot(btn('prev',t('上一步','Previous'),'','outline','',step===0?'disabled':''),btn('next',step===4?t('試做原題','Try exam'):t('下一步','Next step'),'','primary'))
 }else if(mode==='explore'){
  html=`<h2>${t('轉動正四面體','Explore the tetrahedron')}</h2><p class="explain">${t('拖動模型或點選線段。調整稜長，看看線面角會否改變。','Drag or select an edge. Does the angle change when you change the edge length?')}</p><div class="explore">${['PQ','PO','QO','QM','QRS'].map(k=>btn('pick:'+k,k==='QRS'?'△QRS':k,'',active===k?'active':'')).join('')}</div>
  <div class="formula" id="measurement"></div>
  <label>${t('稜長','Edge length')} a <output id="length"></output><input type="range" min="1" max="8" value="${edge}" step=".5" id="scale"></label>
  <label>${t('面透明度','Face transparency')}<input type="range" min="0" max="100" value="${100-opacity*100}" id="fade"></label>
  <div class="explore">${btn('proj',persp?t('透視','Perspective'):t('正投影','Orthographic'),'cube') }${btn('xray',t('隱藏稜','Hidden edges'),showPlane?'eye':'hide',showPlane?'active':'')}</div>`+foot(btn('reset',t('重設','Reset'),'reset','outline'),btn('mode:quiz',t('試一試','Try it'),'','primary'))
 }else{
  const isExam=mode==='exam',q=quizzes()[quiz],idx=isExam?1:q[2],opts=isExam?Q40[+en][1]:q[1],ok=+answer===idx
  html=`<div class="stepmeta"><span>${isExam?t('獨立作答','Exam practice'):t('小挑戰 ','Checkpoint ')+(quiz+1)+' / 4'}</span><small>${isExam?t('1 分','1 mark'):t('即時回饋','Instant feedback')}</small></div><h2>${isExam?t('PQ 與底面的夾角是多少？','What is the line–plane angle?'):q[0]}</h2>
   <div class="testopts">${opts.map((x,i)=>btn('choose:'+i,'<span>'+'ABCD'[i]+'</span>'+x,'','option '+(answer===''+i?'chosen ':'')+(result?(i===idx?'good':answer===''+i?'bad':''):''),'',result?'disabled':'aria-pressed="'+(answer===''+i)+'"')).join('')}</div>
   <div aria-live="polite" class="feedback ${result?ok?'good':'bad':''}">${result?(ok?t('答對了！','Correct! '):t('再想一想。','Try again. '))+(ok?isExam?t('最接近的度數是 55°。','To the nearest degree, 55°.'):q[4]:why(+answer)):''}</div>`
  if(!result&&!isExam)html+=`<div class="help">${hints?[t('線面角要由斜線與投影量度。','Measure between the edge and its projection.'),t('留意垂足 O 和底面上的 Q。','Look at O and Q on the base.'),t('把 P 連到 O，再把 O 連到 Q。','Join P to O and O to Q.'),t('在 △PQO 中，cos ∠PQO = QO/PQ。','In PQO, cos ∠PQO = QO/PQ.')][hints-1]:''}</div>`
  if(result&&isExam)html+=`<div class="formula">cos θ = ${f}<small>θ ≈ 54.74° ≈ 55° 　B</small></div>`
  if(result&&!isExam&&quiz===3&&ok)html+=`<p class="good feedback">${t('四個小挑戰已完成，試試獨立作答。','All four checkpoints complete. Try the original question.')}</p>`
  html+='<div class="spacer"></div>'+foot(result?btn('retry',t('再試一次','Retry'),'reset','outline'):isExam?btn('scratch',t('草稿','Scratchpad'),'edit','outline'):btn('hint',t('提示 ','Hint ')+hints+'/4','','outline','',hints===4?'disabled':''),
   result?isExam?btn('mode:guide',t('看詳解','Solution'),'book','primary'):ok?btn('advance',quiz<3?t('下一題','Next'):t('試做原題','Try exam'),'','primary'):btn('mode:guide',t('看詳解','Solution'),'book','primary'):btn('submit',t('提交答案','Submit'),'','primary','',answer===''?'disabled':''))
 }
 $('lesson').innerHTML=html
 if(mode==='guide'&&!conceal){
  if(!voiceBox.visible)voiceBox.set('q',lessons.q.findIndex(x=>x.step===step),track)
  focusText()
 }else if(voiceBox.visible)voiceBox.stop()
 if((mode==='exam'||mode==='quiz')&&result)$('lesson').querySelector('.foot').insertAdjacentHTML('beforebegin',btn('mistake',t('常見錯誤','Mistakes'),'bulb','wrongBtn'))
 if(isBuild()&&missed())$('lesson').querySelector('.messages').insertAdjacentHTML('afterend',btn('mistake',t('對照錯誤作圖','Compare diagrams'),'bulb','wrongBtn'))
 if(mode==='explore')measure()
}

function measure(){
 if(!$('measurement'))return
 let k=active||'PQ'
 let dim={PQ:1,QR:1,RS:1,PR:1,PS:1,QS:1,PO:b,QO:a,OR:a,OS:a,QM:Math.sqrt(3)/2}
 $('length').textContent=' = '+edge
 $('measurement').innerHTML=`<div>${dim[k]?k+' ≈ '+(dim[k]*edge).toFixed(2):k==='QRS'?t('△QRS 面積 ≈ ','Area of △QRS ≈ ')+(edge*edge*Math.sqrt(3)/4).toFixed(2):k}</div><small>QO / PQ = 1/√3　 θ ≈ 54.74°</small>`
}
let track=lang(),noteIndex=-1,lastFrame=-1,cameraFrom
const voiceBox=Tutor.make($('remote'),{t,speed:prefs.speed,cue:voiceCue,frame:voiceFrame})
function cancelTalk(){
 if(voiceBox.visible){track=voiceBox.lang;voiceBox.stop()}
 noteIndex=-1;active='';lastFrame=-1
}
function focusText(){
 const n=noteIndex>=0?noteIndex:lessons.q.findIndex(r=>r.step===step)
 document.querySelectorAll('[data-line]').forEach(el=>el.setAttribute('aria-current',+el.dataset.line===n?'true':'false'))
}
function voiceCue(row,n,go){
 stopMotion()
 if(step!==row.step){step=row.step;prefs.step=step;prefs.opened=true;save();eraseAll('board');inkTool='';renderLesson()}
 if(n===3&&extract>.99&&!reduce)extract=0
 cameraFrom=[angle,tilt,extract,zoom]
 noteIndex=n;active=row.key;labels=true;lastFrame=-1
 view=step===2||step===3?'top':'std'
 focusText();controls()
}
function voiceFrame(row,n,k){
 if(mode!=='guide'||conceal||n!==noteIndex)return
 const u=reduce?1:Math.min(1,k*2.8),r=u*u*(3-2*u)
 if(lastFrame===r)return
 lastFrame=r
 const target=step===2||step===3?phis.top:phis.std
 angle=cameraFrom[0]+Math.atan2(Math.sin(target[0]-cameraFrom[0]),Math.cos(target[0]-cameraFrom[0]))*r
 tilt=lerp(cameraFrom[1],target[1],r)
 extract=lerp(cameraFrom[2],step===1||step===4?1:0,r)
 zoom=lerp(cameraFrom[3],1,r)
 draw()
 if(r===1)controls()
}
function quiet(){if(voiceBox.visible){voiceBox.interrupt();active='';noteIndex=-1;lastFrame=-1;draw()}}
function numerical(){
 voiceBox.pause()
 dialog(t('代入稜長，驗證線面角','Check the angle with a real length'),`<div class="numeric"><label>${t('每條稜長','Edge length')} <i>a</i> <output id="edgeNow"></output><input id="edgeCalc" type="range" value="${edge}" min="1" max="8" step=".5"></label><div id="nums"></div><p>${t('改變稜長時，QO 和 PQ 按相同比例改變，夾角保持不變。計算時保留原值，最後才取近似值。','QO and PQ scale together, so the angle stays fixed. The calculation uses full precision and rounds only at the end.')}</p></div>`)
 const slider=$('edgeCalc')
 slider.oninput=()=>{
  const e=+slider.value,m=e*Math.sqrt(3)/2,d=m*2/3,f=d/e,deg=Math.acos(f)*180/Math.PI
  $('edgeNow').textContent=' = '+e
  $('nums').innerHTML=[['RM',e/2],['QM',`√(${e}² − ${e/2}²) ≈ ${m.toFixed(4)}`],['QO',`⅔ × QM ≈ ${d.toFixed(4)}`],['cos θ',`QO / ${e} ≈ ${f.toFixed(6)}`],['θ',`cos⁻¹(1/√3) ≈ ${deg.toFixed(4)}°`]].map(([name,value])=>`<div><b>${name}</b><span>${value}</span></div>`).join('')
 }
 slider.oninput()
}
function paint(){top();controls();renderLesson();draw()}
function resetView(){angle=.26;tilt=.45;zoom=1;view='std';persp=false;labels=true;opacity=.61;showPlane=true;edge=3;active='';spin=false;moving=false;activity++}
const phis={std:[.26,.45],top:[.26,PI/2],front:[0,.04],side:[PI/2,.04],free:[-.45,.42]}
let ani=0
function animateView(goal,slice=0,speed=860,explicit=false){
 const run=++activity,from=[angle,tilt,extract,zoom],start=performance.now();moving=true;spin=false
 const target=goal||[angle,tilt]
 if(goal)view=Object.keys(phis).find(k=>phis[k]===goal)||'free'
 function advance(now){
  if(activity!==run)return
  const u=reduce?1:clamp((now-start)/speed,0,1),k=u*u*(3-2*u)
  angle=from[0]+Math.atan2(Math.sin(target[0]-from[0]),Math.cos(target[0]-from[0]))*k
  tilt=lerp(from[1],target[1],k);extract=lerp(from[2],slice,k)
  zoom=lerp(from[3],1,k)
  draw()
  if(u<1)requestAnimationFrame(advance)
  else{moving=false;controls();if(explicit&&slice)showText(t('△PQO　正面圖','△PQO · Face-on'))}
 }
 controls();requestAnimationFrame(advance)
}
function showText(str){
 clearTimeout(selectionTimer);$('tour').textContent=str
 selectionTimer=setTimeout(()=>{$('tour').textContent=''},1900)
}
function goStep(n){
 cancelTalk();step=clamp(n,0,4);prefs.step=step;prefs.opened=true;save()
 if(inkTool)inkTool=''
 eraseAll('board');renderLesson()
 animateView(step===2||step===3?phis.top:phis.std,conceal?0:step===1||step===4?1:0,1150)
}
function chooseMode(m){
 stopFilm();work.drag=null;if(m==='build'){teacher=false;if(work.index===5)work.time=1}
 cancelTalk();resetView();mode=m;conceal=false;extract=0;quiz=0;answer='';result=false;hints=0
 inkTool='';eraseAll('board')
 if(m==='guide'){step=0;track=lang()}
 paint()
}
function attempt(){
 if(answer===''||result)return
 result=true
 const log={at:Date.now(),choice:answer,ok:+answer===(mode==='exam'?1:quizzes()[quiz][2]),hints}
 if(mode==='exam')prefs.answers.push(log)
 else{prefs.practice.push({...log,quiz});active=!log.ok&&quiz<2?quizzes()[quiz][1][answer]:''}
 prefs.opened=true;save();renderLesson();controls();draw()
}
function chooseIndex(id){
 if(result)return
 answer=''+id;renderLesson();draw()
}
function selectAt(key){
 if(!key||conceal||mode==='exam'&&!result)return
 if(mode==='quiz'&&!result){
  let ix=quizzes()[quiz][1].indexOf(key)
  if(ix>=0){chooseIndex(ix);showText(key);return}
 }
 if(mode==='guide')quiet()
 active=key;showText(key==='QRS'?t('底面 QRS','Base QRS'):key==='O'?t('垂足 O','Foot O'):key)
 measure();draw()
}
function changeZoom(delta){zoom=clamp(zoom*delta,.64,1.85);draw()}
function stopMotion(){activity++;moving=false;spin=false}
function rotateBy(dx,dy){
 if(noteIndex>=0)quiet()
 stopMotion();if(extract>.01){extract=0;controls()}
 const wasAbove=tilt>1.52;angle+=dx;tilt=clamp(tilt+dy,-1.35,PI/2);view='free';if(wasAbove!==(tilt>1.52))controls();if($('camera'))$('camera').value=view;draw()
}
function autoRotate(){
 if(spin){stopMotion();controls();return}
 const run=++activity;spin=true;moving=false;extract=0;view='free';controls()
 let prev=performance.now()
 const tick=now=>{if(!spin||activity!==run)return;angle+=Math.min(80,now-prev)*.00048;prev=now;draw();requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
let touched=new Map(),startDrag=null
const pos=ev=>[ev.clientX,ev.clientY],gap=()=>{let [i,j]=touched.values();return Math.hypot(i[0]-j[0],i[1]-j[1])}
scene.onpointerdown=e=>{
 if(e.button!==0||isFilm())return
 scene.setPointerCapture(e.pointerId);touched.set(e.pointerId,pos(e));startDrag={x:e.clientX,y:e.clientY,moved:touched.size>1}
 if(isBuild()){
  work.drag=null
  const r=scene.getBoundingClientRect()
  if(touched.size===1&&[1,2].includes(work.index))startDrag.key=nearestKey(e.clientX-r.left,e.clientY-r.top,20)
 }
 if(spin||moving){stopMotion();extract=extract>.5?1:0;controls();draw()}
}
scene.onpointermove=e=>{
 if(!touched.has(e.pointerId))return
 let old=touched.get(e.pointerId)
 if(touched.size===2){const previous=gap();touched.set(e.pointerId,pos(e));if(previous>0)changeZoom(gap()/previous);return}
 let dx=e.clientX-old[0],dy=e.clientY-old[1]
 if(startDrag&&!startDrag.moved&&Math.hypot(e.clientX-startDrag.x,e.clientY-startDrag.y)<4)return
 if(startDrag)startDrag.moved=true
 if(isBuild()&&startDrag?.key){
  const r=scene.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=nearestKey(x,y)
  work.drag={start:startDrag.key,to:k?points[k]:v(x,y)}
  draw();return
 }
 rotateBy(dx*.008,dy*.007);touched.set(e.pointerId,pos(e))
}
scene.onpointerup=e=>{
 touched.delete(e.pointerId)
 if(isBuild()&&startDrag&&(!startDrag.moved||work.drag)){
  const r=scene.getBoundingClientRect()
  constructionTap(e.clientX-r.left,e.clientY-r.top);startDrag=null;return
 }
 if(startDrag&&!startDrag.moved){
  const rect=scene.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  let tag='',dist=22
  for(let [k,p] of Object.entries(points)){
   let d=Math.hypot(x-p.x,y-p.y);if(d<dist){dist=d;tag=k}
  }
  if(!tag){
   dist=15
   for(let {tag:k,i,j} of hits){const d=distTo(i,j,x,y);if(d<dist){dist=d;tag=k}}
  }
  if(!tag&&mode==='explore'&&points.R){
   const turn=(u,v)=>(v.x-u.x)*(y-u.y)-(x-u.x)*(v.y-u.y)
   let {Q,R,S}=points
   const z=[turn(Q,R),turn(R,S),turn(S,Q)]
   if(z.every(x=>x>=0)||z.every(x=>x<=0))tag='QRS'
  }
  selectAt(tag)
 }
 startDrag=null
}
scene.onpointercancel=e=>{touched.delete(e.pointerId);startDrag=null;work.drag=null;draw()}
scene.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();changeZoom(Math.exp(-e.deltaY*.004))}},{passive:false})
scene.onkeydown=e=>{
 if(isFilm())return
 let q={ArrowUp:[0,.1],ArrowDown:[0,-.1],ArrowLeft:[-.12,0],ArrowRight:[.12,0]}[e.key]
 if(q){rotateBy(...q);e.preventDefault()}
 if(['+','=','-'].includes(e.key)){changeZoom(e.key==='-'?.88:1.14);e.preventDefault()}
}
const strokes={board:[],scratch:[]}
function inkDraw(id){
 const c=$(id);if(!c)return
 const ctx=c.getContext('2d'),w=c.width,h=c.height
 ctx.clearRect(0,0,w,h)
 for(let {tool,pts} of strokes[id]){
  ctx.beginPath();ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=(tool==='eraser'?23:tool==='mark'?14:3)*2
  ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over'
  ctx.strokeStyle=tool==='mark'?'#ffdf5266':id==='board'?'#fff':'#123fb2'
  for(let [x,y] of pts)ctx.lineTo(w*x,h*y)
  ctx.stroke()
 }
}
function eraseAll(id){strokes[id]=[];inkDraw(id)}
function setBoard(id){
 let c=$(id),down=false
 function paintPoint(ev){
  const r=c.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top
  if(id==='board'&&inkTool==='laser'){Object.assign($('marker').style,{display:'block',left:x-8+'px',top:y-8+'px'});return}
  if(!down)return
  strokes[id].at(-1)?.pts.push([x/r.width,y/r.height]);inkDraw(id)
 }
 c.onpointerdown=e=>{down=true;c.setPointerCapture(e.pointerId);if(id==='scratch'||inkTool!=='laser')strokes[id].push({tool:id==='board'?inkTool:'edit',pts:[]});paintPoint(e)}
 c.onpointermove=paintPoint;c.onpointerup=c.onpointercancel=()=>{down=false;$('marker').style.display='none'}
 c.onpointerleave=()=>$('marker').style.display='none'
 fitInk(id)
}
function fitInk(id){const c=$(id);if(!c)return;c.width=2*c.clientWidth;c.height=2*c.clientHeight;inkDraw(id)}
function dialog(title,body){const m=$('modal');m.innerHTML=`<div class="between"><h2>${title}</h2>${btn('close','','close','icon',t('關閉','Close'))}</div>`+body;m.showModal()}
function scratch(){dialog(t('我的草稿','Scratchpad'),`<canvas id="scratch"></canvas><div class="row">${btn('backInk',t('復原','Undo'),'undo','soft')+btn('clearInk',t('清除','Clear'),'clear','outline')+btn('close',t('完成','Done'),'check','primary')}</div>`);setBoard('scratch')}
const topics={angle:['線面角與仰角','Line–plane angles'],fold:['摺疊與傾斜','Folding and tilting'],dihedral:['二面角','Dihedral angles'],projection:['正投影','Projections'],prism:['棱柱與截面','Prisms and sections'],solid:['體積','Volume'],circ:['外心','Circumcentre'],mixed:['三角形的心比較','Multiple centres'],ortho:['垂心','Orthocentre'],in:['內心','Incentre']}
let category=-1
function bank(){
 quiet();stopMotion();if(isBuild()){stopFilm();controls()}
 category=-1
 let years=Array.from({length:15},(_,i)=>[2026-i,2026-i])
 const sel=(id,n,items)=>pick(id,n,[['',n],...items],'')
 dialog(t('幾何題庫','Geometry collection'),`<div class="selector">${[[-1,t('全部 51','All 51')],[0,t('立體三角 27','3D trig 27')],[1,t('三角形的心 24','Centres 24')]].map(([id,s])=>btn('category:'+id,s,'',id===-1?'selected':'')).join('')}</div>
 <input type="search" id="find" placeholder="${t('搜尋年份、題號或關鍵詞','Search by year, number or title')}" aria-label="${t('搜尋','Search')}">
 <div class="selector">${sel('year',t('年份','Year'),years)}${sel('paper',t('試卷','Paper'),[[1,t('卷一','P1')],[2,t('卷二','P2')]])}${sel('topic',t('課題','Topic'),Object.entries(topics).map(([k,a])=>[k,a[+en]]))}</div>
 <div class="selector">${sel('level',t('建議難度','Level'),[[1,t('基礎','Basic')],[2,t('進階','Core')],[3,t('挑戰','Stretch')]])}${sel('status',t('狀態','Status'),[['done',t('已作答','Tried')],['wrong',t('曾答錯','Missed')],['star',t('收藏','Saved')]])}${btn('unfilter',t('重設','Reset'))}</div>
 <p class="sub">${t('51 題均可在研習室內開啟。','All 51 questions open in the lab.')}</p>
 <div id="resume"></div><div id="list" class="catalog"></div>`)
 $('find').oninput=filterBank; filterBank()
}
function filterBank(){
 const txt=$('find').value.toLowerCase().replace(/[ -]/g,'')
 let rows=[...BANK].sort((a,b)=>(b.key===qkey)-(a.key===qkey)).filter(q=>{
  const c=q.key===qkey,other=records.row[q.key]||{}
  return (category===-1||category===q.cat)&&['year','paper','topic','level'].every((k,j)=>!$(k).value||$(k).value==[q.key.split('-')[0],q.paper,q.topic,q.lvl][j])&&(!txt||(q.key.replace('-','q')+q.key.replace('-','')+q.zh+q.en).toLowerCase().replaceAll(' ','').includes(txt))&&(!$('status').value||($('status').value==='star'?prefs.stars.includes(q.key):($('status').value==='wrong'?other.missed||(c&&prefs.answers.some(a=>!a.ok)):other.attempted||other.constructed||(c&&prefs.answers.length))))
 })
 $('resume').innerHTML=`<div class="between"><small>${rows.length} ${t('題','results')} · ${t('本題作答','Q40 attempts')} ${prefs.answers.length}</small>${prefs.opened?btn('resume',t('繼續學習','Continue')+' · '+(prefs.step+1)+'/5','','soft'):''}</div>`
 $('list').innerHTML=rows.map(q=>{
  const title=`<span><strong>${q.key.replace('-',' Q')}　${en?q.en:q.zh}</strong><small>${t('卷','P')+q.paper} · ${topics[q.topic][+en]} · ${q.key===qkey?'Lab 2.0':'Lab 2.0'}</small></span>`
  return `<div>${q.key===qkey?btn('new',title,'cube','tile'):`<a class="tile" href="classroom.html?lang=${lang()}&q=${q.key}">${ic(q.cat?'tri':'cube')}${title}</a>`}${btn('star:'+q.key,'','bookmark','star'+(prefs.stars.includes(q.key)?' on':''),t('收藏 ','Save ')+q.key,'aria-pressed="'+prefs.stars.includes(q.key)+'"')}</div>`
 }).join('')||`<p class="sub">${t('未有符合條件的題目，請重設篩選。','No matching questions. Reset the filters to start over.')}</p>`
}

async function toggleFull(){
 if(expanded){
  if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
  expanded=false
 }else{
  expanded=true
  try{if($('stage').requestFullscreen)await $('stage').requestFullscreen()}catch{}
 }
 document.body.classList.toggle('expanded',expanded);controls()
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){expanded=false;document.body.classList.remove('expanded');controls()}})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const [act,n]=el.dataset.act.split(':')
 if(isBuild()&&['node','stage','restart','restartStep','tryExample','forward','buildHint','deleteDot','filmview','pausefilm','returnFilm','derive'].includes(act)){buildActions(act,n);return}
 if(['choose','hint','step','prev','next','advance','submit','retry','voice','prevLine','nextLine','replay','mode'].includes(act)){
  const y=window.scrollY
  if(y>0)requestAnimationFrame(()=>{if(window.scrollY<y-2)window.scrollTo(0,y)})
 }
 if(['slice','spin','reset'].includes(act))quiet()
 switch(act){
  case 'full':toggleFull();break
  case 'lang':cancelTalk();en=!en;track=lang();prefs.lang=lang();save();paint();break
  case 'teacher':cancelTalk();teacher=!teacher;conceal=false;inkTool='';eraseAll('board');if(mode!=='guide')chooseMode('guide');paint();if(teacher)toast(t('左右鍵切換步驟，H 鍵遮蓋解說。','Use left/right to step. H hides the solution.'));break
  case 'hide':cancelTalk();conceal=!conceal;goStep(step);controls();break
  case 'ink':if(n==='clear')eraseAll('board');else if(n==='undo'){strokes.board.pop();inkDraw('board')}else inkTool=inkTool===n?'':n;controls();break
  case 'mode':chooseMode(n);break
  case 'step':goStep(+n);break
  case 'prev':goStep(step-1);break
  case 'next':if(step<4)goStep(step+1);else chooseMode('exam');break
  case 'fnext':goStep((step+1)%5);break
  case 'plus':case 'minus':changeZoom(act==='plus'?1.16:1/1.16);break
  case 'reset':resetView();extract=0;controls();if(mode==='explore')renderLesson();draw();break
  case 'slice':if(mode==='quiz'&&!result){hints=Math.max(3,hints);renderLesson()}animateView(phis.std,extract>.5?0:1,1450,true);break
  case 'labels':labels=!labels;controls();draw();break
  case 'spin':autoRotate();break
  case 'pick':if(extract&&['QM','QRS'].includes(n)){extract=0;controls()}selectAt(n);renderLesson();break
  case 'proj':persp=!persp;renderLesson();draw();break
  case 'xray':showPlane=!showPlane;renderLesson();draw();break
  case 'line':voiceBox.jump(+n,true);break
  case 'numbers':numerical();break
  case 'mistake':voiceBox.pause();stopFilm();Mistakes.open(t,'q',isBuild()?[0,0,0,1,1,3][work.index]:mode==='quiz'?[0,0,1,3][quiz]:mode==='exam'?([1,3,0,2][+answer]??0):[0,1,2,2,3][step]);break
  case 'choose':chooseIndex(n);break
  case 'submit':attempt();break
  case 'retry':case 'advance':
   if(act==='advance'&&quiz===3){chooseMode('exam');break}
   if(act==='advance')quiz++
   result=false;answer='';hints=0;active='';extract=0;resetView();renderLesson();controls();draw();break
  case 'hint':hints=Math.min(4,hints+1);prefs.hints++;save();renderLesson();controls();draw();break
  case 'scratch':scratch();break
  case 'clearInk':eraseAll('scratch');break
  case 'backInk':strokes.scratch.pop();inkDraw('scratch');break
  case 'bank':bank();break
  case 'close':$('modal').close();break
  case 'category':category=+n;document.querySelectorAll('[data-act^="category:"]').forEach(b=>b.classList.toggle('selected',b===el));$('topic').value='';filterBank();break
  case 'unfilter':$('modal').close();bank();break
  case 'resume':case 'new':$('modal').close();chooseMode('guide');goStep(act==='new'?0:prefs.step);break
  case 'star':prefs.stars=prefs.stars.includes(n)?prefs.stars.filter(k=>k!==n):prefs.stars.concat(n);save();top();if($('modal').open)filterBank();break
 }
})
document.addEventListener('input',e=>{
 const x=e.target
 if(x.id==='timeBar'){
  stopFilm();work.compare='pair';work.time=+x.value/1000;work.direction=1
  const play=$('modelbar').querySelector('[data-act="pausefilm"]')
  play.innerHTML=ic(work.time===1?'reset':'play')
  play.title=work.time===1?t('重播動畫','Replay animation'):t('播放動畫','Play animation')
  play.setAttribute('aria-label',play.title)
  document.querySelectorAll('.switchViews button').forEach(b=>{let current=b.dataset.act==='filmview:pair';b.classList.toggle('live',current);b.setAttribute('aria-pressed',String(current))})
  draw()
 }
 if(x.id==='scale'){edge=+x.value;zoom=.7+.1*edge;measure();draw()}
 if(x.id==='fade'){opacity=1-x.value*.01;draw()}
})
document.addEventListener('change',e=>{
 let v=e.target.value
 switch(e.target.id){
 case 'camera':quiet();animateView(phis[v]);break
 case 'year':case 'paper':case 'topic':case 'level':case 'status':filterBank();break
 }
})
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.key==='Escape'&&expanded){toggleFull();return}
 if(teacher&&e.target!==scene&&mode==='guide'){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();goStep(step+(e.key==='ArrowRight'?1:-1))}
  if(e.key.toLowerCase()==='h'){conceal=!conceal;goStep(step);controls()}
 }
})
window.addEventListener('pagehide',()=>{cancelTalk();stopMotion()})
const observer=new ResizeObserver(()=>{
 W=scene.clientWidth;H=scene.clientHeight;scene.setAttribute('viewBox','0 0 '+W+' '+H);fitInk('board');fitInk('scratch');draw()
})
observer.observe($('screen'));setBoard('board');paint()
if(args.get('catalog')==='1')bank()
if(args.get('redo')==='quiz'){chooseMode('quiz');quiz=Math.max(0,Math.min(quizzes().length-1,Number(args.get('part'))|0));renderLesson();controls();draw()}
if(args.get('redo')==='build'){chooseMode('build');buildGo(Math.max(0,Math.min(5,Number(args.get('part'))|0)))}

