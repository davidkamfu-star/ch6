(()=>{
'use strict';
const key='cf-mine-v1';
// Closed salt balance at 20 °C. Rounded classroom solubility: 36 g NaCl per 100 g water.
function recover(evaporated){
 const water=20-evaporated;
 const dissolved=Math.min(6,water*36/100);
 return {water,dissolved,solid:+(6-dissolved).toFixed(1)}
}
// Stored records refer to these indices. Append new values and sort only for display.
const masses=[2.4,3.6,6,1.8,5.4];
const stages=[
 {title:'Find the salt seam',skill:'Identifying halite and calcite',q:13,
 task:'The Crystal Golem blocked the pass. Test the three seams and mine the one containing halite.',
 setup:'One each: halite (NaCl), calcite (CaCO₃) and quartz (SiO₂). Use separate small chips for each test.',
 probes:['Add water','Add dilute HCl'],
 rows:[['Mine for halite','Seam A','Seam B','Seam C'],['Which seam contains carbonate?','A','B','C']],
 action:'Mine the seam',next:'Load the cart',hint:'Table salt dissolves in water. Carbonates release carbon dioxide when they react with dilute acid.',
 result:'B dissolved in water. Only A fizzed with acid. B is halite, A is calcite and C is quartz.',
 eq:'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂',why:'Fizzing shows a gas is produced. Here the carbonate releases CO₂. Dissolving alone does not produce bubbles.',
 practice:'Write two observations that distinguish limestone powder from table salt.'},
 {title:'Clear the grit',skill:'Selective dissolution and filtration',q:1,
 task:'Your haul contains 6 g of NaCl and 4 g of sand. Send all the salt to the still without the sand.',
 setup:'Use 40 g of water. Assume complete transfer and no losses.',
 rows:[['Before filtering','Keep dry','Stir with water'],['Send to the still','Residue','Filtrate']],
 action:'Run the filter',next:'Open the still',hint:'Salt dissolves in water while sand stays solid. Which fraction passes through the paper?',
 result:'Sand stayed on the paper. The clear filtrate contained 6 g of NaCl dissolved in 40 g of water.',
 eq:'46 g filtrate + 4 g residue = 50 g',why:'Dissolved ions pass through the filter paper. A clear filtrate can still contain dissolved substances.',
 practice:'Why would filtering this clear liquid a second time fail to remove the salt?'},
 {title:'Start the mountain still',skill:'Simple distillation of brine',q:2,
 task:'Collect 20 g of water from your filtrate. Set the cooling inlet and thermometer, then predict what enters the receiver.',
 setup:'The still checks both connections before heating. The electric heater stops at 20 g of distillate.',
 rows:[['Cooling water enters','Upper port','Lower port'],['Thermometer bulb','At side arm','In brine'],['Receiver collects','Salt solution','Water']],
 action:'Start distillation',next:'Send water to camp',hint:'Let water fill the jacket from below. Measure the vapour entering the condenser, not the liquid in the flask.',
 result:'Water vapour cooled and condensed. The receiver collected 20 g of water. All 6 g of salt stayed in the flask with 20 g of water.',
 eq:'46 g feed = 20 g distillate + 26 g brine',why:'NaCl is non-volatile under these conditions. Cooling water flows around the inner tube and never mixes with the distillate.',
 practice:'Sketch the two paths: water vapour from the flask and cooling water through the jacket. Label the distillate.'},
 {title:'Grow the crystal key',skill:'Crystallisation and solubility',q:3,
 task:'Grow exactly 2.4 g of crystals. Adjust evaporation and predict the mass of salt still dissolved at 20 °C.',
 setup:'Start: 6 g salt in 20 g water. At 20 °C, 100 g water dissolves up to 36 g NaCl. Allow the mixture to reach equilibrium.',
 rows:[['Water evaporated','0 g','5 g','10 g','15 g'],['NaCl still dissolved',...masses.map(n=>n.toFixed(1)+' g')]],
 action:'Evaporate and cool',next:'Unlock the summit',hint:'Subtract the target crystal mass from 6 g. Then find how much water is needed to hold that remaining salt.',
 result:'Evaporating 10 g leaves 10 g of water. It holds 3.6 g of salt at 20 °C. Filter off and dry the 2.4 g of crystals.',
 eq:'6.0 − (10 × 36 ÷ 100) = 2.4 g',why:'Only water evaporates. Some salt stays in the mother liquor, the solution left after crystals form.',
 practice:'How many grams of crystals would form if 15 g of the original 20 g of water evaporated?'},
 {title:'Expose the false spring',skill:'Testing for water versus purity',q:6,
 task:'The Golem swapped the labels. One vial is distilled water and one is salt solution. Test fresh portions of both.',
 setup:'Use white anhydrous CuSO₄ to detect water. Separately evaporate equal drops on clean dishes.',
 probes:['Test with CuSO₄','Evaporate drops'],
 rows:[['Choose the distilled water','Vial A','Vial B'],['Decisive evidence','Blue CuSO₄','No residue']],
 action:'Check the vials',next:'Defeat the Golem',hint:'Both liquids contain water. Only the dissolved salt will leave a solid when the water evaporates.',
 result:'Both samples turned white anhydrous CuSO₄ blue. A left white salt and B left no visible residue. B is the distilled water.',
 eq:'CuSO₄ + 5H₂O → CuSO₄·5H₂O',why:'Blue hydrated copper(II) sulphate shows that water is present, not that it is pure. No residue distinguishes these two candidates but cannot rule out volatile impurities.',
 practice:'Explain why a clear salt solution gives a positive water test even after filtration.'}
];
function check(i,a){
 if(!valid(i,a))return 'Finish setting up the experiment.';
 const [x,y,z]=a,errors=[];
 if(i===0){
  if(x!==1)errors.push(x?'C stayed solid in water. Halite would dissolve.':'A fizzed with acid. Halite does not release CO₂.');
  if(y!==0)errors.push('Look for gas bubbles in the acid test. Neither B nor C fizzed.')
 }
 if(i===1){
  if(!x)errors.push('Dry filtration cannot extract the salt. Without water neither solid forms a solution.');
  if(!y)errors.push(x?'The retained solid is sand. Na⁺ and Cl⁻ passed through the paper with the water.':'The residue still contains both solids.')
 }
 if(i===2){
  if(!x)errors.push('Feed coolant at the lower port so the jacket fills and air escapes through the upper port.');
  if(y)errors.push('A bulb in the flask measures the brine. Align it with the side arm to measure the outgoing vapour.');
  if(!z)errors.push('The condenser receives water vapour. The non-volatile dissolved salt stays in the boiling flask.')
 }
 if(i===3){
  const m=recover(x*5);
  if(x!==2)errors.push((m.dissolved===masses[y]?'Your dissolved mass is correct for this setting. ':'')+'With '+m.water+' g of water left, '+m.solid.toFixed(1)+' g crystallises. '+(x>2?'Remove less water.':'Remove more water.'));
  if(m.dissolved!==masses[y])errors.push('The solution holds '+m.dissolved.toFixed(1)+' g of dissolved salt. Use the remaining water mass, not the mass evaporated.')
 }
 if(i===4){
  if(!x)errors.push('A left white crystals. The dissolved salt was invisible until the water evaporated.');
  if(!y)errors.push('Both samples turned CuSO₄ blue. This detects water but cannot distinguish the two samples.')
 }
 return errors.join(' ')
}
function link(i,caption=''){
 const q=stages[i].q;
 return '<a href="planet-earth.html?q='+q+'">'+caption+'Topic I Q'+q+'</a>'
}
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
function act(s,type,a){
 if(s.won)return;
 const i=s.step,r=s.records[i]??={};
 if(r.ok){
  if(type==='fire'){s.step++;s.won=s.step===stages.length}
  return
 }
 if(stages[i].probes&&type==='probe'&&(a===0||a===1))r.tests=(r.tests||0)|(1<<a);
 if(stages[i].probes&&type==='test'&&r.tests!==3)return;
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
 T.logSession({type:'game',key,topic:'Planet Earth',label:'Crystal Mountain · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="mine.html?drill='+i+'">Retry station '+(i+1)+'</a> '+link(i));
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain how a distillate differs from a filtrate.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic I · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=1">Planet Earth notes</a> '+link(index,'Practise ')
}
window.Mine={recover,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('mineReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#mineReport';
  panel.innerHTML='<h2>Crystal Mountain · '+(s.won?'Summit Explorer':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Mine the salt seam and face the Crystal Golem.</p>')+'<a href="mine.html">'+(s.won?'Review victory':'Climb the mountain')+'</a> <a href="world-map.html?island=1">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
