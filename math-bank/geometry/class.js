
function basis5(m){
 const [a,e]=m.view
 return [[cos(a),-sin(a),0],[sin(a)*sin(e),cos(a)*sin(e),cos(e)]]
}
function rotate5([u,v],P,tri,f){
 const [A,B,C]=[...tri].map(k=>P[k]),normal=unit(cross(minus(B,A),minus(C,A))),old=unit(cross(u,v))
 if(dot(normal,old)<0)normal.splice(0,3,...mul(normal,-1))
 const axis=unit(cross(old,normal)),theta=Math.acos(Math.min(1,dot(normal,old)))*f
 if(len(axis)<1e-8)return [u,v]
 const R=w=>add(add(mul(w,Math.cos(theta)),mul(cross(axis,w),Math.sin(theta))),mul(axis,dot(axis,w)*(1-Math.cos(theta))))
 return [R(u),R(v)]
}
function graph5(m,code,col,frac=0,extract=false){
 const P=m.P,tri=task().tri,s=letters(code),sel=[...s],tkeys=[...tri],active=extract?tkeys:[...new Set([...letters(task().error),...letters(task().target)])],verts=Object.keys(P).filter(k=>!m.skip.includes(k))
 let [u,v]=rotate5(basis5(m),P,tri,frac),raw=k=>{let p=typeof k==='string'?P[k]:k;return [dot(u,p),-dot(v,p)]}
 const fit=keys=>{
  const xs=keys.map(k=>raw(k)[0]),ys=keys.map(k=>raw(k)[1]),dx=Math.max(...xs)-Math.min(...xs),dy=Math.max(...ys)-Math.min(...ys)
  return [Math.min(295/(dx||1e-6),166/(dy||1e-6)),Math.min(...xs)+dx/2,Math.min(...ys)+dy/2]
 }
 let fit0=fit(verts),fit1=fit(tkeys)
 const [z,x,y]=fit0.map((a,i)=>a+(fit1[i]-a)*frac),pt=k=>{let [a,b]=raw(k);return [180+(a-x)*z,117+(b-y)*z]}
 const pts=row=>[...row].map(k=>pt(k).join(',')).join(' ')
 let body=`<g opacity="${Math.max(0,.82-frac*1.35)}">`
 for(let [keys] of m.faces)body+=`<polygon points="${pts(keys)}" fill="#508cfb" fill-opacity=".14"/>`
 for(let [keys,,,dash] of m.lines)body+=`<polyline points="${pts(keys)}" stroke="#80a7ee" fill="none" stroke-width="1.9" stroke-dasharray="${dash?'5 4':'none'}"/>`
 body+='</g>'
 const poly=sel.length===3&&!code.startsWith('^'),tag=poly?'polygon':'polyline'
 if(sel.length>1)body+=`<${tag} points="${pts(sel)}" stroke="${col}" stroke-width="4" stroke-linejoin="round" fill="${poly?col:'none'}" fill-opacity=".14"/>`
 if(code.startsWith('^')){
  let [a,o,b]=sel.map(pt),aa=unit(minus(a,o)),bb=unit(minus(b,o)),r=Math.min(22,len(minus(a,o))*.5,len(minus(b,o))*.5)
  let m1=add(o,mul(aa,r)),m2=add(o,mul(bb,r)),sweep=aa[0]*bb[1]>aa[1]*bb[0]?1:0
  body+=`<path d="M${o} L${m1} A${r} ${r} 0 0 ${sweep} ${m2}Z" fill="${col}" fill-opacity=".38" stroke="${col}"/>`
 }
 if(extract&&frac>.97)for(let [i,k] of tkeys.entries()){
  let a=tkeys[(i+1)%3],b=tkeys[(i+2)%3],dir=c=>unit(minus(P[c],P[k]))
  if(Math.abs(dot(dir(a),dir(b)))<1e-6){
   let o=pt(k),r=Math.min(12,len(minus(pt(a),o))*.25,len(minus(pt(b),o))*.25),h=mul(unit(minus(pt(a),o)),r),j=mul(unit(minus(pt(b),o)),r)
   body+=`<polyline points="${add(o,h)} ${add(o,add(h,j))} ${add(o,j)}" stroke="#65f1d6" stroke-width="2" fill="none"/>`
  }
 }
 const reserved=active.map(pt)
 for(let k of [...new Set([...sel,...active])]){
  let o=pt(k),c=sel.includes(k)?col:'#c8dafd'
  body+=`<circle cx="${o[0]}" cy="${o[1]}" r="${sel.includes(k)?5:3}" fill="${c}" stroke="#10255b" />`
  let best=-1e8,at
  for(let r of [17,26,37,49])for(let j=0;j<16;j++){
   const p=add(o,[r*cos(22.5*j),r*sin(j*22.5)])
   if(p[0]<11||p[1]<13||p[0]>349||p[1]>221)continue
   let score=Math.min(24,...reserved.map(w=>len(minus(w,p))))-r*.34+len(minus(p,[180,117]))*.035
   if(score>best){best=score;at=p}
  }
  if(!at)continue
  if(len(minus(o,at))>25)body+=`<path d="M${o} L${at}" stroke="${c}"/>`
  reserved.push(at)
  body+=`<text x="${at[0]}" y="${at[1]+6}" text-anchor="middle" fill="${c}" stroke="#0e2b65" stroke-width="4" paint-order="stroke" font-size="19" font-family="Georgia,serif" font-weight="bold">${k}</text>`
 }
 return `<svg viewBox="0 0 360 234" class="plane5" role="img" aria-label="${codeName(code)}">${body}</svg>`
}
function compare5(){
 let a=task(),m=targetModel()
 open5(t('常見錯法','Common error')+' · '+ref(q),`<div class="popInner"><h2>${setText(a.prompt)}</h2><div class="pair5">${[a.error,a.target].map((s,i)=>`<div class="mini5 ${i?'yes':'no'}"><b>${i?t('✓ 正確','✓ Correct'):t('✕ 易錯','✕ Common error')}　${codeName(s)}</b>${graph5(m,s,i?'#65ffd5':'#ff8b93')}</div>`).join('')}</div><p>${setText(a.reason)}</p><div class="buttons5">${b5('redo',t('重新作圖','Try again'),'practice','prime')+b5('slice',t('抽出 △','Extract △')+a.tri,'cube')}</div></div>`)
}
let movie5=0
$('#pop').onclose=()=>cancelAnimationFrame(movie5)
function extract5(){
 const a=task(),m=targetModel(),tri=a.tri,s=steps()[a.n]
 const angles=[...tri].map((k,i)=>{
  const b=tri[(i+1)%3],c=tri[(i+2)%3],u=unit(minus(m.P[b],m.P[k])),v=unit(minus(m.P[c],m.P[k]))
  return '∠'+b+k+c+' ≈ '+fmt(Math.acos(Math.max(-1,Math.min(1,dot(u,v))))/rad,1)+'°'
 })
 open5(t('抽出三角形','Extract triangle')+' · '+ref(q),`<div class="popInner"><h2>${s[0]}</h2><div class="pair5"><div class="mini5"><b>${t('原圖','Original')} · △${tri}</b>${graph5(m,tri,'#ffdb66',0,true)}</div><div class="mini5"><b>${t('正視圖','Front view')} · △${tri}</b><div id="film5"></div></div></div><div class="caption5">${t('模型角度（示意值）','Model angles (illustrative)')}<div>${angles.join('　')}</div></div><div class="buttons5">${b5('replay5',t('重播','Replay'),'again')+b5('reverse5',t('放回','Return'),'cube')+b5('solve',t('前往步驟 ','Go to step ')+(a.n+1),'book','prime')}</div><p>${s[1]}</p><div class="cal5" id="calc5"></div></div>`)
 $('#calc5').textContent=s[2]
 const play=reverse=>{
  cancelAnimationFrame(movie5);let now=performance.now()
  function animate(ms){
   const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(0,Math.min(1,(ms-now)/1650)),e=f*f*(3-2*f)
   const el=$('#film5');if(!el)return
   el.innerHTML=graph5(m,tri,'#ffdb66',reverse?1-e:e,true)
   if(f<1)movie5=requestAnimationFrame(animate)
  }animate(now)
 }
 $('[data-do=replay5]').onclick=()=>play(false);$('[data-do=reverse5]').onclick=()=>play(true);play(false)
}
function buildExam(){
 let mc=!!task().ans,box=$('#testBox')
 box.innerHTML=`<div class="testTop">${icon5('exam')}${t('獨立作答','Exam attempt')} · ${ref(q)}</div><div class="testContent">
 <label for="draft5">${mc?t('草稿（可選填）','Working (optional)'):t('寫下各部分的算式及答案','Show your working and answers for each part')}</label>
 <textarea id="draft5" rows="${mc?4:10}" spellcheck="false"></textarea>
 ${mc?`<div id="mc5">${[...'ABCD'].map(k=>b5('pick'+k,k,'','',`aria-pressed="${examChoice===k}" ${examSent?'disabled':''}`)).join('')}</div>`:''}
 <div class="buttons5">${examSent?b5('retest',t('再試','Retry'),'again')+b5('solution',t('逐步解說','Go to lesson'),'book','prime'):b5('submit',mc?t('提交答案','Submit'):t('完成並自行核對','Finish & self-check'),'exam','prime')}</div>
 <div id="review5" role="status"></div></div>`
 const draft=$('#draft5');draft.value=examDraft;draft.readOnly=examSent;draft.oninput=()=>{examDraft=draft.value}
 if(examSent){
  const ok=task().ans===examChoice,w=$('#review5')
  w.innerHTML=`<h3>${mc?(ok?t('答對了','Correct'):t('再看一次','Review'))+' · '+t('答案 ','Answer ')+task().ans:t('逐步核對，不作自動評分','Self-check · no automatic grading')}</h3><p>${setText(task().reason)}</p>${steps().map(([h,b],i)=>`<details><summary>${i+1}. ${h}</summary><p>${b}</p><div class="cal5" id="w${i}"></div></details>`).join('')}<div class="buttons5">${b5('compare',t('錯法對照','Compare'),'compare')+b5('redo',t('圖上練習','Construct'),'practice')}</div>`
  steps().forEach((s,i)=>$('#w'+i).textContent=s[2])
  if(!mc){
   w.insertAdjacentHTML('beforeend','<div id="self6" class="buttons5"></div>');report6()
  }
  w.insertAdjacentHTML('beforeend','<a class="my6" href="index.html?progress=1&lang='+lang5()+'">'+t('查看進度與重溫清單','Review my progress')+' →</a>')
 }
}
function solve5(n){
 $('#pop').close();restoreStep=n;changeMode('guide')
 if(step!==n)jump(n)
 if(smallLab.matches)$('#stage').scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 const a=b.dataset.do
 if(['guide','practice','explore','exam'].includes(a)){if(a!==pathMode)changeMode(a);return}
 if(a.startsWith('point')){point(a.slice(5));return}
 if(a.startsWith('pick')){examChoice=a.slice(4);for(let x of document.querySelectorAll('#mc5 button'))x.setAttribute('aria-pressed',x.textContent===examChoice);return}
 switch(a){
  case 'once':holdNext=false;singleCue=true;beginNarration(false,false,true);break
  case 'manual':manualCue=!manualCue;syncLine();break
  case 'mute':$('#track').value=track===2?String(+en):'2';$('#track').onchange({target:$('#track')});break
  case 'question':$('#paper').open=true;$('#paper').scrollIntoView({block:'start'});break
  case 'reset':chosen='';passed=null;hintN=0;practice()?showTask():chooseButtons();draw();break
  case 'undo':chosen=chosen.slice(0,-1);passed=null;showTask();draw();break
  case 'hint':if(hintN>=4)break;hintN++;journal6.add(key5(),'hint',null,'',hintN);showTask();draw();break
  case 'slice':extract5();break
  case 'compare':compare5();break
  case 'close':$('#pop').close();break
  case 'redo':$('#pop').close();changeMode('practice');break
  case 'solve':solve5(task().n);break
  case 'solution':solve5(0);break
  case 'submit':
   if(!(task().ans?examChoice:examDraft.trim())){$('#review5').textContent=task().ans?t('請先選答案。','Choose an answer.'):t('請先寫下你的算式或答案。','Enter your working first.');return}
   if(examSent)return;examSent=true;self6=null;journal6.add(key5(),'exam',task().ans?task().ans===examChoice:null,examChoice);remember({attempted:true,...(task().ans?{examCorrect:task().ans===examChoice,...(task().ans!==examChoice?{missed:true}:{})}:{})});buildExam();break
  case 'teach':start6();break
  case 'right6':case 'wrong6':
   if(!examSent||task().ans||self6!==null)return
   self6=a==='right6';journal6.add(key5(),'check',self6);if(!self6)remember({missed:true});report6();break
  case 'retest':self6=null;examSent=false;examChoice=examDraft='';buildExam();break
 }
})
