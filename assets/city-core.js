(()=>{
'use strict';
const key='cf-city-v1';
const stages=[
 {title:'Rebuild the signal',skill:'Bonding pairs, lone pairs and shape',q:6,
  task:'The Bond Breaker cut the city signal. Build ammonia, NH₃, then identify its molecular shape.',
  setup:'Start with methane. Swap a bonded H for a lone pair. The simulator changes the central atom to keep the molecule neutral.',
  rows:[['Lone pairs on the central atom',0,1,2],['Molecular shape','Tetrahedral','Trigonal planar','Trigonal pyramidal']],
  action:'Scan the signal',next:'Restart the antenna',
  hint:'Nitrogen has five outer electrons. It contributes one to each of three N–H bonds. How many are left?',
  result:'Nitrogen shares a pair of electrons with each H. One lone pair remains on N. The three H atoms form the base of a pyramid.',
  eq:'NH₃ · 3 bonding pairs + 1 lone pair · H–N–H ≈ 107°',
  why:'Four electron regions have a tetrahedral arrangement. Name the molecular shape from the positions of the atoms only.',
  practice:'Draw NH₃ and CH₄. Circle the lone pair and explain why the H–N–H angle is smaller than H–C–H.'},
 {title:'Steer the dipoles',skill:'Bond polarity versus molecular polarity',q:9,
  task:'The navigation gate needs a polar molecule. Inspect both models, then select the key and explain your choice.',
  setup:'Both C=O and O–H bonds are polar. The arrows in the 2D view point towards oxygen.',
  probes:['CO₂','H₂O'],
  rows:[['Key','CO₂','H₂O'],['Why is the key polar?','It has polar bonds','Its dipoles do not cancel','It has two bonds']],
  action:'Test the key',next:'Open the gate',
  hint:'Compare the directions of the two arrows in each molecule. Can they add up to zero?',
  result:'In linear CO₂ the two equal bond dipoles point in opposite directions. In bent H₂O they point towards O at an angle.',
  eq:'CO₂: 180° · non-polar | H₂O: 104.5° · polar',
  why:'A molecule is polar when the vector sum of its bond dipoles is not zero. Having polar bonds alone is not enough.',
  practice:'Draw the bond dipoles of CO₂ and H₂O. Mark the net dipole only where it exists.'},
 {title:'Light the skybridge',skill:'Ionic conduction and mobile ions',topic:2,q:23,
  task:'A salt switch controls the bridge. Test solid and molten NaCl. Select the state that lights the lamp and the moving particles.',
  setup:'Two inert electrodes are connected to a power supply and a lamp. Compare the same salt before and after melting.',
  probes:['Solid','Molten'],
  rows:[['Conducting state','Solid','Molten','Both'],['Charge carriers in the salt','Free electrons','Na atoms','Na⁺ and Cl⁻']],
  action:'Connect the bridge',next:'Cross the bridge',
  hint:'The particles are already charged in solid NaCl. What changes when the lattice melts?',
  result:'Solid NaCl: lamp off. Molten NaCl: lamp on. Na⁺ moves towards the negative electrode and Cl⁻ towards the positive electrode.',
  eq:'NaCl(s): fixed ions → NaCl(l): mobile ions',
  why:'Oppositely charged ions attract in a giant lattice. Melting allows ions to move and carry charge; electrons carry charge in the external wires.',
  practice:'Predict the lamp result for dry NaBr and for NaBr(aq). Name the mobile particles in the solution.'},
 {title:'Repair the carbon rails',skill:'Giant covalent structures',topic:2,q:30,
  task:'The train needs a conducting contact and a hard cutting tip. Inspect both carbon structures and fit the parts.',
  setup:'Rotate each network. Count the neighbours of an interior carbon atom. The models show small fragments of much larger structures.',
  probes:['Diamond','Graphite'],
  rows:[['Conducting contact','Graphite','Diamond'],['Hard cutting tip','Graphite','Diamond'],['What carries current in the contact?','Moving ions','Delocalised electrons','Sliding layers']],
  action:'Run the train',next:'Reach the power core',
  hint:'In one structure each carbon bonds to three neighbours, leaving one electron available for delocalisation.',
  result:'Graphite conducts along its layers. In diamond, each carbon forms four strong covalent bonds in a rigid three-dimensional network.',
  eq:'Graphite: 3 neighbours · Diamond: 4 neighbours',
  why:'Delocalised electrons carry current in graphite. Weak attractions between its layers explain slipping, not conductivity.',
  practice:'Explain why diamond is hard but does not conduct electricity, even though both solids are pure carbon.'},
 {title:'Disable the decoy',skill:'Applying shape and polarity to trichlorides',q:10,
  task:'The Bond Breaker hid the polar key among two trichlorides. Inspect both. Select the polar key and set its central lone-pair count and shape.',
  setup:'B has 3 outer electrons; P has 5. Each central atom makes three single bonds to Cl. Ignore lone pairs on the outer Cl atoms.',
  probes:['BCl₃','PCl₃'],
  rows:[['Polar key','BCl₃','PCl₃'],['Central lone pairs',0,1,2],['Shape of the polar key','Trigonal planar','Trigonal pyramidal','Tetrahedral']],
  action:'Test the shield',next:'Defeat the Bond Breaker',
  hint:'Deduct one central electron per bond. Which central atom has a pair left, and what does that do to symmetry?',
  result:'PCl₃ has one lone pair on P. Its trigonal pyramidal shape means the bond dipoles do not cancel. In flat BCl₃ they cancel.',
  eq:'BCl₃: 3 + 0 · PCl₃: 3 + 1 (bonding + lone pairs)',
  why:'Boron has only six electrons around it in BCl₃. Do not invent a fourth pair to force an octet.',
  practice:'Compare BF₃ and NF₃. Sketch the two shapes and explain which molecule has a net dipole.'}
];
const hydrides=['CH₄','NH₃','H₂O'];
function check(i,a){
 if(!valid(i,a))return 'Finish all settings first.';
 const [x,y,z]=a,err=[];
 if(i===0){
  if(x!==1)err.push('You built '+hydrides[x]+'. NH₃ needs three N–H bonds; replace the remaining electron region with a lone pair.');
  if(y!==2)err.push(y?'Three N–H bonds are not flat. The lone pair occupies the fourth region above N.':'Tetrahedral describes the four electron regions, not the shape formed by the four atoms of NH₃.')
 }
 if(i===1){
  if(x!==1)err.push('The CO₂ arrows point in exactly opposite directions. Their effects cancel.');
  if(y!==1)err.push(y?'Counting bonds misses their directions. Check the angle between the arrows.':'Both samples contain polar bonds. Only the bent molecule has a net dipole.')
 }
 if(i===2){
  if(x!==1)err.push('The lamp stayed off in solid NaCl. The ions are fixed in the lattice.');
  if(y!==2)err.push(y?'The melt contains charged ions, not neutral sodium atoms.':'Electrons move through the metal wires. Within the molten salt, ions carry the current.')
 }
 if(i===3){
  if(x!==0)err.push('Diamond has no mobile charge carriers. Look for the solid with three bonds per carbon.');
  if(y!==1)err.push('Graphite layers slide. A cutting tip needs the rigid 3D network.');
  if(z!==1)err.push(z?'Sliding layers explain softness. Charge moves via electrons along the layers.':'Graphite is made of bonded carbon atoms, not a lattice of ions.')
 }
 if(i===4){
  if(x!==1)err.push('The three B–Cl dipoles are 120° apart in one plane and cancel.');
  if(y!==1)err.push('P uses three of its five outer electrons for bonds. Two remain as one lone pair.');
  if(z!==1)err.push(z?'Four electron regions include one lone pair. Only three Cl atoms surround P.':'A lone pair pushes the three bonds out of the plane; rotate PCl₃ to see the pyramid.')
 }
 return err.join(' ')
}
const topic=i=>stages[i].topic===2?'II':'VI';
function link(i,caption=''){
 const url=stages[i].topic===2?'microscopic-world-i':'microscopic-world-ii';
 return '<a href="'+url+'.html?q='+stages[i].q+'">'+caption+'Topic '+topic(i)+' Q'+stages[i].q+'</a>'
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
 if(type==='probe'&&stages[i].probes&&(a===0||a===1)){r.tests=(r.tests||0)|(1<<a);r.sample=a}
 if(type==='hint')r.hint=true;
 if(type==='adjust'){r.draft=a.slice();return}
 if(type==='test'&&valid(i,a)&&(!stages[i].probes||r.tests===3)){
  delete r.draft;r.first??=a.slice();r.last=a.slice();r.ok=!check(i,a);
  if(!r.ok)r.misses=(r.misses||0)+1
 }
}
function award(s,T){
 if(!s.won||!T)return;
 const profile=T.profile();
 if(profile.best?.[key]!=null||T.progress().history.some(h=>h.key===key))return;
 const score=s.records.filter(independent).length;
 T.logSession({type:'game',key,topic:'Microscopic World II',label:'Molecular City · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="city.html?drill='+i+'">Retry gate '+(i+1)+'</a> '+link(i));
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why BCl₃ and PCl₃ differ in shape despite having three bonds each.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic '+topic(index)+' · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic='+(d.topic||6)+'">Topic '+topic(index)+' notes</a> '+link(index,'Practise ')
}
window.City={hydrides,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('cityReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#cityReport';
  panel.innerHTML='<h2>Molecular City · '+(s.won?'Bond Architect':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Restore the skybridge and face the Bond Breaker.</p>')+'<a href="city.html">'+(s.won?'Review victory':'Enter the city')+'</a> <a href="world-map.html?island=6">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
