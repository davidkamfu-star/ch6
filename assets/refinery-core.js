(()=>{
'use strict';
const key='cf-refinery-v1';
const ports=['Upper','Middle','Lower'],cuts=['Petrol','Kerosene','Diesel'];
const devices=['CaO bed','Charged plates','Car catalyst'];
const stages=[
 {title:'Divert the jet fuel',skill:'Fractional distillation',q:3,
  task:'The Smog Serpent has cut off the rescue jet. Open the kerosene outlet and predict which fraction evaporates most easily.',
  setup:'From lowest to highest boiling range: petrol, kerosene, diesel. The tower is cooler at the top.',
  rows:[['Open outlet',...ports],['Most volatile fraction',...cuts]],
  action:'Run the tower',next:'Launch the jet',
  hint:'High-boiling vapours condense first as they rise. A more volatile liquid evaporates more easily.',
  result:'Kerosene collects between petrol and diesel. Petrol has the lowest boiling range of these three and is the most volatile.',
  eq:'Higher outlet → cooler tray → lower boiling range',
  why:'Smaller molecules generally have weaker intermolecular forces. Distillation separates a mixture without breaking covalent bonds.',
  practice:'Sketch a tower with the hottest end marked. Place petrol and diesel and explain the order using intermolecular forces.'},
 {title:'Split the carbon chain',skill:'Cracking and atom balance',q:30,
  task:'Make propene for the repair crew. Split one decane molecule into one alkane and one alkene.',
  setup:'Slide the cutter to set the alkane length. Choose the molecular formula of the remaining alkene. Propene has three carbon atoms.',
  rows:[['Carbons in alkane',5,6,7,8],['Alkene formula','C₃H₈','C₃H₆','C₂H₄','C₄H₈','C₅H₁₀']],
  start:[5],action:'Crack decane',next:'Send the gas to the lab',
  hint:'Count all ten carbon atoms. Then subtract the hydrogens in the alkane (CₙH₂ₙ₊₂) from 22.',
  result:'The split gives heptane and propene. Both sides contain 10 carbon atoms and 22 hydrogen atoms.',
  eq:'C₁₀H₂₂ → C₇H₁₆ + C₃H₆',
  why:'Cracking breaks covalent bonds and makes smaller molecules. This is one possible product pair, not the only one.',
  practice:'Write another balanced equation for cracking decane, this time producing ethene and a single alkane.'},
 {title:'Expose the switched gas',skill:'Testing for a carbon–carbon double bond',q:31,
  task:'One cylinder contains propane, the other propene. Test both, then send the propene to the repair crew.',
  setup:'Each tube starts with orange bromine solution in an inert organic solvent. Test at room temperature away from UV light.',
  rows:[['Propene cylinder','A','B'],['Reaction with bromine','Substitution','Combustion','Addition']],
  action:'Release cylinder',next:'Repair the burner',
  hint:'Compare the tubes. A C=C bond lets a bromine molecule add across the two carbon atoms without UV light.',
  result:'Tube B changed from orange to colourless. A stayed orange. Of the two possible gases, only propene has a C=C bond.',
  eq:'CH₃CH=CH₂ + Br₂ → CH₃CHBrCH₂Br',
  why:'Bromine is consumed in an addition reaction. Propane does not react appreciably with bromine under these conditions.',
  practice:'Predict both observations for ethane and ethene tested separately under the same conditions.'},
 {title:'Restart the burner',skill:'Complete combustion and mole ratios',q:23,
  task:'Power the air pumps. Supply exactly enough oxygen for 1 mol of propane to burn completely. Predict the amounts of both products.',
  setup:'Ideal burner. Assume all hydrogen forms water. With insufficient oxygen the model shows one possible mixture containing CO.',
  rows:[['O₂ supplied (mol)',3.5,4,4.5,5,5.5,6],['CO₂ formed (mol)',1,2,3,4,5],['H₂O formed (mol)',1,2,3,4,5]],
  start:[4,1,1],action:'Fire burner',next:'Power the air pumps',
  hint:'Balance C first, then H. Each molecule of O₂ supplies two oxygen atoms.',
  result:'1 mol of propane needs 5 mol of O₂. It produces 3 mol of CO₂ and 4 mol of H₂O.',
  eq:'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O',
  why:'The products contain ten oxygen atoms per propane molecule. Less oxygen can lead to carbon monoxide or soot; excess oxygen remains unused.',
  practice:'Find the amount of oxygen needed for complete combustion of 2 mol of butane.'},
 {title:'Clear the harbour',skill:'Matching pollutants to treatments',q:12,
  task:'The Serpent has mixed up the treatment lines. Protect the harbour by matching each pollutant to the right device.',
  setup:'The power station releases soot and SO₂. A petrol engine releases CO. Route each stream, then check the outlet monitors.',
  rows:[['Power station · soot',...devices],['Power station · SO₂',...devices],['Petrol engine · CO',...devices]],
  action:'Run air monitors',next:'Defeat the Smog Serpent',
  hint:'Think about the form of each pollutant: solid particles, an acidic gas, or a gas that can be oxidised.',
  result:'An electrostatic precipitator collects charged soot particles. Basic calcium oxide reacts with SO₂. The car catalyst helps oxidise CO to CO₂.',
  eq:'CaO + SO₂ → CaSO₃   ·   2CO + O₂ → 2CO₂',
  why:'Charged plates do not neutralise gases. A car catalytic converter does not remove SO₂. CO₂ is still a greenhouse gas.',
  practice:'A factory removes dust but still contributes to acid rain. Identify the gas and write an equation for its removal.'}
];
function values(i,a){return stages[i].rows.map((r,j)=>a[j]==null?null:r[a[j]+1])}
function initial(i){return (stages[i].start||[]).map((v,j)=>stages[i].rows[j].indexOf(v)-1)}
const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
function split(n){
 const m=10-n;
 return {alkane:'C'+sub(n)+'H'+sub(2*n+2),alkene:'C'+sub(m)+'H'+sub(2*m),h:2*n+2,left:2*m}
}
function burn(o){
 const co=Math.max(0,10-2*o);
 return {co,co2:3-co,water:4,spare:Math.max(0,o-5)}
}
const route=[1,0,2];
function check(i,a){
 if(!valid(i,a))return 'Finish all settings first.';
 const [x,y,z]=values(i,a),err=[];
 if(i===0){
  if(a[0]!==1)err.push('Your outlet collected '+cuts[a[0]].toLowerCase()+'. Kerosene boils '+(a[0]===0?'higher, so move down to a hotter tray.':'lower, so move up to a cooler tray.'));
  if(a[1]!==0)err.push(y+' boils above petrol. The most volatile fraction has the lowest boiling range.')
 }
 if(i===1){
  const m=split(x);
  if(x!==7)err.push('That split leaves '+(10-x)+' carbons for the alkene. Propene needs three.');
  if(y!==m.alkene)err.push('After '+m.alkane+', the remaining atoms are '+(10-x)+' C and '+m.left+' H.'+(a[1]===0?' C₃H₈ is an alkane.':' Recount both elements.'))
 }
 if(i===2){
  if(a[0]!==1)err.push('A stayed orange. B consumed bromine, revealing the C=C bond.');
  if(a[1]!==2)err.push(a[1]===0?'Substitution would replace an atom. Here both Br atoms join the molecule across C=C.':'There is no burning. Both Br atoms join the molecule across C=C.')
 }
 if(i===3){
  const b=burn(x);
  if(b.co)err.push('Your supply gives '+b.co+' mol CO in this model. Complete combustion needs enough oxygen to form only CO₂ and H₂O.');
  if(b.spare)err.push('Complete, but '+b.spare+' mol O₂ remained. Reduce the supply to the exact amount.');
  if(y!==3)err.push('Each propane molecule has three carbon atoms. Count one CO₂ per carbon for complete combustion.');
  if(z!==4)err.push('Eight hydrogen atoms make four H₂O molecules, not '+z+'.')
 }
 if(i===4){
  if(a[0]!==1)err.push('Soot escaped. Collect solid particles electrostatically.');
  if(a[1]!==0)err.push('SO₂ escaped. It is an acidic oxide; use a basic oxide.');
  if(a[2]!==2)err.push('CO escaped. Use the car catalyst to oxidise CO to CO₂.')
 }
 return err.join(' ')
}
function link(i,caption=''){
 const q=stages[i].q;
 return '<a href="fossil-fuels-carbon.html?q='+q+'">'+caption+'Topic V Q'+q+'</a>'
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
 if(type==='probe'&&i===2&&(a===0||a===1))r.tests=(r.tests||0)|(1<<a);
 if(type==='hint')r.hint=true;
 if(type==='adjust'){r.draft=a.slice();return}
 if(type==='test'&&valid(i,a)&&(i!==2||r.tests===3)){
  delete r.draft;r.first??=a.slice();r.last=a.slice();r.ok=!check(i,a);
  if(!r.ok)r.misses=(r.misses||0)+1
 }
}
function award(s,T){
 if(!s.won||!T)return;
 const profile=T.profile();
 if(profile.best?.[key]!=null||T.progress().history.some(h=>h.key===key))return;
 const score=s.records.filter(independent).length;
 T.logSession({type:'game',key,topic:'Fossil Fuels and Carbon Compounds',label:'Hydrocarbon Island · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="refinery.html?drill='+i+'">Retry gate '+(i+1)+'</a> '+link(i));
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why removing soot alone cannot prevent acid rain.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic V · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=5">Fossil Fuels and Carbon Compounds notes</a> '+link(index,'Practise ')
}
window.Refinery={values,initial,split,burn,route,ports,cuts,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('refineryReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#refineryReport';
  panel.innerHTML='<h2>Hydrocarbon Island · '+(s.won?'Clean Air Captain':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Repair the refinery and face the Smog Serpent.</p>')+'<a href="refinery.html">'+(s.won?'Review victory':'Enter the refinery')+'</a> <a href="world-map.html?island=5">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
