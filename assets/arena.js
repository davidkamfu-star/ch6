(()=>{
'use strict';
const A=Arena,P=Companions,C=Cup,$=id=>document.getElementById(id);
let s,pet,stored,offline=false;
function load(){
 if(offline)return false;
 try{
  const state=A.read(),raw=JSON.stringify(state),pets=P.read();
  if(raw===stored&&JSON.stringify(pets)===JSON.stringify(pet))return false;
  s=state;stored=raw;pet=pets;return true;
 }catch{offline=true;$('warning').hidden=false;s??=A.fresh();pet??=P.fresh();return true}
}
const pic=(name,alt='',cls='')=>'<img class="'+cls+'" src="assets/'+name+'.webp" alt="'+alt+'">';
const portrait=i=>'<img src="'+P.image(i,P.stage(pet,i,s))+'" alt="'+P.pets[i].name+'">';
const btn=(id,label)=>'<button class="gold" id="'+id+'">'+label+' →</button>';
function scene(r,end,fx){
 const intro=!s.active&&!end,b=end?2:r.b,[name,scene,sprite]=A.bosses[b],round=A.round(r,b);
 const m=r.moves.at(-1),id=intro?A.owner(r.route[0]):A.owner(m.i);
 const route=A.bosses.map(([n,_,image],j)=>'<li class="'+(end||j<b?'won':j===b?'now':'')+'">'+pic(image)+'<span>'+(end||j<b?'✓ ':'')+n+'</span></li>').join('');
 const caption=intro?'FINAL BOSS':end?'ARENA CLEARED':'BOSS '+(b+1)+' / 3';
 const status=intro?'Astral Griffin':end?'Team victory':name;
 const party=[0,1,2].map(i=>'<div class="'+(i===id?'lead':'')+'">'+portrait(i)+'</div>').join('');
 const meter='<div class="meter" aria-label="'+round.hp+' shield points left">'+[0,1,2,3].map(k=>'<i class="'+(k<round.hp?'shield':'')+'"></i>').join('')+'</div>';
 $('arena').innerHTML='<div class="stage '+fx+' '+(end?'finish':'')+'" style="background-image:url(assets/'+(intro?'stadium':scene)+'.webp)">'+
 '<div class="label"><small>'+caption+'</small><strong>'+status+'</strong>'+(!intro&&!end?meter:'')+'</div>'+
 (end?'':pic(intro?'astral-3':sprite,status,'foe'))+'<div class="party">'+party+'</div><div class="ray"></div></div>'+
 '<ol class="bosses">'+route+'</ol>'+
 (intro||end?'':'<div class="status"><b>'+P.pets[id].name+' · '+P.pets[id].skill+'</b><span>'+round.hp+'/4 shield</span></div>');
}
function lobby(r){
 const i=r.route[0],priority=r.route.slice().filter((t,k)=>k%4!==3&&[1,2,3,4,5].includes(r.why[t])).length;
 return '<small>3 BOSSES · 9–12 QUESTIONS</small><h2>Take on the Astral Griffin</h2><p>Lead Dew, Volt and Jade through three battles. Solve each chemistry question to break a shield.</p>'+
 '<div class="brief"><b>First weakness · '+C.regions[i].topic+'</b><p>'+P.pets[A.owner(i)].name+' leads against the Magma Titan. '+(priority?priority+' review topic'+(priority===1?'':'s')+' chosen from your records.':'All three companions can play immediately.')+'</p></div>'+
 btn('start','Start battle')+
 '<details><summary>How do team attacks work?</summary><p>Each boss has four shield points. Each correct answer removes one. Two consecutive first tries without hints trigger one bonus hit per boss. If a shield remains after three turns, a fourth question lets you finish it.</p><p>Finish the run to bank stars for topics solved without hints or retries. Train a Guardian and bank three different stars with it to unlock its Astral form.</p></details>';
}
function fight(r){
 const m=r.moves.at(-1),i=m.i,p=P.pets[A.owner(i)],d=A.question(r,m),round=A.round(r),turn=round.moves.length;
 const head='<div class="bar"><small>'+(turn===4?'RECOVERY':A.reasons[r.why[i]].toUpperCase())+' · TOPIC '+(i+1)+'</small><b>'+A.points(r)+' ★</b></div><h2><span class="weak">Shield weakness</span>'+C.regions[i].topic+'</h2><p class="question">'+d[0]+'</p>';
 if(A.solved(m)){
  const combo=turn>=2&&turn<=3&&A.clean(m)&&A.clean(round.moves[turn-2])&&(turn===2||!A.clean(round.moves[0]));
  const label=(combo?'Team combo! −2':p.skill+' · −1')+' shield';
  const next=round.hp===0?(r.b===2?'Collect rewards':'Next boss'):turn===3?'Recovery question':'Next attack';
  return head+'<div class="yes" role="status"><b>'+label+'</b><p>'+d[1]+' · '+d[5]+'</p></div>'+
  '<p class="hint">'+(A.clean(m)?'★ Independent hit. ':m.hint?'Hint used. ':'Corrected. ')+(round.hp===0?A.bosses[r.b][0]+' defeated!':turn===3?'One shield left. Your team has a recovery turn.':A.clean(m)&&!round.combo?'One more independent hit triggers a combo.':'Shield remaining · '+round.hp+'/4')+'</p>'+btn('next',next);
 }
 const order=[[2,0,1],[0,2,1],[1,2,0],[2,1,0],[1,0,2],[0,1,2]][(i+r.v*2+r.b)%6];
 const hint=m.hint?'<p id="clue" tabindex="-1" role="status" class="brief">'+d[4]+'</p>':'<button class="clue" id="hint">Show hint</button>';
 return head+'<div class="answers">'+order.map((k,j)=>'<button data-pick="'+k+'" '+(m.tries.includes(k)?'disabled':'')+'><b>'+'ABC'[j]+'</b><span>'+d[k+1]+'</span></button>').join('')+'</div>'+
 (m.tries.length?'<p id="retry" tabindex="-1" role="status">Try again. '+d[4]+'</p>':hint+'<p class="hint">'+(m.hint?'Solve this question to break a shield.':turn===4?'One last hit will break the shield.':turn>1&&A.clean(round.moves[turn-2])&&!round.combo?'Answer independently for a team combo.':'A correct first try without a hint earns a star.')+'</p>');
}
function results(r){
 const count=A.points(r),label=count===r.moves.length?'Perfect run!':'All three bosses defeated!';
 return '<small>VICTORY · RUN '+s.wins+'</small><h2>'+label+'</h2><p>'+count+' of '+r.moves.length+' questions solved independently. You triggered '+[0,1,2].filter(b=>A.round(r,b).combo).length+' of 3 team combos.</p>'+
 '<div class="brief"><b>'+s.stars.length+' / 12 topic stars collected</b><p>'+P.pets.map((p,i)=>p.name+' '+Math.min(3,P.stars(i,s))+'/3').join(' · ')+'</p></div>'+
 '<a class="gold" href="#report">'+(r.moves.every(A.clean)?'Review solutions':'Review mistakes')+' ↓</a><button id="start">Play the alternate set →</button>';
}
function collection(){
 const forms=P.pets.map((p,i)=>{
  const lv=P.stage(pet,i,s),stars=P.stars(i,s);
  return '<div>'+pic('astral-'+i,p.name+' in Astral form')+'<b>'+p.name+'</b><small>'+(lv===3?'Unlocked':Math.min(stars,3)+'/3 stars')+'</small><span>'+(lv>=2?'Guardian ✓':P.count(pet,i)+'/6 trained')+'</span></div>';
 }).join('');
 const badges=[['Arena champion','Defeat all three bosses'],['Triple combo','Combo against each boss in one run'],['Perfect run','Clear a run without help or errors']];
 $('collection').innerHTML='<div class="bar"><h2>Astral forms</h2><a href="pets.html">Train pets →</a></div><p>Reach Guardian and earn three different topic stars with that pet. Astral forms strengthen its skill in Acid Jungle.</p><div class="forms">'+forms+'</div>'+
 '<details><summary>Topic stars · '+s.stars.length+'/12</summary><div class="steps">'+P.teams.flatMap((row,i)=>row.map(t=>'<a href="revision-notes.html?topic='+(t+1)+'" class="'+(s.stars.includes(t)?'earned':'')+'">'+(s.stars.includes(t)?'★ ':'☆ ')+P.pets[i].name+' · '+C.regions[t].topic+'</a>')).join('')+'</div></details><h3>Badges · '+s.badges.filter(Boolean).length+'/3</h3><div class="badges">'+badges.map(([n,t],i)=>'<div class="'+(s.badges[i]?'earned':'')+'"><b>'+(s.badges[i]?'★ ':'☆ ')+n+'</b><small>'+t+'</small></div>').join('')+'</div>';
}
function journey(){
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const steps=C.regions.map(t=>[t.region,t.game+'.html',get('cf-'+t.game+'-v1').won===true]);
 const gear=get('cf-workshop-v1');
 steps.push(['Grand Championship','championship.html',C.read().history.length>0],['Daily Raid','raid.html',Object.values(Raid.read().days).some(Raid.done)],['Workshop upgrade','workshop.html',gear.owned?.length>3||gear.levels?.some?.(v=>v>0)],['Train all Guardians','pets.html',P.pets.every((_,i)=>P.count(pet,i)===6)],['Companion Arena','arena.html',s.wins>0]);
 const opened=$('journey').querySelector('details')?.open;
 const left=steps.filter(t=>!t[2]),n=steps.length-left.length;
 $('journey').innerHTML='<div class="bar"><h2>My journey</h2><b>'+n+' / '+steps.length+'</b></div><progress value="'+n+'" max="'+steps.length+'" aria-label="Adventure milestones"></progress>'+
 (left.length?'<p>Next milestone · <a href="'+left[0][1]+'">'+left[0][0]+' →</a></p>':'<div class="yes">Adventure complete! You’ve cleared all 12 island defences and five extra milestones.</div>')+
 '<details '+(opened?'open':'')+'><summary>View all adventure milestones</summary><div class="steps">'+steps.map(([title,url,won])=>'<a class="'+(won?'earned':'')+'" href="'+url+'">'+(won?'✓ ':'○ ')+title+'</a>').join('')+'</div></details>';
}
function render(focus,fx=''){
 const r=s.active||s.last||A.plan(s,pet),end=!s.active&&!!s.last;
 scene(r,end,fx);
 $('play').innerHTML=s.active?fight(r):end?results(r):lobby(r);
 $('report').hidden=!end;
 if(end)$('report').innerHTML='<div class="bar"><h2>Battle review</h2><a href="mistakes.html#arenaReport">Coach →</a></div>'+A.review(r)+
 '<details><summary>All '+r.moves.length+' solutions</summary>'+r.moves.map(m=>{const d=A.question(r,m);return '<article><b>'+d[0]+'</b><p>'+d[1]+' · '+d[5]+'</p>'+A.practice(m.i)+'</article>'}).join('')+'</details>';
 collection();journey();
 if(focus){
  const target=$(focus);
  if(target){target.focus({preventScroll:true});if(focus==='play')window.scrollTo(0,0);else target.scrollIntoView({block:'nearest'})}
 }
}
$('play').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled)return;
 if(load()){render();return}
 let fx='',focus='play';
 if(b.id==='start'){if(!A.start(s,pet))return}
 else if(b.id==='next'){if(!A.advance(s))return}
 else{
  const r=s.active,m=r.moves.at(-1),combo=A.round(r).combo;
  if(!A.answer(s,b.id==='hint'?'hint':+b.dataset.pick))return;
  if(A.solved(m)){fx=!combo&&A.round(r).combo?'combo':'hit';focus='next'}
  else focus=b.id==='hint'?'clue':'retry';
 }
 if(!offline)try{stored=JSON.stringify(s);localStorage.setItem(A.key,stored)}catch{offline=true;$('warning').hidden=false}
 render(focus,fx);
});
load();render();
for(const e of ['storage','pageshow','focus'])addEventListener(e,()=>{if(load())render();else journey()});
})();
