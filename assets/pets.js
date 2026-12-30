(()=>{
'use strict';
const P=Companions,$=id=>document.getElementById(id);
let s,stored,offline=false,completed=null,preview=null;
function unavailable(){offline=true;$('warning').hidden=false}
function refresh(){
 if(offline)return false;
 try{
  const saved=P.read(),json=JSON.stringify(saved);
  if(json===stored)return false;
  stored=json;s=saved;completed=preview=null;return true;
 }catch{unavailable();s??=P.fresh();return false}
}
function save(){
 if(offline)return;
 try{stored=JSON.stringify(s);localStorage.setItem(P.key,stored)}catch{unavailable()}
}
function slot(i){
 const p=P.pets[i],lv=P.stage(s,i);
 return '<button data-pet="'+i+'" aria-pressed="'+(i===s.selected)+'"><img alt="" src="'+P.image(i,lv)+'"><span><b>'+p.name+'</b><small>'+(s.active===i?'In battle · ':'')+P.count(s,i)+'/6</small></span></button>';
}
function profile(i,p,lv,n){
 const view=preview??lv,active=i===s.active;
 const line=P.forms.map((name,k)=>'<button data-form="'+k+'" aria-pressed="'+(view===k)+'" aria-label="Preview '+name+' form"><img alt="" src="'+P.image(i,k)+'"><span>'+name+'<small>'+(k===lv?'Current':k<lv?'Unlocked':k===3?'Arena':'At '+(k*3)+'/6')+'</small></span></button>').join('');
 return '<div class="habitat" style="background-image:url(assets/'+p.scene+'.webp)"><div class="tag">'+(view===lv?P.forms[lv]:'Preview · '+P.forms[view])+'</div>'+
 '<img class="pet" src="'+P.image(i,view)+'" alt="'+p.name+', '+P.forms[view].toLowerCase()+' '+p.species.toLowerCase()+'"></div>'+
 '<div class="evolution">'+line+'</div><div class="skill"><div class="bar"><h2>'+p.name+' · '+p.skill+'</h2><small>'+(view===lv?'Lv '+(lv+1):'Preview')+'</small></div><p>'+p.effect(p.values[view])+'</p>'+
 (view===3&&lv<3?'<p class="hint">Reach Guardian and earn 3 different topic stars with '+p.name+' in the arena. You have '+P.stars(i)+'.</p>':'')+
 (view!==lv?'<button class="light" id="backForm">Back to current form</button>':
 active?'<div class="actions"><a class="gold" href="jungle.html">Play with '+p.name+' →</a><button id="rest">Rest</button></div>':
 '<button class="gold" id="equip" '+(offline?'disabled':'')+'>Equip '+p.name+(s.active===null?'':' instead of '+P.pets[s.active].name)+'</button>')+'</div>';
}
function trainPanel(i,p,n){
 const index=completed??n,attempts=s.training[i][index],d=PetLessons[i][index];
 const progress='<div class="bar"><small>TOPIC '+p.chapter+' · '+p.topic+'</small><b>'+n+'/6</b></div><div class="track">'+s.training[i].map((a,k)=>'<i class="'+(P.solved(a)?'learned':k===index?'current':'')+'"></i>').join('')+'</div>';
 if(index===6)return progress+'<h2>'+p.name+(P.stage(s,i)===3?' is Astral!':' is a Guardian!')+'</h2><p>You solved '+P.independent(s,i)+' of 6 on your first try. Revisit your answers below or apply the same ideas to an exam question.</p><a class="gold" href="'+p.path+'">Try exam practice →</a><button id="another">Train '+P.pets[(i+1)%3].name+' →</button>';
 const ans=attempts.at(-1),right=P.solved(attempts),evolved=right&&n%3===0;
 const question='<h2>'+d[0]+'</h2><p class="question">'+d[1]+'</p>';
 if(right)return progress+question+'<div class="yes" role="status"><b>'+(attempts.length===1?'First try':'Corrected')+' · '+d[2]+'</b><p>'+d[5]+'</p></div>'+
 (evolved?'<div class="levelup"><strong>'+p.name+' evolved! New form · '+P.forms[P.stage(s,i)]+'!</strong><p>'+p.effect(p.values[P.stage(s,i)])+'</p></div>':'')+
 '<button class="gold" id="next">'+(n===6?'See results':'Next question')+' →</button>';
 const order=[[2,0,1],[0,2,1],[1,2,0],[2,1,0],[1,0,2],[0,1,2]][(index+2*i)%6];
 return progress+question+'<div class="answers">'+order.map((k,j)=>'<button data-choice="'+k+'" '+(attempts.includes(k)?'disabled':'')+'><b>'+'ABC'[j]+'</b><span>'+d[2+k]+'</span></button>').join('')+'</div>'+
 (attempts.length?'<p id="retry" role="status" tabindex="-1"><b>Try again.</b> '+d[6+ans]+'</p>':'')+
 '<details><summary>Need a clue?</summary><p>'+d[6]+'</p></details><p class="hint">Solve '+(n<3?3-n:6-n)+' more to reach '+P.forms[n<3?1:P.stars(i)>=3?3:2]+'. Retries count towards evolution.</p>';
}
function record(i,p,n){
 const lines=s.training[i].slice(0,n).map((a,k)=>{
  const d=PetLessons[i][k];
  return '<details><summary>'+d[0]+' · '+(a.length===1?'First try':'Corrected')+'</summary><p>'+d[1]+'</p>'+(a.length===1?'':'<p>First choice · '+d[2+a[0]]+'</p>')+'<p><b>'+d[2]+'</b> · '+d[5]+'</p></details>';
 }).join('');
 return '<div class="bar"><h2>'+p.name+'’s training record</h2><a href="revision-notes.html?topic='+p.chapter+'">Topic notes →</a></div>'+
 (lines||'<p>Each solved question unlocks an explanation here.</p>')+
 '<p class="hint">Equip one companion at a time. Tap its skill or press R once per wave in Acid Jungle. Your pet progress stays in this browser and does not change your exam scores.</p>';
}
function render(focus,msg='',animate=false){
 const i=s.selected,p=P.pets[i],lv=P.stage(s,i),n=P.count(s,i);
 $('battle').textContent=s.active===null?'Acid Jungle →':'Play with '+P.pets[s.active].name+' →';
 $('choose').innerHTML=P.pets.map((_,i)=>slot(i)).join('');
 $('card').innerHTML=profile(i,p,lv,n);
 $('lesson').innerHTML=trainPanel(i,p,n);
 $('log').innerHTML=record(i,p,n);
 $('message').textContent=msg;
 if(animate)$('card').classList.add('evolve');else $('card').classList.remove('evolve');
 if(focus){
  const target=document.querySelector(focus);
  if(target){
   target.focus({preventScroll:true});
   target.scrollIntoView({block:focus==='#lesson'?'start':'nearest'});
  }
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 if(refresh()){render(null,'Progress updated in another tab.');return}
 const i=s.selected,p=P.pets[i],n=P.count(s,i);
 let focus,msg='',evolve=false;
 if(b.dataset.pet!=null||b.id==='another'){
  s.selected=b.id==='another'?(i+1)%3:+b.dataset.pet;
  completed=preview=null;focus='[data-pet="'+s.selected+'"]';
 }else if(b.dataset.form!=null||b.id==='backForm'){
  preview=b.id==='backForm'?null:+b.dataset.form;
  focus='[data-form="'+(preview??P.stage(s,i))+'"]';
 }else if(b.id==='equip'||b.id==='rest'){
  s.active=b.id==='equip'?i:null;preview=null;
  msg=s.active===null?p.name+' is resting.':p.name+' will join your next Acid Jungle battle.';
  focus=s.active===null?'#equip':'#card .gold';
 }else if(b.dataset.choice!=null){
  const choice=+b.dataset.choice;
  if(!P.train(s,i,n,choice))return;
  preview=null;
  if(choice===0){completed=n;evolve=(n+1)%3===0;focus='#next'}
  else focus='#retry';
 }else if(b.id==='next'){completed=null;preview=null;focus='#lesson'}
 else return;
 save();render(focus,msg,evolve);
});
function sync(e){if(refresh()||e.key==='cf-arena-v1'||e.persisted)render()}
refresh();render();
addEventListener('storage',sync);addEventListener('pageshow',sync);
})();
