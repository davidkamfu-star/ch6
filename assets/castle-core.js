(()=>{
'use strict';
const key='cf-castle-v1';
const salts=['KCl','KBr','KI'],halogens=['Cl₂','Br₂','I₂'],ions=['Cl⁻','Br⁻','I⁻'];
const colours=['Pale green','Orange','Violet'];
// Small halogen dose, excess halide. Colour refers only to the cyclohexane layer.
function mix(x,y){
 const displaced=x<y,product=displaced?y:x;
 return {product,colour:colours[product],displaced,
  equation:displaced?halogens[x]+' + 2'+ions[y]+' → 2'+ions[x]+' + '+halogens[y]:'No displacement · '+halogens[x]+' remains'}
}
const elements=['Na','Mg','Al'];
const stages=[
 {title:'Fit the tower gates',skill:'Atomic radius across Period 3',q:10,
 task:'The Emperor has reversed the gates. Put the largest neutral atom on the left and the smallest on the right.',
 setup:'Na, Mg and Al all have three occupied shells. What changes across the period?',
 rows:[['Largest atom',...elements],['Smallest atom',...elements],['Attraction for outer electrons','Stronger →','Weaker →']],
 action:'Test the gates',next:'Fire at the gate',hint:'Compare the nuclear charges +11, +12 and +13. The extra electrons go into the same outer shell.',
 result:'Atomic radius decreases from sodium to aluminium, even though the number of electrons increases.',
 eq:'Na > Mg > Al (atomic radius)',why:'Across these three atoms, nuclear charge increases with similar inner-shell shielding. The stronger attraction draws the outer shell closer.',
 practice:'Write the electron arrangements of Na and Al. Explain why adding electrons does not make Al larger.'},
 {title:'Dissolve the armour',skill:'Amphoteric oxides',q:11,
 task:'Find the white oxide that dissolves in both towers. Choose a powder, predict its behaviour and run the two tests.',
 setup:'Separate portions of finely divided oxide. Heat with excess HCl(aq) or hot concentrated NaOH(aq).',
 rows:[['Powder','MgO','Al₂O₃','SiO₂'],['Prediction','Acid only','Both','Alkali only']],
 action:'Test both towers',next:'Break the armour',hint:'Basic oxides react with acids. Acidic oxides react with alkalis. Which oxide lies between them in Period 3?',
 result:'Aluminium oxide reacts with acid and with strong alkali. The white solid disappears in both tests.',
 eq:'Al₂O₃ + 6H⁺ → 2Al³⁺ + 3H₂O',why:'An amphoteric oxide can act as a base or an acid. One acid test alone cannot distinguish MgO from Al₂O₃.',
 practice:'Describe a test to distinguish MgO from Al₂O₃. Include the reagent and the observation for each.'},
 {title:'Light the orange beacon',skill:'Halogen displacement',q:54,
 task:'Make new Br₂ by displacement. Choose a halogen and a salt. Predict the colour in the upper layer.',
 setup:'Use a small dose of halogen with excess aqueous halide. Compare the cyclohexane layer with a reagent control.',
 rows:[['Halogen','Br₂','Cl₂'],['Salt',...salts],['Upper layer','Violet','Orange','Pale green']],
 action:'Mix and separate',next:'Launch the beacon',hint:'Br₂ already looks orange. To produce new Br₂ you must remove electrons from bromide ions.',
 result:'In the successful test the chlorine control is pale green. With bromide the upper layer is orange because chlorine oxidises Br⁻ to Br₂.',
 eq:'Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂',why:'Oxidising power decreases down Group 17: Cl₂ > Br₂ > I₂. A stronger halogen oxidises the halide of a weaker one.',
 practice:'Predict what happens when bromine water is mixed with excess aqueous chloride. Why is orange alone insufficient evidence?'},
 {title:'Power the electron bridge',skill:'Oxidation and reduction',q:17,
 task:'Bromine meets excess KI. Route electrons from the reducing agent to the oxidising agent.',
 setup:'The upper cyclohexane layer changes from orange to violet. Balance the transfer for one Br₂ molecule.',
 rows:[['Electron donor','Br₂','I⁻'],['Electron receiver','Br₂','I⁻'],['Electrons transferred','1 e⁻','2 e⁻','4 e⁻']],
 action:'Send electrons',next:'Charge the cannon',hint:'Each iodide ion loses one electron. Count the iodine atoms in I₂.',
 result:'Two iodide ions lose one electron each. A bromine molecule gains both electrons.',
 eq:'Br₂ + 2I⁻ → 2Br⁻ + I₂',why:'I⁻ is oxidised to I₂ and acts as the reducing agent. Br₂ is reduced to Br⁻ and acts as the oxidising agent.',
 practice:'Write both half-equations. Check the atoms and total charge on each side.'},
 {title:'Unmask the royal salt',skill:'Using control tests to identify a halide',q:54,
 task:'The Emperor has hidden one salt. Test two fresh portions with different halogens, then name the salt and the decisive test.',
 setup:'Candidates: KCl, KBr or KI. Compare each upper layer with its own control. The salt is in excess.',
 rows:[['Hidden salt',...salts],['Decisive evidence','Cl₂ test','Br₂ test']],
 action:'Reveal the salt',next:'Defeat the Emperor',hint:'Which reagent changed colour compared with its control? An orange layer can be leftover bromine.',
 result:'Only chlorine changes from pale green to orange. The unknown contains Br⁻, so the salt is KBr.',
 eq:'Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂',why:'Bromine stays orange with either chloride or bromide. Chlorine produces orange Br₂ only with bromide. With iodide, both tests would give violet I₂.',
 practice:'Replace KBr with KI. Predict both upper-layer colours and write the two ionic equations.'}
];
function check(i,a){
 if(!valid(i,a))return 'Finish setting up the test.';
 const [x,y,z]=a,errors=[];
 if(i===0){
  if(x===y)errors.push('One atom cannot occupy both ends of the row.');
  else if(x!==0||y!==2)errors.push('All three have ten inner electrons. Compare the pull of 11, 12 and 13 protons. The largest atom has the weakest pull.');
  if(z)errors.push('Nuclear charge increases, but no new occupied shell is added. Attraction increases.')
 }
 if(i===1){
  if(x!==1)errors.push(x?'SiO₂ is acidic. It reacts with hot concentrated alkali, but solid remains in HCl.':'MgO is basic. It reacts with HCl, but solid remains in NaOH.');
  if(y!==x)errors.push('Your prediction does not match the two tubes. Look for undissolved powder in each.')
 }
 if(i===2){
  const m=mix(1-x,y);
  if(!m.displaced)errors.push('The reagent colour is unchanged. No new halogen formed.');
  if(y!==1)errors.push(y?'Iodide gives iodine, not bromine, when oxidised.':'KCl supplies chloride, not bromide.');
  if(!x&&y===1)errors.push('The orange colour comes from the Br₂ you added. Use a stronger oxidising agent.');
  if(m.product!==[2,1,0][z])errors.push('The upper layer contains '+halogens[m.product]+' ('+m.colour.toLowerCase()+'), not your predicted colour.')
 }
 if(i===3){
  if(!x||y)errors.push('Violet I₂ came from I⁻ losing electrons. Br₂ must accept them, not donate them.');
  if(z!==1)errors.push('Two I⁻ form one I₂. Each loses one electron, so Br₂ receives two in total.')
 }
 if(i===4){
  if(x!==1)errors.push(x?'Iodide would produce violet iodine in both tests. Neither turned violet.':'Chloride would leave the chlorine control pale green. The sample turned orange.');
  if(y)errors.push('Bromine stays orange with both chloride and bromide. Look for a change from the control.')
 }
 return errors.join(' ')
}
function link(i,caption=''){
 const d=stages[i],path=i<2?'patterns-in-the-chemical-world':'redox-reactions-cells-electrolysis';
 return '<a href="'+path+'.html?q='+d.q+'">'+caption+'Topic '+(i<2?'XII':'VII')+' Q'+d.q+'</a>'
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
 if(i===4&&type==='probe'&&(a===0||a===1))r.tests=(r.tests||0)|(1<<a);
 if(i===4&&type==='test'&&r.tests!==3)return;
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
 T.logSession({type:'game',key,topic:'Patterns in the Chemical World',label:'Elemental Castle · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="castle.html?drill='+i+'">Retry tower '+(i+1)+'</a> '+link(i));
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Predict both test results for a salt containing iodide.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic XII · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=12">Castle notes</a> '+link(index,'Practise ')
}
window.Castle={mix,halogens,colours,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('castleReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#castleReport';
  panel.innerHTML='<h2>Elemental Castle · '+(s.won?'Castle Defender':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Defend the towers and face the Halogen Emperor.</p>')+'<a href="castle.html">'+(s.won?'Review victory':'Enter castle')+'</a> <a href="world-map.html?island=12">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
