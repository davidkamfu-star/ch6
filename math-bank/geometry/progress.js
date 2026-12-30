'use strict'
function kind6(k,n){
 return ({exam:t('考試','Exam'),check:t('自行核對','Self-check'),guide:t('隨堂題 ','Checkpoint ')+(n+1),practice:t('圖上練習','Construction'),quiz:t('專課小測 ','Lab quiz ')+(n+1),build:t('專課作圖 ','Lab task ')+(n+1),hint:t('提示 ','Hint ')+n})[k]
}
function link6(id,kind,part){
 if(kind==='quiz'||kind==='build')return 'q40.html?lang='+lang()+'&redo='+kind+'&part='+part
 return url5(id,kind==='guide'?'&step='+(part+1):'&mode='+(kind==='check'?'exam':kind))
}
function progress6(data){
 const {tried,done,retry,queue,summary,hints,stats,seq,ok}=data
 const rate=([a,b])=>b?Math.round(a/b*100)+'% <small>'+a+' / '+b+'</small>':'—'
 const title=t('我的進度','My progress'),home=t('返回題庫','Library')
 const holder=$('shelf6')
 if(!holder)return
 const pct=Math.round(done.size/51*100)
 holder.innerHTML=`<a class="score6" href="index.html?progress=1&lang=${lang()}"><span class="ring6" style="--pc:${pct}%">${icon5('book')}</span><b>${title}<small>${t('已完成 ','Completed ')}${done.size} / 51 · ${t('待重溫 ','Review ')}${retry.size}</small></b>${icon5('arrow')}</a><a class="go6" href="${url5(records.last&&BANK.some(x=>x.key===records.last)?records.last:'2025-40','&teach=1')}">${icon5('practice')}${t('教師示範','Teach')}</a>`
 if(args.get('progress')!=='1')return
 document.body.classList.add('reading6')
 document.title=title+' · 3D Geometry Lab'
 $('title').textContent=t('3D 幾何研習室','3D Geometry Lab')
 $('logo').href='index.html?lang='+lang()
 const metrics=[[t('已嘗試','Attempted'),tried.size],[t('已完成','Completed'),done.size],[t('待重溫','Review'),retry.size],[t('使用提示','Hints'),hints]]
 const subjects=Object.entries(summary).sort((a,b)=>b[1].open.size-a[1].open.size||b[1].miss-a[1].miss)
 const card=(s)=>{
  let {row:r,latest:e,kind,part}=s,k=r.key,a=TASKS[k],check=e.pass===null
  let why=names5[r.topic][+en],where=kind6(kind,part),v=String(e.value||'').replace(/[^a-zA-Z0-9]/g,'').slice(0,8)
  if(kind==='practice'){
   why=a.prompt[+en]
   if(v&&a.target.startsWith('^')&&v[1]!==a.target[2])why+=t(' 留意角頂的位置。',' Check the vertex.')
   else if(v&&a.target.startsWith('^'))why+=t(' 角頂正確，再檢查兩條射線。',' Right vertex. Check both rays.')
  }
  return `<div class="todo6"><div><small>${label5(r)} · ${where}</small><h3>${r[lang()]}</h3><div>${why}</div><small class="err6">${check?t('待自行核對','Self-check pending'):t('答錯 ','Missed ')+s.miss+t(' 次','×')+(v?t('　上次選了 ',' · Last choice ')+v:'')}</small></div><a href="${link6(k,kind,part)}">${check?t('再作答','Redo'):t('重試','Retry') } ${icon5('arrow')}</a></div>`
 }
 const rows=seq.slice().reverse().filter(e=>BANK.find(r=>r.key===e.id)).map(e=>{
  let d=e.at?new Date(e.at).toLocaleDateString(en?'en-GB':'zh-HK',{month:'short',day:'numeric'}):t('舊紀錄','Earlier')
  let status=e.kind==='hint'?t('已看','Used'):e.pass===null?t('已交卷','Submitted'):e.pass?t('正確','Correct'):t('需重溫','Review')
  return `<div class="his6"><small>${d}</small><b>${e.id.replace('-',' Q')}</b><span>${kind6(e.kind,e.part)}</span><em class="${e.pass===false?'err6':''}">${status}</em></div>`
 })
 const max=Math.max(1,...subjects.map(x=>x[1].miss))
 $('dash6').innerHTML=`<div class="return6"><a href="index.html?lang=${lang()}">← ${home}</a><button onclick="window.print()">${t('列印紀錄','Print')}</button></div>
 <div class="banner6"><div><small>3D GEOMETRY LAB</small><h1>${title}</h1></div>
 <div class="metrics6">${metrics.map(([n,v])=>`<div><strong>${v}</strong><span>${n}</span></div>`).join('')}</div></div>
 <div class="split6"><section class="panel6"><h2>${t('重溫清單','Review queue')} <span>${queue.length}</span></h2>
 <p>${queue.length?t('先練錯得較多的項目。答對後會移出清單，之前的紀錄會保留。','Most missed tasks come first. A correct retry clears that task and keeps its history.'):tried.size?t('目前沒有待重溫項目。','All caught up.'):t('先試一題，這裏會按你的作答建議重溫項目。','Try a question to get recommendations based on your own work.')}</p>
 ${queue.map(card).join('')||`<a class="go6" href="${url5('2025-40','&mode=practice')}">${t('練習線面角','Try a line–plane angle')} ${icon5('arrow')}</a>`}</section>
 <div><section class="panel6"><h2>${t('首次答對率','First-try accuracy')}</h2>
 <div class="rates6"><div>${t('圖上練習','Construction')}<b>${rate(stats.practice)}</b></div><div>${t('卷二考試','Paper 2 exam')}<b>${rate(stats.exam)}</b></div></div>
 <p>${t('每題每種模式只計首次作答。卷一自評、隨堂題及缺少首次紀錄的舊結果不計入。','One first attempt per question and mode. Self-checks, checkpoints and older results without first-attempt data are excluded.')}</p></section>
 <section class="panel6"><h2>${t('常錯概念','Concepts to revisit')}</h2>
 ${subjects.map(([k,s])=>`<div class="bar6"><b>${names5[k][+en]}</b><small>${t('錯 ','Missed ')}${s.miss}${t(' 次','×')} · ${s.open.size?t('待重溫 ','Open ')+s.open.size:t('已改正','Resolved')}</small><div><i style="width:${s.miss/max*100}%"></i></div></div>`).join('')||`<p>${t('有錯題時，會顯示相關課題和次數。','Missed attempts will be grouped by topic here.')}</p>`}</section></div></div>
 <details class="panel6"><summary>${t('作答及提示紀錄','Attempts and hints')} · ${rows.length}</summary>${rows.join('')}</details>
 <p class="note6">${t('每題首次答對任何一項練習或自評正確後，列作已完成。各項練習分開重溫，同一題可同時在兩欄出現。紀錄只存在此瀏覽器，沒有儲存草稿。','A correct task or positive self-check completes a question. Other tasks for that question may still need review. Records stay in this browser. Drafts are not stored.')}</p>
 ${ok?'':`<p class="err6">${t('暫時無法儲存。離開頁面後可能失去新紀錄。','Storage unavailable. New entries may be lost on leaving this page.')}</p>`}`
}
