(()=>{
'use strict';
const key='cf-volcano-v1';
const stages=[
 {
 title:'Cool the crystal cannon',skill:'Heat flow and the sign of ΔH',q:16,
 task:'The cannon is overheating. Choose a salt to dissolve in water to cool it. Predict the sign of ΔH for dissolving that salt.',
 setup:'Insulated cup · Water starts at 25 °C. Both salts are anhydrous.',
 rows:[['Salt','CaCl₂','NaNO₃'],['ΔH','Negative','Positive']],action:'Mix the pack',next:'Fire ice beam',
 hint:'The solution must get colder. An endothermic process takes heat from its surroundings.',
 result:'The sodium nitrate pack cools from 25 to 20 °C. The temperature falls, but ΔH is positive.',
 why:'Dissolving NaNO₃ absorbs heat from the surroundings. Dissolving anhydrous CaCl₂ releases heat and warms the solution.',
 eq:'Endothermic: ΔH > 0',practice:'Draw a heat arrow from the surroundings into the dissolving system. Predict the sign of ΔT for the solution.'
 },
 {
 title:'Rebuild the energy ridge',skill:'Activation energy versus ΔH',q:7,
 task:'Restore the power line. Slide the peak and products to match the two readings below.',
 setup:'Reactants: 80 · Forward Eₐ: 80 · ΔH: −40. All values in kJ mol⁻¹.',
 rows:[['Peak',110,120,130,140,150,160,170,180],['Products',20,30,40,50,60,70,80,90,100]],action:'Test profile',next:'Raise shield',
 hint:'Measure both changes from the reactants. Add Eₐ to reach the peak and add ΔH to reach the products.',
 result:'The peak sits at 160. The products sit at 40, below the reactants, so this reaction is exothermic.',
 why:'The climb to the peak is the forward activation energy. The difference between the endpoints gives the enthalpy change.',
 eq:'Eₐ = 160 − 80 = 80; ΔH = 40 − 80 = −40 kJ mol⁻¹',practice:'Mark the peak and both endpoints. Calculate the reverse activation energy using the product level as the start.'
 },
 {
 title:'Open the catalyst tunnel',skill:'Catalysts and energy profiles',q:7,
 task:'Build a shortcut for the same reaction. Halve the forward activation energy without changing ΔH. The dashed path is the original.',
 setup:'Original: reactants 80, peak 160, products 40 kJ mol⁻¹.',
 rows:[['New peak',110,120,130,140,150,160,170,180],['Products',20,30,40,50,60,70,80,90,100]],action:'Test shortcut',next:'Launch counterattack',
 hint:'Halve the rise above 80, not the absolute height of the peak. A catalyst does not change either endpoint.',
 result:'The new peak is 120. The products are still at 40. The forward barrier falls from 80 to 40 kJ mol⁻¹.',
 why:'A catalyst provides an alternative pathway with a lower activation energy. The reactants and products are unchanged, so ΔH stays the same.',
 eq:'Eₐ = 120 − 80 = 40 kJ mol⁻¹; ΔH = −40 kJ mol⁻¹',practice:'Overlay two energy profiles with identical endpoints. Mark the smaller activation energy and the unchanged ΔH.'
 },
 {
 title:'Charge the heat shield',skill:'Calorimetry per mole of water',q:15,
 task:'Mix the solutions, then set the heat gained by the solution and the enthalpy of neutralisation per mole of water.',
 setup:'50.0 cm³ of 1.00 M HCl + 50.0 cm³ of 1.00 M NaOH. Total mass 100 g; c = 4.20 J g⁻¹ K⁻¹. Ignore heat loss and cup heat capacity.',
 rows:[['q solution / J','+1428','+2856','−2856'],['ΔH / kJ mol⁻¹','−57.1','+57.1','−2.86']],action:'Test charge',next:'Power the cannon',
 hint:'Use the mass of both solutions. q = mcΔT. The reaction releases the heat gained by the solution. Divide by 0.0500 mol of water.',
 result:'The temperature rises from 20.0 to 26.8 °C. The solution gains 2856 J while the reaction releases 2.856 kJ.',
 why:'Each reactant supplies 0.0500 mol, forming 0.0500 mol H₂O. Convert joules to kilojoules, reverse the sign and divide by moles of water.',
 eq:'ΔH = −2.856 ÷ 0.0500 = −57.1 kJ mol⁻¹',practice:'Write q = 100 × 4.20 × 6.8. Explain why using only the mass of the acid halves the result.'
 },
 {
 title:'Break the Titan’s armour',skill:'Hess’s law: reversing and scaling',q:21,
 task:'Build the target equation using A and B. Flip or scale B until the extra terms cancel. Set the final enthalpy to break the armour.',
 setup:'Target: C(graphite) + ½O₂(g) → CO(g). Energies are in kJ for each equation as written.',
 rows:[['Direction of B','Forward','Reverse'],['Multiply B by','½','1','2'],['Target ΔH / kJ mol⁻¹','−677','+111','−111']],action:'Combine routes',next:'Defeat Magma Titan',
 hint:'CO must appear on the right and only one mole is needed. Whatever you do to B, do to its enthalpy too.',
 result:'Reverse and halve B. CO₂ cancels and half a mole of O₂ remains on the left. The net equation forms one mole of CO.',
 why:'Reversing B changes −566 to +566 kJ. Halving it gives +283 kJ. Add this to A because the overall enthalpy change is independent of the route.',
 eq:'ΔH = −394 + 283 = −111 kJ mol⁻¹',practice:'Write each transformed equation with its new energy. Cross out species on opposite sides before adding the values.'
 }
];
const signed=n=>n<0?'−'+Math.abs(n):n?'+'+n:'0';
function model(i,a){
 const [x,y]=a;
 if(i===0||i===3)return i===3?{start:20,end:26.8}:{start:25,end:x===1?20:32};
 if(i===1||i===2){
  const peak=stages[i].rows[0][x+1],product=stages[i].rows[1][y+1];
  return {peak,product,ea:peak-80,dh:product-80}
 }
 const factor=[0.5,1,2][y]*(x?-1:1);
 return {factor,energy:-566*factor,net:-394-566*factor}
}
function check(i,a){
 if(!valid(i,a))return 'Complete every setting.';
 const [x,y,z]=a,m=model(i,a),issues=[];
 if(i===0){
  if(!x)issues.push('CaCl₂ warmed the pack to 32 °C. The cannon needs cooling.');
  if(x!==y)issues.push(x?'The solution cooled because dissolving absorbed heat. Its ΔH is positive.':'The solution warmed because dissolving released heat. Its ΔH is negative.')
 }else if(i===1||i===2){
  const target=i===1?80:40;
  if(m.ea!==target)issues.push('The barrier is '+m.peak+' − 80 = '+m.ea+' kJ mol⁻¹. Aim for '+target+' above the reactants.');
  if(m.dh!==-40)issues.push('Your endpoints give ΔH = '+signed(m.dh)+' kJ mol⁻¹. '+(i===1?'Place products 40 below the reactants.':'Keep the original product level. Catalysts change the pathway only.'))
 }else if(i===3){
  if(x!==1)issues.push(x===0?'Both solutions warm up. Use 100 g, not 50 g.':'A temperature rise means the solution gains heat. Its q must be positive.');
  if(y!==0)issues.push(y===1?'The reaction loses the heat the solution gains. Reverse the sign.':'That is the energy for 0.0500 mol of water. Divide by the amount formed to find the molar value.')
 }else{
  if(x!==1)issues.push('B consumes CO in the forward direction. The target produces CO.');
  if(y!==0)issues.push('B currently involves '+Math.abs(2*m.factor)+' mol CO. The target needs one.');
  if(x===1&&y===0&&z!==2)issues.push(z===0?'Reversing B changes the sign of its energy. Add +283 to −394.':'A releases more than reversed half-B absorbs. The total must be negative.')
 }
 return issues.join(' ')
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
 T.logSession({type:'game',key,topic:'Chemical Reactions and Energy',label:'Energy Volcano · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="volcano.html?drill='+i+'">Retry seal '+(i+1)+'</a>');
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why reversing an equation reverses the sign of ΔH.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic VIII · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=8">Energy notes</a> <a href="chemical-reactions-energy.html?q='+d.q+'">Practise Topic VIII Q'+d.q+'</a>'
}
window.Volcano={model,signed,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('volcanoReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#volcanoReport';
  panel.innerHTML='<h2>Energy Volcano · '+(s.won?'Volcano Guardian':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Protect the observatory from the Magma Titan.</p>')+'<a href="volcano.html">'+(s.won?'Review victory':'Enter volcano')+'</a> <a href="world-map.html?island=8">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
