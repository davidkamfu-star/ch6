'use strict'
const HubNav=(()=>{
 const H=Hub21, home=!!document.getElementById('study21'), params=new URLSearchParams(location.search)
 const role=H.mode(home?location.search:''),teacher=role==='teacher',demo=params.get('demo')==='1'
 const root=/\/(geometry|revision|paper2)\//.test(location.pathname)?'../':''
 const english=()=>document.documentElement.lang.startsWith('en'),l=(zh,en)=>english()?en:zh
 const attr=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const url=x=>H.link(typeof x==='string'?H.by[x]:x,l('zh','en'),root,demo)+((x==='help'||x.id==='help')?'&role='+role:'')
 const special={Cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',Home:'<path d="m3 10 9-8 9 8v10q0 2-2 2h-5v-8h-4v8H5q-2 0-2-2z"/>',Grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'}
 const glyph=(k,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${special[k]||svgPaths[k]||special.Grid}</svg>`
 const label=x=>l(x.zh,x.en), box=x=>`<i class="h21-symbol h21-t${x.g??1}">${glyph(x.icon,22)}</i>`
 const shortcut=id=>{const x=H.by[id];return `<a class="h21-card" href="${attr(url(x))}">${box(x)}<span>${label(x)}</span></a>`}
 let pinned=H.pins(role),index,kind='all',max=24,results=[],edit=false
 const dlg=document.createElement('dialog')
 dlg.id='hubModal21';dlg.setAttribute('aria-labelledby','h21-title')
 document.body.appendChild(dlg)
 const $=s=>dlg.querySelector(s)
 function fitDialog(){
  if(!window.visualViewport||!dlg.open)return
  const viewport=window.visualViewport
  const keyboard=window.innerHeight-viewport.height>110&&viewport.scale===1
  dlg.classList.toggle('h22-keyboard',keyboard)
  if(keyboard){
   dlg.style.setProperty('--h22-top',viewport.offsetTop+'px')
   dlg.style.setProperty('--h22-height',Math.floor(viewport.height)+'px')
  }
 }
 if(window.visualViewport){
  window.visualViewport.addEventListener('resize',fitDialog)
  window.visualViewport.addEventListener('scroll',fitDialog)
 }
 function display(content){
  dlg.innerHTML=content
  if(!dlg.open){dlg.showModal();document.documentElement.classList.add('h21-lock')}
  fitDialog();$('.h21-scroll').scrollTop=0
 }
 dlg.addEventListener('close',()=>{document.documentElement.classList.remove('h21-lock')})
 const button=(act,name,k)=>`<button type="button" data-h21="${act}" title="${name}" aria-label="${name}">${glyph(k,21)}</button>`
 const title=(v,first)=>`<div class="h21-head">${first}<h2 id="h21-title">${v}</h2>${button('close',l('關閉','Close'),'X')}</div>`
 const cats=()=>({all:l('全部','All'),tools:l('功能','Tools'),notes:l('筆記','Notes'),p1:l('卷一','Paper 1'),p2:l('卷二','Paper 2'),'3d':'3D',labs:l('公式','Formulas')})
 function search(filter=0){
  if(!safe()&&!dlg.open)return
  if(!index)index=H.catalogue(Index21)
  kind=['all','p1','p2','3d'][filter]||'all'
  const name=l('統一搜尋','Search the Hub')
  display(title(name,button('menu',l('快捷選單','Quick menu'),'Grid'))+
   `<label class="h21-input">${glyph('Search',23)}<input id="h21-query" type="search" autocomplete="off" aria-label="${name}" placeholder="${l('輸入課題、功能或 2025 卷二 Q40','Topic, tool or 2025 P2 Q40')}"></label>
   <div class="h21-filters">${Object.entries(cats()).map(([k,v])=>`<button type="button" data-kind21="${k}">${v}</button>`).join('')}</div><div id="h21-count" role="status"></div><div class="h21-scroll"></div>`)
  $('#h21-query').oninput=()=>run()
  $('#h21-query').onkeydown=e=>{
   if(e.isComposing)return
   const first=$('.h21-result')
   if(first&&e.key==='Enter'){e.preventDefault();first.click()}
   if(first&&e.key==='ArrowDown'){e.preventDefault();first.focus()}
  }
  run();$('#h21-query').focus({preventScroll:true})
  const sel=$('[aria-pressed=true]'),bar=$('.h21-filters')
  if(sel&&bar.scrollWidth>bar.clientWidth)bar.scrollLeft=sel.offsetLeft-bar.clientWidth/2+sel.offsetWidth/2
 }
 function run(more=false){
  const list=$('.h21-scroll'),names=cats()
  if(!more){
   dlg.querySelectorAll('[data-kind21]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind21===kind)))
   results=H.find(index,$('#h21-query').value,kind,role)
   max=24;list.scrollTop=0
  }else max+=24
  $('#h21-count').textContent=results.length+l(' 項結果',' results')
  list.innerHTML=results.slice(0,max).map(x=>{
   const paper=l('卷'+(x.p===1?'一':'二'),'Paper '+x.p)
   const group=x.kind==='tools'?H.groups[x.g][+english()]:names[x.kind]
   const tag=x.year?[x.year+' Q'+x.num,paper,x.band,x.kind==='3d'?l('3D 講解','3D lesson'):''].filter(Boolean).join(' · '):group
   return `<a class="h21-result" href="${attr(url(x))}">${box(x)}<span>${attr(label(x))}<small>${tag}</small></span></a>`
  }).join('')+(results.length>max?`<button type="button" class="h21-more" data-h21="more">${l('顯示更多','Show more')}</button>`:'')||
   `<div class="h21-none">${glyph('ScanSearch',34)}<b>${l('找不到相符項目','No matches')}</b><span>${l('試試「三角學」或「2025 Q40」','Try “trigonometry” or “2025 Q40”')}</span><button type="button" data-h21="search">${l('清除篩選','Clear filters')}</button></div>`
  if(more)list.children[max-24]?.focus({preventScroll:true})
 }
 const modeBar=()=>`<div class="h21-modes">${['home','teach'].map((id,i)=>`<a href="${attr(url(id))}"${+teacher===i?' aria-current="true"':''}>${glyph(i?'GraduationCap':'BookOpen',18)}${i?l('教師模式','Teacher'):l('學生模式','Student')}</a>`).join('')}</div>`
 const cards=()=>pinned.map(shortcut).join('')||`<button type="button" data-h21="edit">${l('選擇常用捷徑','Choose shortcuts')}</button>`
 function menu(settings=false){
  if(!safe()&&!dlg.open)return
  edit=settings
  const groups=teacher?[3,2,0,1]:[0,1,2,3]
  display(title(l('快捷選單','Quick menu'),button('search',l('統一搜尋','Search the Hub'),'Search'))+
   `<div class="h21-scroll">${modeBar()}<a class="help23menu" href="${attr(url('help'))}">${glyph('CircleHelp')}${l('使用指南及互動導覽','User guide & guided tours')}${glyph('ChevronRight',18)}</a><div class="h21-line"><strong>${l('常用捷徑','Shortcuts')} <span id="h21-n"></span></strong><button type="button" data-h21="edit">${edit?l('完成','Done'):l('編輯','Edit')}</button></div>
   <div class="h21-cards"></div><div id="h21-tip" role="status"></div>
   ${groups.map(g=>`<h3>${H.groups[g][+english()]}</h3><div class="h21-items">${H.items.filter(x=>x.g===g).map(x=>`<div><a href="${attr(url(x))}">${box(x)}${label(x)}</a>${edit?`<button type="button" data-pin21="${x.id}"></button>`:''}</div>`).join('')}</div>`).join('')}</div>`)
  refresh()
  $('[data-h21="close"]').focus({preventScroll:true})
 }
 function sync(){
  pinned=H.pins(role)
  if(home&&document.getElementById('shortcuts21'))document.getElementById('shortcuts21').innerHTML=cards()
  if(dlg.open&&$('#h21-n'))refresh()
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
 window.addEventListener('storage',e=>{if(e.key===H.pinKey(role))sync()})
 function refresh(){
  $('.h21-cards').innerHTML=edit?pinned.map(id=>'<button type="button" class="h21-card" data-remove21="'+id+'" aria-label="'+l('取消捷徑 ','Unpin ')+label(H.by[id])+'">'+glyph('X',16)+label(H.by[id])+'</button>').join(''):cards()
  $('#h21-n').textContent=edit?pinned.length+' / 4':''
  $('#h21-tip').textContent=edit?l('按 − 移除捷徑，再按 + 加入。每個模式最多 4 個。','Use − to remove and + to add. Up to 4 per mode.'):''
  dlg.querySelectorAll('[data-pin21]').forEach(b=>{
   const id=b.dataset.pin21,on=pinned.includes(id)
   b.setAttribute('aria-pressed',String(on))
   b.setAttribute('aria-label',(on?l('移除 ','Remove '):l('加入 ','Add '))+label(H.by[id]))
   b.innerHTML=glyph(on?'Minus':'Plus',18)
  })
 }
 function pin(id){
  const remove=pinned.includes(id)
  if(!remove&&pinned.length>=4){
   $('#h21-tip').textContent=l('已選 4 個，請先移除一個。','Remove one of the four shortcuts first.')
   $('.h21-scroll').scrollTop=0
   return
  }
  pinned=remove?pinned.filter(i=>i!==id):[...pinned,id]
  refresh()
  try{localStorage.setItem(H.pinKey(role),JSON.stringify(pinned))}catch{$('#h21-tip').textContent=l('儲存功能受限，捷徑只在本頁有效。','Storage unavailable. Changes last for this page only.')}
  if(home)document.getElementById('shortcuts21').innerHTML=cards()
 }
 dlg.addEventListener('click',e=>{
  if(e.target===dlg){
   const r=dlg.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
   return
  }
  const link=e.target.closest('a[href]')
  if(link&&edit&&link.closest('.h21-items')){e.preventDefault();return pin(link.nextElementSibling.dataset.pin21)}
  if(link){dlg.close();return}
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.kind21){
   kind=b.dataset.kind21;run()
   const bar=b.parentElement
   if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=b.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-b.offsetWidth)/2
   return
  }
  if(b.dataset.remove21)return pin(b.dataset.remove21)
  if(b.dataset.pin21)return pin(b.dataset.pin21)
  switch(b.dataset.h21){
   case 'close':return dlg.close()
   case 'search':return search()
   case 'menu':return menu()
   case 'edit':return menu(!edit)
   case 'more':return run(true)
  }
 })
 const sitting=()=>/\/paper2\//.test(location.pathname)&&document.querySelector('#app #time')||document.body.classList.contains('taking12')||document.querySelector('header button.brand')&&/\/exam\.html$/.test(location.pathname)
 const safe=()=>!sitting()&&!document.querySelector('dialog[open],.drawer[aria-modal=true]')
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.key!=='/'||e.target.isContentEditable||e.target.closest?.('input,textarea,select')||!safe())return
  e.preventDefault();search()
 })
 document.addEventListener('click',e=>{
  if(dlg.contains(e.target))return
  const b=e.target.closest('[data-h21]')
  if(!b)return
  if(b.dataset.h21==='search')search()
  else menu(b.dataset.h21==='edit')
 })
 function mount(){
  const container=document.querySelector('header .toptools, header .topTools, header #head, header .mast, header .top,header .bar,header #navigation,header .row.right,header #top')
  if(!container||sitting()||!container.children.length)return
  if(teacher&&demo){
   for(const a of document.querySelectorAll('header a[href],#dock a[href]')){
    const u=new URL(a.href)
    if(u.origin===location.origin&&u.pathname===new URL(root||'./',location.href).pathname&&!u.hash&&[...u.searchParams.keys()].every(k=>k==='lang')){
     a.href=url('teach')
    }
   }
  }
  const target=container.querySelector('.toptools,.topTools')||container
  const name=l('快捷選單及搜尋','Quick menu and search')
  let btn=target.querySelector('#h21-launch')
  if(!btn){
   btn=document.createElement('button')
   btn.id='h21-launch';btn.type='button';btn.dataset.h21='menu';btn.innerHTML=glyph('Grid',21)
   target.appendChild(btn)
  }
  btn.title=name;btn.setAttribute('aria-label',name)
 }
 if(!home&&document.querySelector('header')){
  mount()
  const ob=new MutationObserver(mount)
  ob.observe(document.querySelector('header'),{childList:true,subtree:true})
  ob.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 }
 return {role,teacher,demo,menu,search,url,glyph,modeBar,cards}
})()
