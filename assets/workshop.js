(()=>{
'use strict';
const F=Forge,A=ShopArt,$=id=>document.getElementById(id),price=n=>A.coin+' '+n;
let s=F.fresh(),tab='gear',pick=1,locked=false,snapshot,lastPurchase=-Infinity;
function load(){
 try{
  const raw=localStorage.getItem(F.key);
  const current=F.parse(raw);
  const earned=F.rewards(k=>localStorage.getItem(k),Cup,Raid);
  for(const [id,v] of Object.entries(earned))current.earned[id]??=v;
  const json=JSON.stringify(current);
  if(json!==raw)localStorage.setItem(F.key,json);
  s=current;snapshot=json;locked=false;
 }catch{locked=true}
 $('warning').hidden=!locked;
}
function select(t,i){
 tab=t;pick=i;render();
}
function tile(i,tower=false){
 const l=s.levels[i],on=!tower&&s.wear.includes(i),own=s.owned.includes(i);
 const text=tower?'Level '+(l+1):on?'Equipped':own?'Owned':price(F.gear[i][2]);
 return '<button class="tile'+(on?' active':'')+'" data-id="'+i+'" aria-pressed="'+(pick===i)+'">'+
 (tower?A.tower(i,l):A.item(i))+'<b>'+(tower?F.towers[i][0]:F.gear[i][0])+'</b><span>'+text+'</span></button>';
}
function earn(total){
 const entries=[
  ['Starter grant','30 coins to start your collection.',total.starter],
  ['Daily Raid','12 per finish plus 2 for each independent move.',total.raid,'raid.html'],
  ['Exam practice','2 per question solved, including a successful retry. Each question pays once.',total.exam,'index.html#topics'],
  ['Island missions','12 for the first victory on each island.',total.mission,'world-map.html'],
  ['Grand Championship','30 for your first crown.',total.cup,'championship.html']
 ];
 return '<h2>Where your coins come from</h2>'+entries.map(([title,n,v,url])=>'<div class="source"><div>'+(url?'<a href="'+url+'">'+title+' →</a>':'<b>'+title+'</b>')+'<p>'+n+'</p></div><strong>+'+v+'</strong></div>').join('')+
 '<div class="bar"><b>Spent on upgrades and gear</b><strong>−'+total.spent+'</strong></div>';
}
function render(msg='',focus){
 const total=F.tally(s),tower=tab==='tower',gear=tab==='gear',l=s.levels[pick],equipped=gear&&s.wear.includes(pick),owned=gear&&s.owned.includes(pick);
 const preview={...s,wear:[...s.wear]};
 if(gear)preview.wear[Math.floor(pick/3)]=pick;
 $('wallet').innerHTML=price(total.balance)+' coins <span>＋</span>';
 $('wallet').setAttribute('aria-label',total.balance+' coins · View rewards');
 $('model').innerHTML=tower?A.tower(pick,Math.min(2,l+1)):A.hero(preview);
 $('label').textContent=tower?F.towers[pick][0]+' · Level '+Math.min(3,l+2)+(l<2?' preview':''):gear&&!equipped?'Preview · '+F.gear[pick][0]:'Your fighter';
 $('equipment').innerHTML=s.wear.map((i,j)=>'<button data-slot="'+i+'">'+A.item(i)+'<span>'+F.gear[i][0]+'</span></button>').join('');
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 $('listing').innerHTML=gear?'<div class="tiles">'+F.gear.map((_,i)=>tile(i)).join('')+'</div>':tower?
  '<div class="tiles towers">'+F.towers.map((_,i)=>tile(i,true)).join('')+'</div>':earn(total);
 if(gear||tower){
  const cost=tower?(F.prices[l]||0):owned?0:F.gear[pick][2],short=cost-total.balance;
  const finished=tower?l===2:equipped,name=tower?F.towers[pick][0]:F.gear[pick][0];
  let copy;
  if(tower){
   const [, ,desc,values,unit]=F.towers[pick];
   copy='<p>'+desc+' <b>'+values[l]+unit+(l<2?' → '+values[l+1]+unit:'')+'</b></p><ol>'+values.map((v,j)=>'<li class="'+(j<=l?'lit':'')+'">Lv '+(j+1)+'<b>'+v+unit+'</b></li>').join('')+'</ol>';
  }else copy='<p>'+F.gear[pick][3]+'</p>';
  const action=finished?(tower?'Maximum level':'Equipped'):short>0?'Earn '+short+' more coins →':tower?'Upgrade to level '+(l+2)+' · '+price(cost):owned?'Equip now':'Buy & equip · '+price(cost);
  $('detail').innerHTML='<div class="info"><h2>'+name+'</h2>'+copy+'<button id="confirm" class="gold" '+(finished||locked?'disabled':'')+' data-cost="'+cost+'">'+action+'</button></div>'+
   (tower?'<p class="hint">Build each tower by solving its chemistry task in Acid Jungle. Upgrades apply automatically once built.</p>':'');
 }else $('detail').replaceChildren();
 $('notice').textContent=msg;
 if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
function apply(){
 const before=snapshot,level=s.levels[pick],cost=Number($('confirm').dataset.cost);
 load();
 if(locked||before!==snapshot){render('Balance refreshed. Check your selection.');return}
 if(F.tally(s).balance<cost){select('earn',0);return}
 if(cost>0&&performance.now()-lastPurchase<500)return;
 const next=JSON.parse(snapshot);
 if(!F.transaction(next,tab,pick,level))return;
 try{
  const json=JSON.stringify(next);
  localStorage.setItem(F.key,json);
  snapshot=json;s=next;if(cost>0)lastPurchase=performance.now();
  render(tab==='gear'?F.gear[pick][0]+' equipped.':F.towers[pick][0]+' upgraded to level '+(level+2)+'.','[data-id="'+pick+'"]');
 }catch{locked=true;$('warning').hidden=false;render('Purchase could not be saved.')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='wallet')select('earn',0);
 else if(b.dataset.tab)select(b.dataset.tab,b.dataset.tab==='gear'?1:0);
 else if(b.dataset.slot!==undefined)select('gear',+b.dataset.slot);
 else if(b.dataset.id!==undefined){pick=+b.dataset.id;render('','[data-id="'+pick+'"]')}
 else if(b.id==='confirm')apply();
});
function sync(){const old=snapshot;load();if(snapshot!==old||locked)render()}
addEventListener('pageshow',sync);addEventListener('storage',sync);
load();if(s.owned.length>3)pick=s.wear[0];render();
})();
