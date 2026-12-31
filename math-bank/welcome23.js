(()=>{
 const box=document.getElementById('welcome23'),key='math.guide.welcome23.'+HubNav.role
 if(window.guideSample23||incoming.has('demo')||incoming.has('panel'))return
 try{if(localStorage.getItem(key)&&!incoming.has('welcome'))return}catch{}
 const guide='guide/index.html?lang='+L()+'&role='+HubNav.role
 box.innerHTML=`<a href="${guide}&tour=1">${HubNav.glyph('Sparkles',20)}<strong>${HubNav.teacher?t('試用示例班級','Explore a sample class'):t('首次使用？試答一題','New here? Try one question')}</strong><span>${t('互動導覽','Take a tour')}${HubNav.glyph('ChevronRight',17)}</span></a><button type="button" aria-label="${t('略過導覽','Skip tour')}">${HubNav.glyph('X',18)}</button>`
 box.hidden=false
 box.addEventListener('click',e=>{
  if(!e.target.closest('button,a'))return
  try{localStorage.setItem(key,'1')}catch{}
  box.hidden=true
 })
})()
