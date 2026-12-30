(()=>{
'use strict';
const key='cf-valley-v1';
const stages=[
 {
  title:'Start the generator',skill:'Chemical cell polarity',
  task:'Put the negative electrode on the left and deposit copper on the right. Choose a metal and its matching solution for each side.',
  rows:[['Left half-cell','Cu','Zn'],['Right half-cell','Cu','Zn']],correct:[1,0],action:'Close circuit',
  hint:'The more reactive metal gives up electrons. Zinc is more reactive than copper.',
  result:'The meter deflects. Zinc dissolves on the left and copper forms on the right.',
  why:'Zn is the negative anode. It releases electrons to the wire. Cu²⁺ gains electrons at the positive cathode.',
  eq:'Zn(s) → Zn²⁺(aq) + 2e⁻',
  practice:'Label the negative anode and positive cathode, then draw electron flow on the wire.',q:36
 },
 {
  title:'Repair the bridge',skill:'Completing the ionic circuit',
  task:'The Beast broke the salt bridge. Choose a filling for the U-tube that keeps the current flowing.',
  rows:[['Filling','Oil','Dry sand','KNO₃ gel']],correct:[2],action:'Fit bridge',
  hint:'Mobile ions are needed inside the circuit. Which filling contains dissolved ions?',
  result:'The meter shows a sustained current when the potassium nitrate gel connects the two solutions.',
  why:'Mobile ions in the bridge maintain electrical neutrality. Without them, charge builds up and sustained current stops.',
  eq:'KNO₃(s) → K⁺(aq) + NO₃⁻(aq)',
  practice:'Compare an ion-conducting bridge with an insulator. Explain why the external wire alone is insufficient.',q:39
 },
 {
  title:'Route the charges',skill:'Electrons versus ions',
  task:'Predict where each particle goes when the cell runs. Set all three routes, then test them.',
  rows:[['e⁻ in wire','To Cu','To Zn'],['K⁺ in bridge','To Zn side','To Cu side'],['NO₃⁻ in bridge','To Zn side','To Cu side']],correct:[0,1,0],action:'Test routes',
  hint:'Zn²⁺ builds up in one beaker. Cu²⁺ is removed in the other. Which bridge ion balances each change?',
  result:'Electrons go from Zn to Cu through the wire. NO₃⁻ migrates towards the Zn side and K⁺ towards the Cu side.',
  why:'Oxidation adds Zn²⁺ to solution, attracting anions. Reduction removes Cu²⁺, so cations move in. Electrons do not cross the salt bridge.',
  eq:'Cu²⁺(aq) + 2e⁻ → Cu(s)',
  practice:'Sketch two separate paths: one for electrons in the wire and one for ions in the bridge.',q:36
 },
 {
  title:'Charge the coils',skill:'Reduction and electron count',
  task:'Three coils need one Cu atom each in this model. Set the number of electrons to deposit exactly three atoms.',
  rows:[['Electrons','2','4','6','8']],correct:[2],action:'Send charge',
  hint:'Each Cu²⁺ ion gains two electrons to become a neutral atom.',
  result:'Six electrons deposit three Cu atoms. The copper electrode gains mass, zinc loses mass and the blue solution fades.',
  why:'Each zinc atom releases two electrons. Each Cu²⁺ ion takes two. The number of copper atoms deposited is half the electron count.',
  eq:'3Cu²⁺(aq) + 6e⁻ → 3Cu(s)',
  practice:'Write both half-equations. Check which species actually gains electrons before predicting a mass change.',q:62
 },
 {
  title:'Stop the Electron Beast',skill:'Transferring the rule to a new cell',
  task:'Ag⁺/Ag replaces Zn²⁺/Zn on the left. Copper is more reactive than silver. When one Cu atom dissolves, where do the electrons go and how many Ag atoms form?',
  rows:[['Wire flow','Ag to Cu','Cu to Ag'],['Ag atoms','1','2','3']],correct:[1,1],action:'Test final circuit',
  hint:'Copper now gives up two electrons. Each Ag⁺ needs only one.',
  result:'The copper electrode loses mass, silver grows on the left and the Cu²⁺ solution becomes a deeper blue.',
  why:'The same copper electrode can change roles. Cu is now the negative anode. Its two electrons travel to Ag and reduce two Ag⁺ ions.',
  eq:'Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)',
  practice:'Compare copper paired with Zn and with Ag. Use the more reactive metal to identify the electron source in each pair.',q:37
 }
];
const fresh=()=>({step:0,records:[],won:false});
function read(){
 try{
  const s=JSON.parse(localStorage.getItem(key));
  if(s&&Array.isArray(s.records)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=5&&s.won===(s.step===5))return s
 }catch{}
 return fresh()
}
const count=s=>s.records.filter(r=>r?.ok).length;
const independent=r=>!!r?.ok&&!r.hint&&!r.misses;
const valid=(i,a)=>Array.isArray(a)&&a.length===stages[i].rows.length&&stages[i].rows.every((r,j)=>Number.isInteger(a[j])&&a[j]>=0&&a[j]<r.length-1);
function check(i,a){
 if(!valid(i,a))return 'Set every control before testing.';
 if(stages[i].correct.every((v,j)=>v===a[j]))return '';
 if(i===0)return a[0]===a[1]?'No deflection. Identical half-cells at equal concentration give no potential difference. Use two different metals.':'Current flows the other way. Zinc on the right dissolves, and copper deposits on the left. Swap the half-cells.';
 if(i===1)return 'No sustained current. '+(a[0]?'Dry sand':'Oil')+' has no mobile ions to carry charge between the solutions.';
 if(i===2)return [a[0]?'Zn loses electrons. They leave the zinc electrode, not the copper electrode.':'',!a[1]?'Cu²⁺ is removed. Positive ions must move towards that side.':'',a[2]?'Zn²⁺ forms. Negative ions must move towards that side.':''].filter(Boolean).join(' ');
 if(i===3)return 'Your pulse deposited '+(a[0]+1)+' Cu atom'+(a[0]?'s':'')+'. '+(a[0]<2?'Not enough charge.':'Too much charge.')+' One Cu²⁺ needs two electrons. Reset the dose and try again.';
 return [!a[0]?'Copper is more reactive than silver. Electrons must leave Cu.':'',a[1]!==1?'One Cu releases two electrons. Count how many Ag⁺ can accept them.':''].filter(Boolean).join(' ')
}
function act(s,type,a){
 if(s.won)return;
 const i=s.step,r=s.records[i]??={};
 if(r.ok){
  if(type==='fire'){s.step++;s.won=s.step===stages.length}
  return
 }
 if(type==='hint')r.hint=true;
 if(type==='test'&&valid(i,a)){
  r.first??=a.slice();r.last=a.slice();r.ok=!check(i,a);
  if(!r.ok)r.misses=(r.misses||0)+1
 }
}
function award(s,T){
 if(!s.won||!T)return;
 const profile=T.profile();
 if(profile.best?.[key]!=null||T.progress().history.some(h=>h.key===key))return;
 const score=s.records.filter(independent).length;
 T.logSession({type:'game',key,topic:'Redox, Cells and Electrolysis',label:'Electric Valley · independent stages',score,total:5,xp:150});
 profile.best={...profile.best,[key]:score};profile.xp=(+profile.xp||0)+150;profile.played=(+profile.played||0)+1;T.writeProfile(profile)
}

function report(s){
 const good=[],needs=[],actions=[];
 stages.forEach((d,i)=>{
  const r=s.records[i];if(!r)return;
  if(independent(r)){good.push(d.skill);return}
  const has=valid(i,r.first);
  if(!has&&!r.hint)return;
  const first=has?d.rows.map(([label,...options],j)=>label+': '+options[r.first[j]]).join(' · '):'No test submitted';
  const mistake=has?check(i,r.first):'';
  needs.push('<h4>'+d.skill+'</h4><p>First setup: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake.replace(' Reset the dose and try again.','')+' '+d.result+'</p>');
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why copper changed polarity in the final cell.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic VII · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=7">Redox notes</a> <a href="redox-reactions-cells-electrolysis.html?q='+d.q+'">Practise Topic VII Q'+d.q+'</a> <a href="valley.html?drill='+index+'">Retry this skill</a>'
}
window.Valley={stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('valleyReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#valleyReport';
  panel.innerHTML='<h2>Electric Valley · '+(s.won?'Storm Keeper':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Build a cell to power the lightning towers.</p>')+'<a href="valley.html">'+(s.won?'Review victory':'Enter valley')+'</a> <a href="world-map.html?island=7">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
