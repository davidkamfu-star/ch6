(()=>{
'use strict'
const $=id=>document.getElementById(id)
const data=window.audit31
const label={restored:'恢復評核',corrected:'修正編號',paused:'新暫停',pending:'仍待核'}
const code={'Matched':'選項字母相符','Conflict':'答案有出入','No letter':'只列星號'}
const clean=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=s=>s.toLowerCase().replace(/[\s./（）()-]/g,'')
let mode='all'
function draw(){
 const term=norm($('lookup').value)
 const rows=data.filter(q=>(mode==='all'||mode===q.mode||mode==='holds'&&['pending','paused'].includes(q.mode))&&norm([q.title,q.old,q.ref,q.en,q.zh,q.id,q.annotated].join(' ')).includes(term))
 for(const b of $('buttons').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
 $('matches').textContent=`顯示 ${rows.length} 項`
 $('cases').innerHTML=rows.map(q=>{
  const hold=q.mode==='paused'||q.mode==='pending'
  return `<article class="case" id="${q.id}"><div class="action"><div class="ref"><span class="label ${hold?'hold':q.mode==='restored'?'ok':''}">${label[q.mode]}</span>　${clean(q.ref)}</div><small>第 ${clean(q.unit)} 章 · ${q.mc?'選擇題':'書寫題'}${!hold&&q.marks?' · '+q.marks+' 分':''}</small></div>
   <h3>${clean(q.title)}</h3>
   ${q.old===q.ref?'':`<small>原編號 ${clean(q.old)}　→　${clean(q.ref)}</small>`}
   <p>${clean(q.zh)}</p>
   <details><summary>核對依據</summary><div><p lang="en">${clean(q.en)}</p><small>學生版　${clean(q.student)}<br>批註版　${clean(q.teacher)}${q.annotated!==q.old?'<br>批註所印題號　'+clean(q.annotated):''}</small>
   <div class="sourceLinks">${q.url?`<a href="${clean(q.url)}" target="_blank" rel="noreferrer">公開轉錄 ↗</a>`:''}${q.comparison?`<a href="https://dse.best/blog/dse-ce-chem-mc-answers-by-year" target="_blank" rel="noreferrer">答案表 · ${code[q.comparison]} ↗</a>`:''}</div></div></details>
   <a class="open" href="practice.html?q=${q.id}">${hold?'查看討論題':'開啟練習'} →</a></article>`
 }).join('')||'<p>找不到相符紀錄。試試輸入年份末兩位或課題名稱。</p>'
}
function route(){
 const target=location.hash.slice(1),entry=data.find(q=>q.id===target)
 mode=['holds','restored','corrected'].includes(target)?target:'all'
 $('lookup').value=''
 draw()
 if(entry){
  $(target).querySelector('details').open=true
  $(target).scrollIntoView()
 }else if(['holds','restored','corrected','review'].includes(target))$('review').scrollIntoView()
}
$('buttons').addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 if(!b)return
 mode=b.dataset.mode
 history.replaceState(null,'','#'+(mode==='all'?'review':mode))
 $('lookup').value=''
 draw()
})
$('lookup').addEventListener('input',draw)
window.addEventListener('hashchange',route)
route()
})()

