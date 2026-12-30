(()=>{
'use strict';
const key='cf-carbon-v1';
const stages=[
 {title:'Forge the first key',skill:'Bond order and carbon valency',q:29,
 task:'The Carbon Phantom locked the lab. Build ethene to break the first seal.',
 setup:'Target: C₂H₄. Hydrogens attach automatically as you change the bond.',
 rows:[['Carbon bond','C–C','C=C','C≡C']],action:'Lock structure',next:'Power the reactor',
 hint:'Each carbon has four bonds. Two on each carbon go to hydrogen. How many are left?',
 result:'Ethene has four H atoms and one carbon–carbon double bond.',
 eq:'CH₂=CH₂',why:'The two carbons and four hydrogens lie in one plane. A double bond counts twice towards carbon’s valency.',
 practice:'Compare ethane and ethene. How many moles of H₂ add to one mole of ethene?'},
 {title:'Capture the alcohol',skill:'Hydration of ethene',q:49,
 task:'Turn your ethene into ethanol. Choose what to add across C=C and predict the new functional group.',
 setup:'Feed: CH₂=CH₂ · Heated reactor. The steam route uses high pressure and a phosphoric acid catalyst.',
 rows:[['Feed and catalyst','H₂ / Ni','Steam / H₃PO₄','HBr'],['New group','–Br','–COOH','–OH']],
 action:'Run addition',next:'Oxidise ethanol',hint:'Think of water as H–OH. Add one part to each carbon.',
 result:'Steam adds across the double bond. The product has a single C–C bond and a hydroxyl group.',
 eq:'CH₂=CH₂ + H₂O ⇌ CH₃CH₂OH',why:'Hydration adds water. Hydrogenation adds hydrogen and leaves no oxygen in the product.',
 practice:'Sketch the product when H₂ replaces steam. How would you recognise an alcohol in a structural formula?'},
 {title:'Catch the right product',skill:'Oxidation of primary alcohols',q:35,
 task:'Make ethanoic acid, not ethanal. Choose how to heat ethanol and predict the colour of the reduced chromium ions.',
 setup:'Oxidant: potassium dichromate(VI) acidified with dilute H₂SO₄. Initially orange.',
 rows:[['Oxidation setup','Limited oxidant · distil promptly','Excess oxidant · reflux'],['Reduced species','Green','Orange','Purple']],
 action:'Heat sample',next:'Build the ester',hint:'Distillation removes volatile ethanal. Reflux returns condensate to the reaction flask.',
 result:'Under reflux, ethanal stays in contact with the oxidant and is oxidised further to ethanoic acid.',
 eq:'CH₃CH₂OH + 2[O] → CH₃COOH + H₂O',why:'Orange dichromate(VI) forms green Cr³⁺ in both routes. Excess orange oxidant may mask the green. Colour alone cannot identify the organic product.',
 practice:'Draw the condenser orientation needed to collect ethanal instead. Why limit the oxidant?'},
 {title:'Assemble the ester',skill:'Esterification and naming',q:67,
 task:'The fourth seal needs methyl ethanoate. Join your acid to an alcohol and identify the linkage.',
 setup:'Heat ethanoic acid with the alcohol and a few drops of concentrated H₂SO₄ as catalyst.',
 rows:[['Alcohol','Ethanol','Methanol','Propan-1-ol'],['Linkage','–C(=O)–O–','–O– only','–C(=O)–NH–']],
 action:'Join fragments',next:'Challenge the Phantom',hint:'The first word in the ester name comes from the alcohol. Methyl has one carbon.',
 result:'Methanol supplies –OCH₃. Ethanoic acid supplies CH₃C(=O)–. A molecule of water also forms.',
 eq:'CH₃COOH + CH₃OH ⇌ CH₃COOCH₃ + H₂O',why:'The acid provides the carbonyl carbon. The alkyl group on the single-bonded oxygen gives the first word of the ester name.',
 practice:'Trace each carbon in ethyl propanoate back to its acid or alcohol.'},
 {title:'Expose the switched vial',skill:'Alkaline hydrolysis of esters',q:48,
 task:'The Phantom swapped the ester. Predict both organic products when this new sample is heated with excess aqueous NaOH.',
 setup:'CH₃CH₂C(=O)OCH₃ · No acid added afterwards.',
 rows:[['Acid-side product','CH₃COONa','CH₃CH₂COOH','CH₃CH₂COONa'],['Alcohol','Ethanol','Methanol']],
 action:'Split the ester',next:'Dispel the Phantom',hint:'Cut between the carbonyl carbon and the single-bonded oxygen. Count the carbons on each side. The solution is alkaline.',
 result:'The new ester is methyl propanoate. It gives sodium propanoate and methanol, not the free acid.',
 eq:'CH₃CH₂COOCH₃ + NaOH → CH₃CH₂COONa + CH₃OH',why:'The carbonyl carbon stays on the three-carbon side. In alkali the acid-side product is a carboxylate salt. The –OCH₃ side yields methanol.',
 practice:'Now swap to ethyl ethanoate. It has the same molecular formula. Write both products with hot NaOH.'}
];
function check(i,a){
 if(!valid(i,a))return 'Choose every setting.';
 const [x,y]=a,issues=[];
 if(i===0&&x!==1)issues.push(x?'A triple bond leaves only one H per carbon: C₂H₂.':'A single bond leaves room for three H per carbon: C₂H₆.');
 if(i===1){
  if(x!==1)issues.push(x?'HBr makes bromoethane: Br replaces the intended OH.':'H₂ adds H to both carbons, giving ethane. There is no oxygen source.');
  if(y!==2)issues.push(y?'–COOH is a carboxyl group. Ethanol is an alcohol.':'–Br belongs to a bromoalkane. Find the group characteristic of alcohols.')
 }
 if(i===2){
  if(!x)issues.push('Distilling promptly removes ethanal before it can be oxidised to the acid.');
  if(y)issues.push(y===1?'Orange is the starting dichromate(VI), not reduced Cr³⁺.':'Purple suggests permanganate, not reduced Cr³⁺.')
 }
 if(i===3){
  if(x!==1)issues.push((x?'Propan-1-ol gives propyl':'Ethanol gives ethyl')+' ethanoate. Count the carbons attached to the ester oxygen on the alcohol side.');
  if(y)issues.push(y===1?'An ether link alone lacks the neighbouring carbonyl.':'–CONH– is an amide link. Neither reagent contains nitrogen.')
 }
 if(i===4){
  if(x!==2)issues.push(x?'The acid would be neutralised by excess NaOH. The product is its sodium salt.':'Count the carbonyl carbon too. The acid side has three carbons, not two.');
  if(!y)issues.push('The group beyond the single-bonded oxygen is CH₃, not CH₂CH₃. It yields a one-carbon alcohol.')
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
 T.logSession({type:'game',key,topic:'Chemistry of Carbon Compounds',label:'Organic Laboratory · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="carbon.html?drill='+i+'">Retry seal '+(i+1)+'</a> <a href="chemistry-of-carbon-compounds.html?q='+d.q+'">Topic XI Q'+d.q+'</a>');
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Compare hydrolysis of the two esters and account for every carbon.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic XI · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=11">Organic notes</a> <a href="chemistry-of-carbon-compounds.html?q='+d.q+'">Practise Topic XI Q'+d.q+'</a>'
}
window.Carbon={stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('carbonReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#carbonReport';
  panel.innerHTML='<h2>Organic Laboratory · '+(s.won?'Carbon Architect':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Build an ester and face the Carbon Phantom.</p>')+'<a href="carbon.html">'+(s.won?'Review victory':'Enter lab')+'</a> <a href="world-map.html?island=11">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
