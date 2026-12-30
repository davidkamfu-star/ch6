(()=>{
const $=id=>document.getElementById(id),tools=window.ChemistryTools;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function close(){ $('account').setAttribute('aria-expanded','false');$('drop').hidden=true }
$('account').onclick=()=>{const state=$('drop').hidden;$('drop').hidden=!state;$('account').setAttribute('aria-expanded',String(state))};
document.addEventListener('click',e=>{if(!e.target.closest('#account'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('drop').hidden){close();$('account').focus()}});
$('prefs').onclick=()=>{$('weekly').value=tools.progress().weeklyGoal;$('settings').showModal()};
$('weekly').onchange=()=>tools.setWeeklyGoal(+$('weekly').value);
$('motion').checked=read('cf-home-quiet')??matchMedia('(prefers-reduced-motion:reduce)').matches;
const motion=()=>document.body.classList.toggle('quiet',$('motion').checked);motion();
$('motion').onchange=()=>{motion();try{localStorage.setItem('cf-home-quiet',JSON.stringify($('motion').checked))}catch{}};
$('island').onpointermove=e=>{
 if($('motion').checked||e.pointerType!=='mouse')return;
 const r=$('island').getBoundingClientRect();
 $('island').style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*12+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*9+'deg)'
};
$('island').onpointerleave=()=>$('island').style.transform='';
$('island').onclick=()=>{
 const frame=document.createElement('iframe');frame.title='Play Elemental Adventure';frame.src='odyssey.html';
 $('play').append(frame);$('play').showModal()
};
$('closeGame').onclick=()=>$('play').close();
$('play').onclose=()=>{$('play').querySelector('iframe')?.remove();$('island').focus({preventScroll:true})};
const chapters=Array.from(document.querySelectorAll('.chapter-card'));
function update(){
 $('revisitFirst').hidden=!$('previewChoices').querySelector('[data-result="wrong"]');
 $('revisitFirst').textContent=read('cf-retest:planet-earth.html')?.[0]?.passed?'Corrected on retry · Review question 1 →':'Review & retry question 1 →';
 const hasPractice=$('startAction').getAttribute('href')!=='#dailyQuestion';
 $('primary').href=$('startAction').getAttribute('href');
 $('primary').querySelector('span').textContent=hasPractice?'Continue Revision':'Start Revision';
 const {priority}=tools.assessMistakes(tools.mistakes().filter(x=>x.reason==='Wrong answer'));
 const open=tools.mistakes().filter(r=>!r.mastered&&r.reason==="Wrong answer");
 const history=tools.progress().history;
 const plan=(title,detail,cta,url)=>{
  $('planTitle').textContent=title;$('planDetail').textContent=detail;
  $('planAction').textContent=cta;$('planAction').href=url
 };
 if(priority){
  plan('Revisit '+priority.topic, 'Review '+(priority.detail?.skills?.[0]||priority.coach?.focus||'your saved answers')+'. Retry one question without hints.', 'Open Mistake Coach','mistakes.html#revisionCoach')
 }else if(hasPractice){
  plan('Pick up where you left off','Try the next unchecked question. Then explain why the other choices are wrong.','Continue revision',$('startAction').getAttribute('href'))
 }else plan('Start with filtration','Can you tell a dissolved substance from an insoluble solid? Try one exam question.','Try the quick check','#dailyQuestion');
 chapters.forEach(card=>{
  const path=card.querySelector('.chapter-actions a:last-child').pathname.split('/').pop()+'#';
  const marked=history.filter(h=>h.type==='question'&&h.total===1&&Number.isFinite(h.score)&&h.relatedId?.split('/').pop().startsWith(path));
  const mistakes=open.filter(r=>r.id?.split('/').pop().startsWith(path));
  let info=card.querySelector('.accuracy');
  if(!info){info=document.createElement('span');info.className='accuracy';card.querySelector('.chapter-copy').append(info)}
  let lines=[];
  if(marked.length)lines.push(Math.round(marked.reduce((sum,r)=>sum+r.score,0)/marked.length*100)+'% on '+marked.length+' recorded attempt'+(marked.length>1?'s':''));
  if(mistakes.length){
   const skills={};mistakes.forEach(r=>{const skill=tools.itemSkill(r);skills[skill]=(skills[skill]||0)+1});
   lines.push('Review: '+Object.keys(skills).sort((a,b)=>skills[b]-skills[a])[0])
  }
  info.textContent=lines.join(' · ')
 });
 const jungle=read('cf-jungle-v1');
 $('jungle').querySelector('span').textContent=jungle?.won?'View Guardian badge':jungle?.records?.length?'Resume Acid Jungle':'Play Acid Jungle'
}
// Keep navigation and progress changes above the quiz from shifting the selected answer.
$('previewChoices').addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 const y=button.getBoundingClientRect().top;
 requestAnimationFrame(()=>{
  const drift=button.getBoundingClientRect().top-y;
  if(Math.abs(drift)>1)window.scrollBy(0,drift)
 })
},true);
new MutationObserver(update).observe($('startAction'),{attributes:true,attributeFilter:['href']});
for(const event of ['storage','pageshow','chemistry-tools-change'])window.addEventListener(event,update);
update();
function active(){
 const id=location.hash==='#dailyQuestion'||location.hash==='#topicIndex'?'#topics':location.hash||'#main';
 document.querySelectorAll('.desktop a,.mobile a').forEach(a=>{
 if(a.getAttribute('href')===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 })
}
window.addEventListener('hashchange',active);active();
})();
