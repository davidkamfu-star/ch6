(()=>{
'use strict';
const R=window.Raid,C=window.Cup,$=id=>document.getElementById(id),play=$('play');
let day=R.today(),s=R.read(),stored=JSON.stringify(s),draft=R.plan(s,day),offline=false;
const symbol=(attack)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(attack?'M5 15 15 5l6-2-2 6L9 19m-5-6 7 7m-4-3-4 4':'M12 2 3 6v6q1 6 9 10 8-4 9-10V6zM8 12l3 3 5-6')+'"/></svg>';
const button=(id,label)=>'<button id="'+id+'" class="main">'+label+' →</button>';
function render(focus){
 const run=s.days[day],r=run||draft,k=r.step,j=Math.min(2,Math.floor(k/2)),t=r.route[j],m=r.moves[k],finished=R.done(r);
 const [name,scene,boss]=RaidData[t.i],island=C.regions[t.i],win=m&&R.clear(m);
 $('stamp').textContent=R.date(day)+' · '+(R.streak(s,day)?R.streak(s,day)+'-day streak':'Day one');
 $('art').innerHTML='<div class="scene" style="background-image:url(assets/'+scene+'.webp)"><img class="enemy" src="assets/'+boss+'.webp" alt="'+name+'"><div class="caption"><small>'+(finished?'VICTORY':run?'ISLAND 0'+(j+1)+' / 03':'TODAY’S FIRST RIVAL')+'</small><strong>'+(finished?'Islands secured':name)+'</strong></div><div class="effect"></div></div>'+
 '<div class="energy" aria-label="'+r.moves.filter(R.clear).length+' moves complete">'+r.moves.map((x,i)=>'<i class="'+(R.clear(x)?'on':i===k?'next':'')+'"></i>').join('')+'</div>';
 $('route').innerHTML=r.route.map(({i,reason},p)=>'<li class="'+(p*2+2<=k?'secured':j===p?'current':'')+'"><i style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%"></i><b>'+C.regions[i].region+'</b><span>'+(p*2+2<=k?'✓ Secured':R.labels[reason])+'</span></li>').join('');
 $('week').innerHTML='<div class="bar"><b>Last seven days</b><span>Independent moves</span></div><ol>'+Array.from({length:7},(_,i)=>{
  const n=day-6+i,a=s.days[n],date=R.date(n);
  return '<li><small>'+date+'</small><strong class="'+(R.done(a)?'complete':n===day?'now':'')+'">'+(R.done(a)?R.score(a)+'/6':a?'…':'–')+'</strong></li>';
 }).join('')+'</ol>';
 $('review').hidden=!finished;
 if(!run){
  play.innerHTML='<small class="badge">'+symbol(false)+' 3 ISLANDS · 6 MOVES</small><h2>Defend the islands</h2><p>Block each rival’s attack, then use your chemistry to strike back.</p>'+
  '<div class="brief"><b>First stop · '+island.region+'</b><p>'+island.topic+' · '+R.labels[t.reason]+'</p></div>'+
  '<p>Earn one point per correct first try without help. Finish all six moves for 60 XP and 12–24 coins.</p>'+button('start','Start daily raid')+
  '<details><summary>How are islands chosen?</summary><p>Two places prioritise raid retries, missed exam questions and battles where you needed help. One goes to a less visited topic. Your route stays fixed once you start and resets at local midnight.</p></details>';
 }else if(finished){
  const points=R.score(r);
  play.innerHTML='<small class="badge">'+symbol(false)+' RAID COMPLETE</small><h2>'+points+' / 6 independent</h2><p>'+(offline?'Session complete.':'+60 XP · +'+Forge.raidPay(r,R)+' coins · Saved on this device')+'</p>'+
  '<p>'+(points===6?'You defended all three islands without help. Try the championship next.':'Review the moves you corrected or solved with help. These topics take priority in your next raid.')+'</p>'+
  '<a class="main" href="#review">Review my answers ↓</a><a class="secondary" href="workshop.html">Visit the workshop →</a><a class="secondary" href="championship.html">Grand Championship →</a><p class="fine">A new raid opens at local midnight.</p>';
  $('review').innerHTML='<h2>Battle review</h2><p>Open a move to see the explanation. Exam practice keeps its own score.</p>'+R.report(r);
 }else{
  const d=R.move(r,k),wrong=m.tries.length&&!win,attack=k%2;
  const order=[[0,2,1],[2,1,0],[1,0,2],[2,0,1],[0,1,2],[1,2,0]][(day+3*t.i+5*k+t.v)%6];
  const removed=m.hint?order.find(x=>x!==0):null;
  play.innerHTML='<div class="bar"><small class="badge '+(attack?'gold':'')+'">'+symbol(attack)+(attack?'ATTACK':'DEFEND')+'</small><b>Move '+(k+1)+' / 6</b></div>'+
  '<p class="topic">Topic '+(t.i+1)+' · '+island.topic+'</p><h2 class="question">'+d[0]+'</h2>'+
  (win?'<div class="success"><b>'+(R.clean(m)?'Independent clear':m.hint?'Solved with help':'Corrected')+' · '+d[1]+'</b><p>'+d[4]+'</p></div>'+
   button('next',k===5?'Finish raid':attack?'Next island':'Counterattack'):
   '<div id="answers">'+order.map((x,p)=>'<button data-answer="'+x+'" '+(m.tries.includes(x)||removed===x?'disabled':'')+'><b>'+'ABC'[p]+'</b><span>'+d[x+1]+'</span>'+(m.tries.includes(x)?' ×':'')+'</button>').join('')+'</div>'+
   '<div id="feedback" role="status" tabindex="-1">'+(wrong?'<p class="retry">Blocked! '+(m.hint||m.tries.length===2?d[4]:'Try a different answer. You can still secure this island.')+'</p>':m.hint?'<p>One option removed. This move counts as assisted.</p>':'<button id="help">50/50 hint</button>')+'</div>');
 }
 if(focus){
  const el=$(focus)||play;
  el.focus({preventScroll:true});
  if(el===play)window.scrollTo(0,0);else el.scrollIntoView({block:'nearest'});
 }
}
function sync(){
 const n=R.today(),fresh=offline?s:R.read(),data=JSON.stringify(fresh);
 if(day===n&&(offline||stored===data))return false;
 s=fresh;stored=data;day=n;draft=R.plan(s,n);render();return true;
}
play.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled||sync())return;
 let focus='play',fx='';
 const r=s.days[day];
 if(b.id==='start'&&!r)s.days[day]=draft;
 else if(!r||R.done(r))return;
 else if(b.id==='next')R.advance(r);
 else if(b.id==='help'){r.moves[r.step].hint=true;focus='feedback'}
 else if(b.dataset.answer!==undefined){
  R.answer(r,+b.dataset.answer);
  const ok=R.clear(r.moves[r.step]);focus=ok?'next':'feedback';fx=ok?r.step%2?'strike':'guard':'miss';
 }else return;
 if(!offline)try{
  stored=JSON.stringify(s);localStorage.setItem(R.key,stored);
  if(R.done(r))R.credit(s,day,window.ChemistryTools);
 }catch{offline=true;$('warning').hidden=false}
 render(focus);
 if(fx)$('art').firstElementChild.classList.add(fx);
});
for(const event of ['focus','pageshow','storage'])addEventListener(event,sync);
setInterval(sync,30000);
render();
})();
