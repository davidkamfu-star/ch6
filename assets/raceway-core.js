(()=>{
'use strict';
const key='cf-raceway-v1';
const marble='CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂';
const stages=[
 {
 title:'Beat the first bend',skill:'Surface area and rate',q:15,
 task:'Beat the Cheetah’s chips using the same mass of marble. Choose a particle size and predict your final CO₂ volume compared with B.',
 setup:'Both: 0.20 g CaCO₃ + 20 cm³ of 0.50 M HCl (excess). B uses chips.',
 rows:[['Your marble','Block','Chips','Powder'],['Final volume','Less','Same','More']],correct:[2,1],
 hint:'Break one chip into smaller pieces. Does that change the number of CaCO₃ particles or just expose more of them?',
 result:'Powder reaches 48 cm³ before chips. Both curves end at the same height.',
 why:'Powder exposes more surface to acid, so there are more effective collisions per second. Equal amounts of marble react completely.',
 eq:marble,practice:'Sketch curves for chips and powder. Mark the steeper initial gradient and the common plateau.'
 },
 {
 title:'Tune the acid boost',skill:'Concentration and collisions',q:13,
 task:'Take the lead with chips. Choose your acid concentration and predict how often H⁺ hits the marble surface at the start compared with B.',
 setup:'Both: 0.20 g of identical chips + 20 cm³ HCl. B uses 0.50 M HCl.',
 rows:[['HCl / mol dm⁻³','0.25','0.50','1.00'],['Collisions','Less often','As often','More often']],correct:[2,2],
 hint:'All three acid doses are in excess. Look for the most H⁺ ions per unit volume.',
 result:'With 1.00 M HCl the initial slope is steeper. Both lanes still collect 48 cm³.',
 why:'More H⁺ ions per unit volume give more frequent collisions with the surface. The same amount of CaCO₃ limits both totals.',
 eq:marble,practice:'Compare doubling the acid concentration with doubling its volume at fixed concentration.'
 },
 {
 title:'Unlock the speed gate',skill:'Mean rate from a graph',q:4,
 task:'Read lane A at 10 s. Set the gate to its mean rate of CO₂ production from 0 to 10 s. Use the slider to check the reading.',
 setup:'Same race as lap 2: A uses 1.00 M HCl, B uses 0.50 M. Both start at 0 cm³.',
 rows:[['A at 10 s / cm³','21','36','48'],['Mean / cm³ s⁻¹','2.1','3.6','4.8']],correct:[1,1],
 hint:'Follow the solid curve. Subtract the starting volume and divide by the elapsed time, not the finishing time.',
 result:'At 10 s, A has 36 cm³ and B has 21 cm³. A’s mean rate over this interval is 3.6 cm³ s⁻¹.',
 why:'Use the gradient of the line joining the two readings for a mean rate. A tangent at one time gives an instantaneous rate.',
 eq:'(36 − 0) cm³ ÷ 10 s = 3.6 cm³ s⁻¹',practice:'Calculate B’s mean rate over the same 10 s. Then compare the two rates over the next 10 s.'
 },
 {
 title:'Hit the halfway trap',skill:'Limiting reagent and plateau',q:2,
 task:'Park A at exactly 24 cm³ of CO₂ to disarm the trap. Set the volume of dilute acid. Predict which reactant will be left over.',
 setup:'Both: 0.20 g (2 mmol) CaCO₃ and 0.10 M HCl. B uses 40 cm³. All chips stay submerged. 1 mmol gas occupies 24 cm³.',
 rows:[['HCl / cm³','10','20','40'],['Left over','Marble','HCl','Neither']],correct:[1,0],
 hint:'For each 1 mmol CO₂, you need 2 mmol HCl. Here each cm³ of acid contains 0.10 mmol HCl.',
 result:'A stops at 24 cm³ with marble left. B uses twice as much acid and stops at 48 cm³.',
 why:'20 cm³ supplies 2 mmol HCl, enough for only 1 mmol CaCO₃. Equal concentrations give the same initial slope here, but different acid amounts change the plateau.',
 eq:'2 mmol HCl → 1 mmol CO₂ → 24 cm³',practice:'Find the limiting reactant before drawing the plateau. Predict what happens with 10 cm³ of acid.'
 },
 {
 title:'Outrun Catalyst Cheetah',skill:'Catalysis versus gas yield',q:24,
 task:'New fuel: hydrogen peroxide. Beat B to 48 cm³ of O₂ without changing the amount of fuel. Choose the catalyst setting and predict what it does to activation energy and the final volume.',
 setup:'Identical 4 mmol H₂O₂ samples, same temperature. B has no catalyst. Compare complete decomposition.',
 rows:[['Your lane','No catalyst','Add MnO₂'],['Activation energy','Lower','Same','Higher'],['Final volume','Less','Same','More']],correct:[1,0,1],
 hint:'A catalyst offers another reaction pathway. It does not supply extra H₂O₂.',
 result:'With MnO₂, A reaches 48 cm³ first. Both samples eventually give 2 mmol of O₂.',
 why:'MnO₂ provides a pathway with lower activation energy. More collisions are effective at the same temperature. The catalyst is regenerated and the amount of H₂O₂ sets the final yield.',
 eq:'2H₂O₂(aq) → 2H₂O(l) + O₂(g)',practice:'Sketch both O₂ curves. Explain why a catalyst changes the initial gradient but not the final height.'
 }
];
// Illustrative progress curves, not fitted rate laws. V is in cm³.
// At fixed acid concentration in lap 4 the initial gradient 2Vmax/T stays constant.
function lanes(i,setting){
 const a=[[60,40,20],[60,40,20],[20,20,20],[15,30,60],[60,15]][i][setting];
 return [[i===3?[12,24,48][setting]:48,a],[48,i>=3?60:40]]
}
function volume([max,end],t){
 return max*(1-Math.max(0,1-t/end)**2)
}
function check(i,a){
 if(!valid(i,a))return 'Set every control to start.';
 const [x,y,z]=a,errors=[];
 if(i===0){
  if(x!==2)errors.push(x===0?'A block has less exposed surface than chips, so A falls behind.':'Identical chips tie. Expose more marble surface to get ahead.');
  if(y!==1)errors.push('Both end at 48 cm³. Breaking up the marble changes its surface area, not its mass.')
 }
 if(i===1){
  if(x!==2)errors.push(x===0?'The more dilute acid makes A slower.':'Identical acid concentrations give a tie.');
  if(y!==x)errors.push('Check the starting slopes. More concentrated acid supplies more H⁺ ions per unit volume, so collisions are more frequent.')
 }
 if(i===2){
  if(x!==1)errors.push(x===0?'21 cm³ is B’s dashed line. Follow A’s solid line.':'48 cm³ is the plateau, reached after 10 s.');
  if(y!==1)errors.push('Use the change in A’s volume over the first 10 s only. Divide that change by 10 s.')
 }
 if(i===3){
  if(x!==1)errors.push('A stops at '+lanes(i,x)[0][0]+' cm³. You need exactly 2 mmol HCl to release 24 cm³ of CO₂.');
  if(y!==(x===2?2:0))errors.push(x===2?'4 mmol HCl reacts exactly with 2 mmol marble.':'There is not enough acid for all 2 mmol CaCO₃. Some solid remains.')
 }
 if(i===4){
  if(!x)errors.push('With no catalyst in either lane, the karts tie.');
  if(y!==(x?0:1))errors.push('The catalysed pathway has a lower activation energy. Without a catalyst the pathway is unchanged.');
  if(z!==1)errors.push('Both lanes contain 4 mmol H₂O₂, so each gives 2 mmol O₂ on complete decomposition.')
 }
 return errors.join(' ')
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
 T.logSession({type:'game',key,topic:'Rate of Reaction',label:'Reaction Raceway · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First prediction: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p>');
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why the catalyst did not increase the yield.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic IX · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=9">Rate notes</a> <a href="rate-of-reaction.html?q='+d.q+'">Practise Topic IX Q'+d.q+'</a> <a href="raceway.html?drill='+index+'">Retry this skill</a>'
}
window.Raceway={lanes,volume,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('racewayReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#racewayReport';
  panel.innerHTML='<h2>Reaction Raceway · '+(s.won?'Circuit Champion':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Use gas production to drive your kart.</p>')+'<a href="raceway.html">'+(s.won?'Review victory':'Enter raceway')+'</a> <a href="world-map.html?island=9">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
