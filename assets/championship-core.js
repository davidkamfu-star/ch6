(()=>{
'use strict';
const regions=[
 {"topic":"Planet Earth","path":"planet-earth.html","key":"planet-earth-progress-v1","answers":"21320321312331","region":"Crystal Mountain","game":"mine","gate":1,"q":1},
 {"topic":"Microscopic World I","path":"microscopic-world-i.html","key":"microscopic-world-i-progress-v1","answers":"02322320221120200221330232202232010","region":"Atomic Kingdom","game":"atom","gate":3,"q":8},
 {"topic":"Metals","path":"metals.html","key":"metals-progress-v1","answers":"3020031233233130033303221330022331222210133101011023311103","region":"Metal Fortress","game":"fortress","gate":3,"q":46},
 {"topic":"Acids and Bases","path":"acids-and-bases.html","key":"acids-bases-progress-v1","answers":"331303110303323302211201322032332222030021320330011000103231111310212","region":"Acid Jungle","game":"jungle","gate":3,"q":61},
 {"topic":"Fossil Fuels & Carbon","path":"fossil-fuels-carbon.html","key":"fossil-fuels-carbon-progress-v1","answers":"200331301003332212311022301112111310221121320","region":"Hydrocarbon Island","game":"refinery","gate":1,"q":30},
 {"topic":"Microscopic World II","path":"microscopic-world-ii.html","key":"microscopic-world-ii-progress-v1","answers":"11110032101322020000321","region":"Molecular City","game":"city","gate":1,"q":9},
 {"topic":"Redox, Cells & Electrolysis","path":"redox-reactions-cells-electrolysis.html","key":"redox-cells-electrolysis-progress-v1","answers":"130000103310310102031321101211213310110303232323122002203212032","region":"Electric Valley","game":"valley","gate":0,"q":36},
 {"topic":"Chemical Reactions & Energy","path":"chemical-reactions-energy.html","key":"chemical-reactions-energy-progress-v1","answers":"232102120202311001203101002003213","region":"Energy Volcano","game":"volcano","gate":0,"q":16},
 {"topic":"Rate of Reaction","path":"rate-of-reaction.html","key":"rate-of-reaction-progress-v1","answers":"1233131112021331300333130023021223","region":"Reaction Raceway","game":"raceway","gate":2,"q":4},
 {"topic":"Chemical Equilibrium","path":"chemical-equilibrium.html","key":"chemical-equilibrium-progress-v1","answers":"0123331311133210022331330123212101202","region":"Equilibrium Temple","game":"temple","gate":2,"q":21},
 {"topic":"Chemistry of Carbon Compounds","path":"chemistry-of-carbon-compounds.html","key":"chemistry-carbon-compounds-progress-v2","answers":"233120332212123010303210130111131103012023302230202333120322222120203302230202312112000020","region":"Organic Laboratory","game":"carbon","gate":3,"q":67},
 {"topic":"Patterns in the Chemical World","path":"patterns-in-the-chemical-world.html","key":"patterns-chemical-world-progress-v1","answers":"111121300302200100220203130","region":"Elemental Castle","game":"castle","gate":1,"q":11}
];
// Each station has two controls. The feedback addresses the first faulty setting.
function station(skill,task,sample,a,b,hint,why){
 return {skill,task,sample,controls:[a,b],hint,why};
}
function stations(v){
 const n=v?8:17,e=v?10:18,d=v?15:10,gas=v?'NH₃':'SO₃',m=v?'Zn':'Mg',z=v?'Mg':'Zn';
 return [
 station('Selective dissolution','Recover dry salt from '+(v?'sand mixed with salt.':'salt crystals mixed with grit.')+' Water has been added and stirred.',
 'Salt solution + insoluble solid',
 ['Separate',['Evaporate','Filter'],1,'Heating first leaves both solids together. Separate the insoluble solid while the salt is dissolved.'],
 ['Evaporate the water from',['Filtrate','Residue'],0,'The solid on the paper is the impurity. Follow the dissolved ions through the filter.'],
 'Which substance passes through filter paper with the water?',
 'The insoluble solid stays on the filter. Evaporating water from the filtrate leaves salt.'),
 station('Anion charge','Assemble the ion that fits the lock. The atomic number is '+n+'.',
 v?'O²⁻':'Cl⁻',
 ['Protons',[n+1,n,n-1],1,'An ion keeps its nucleus. Use the atomic number for protons.'],
 ['Electrons',[n,e,n-(e-n)],1,'A negative ion has gained electrons. Check the magnitude of the charge.'],
 'Charge = number of protons − number of electrons.',
 n+' protons and '+e+' electrons give a charge of '+(v?'−2':'−1')+'.'),
 station('Sacrificial protection','Protect a scratched steel '+(v?'hull':'gate')+' in aerated salt water. Connect a metal and route the electrons.',
 'Reactivity: '+m+' > Fe > Cu',
 ['Attach',['Cu',m],1,'Copper is less reactive than iron. Contact would favour oxidation of iron.'],
 ['Electrons flow',['To steel','From steel'],0,'If iron loses electrons it corrodes. The sacrificial metal must supply electrons.'],
 'The more reactive metal is oxidised instead of iron.',
 m+' → '+m+'²⁺ + 2e⁻. Electrons flow through the metal to the steel, suppressing iron oxidation.'),
 station('Diprotic neutralisation','Neutralise '+d+' cm³ of 0.10 mol dm⁻³ H₂SO₄ with 0.10 mol dm⁻³ KOH. Set the ratio and dose.',
 'H₂SO₄ + ? KOH → K₂SO₄ + 2H₂O',
 ['KOH per H₂SO₄',['1 mol','2 mol'],1,'One mole of H₂SO₄ supplies two moles of H⁺ on full neutralisation.'],
 ['KOH volume',[d+' cm³',3*d+' cm³',2*d+' cm³'],2,'At equal concentrations the volume ratio must match the mole ratio.'],
 'One OH⁻ neutralises one H⁺.',
 'H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O. Equal concentrations mean '+d+' × 2 = '+2*d+' cm³ of KOH.'),
 station('Cracking balance','Rebuild the missing hydrocarbon. Set the atom counts for one molecule.',
 v?'C₁₀H₂₂ → C₆H₁₄ + ?':'C₁₂H₂₆ → C₉H₂₀ + ?',
 ['Carbon atoms',[2,3,4],v?2:1,'Conserve carbon atoms. Subtract the carbon count of the known product.'],
 ['Hydrogen atoms',[6,8,10],v?1:0,'Count the remaining hydrogen atoms instead of assuming a second alkane.'],
 'Check C and H separately on both sides of the arrow.',
 (v?'10 − 6 = 4 C and 22 − 14 = 8 H. The fragment is C₄H₈.':'12 − 9 = 3 C and 26 − 20 = 6 H. The fragment is C₃H₆.')),
 station('Molecular polarity','Set the shape and predict the net dipole. All the bonds are polar.',
 v?'CO₂ · 2 bonding regions, no lone pairs on C':'H₂O · 2 bonding regions, 2 lone pairs on O',
 ['Shape',['Linear','Bent'],v?0:1,v?'Two electron regions spread apart at 180°.':'Lone pairs occupy space around oxygen. The H–O–H angle is less than 180°.'],
 ['Bond dipoles',['Cancel','Do not cancel'],v?0:1,'Compare directions as well as magnitudes. Only equal opposing dipoles cancel in this pair of bonds.'],
 'Draw two arrows along the bonds toward oxygen.',
 v?'Linear CO₂ has equal, opposite bond dipoles. It is non-polar.':'In bent H₂O the O–H dipoles do not cancel. The molecule is polar.'),
 station('Cell polarity','Power the arena using two metal / metal-ion half-cells joined by a salt bridge.',
 z+' is more reactive than Cu',
 ['Negative electrode',[z,'Cu'],0,'In this chemical cell, the more reactive metal releases electrons.'],
 ['External electron flow',['Cu → '+z,z+' → Cu'],1,'Electrons travel along the wire from oxidation to reduction. Ions move in the salt bridge.'],
 'Identify where metal atoms become positive ions.',
 z+' → '+z+'²⁺ + 2e⁻ at the negative electrode. At copper, Cu²⁺ + 2e⁻ → Cu.'),
 station('Heat transfer','The insulated cup measures the solution temperature. Set the energy path for the reaction.',
 v?'25 °C → 19 °C':'20 °C → 28 °C',
 ['Heat moves into',['Solution','Reaction'],v?1:0,'A warmer solution has gained heat. A cooler one has lost heat.'],
 ['Reaction enthalpy',['ΔH < 0','ΔH > 0'],v?1:0,'Use the reaction’s energy change, not the temperature change of its surroundings.'],
 'Treat the solution as the surroundings.',
 v?'The solution cools. The reaction absorbs heat, so it is endothermic (ΔH > 0).':'The solution warms. The reaction releases heat, so it is exothermic (ΔH < 0).'),
 station('Mean rate','Read the gas syringe at both times. Calibrate the engine using the mean collection rate.',
 v?'5 s: 12 cm³  →  15 s: 42 cm³':'10 s: 20 cm³  →  30 s: 60 cm³',
 ['Gas collected',[v?'30 cm³':'40 cm³',v?'42 cm³':'60 cm³'],0,'Some gas was already collected at the start. Subtract the first reading.'],
 ['Mean rate',['2 cm³/s','3 cm³/s','4 cm³/s'],v?1:0,'Divide the volume change by the elapsed time, not the final clock reading.'],
 'Mean rate = (V₂ − V₁) / (t₂ − t₁).',
 v?'(42 − 12) / (15 − 5) = 3 cm³/s.':'(60 − 20) / (30 − 10) = 2 cm³/s.'),
 station('Pressure and equilibrium','Increase the equilibrium yield of '+gas+' at constant temperature. All species are gases.',
 v?'2NH₃ ⇌ N₂ + 3H₂':'2SO₂ + O₂ ⇌ 2SO₃',
 ['Container volume',['Increase','Decrease'],1,'Expanding favours the side with more moles of gas. Compare the sums of the coefficients.'],
 ['Equilibrium shifts',['Left','Right'],v?0:1,'Compression favours fewer gas molecules. Check which side contains the target.'],
 'Smaller volume increases pressure. Count gas molecules on each side.',
 'Compression favours the '+(v?'left (2 vs 4)':'right (2 vs 3)')+', increasing the yield of '+gas+'.'),
 station('Ester synthesis','Prepare '+(v?'methyl propanoate':'ethyl ethanoate')+' for the scent beacon. Choose both reactants.',
 'Acid + alcohol ⇌ ester + water',
 ['Carboxylic acid',['Ethanoic','Propanoic'],v?1:0,'The second part of the ester name identifies the parent acid, including the carbonyl carbon.'],
 ['Alcohol',['Methanol','Ethanol'],v?0:1,'The first word names the alkyl group from the alcohol.'],
 'Split the name at the space. Trace each part to one reactant.',
 (v?'CH₃CH₂COOH + CH₃OH ⇌ CH₃CH₂COOCH₃ + H₂O':'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O')+' (heat, acid catalyst).'),
 station('Amphoteric oxides','Find the amphoteric oxide. Predict its reactions in separate tests with acid and hot concentrated alkali.',
 'Test A: HCl  ·  Test B: NaOH',
 ['Sample',v?['Al₂O₃','SiO₂']:['MgO','Al₂O₃'],v?0:1,v?'SiO₂ is acidic. It does not react with hydrochloric acid.':'MgO is basic. It reacts with acid but not sodium hydroxide.'],
 ['Reacts in',['A only','B only','Both'],2,'Amphoteric means the oxide can behave as an acid or a base, depending on the reagent.'],
 'Look for a metal oxide that reacts with both types of reagent.',
 'Al₂O₃ reacts with acid to give an aluminium salt and with strong alkali to give aluminate. The two tests distinguish it from a purely basic or acidic oxide.')
 ];
}
const key='cf-cup-v1',order=[3,6,1,8,4,9,2,10,0,7,5,11];
function load(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function read(){
 const s=load(key);
 return Array.isArray(s.history)?s:{history:[],last:null,active:null};
}
function priority(i,last){
 const t=regions[i],r=last?.records[i],missions=load('cf-'+t.game+'-v1').records||[];
 const quiz=load(t.key),retry=load('cf-retest:'+t.path);
 const misses=Array.from(t.answers).filter((a,k)=>quiz[k]?.checked&&quiz[k].selected!=null&&+quiz[k].selected!==+a&&!retry[k]?.passed).length;
 const help=Object.values(missions).filter(m=>m&&(m.hint||m.errors||m.misses)).length;
 return (r&&!clean(r)?20:0)+Math.min(8,misses)+Math.min(5,help);
}
function start(s){
 if(s.active)return;
 const weights=regions.map((_,i)=>priority(i,s.last)),route=order.slice().sort((a,b)=>weights[b]-weights[a]);
 s.active={route,variant:s.history.length%2,step:0,focus:weights.filter(Boolean).length,records:regions.map(()=>({pick:[null,null],misses:0}))};
}
function clean(r){return r.ok&&!r.hint&&!r.misses}
function current(run){return run.records[run.route[run.step]]}
function label(d,p){return d.controls.map((c,j)=>c[1][p[j]]??'…').join(' · ')}
function fault(d,p){return d.controls.find((c,j)=>p[j]!==c[2])?.[3]}
function fire(run){
 const d=stations(run.variant)[run.route[run.step]],r=current(run);
 if(r.ok||r.failed||r.pick.includes(null))return;
 r.first??=r.pick.slice();
 r.failed=!!fault(d,r.pick);
 if(r.failed)r.misses++;
 else r.ok=true;
}
function score(run){return run.records.filter(clean).length}
function advance(s){
 const a=s.active;
 if(!a||!current(a).ok)return;
 if(a.step<11){a.step++;return}
 s.last=a;s.active=null;s.history.push(score(a));
}
function credit(s,T){
 if(!T||!s.last||!s.history.length)return;
 const p=T.profile(),best=Math.max(...s.history);
 if((p.best?.[key]??-1)>=best)return;
 if(p.best?.[key]==null&&!T.progress().history.some(h=>h.key===key)){
  T.logSession({type:'game',key,topic:'All 12 topics',label:'Grand Championship',score:s.history[0],total:12,xp:300});
  p.xp=(+p.xp||0)+300;p.played=(+p.played||0)+1;
 }
 p.best={...p.best,[key]:best};T.writeProfile(p);
}
function standing(history){
 const n=history.length,points=history[n-1],delta=points-history[n-2];
 return {points,rank:1+history.filter(x=>x>points).length,best:Math.max(...history),
 change:n===1?'First finish':(delta>0?'+':'')+delta+' vs last time'};
}
function report(a){
 const good=[],needs=[],actions=[],data=stations(a.variant);
 for(const i of a.route){
  const r=a.records[i],t=regions[i],d=data[i];
  if(clean(r)){good.push(d.skill);continue}
  if(!r.first&&!r.hint)continue;
  needs.push('<p><b>'+t.topic+' · '+d.skill+'</b><br>'+
    (r.first?'First response: “'+label(d,r.first)+'”. ':'')+(r.hint?'Hint used. ':'')+(r.misses&&r.ok?'Corrected. ':'')+
    (r.first&&d.controls.filter((c,j)=>r.first[j]!==c[2]).map(c=>c[3]).join(' ')||d.why)+'</p>');
  actions.push('<article><b>'+t.region+' · '+d.skill+'</b><p>'+d.why+'</p><a href="'+t.game+'.html?'+(i===3?'review':'drill')+'='+t.gate+'">Retry mission</a> <a href="revision-notes.html?topic='+(i+1)+'">Topic '+(i+1)+' notes</a> <a href="'+t.path+'?q='+t.q+'">Practise Q'+t.q+'</a></article>');
 }
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'First try without hints: '+good.join(' · ')+'.':'No independent clears yet.')+'</p>'+
 '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>No hints or mistakes recorded.</p>')+
 '<h3>3 · What to practise next</h3>'+(actions.join('')||(good.length===12?'<p>All 12 solved independently. Try the alternate set and explain each result before firing.</p>':'<p>Finish your remaining rounds to complete the report.</p>'));
}
window.Cup={regions,key,read,start,stations,current,fire,clean,score,advance,credit,standing,report,label,fault};
const host=document.getElementById('cupReport'),banner=document.getElementById('cupAction');
function update(){
 const s=read(),a=s.active;
 if(banner)banner.textContent=a?'Resume '+(a.step+1)+'/12 →':s.last?'Rematch →':'Enter →';
 if(host){
  const run=a||s.last;
  host.hidden=!run&&location.hash!=='#cupReport';
  host.innerHTML='<h2>Grand Championship · '+(run?score(run)+'/12 independent':'Prism King')+'</h2>'+
    (run?report(run):'<p>Face the final boss across all twelve topics.</p>')+
    '<p><a href="championship.html">'+(a?'Resume battle':s.last?'My results':'Enter arena')+'</a> <a href="world-map.html">World map</a></p>';
 }
}
if(host||banner){update();for(const event of ['pageshow','storage','hashchange'])addEventListener(event,update)}
})();
