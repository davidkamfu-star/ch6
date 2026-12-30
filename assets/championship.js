(()=>{
'use strict';
const C=window.Cup,$=id=>document.getElementById(id),panel=$('panel');
let state=C.read(),saved=JSON.stringify(state),volatile=false;
const icon=i=>'<i style="--x:'+i%4*100/3+'%;--y:'+Math.floor(i/4)*50+'%" aria-hidden="true"></i>';
function scene(a,won){
 const n=a?a.records.filter(r=>r.ok).length:0;
 $('count').textContent=(12-n)+' shields left';
 $('title').textContent=n===12?'Prism King defeated':'Prism King';
 $('shield').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i<n?'out':'')+'"></i>').join('');
 $('boss').className=n===12?'won':'';
 $('toast').textContent=won?'Crown claimed':!a?'Final boss':C.current(a).failed?'Shield held':C.current(a).ok?'Shield broken':'Round '+(a.step+1)+' / 12';
 $('path').innerHTML='<div class="hud"><b>Battle route</b><span>'+(a?C.score(a)+' independent':'12 regions')+'</span></div><ol>'+
 (a?.route||C.regions.map((_,i)=>i)).map((i,j)=>{
  const r=a?.records[i],tag=r?.ok?C.clean(r)?'✓':'↻':j+1;
  return '<li class="'+(r?.ok?C.clean(r)?'clear':'helped':a?.step===j?'now':'')+'">'+icon(i)+'<span>'+C.regions[i].region+'</span><b aria-label="'+(r?.ok?C.clean(r)?'Independent':'With support':'Round '+tag)+'">'+tag+'</b></li>';
 }).join('')+'</ol>';
}
function controls(a,d,r){
 if(r.ok)return '';
 return d.controls.map(([name,options],j)=>'<div role="group" aria-label="'+name+'"><b>'+name+'</b><div class="row">'+
 options.map((option,k)=>'<button id="pick'+j+k+'" data-group="'+j+'" data-pick="'+k+'" aria-pressed="'+(r.pick[j]===k)+'">'+option+'</button>').join('')+
 '</div></div>').join('');
}
function station(a){
 const i=a.route[a.step],t=C.regions[i],d=C.stations(a.variant)[i],r=C.current(a);
 const answer=C.label(d,r.pick);
 const result=r.ok?'<div class="positive"><b>'+ (C.clean(r)?'Independent clear':r.misses?'Corrected'+(r.hint?' with a hint':' on retry'):'Solved with a hint')+'</b><p>'+answer+'</p>'+d.why+'</div>':
 r.failed?'<div class="negative"><b>Try again · '+answer+'</b><p>'+C.fault(d,r.pick)+'</p></div>':'';
 return '<small>Topic '+(i+1)+' · '+t.topic+'</small><h2>'+t.region+'</h2><p>'+d.task+'</p>'+
 '<div class="sample">'+d.sample+'</div>'+controls(a,d,r)+
 '<div role="status" id="response" tabindex="-1">'+result+(r.hint&&!r.ok?'<p class="hint">'+d.hint+'</p>':'')+'</div>'+
 (r.ok?'<button class="primary" id="next">'+(a.step===11?'Claim crown':'Next round')+' →</button>':
 '<div class="row actions">'+(r.hint?'':'<button id="hint">Hint</button>')+
 '<button class="primary" id="fire" '+(r.pick.includes(null)||r.failed?'disabled':'')+'>'+(r.failed?'Change a setting':r.misses?'Fire again':'Fire cannon')+'</button></div>');
}
function finish(s){
 const {rank,points,best,change}=C.standing(s.history),n=s.history.length;
 $('results').hidden=false;
 $('results').innerHTML='<h2>My training plan</h2>'+C.report(s.last)+'<a href="workshop.html">Workshop →</a> <a href="raid.html">Daily Raid →</a> <a href="world-map.html">Return to world map →</a>';
 return '<small>Victory · Run '+n+'</small><h2>Champion of the isles</h2>'+
 '<div class="total">'+points+'<span> / 12 independent</span></div>'+
 '<p>Personal rank #'+rank+' of '+n+' · '+change+'</p>'+
 '<p>Personal best: '+best+'/12'+(n===1?' · +300 XP':'')+'</p>'+
 '<div class="history">'+s.history.slice(-5).map((x,i,list)=>'<div>Run '+(n-list.length+i+1)+'<meter min="0" max="12" value="'+x+'"></meter>'+x+'/12</div>').join('')+'</div>'+
 '<a class="primary" href="#results">'+(points===12?'Review my strengths':'Review '+(12-points)+' training target'+(points===11?'':'s'))+' ↓</a>'+
 '<button id="start">Rematch · alternate set</button>';
}
function intro(){
 return '<small>Final boss · 12 rounds</small><h2>Challenge the Prism King</h2>'+
 '<p>His crystal shields guard the twelve islands. Tune the cannon with chemistry to break them, one by one.</p>'+
 '<ul><li>Two settings per shot. Retry as often as you like.</li><li>Score one point for a first try without hints.</li><li>Previously tricky topics come first. No timer.</li></ul>'+
 '<button class="primary" id="start">Start championship →</button><p class="foot">First victory +300 XP and 30 coins · Saved on this device</p>';
}
function render(focus){
 const a=state.active;
 scene(a||state.last,!a&&state.last);
 $('record').textContent=state.history.length?'Best '+Math.max(...state.history)+'/12':a?C.score(a)+'/12 independent':'12 islands';
 $('results').hidden=true;
 panel.innerHTML=a?station(a):state.last?finish(state):intro();
 if(focus){
  const target=$(focus)||panel;
  target.focus({preventScroll:true});
  if(target===panel)window.scrollTo(0,0);
  else target.scrollIntoView({block:'nearest'});
 }
}
function sync(){
 if(volatile)return false;
 const fresh=C.read(),json=JSON.stringify(fresh);
 if(saved===json)return false;
 state=fresh;saved=json;render();return true;
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled||sync())return;
 const a=state.active,r=a&&C.current(a);
 let focus='panel';
 if(b.id==='start')C.start(state);
 else if(b.id==='next')C.advance(state);
 else if(b.id==='fire'){C.fire(a);focus=r.ok?'next':'response'}
 else if(b.id==='hint'){r.hint=true;focus='response'}
 else if(b.dataset.group){
  const j=+b.dataset.group,k=+b.dataset.pick;
  if(r.pick[j]===k)return;
  r.pick[j]=k;r.failed=false;focus=b.id;
 }else return;
 try{
  saved=JSON.stringify(state);localStorage.setItem(C.key,saved);
  if(!state.active)C.credit(state,window.ChemistryTools);
 }catch{volatile=true;$('warning').hidden=false}
 render(focus);
 if(b.id==='fire'){
  void $('boss').offsetWidth;
  $('boss').classList.add(r.ok?'strike':'blocked');
 }
});
addEventListener('pageshow',sync);addEventListener('storage',sync);render();
})();
