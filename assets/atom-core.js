(()=>{
'use strict';
const key='cf-atom-v1';
const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>i+lo);
const counts=[['Protons',...range(15,19)],['Neutrons',...range(16,21)],['Electrons',...range(15,18)]];
const stages=[
 {title:'Rebuild the beacon',skill:'Reading nuclide notation',q:2,
  task:'The Electron Overlord scrambled the beacon. Build one neutral chlorine-35 atom.',
  setup:'Target: ³⁵₁₇Cl. Adjust each particle count, then scan your atom.',
  rows:counts,start:[16,16,16],action:'Scan atom',next:'Activate the beacon',
  hint:'The lower number counts protons. The upper number counts all particles in the nucleus. A neutral atom has equal numbers of protons and electrons.',
  result:'Chlorine-35 has 17 protons, 18 neutrons and 17 electrons. Its electron arrangement is 2,8,7.',
  eq:'Neutrons = A − Z = 35 − 17 = 18',
  why:'Protons determine the element. Neutrons add mass but no charge. Electrons balance the positive charge of the nucleus.',
  practice:'Build a neutral ³²₁₆S atom on paper. Label the nucleus and write its electron arrangement.'},
 {title:'Find the isotope twin',skill:'Isotopes and chemical properties',q:4,
  task:'Make chlorine-37 from the chlorine-35 model. Change the nucleus without changing the element.',
  setup:'The scanner adds two nucleons. Choose the mix. Both models have 17 electrons.',
  rows:[['Nucleons added','2 protons','1 of each','2 neutrons'],['Why do neutral chlorine isotopes react similarly?','Same outer electrons','Same mass number','Same neutrons']],
  action:'Compare twins',next:'Open the isotope vault',
  hint:'Adding a proton changes the atomic number. Compare the outer shells of the two neutral atoms.',
  result:'Both nuclei have 17 protons. Chlorine-37 has 20 neutrons, two more than chlorine-35.',
  eq:'³⁵Cl: 17p + 18n   ·   ³⁷Cl: 17p + 20n',
  why:'Neutral atoms of both isotopes have seven outer electrons, so their chemical properties are very similar.',
  practice:'Compare ³⁵Cl and ³⁷Cl⁻. Which differences come from isotope identity, and which from charge?'},
 {title:'Tune the isotope vault',skill:'Weighted relative atomic mass',q:5,
  task:'Fill the vault with 20 atoms in a 3 : 1 ratio of ³⁵Cl to ³⁷Cl. Predict the mean for that mixture.',
  setup:'Use 35 and 37 as approximate isotopic masses for this sample. Move the slider to swap atoms.',
  rows:[['Chlorine-37 atoms',...range(0,20)],['Predicted relative atomic mass','35.5','36.0','36.5']],
  start:[10],action:'Weigh sample',next:'Power the transfer bridge',
  hint:'Three light atoms for every heavy atom means four equal parts. Divide 20 by four to get the size of one part.',
  result:'The vault holds 15 lighter atoms and 5 heavier atoms. The mean is closer to 35 because the lighter isotope is more abundant.',
  eq:'Aᵣ ≈ (15 × 35 + 5 × 37) ÷ 20 = 35.5',
  why:'Multiply each isotopic mass by its abundance and divide the sum by the total abundance. Relative atomic mass has no unit.',
  practice:'Keep 20 atoms but reverse the abundance ratio. Calculate the new mean and explain its direction.'},
 {title:'Capture the electron',skill:'Electron transfer and anions',q:8,
  task:'Route one outer electron between Na and Cl. Predict the charge on chlorine, then run the transfer.',
  setup:'Neutral Na: 2,8,1. Neutral Cl: 2,8,7. The bridge must leave both ions with full outer shells.',
  rows:[['Electron route','Cl → Na','Na → Cl'],['Chlorine charge','1+','0','1−']],
  action:'Send electron',next:'Raise the ion shield',
  hint:'Each electron has a negative charge. Chlorine has 17 protons. Compare that with its electron count after gaining one.',
  result:'Na lost one electron and became Na⁺ (2,8). Cl gained it and became Cl⁻ (2,8,8). There are still 28 electrons in total.',
  eq:'Na → Na⁺ + e⁻   ·   Cl + e⁻ → Cl⁻',
  why:'Only electrons move. The opposite charges attract. The pair illustrates electron bookkeeping in an ionic lattice.',
  practice:'Draw the electron arrangements before and after magnesium transfers one electron to each of two chlorine atoms.'},
 {title:'Break the decoy shield',skill:'Ion identity and simplest formula',q:12,
  task:'The Overlord disguised two ions with identical shells. Identify their proton counts and build the smallest neutral unit.',
  setup:'X³⁺ and Y²⁻ each have 10 electrons (2,8). Adjust the two nuclei, then load ions onto the shield.',
  rows:[['Protons in X³⁺',...range(7,13)],['Protons in Y²⁻',...range(7,13)],['X³⁺ ions',...range(1,4)],['Y²⁻ ions',...range(1,6)]],
  start:[10,10,1,1],action:'Test the shield',next:'Defeat the Overlord',
  hint:'Charge = protons minus electrons. Find the smallest positive total that is a multiple of both 3 and 2.',
  result:'X has 13 protons (Al) and Y has 8 (O). Two Al³⁺ and three O²⁻ give a neutral formula unit.',
  eq:'2(+3) + 3(−2) = 0   ·   Al₂O₃',
  why:'The electron counts match, but the proton numbers identify different elements. Balance the charges by changing the number of ions, never their individual charges.',
  practice:'Two more ions each have 10 electrons: M²⁺ and N³⁻. Identify both elements and write their simplest ionic formula.'}
];
function values(i,a){return stages[i].rows.map((r,j)=>r[a[j]+1])}
function initial(i){return (stages[i].start||[]).map((v,j)=>stages[i].rows[j].indexOf(v)-1)}
function shells(e){return [Math.min(e,2),Math.min(Math.max(0,e-2),8),Math.max(0,e-10)].filter(Boolean)}
function mix(n){return {light:20-n,heavy:n,mean:((20-n)*35+n*37)/20}}
function transfer(route){return route===1?[10,18]:[12,16]}
function net(x,y){return 3*x-2*y}
function check(i,a){
 if(!valid(i,a))return 'Finish all settings first.';
 const [x,y,z,w]=values(i,a),errors=[];
 if(i===0){
  if(x!==17)errors.push('Your nucleus has '+x+' protons. The lower number, 17, fixes the element.');
  if(y!==18)errors.push('Use the target mass number: subtract 17 protons from 35 nucleons to find the neutrons.');
  if(z!==17||x!==z)errors.push('Neutral chlorine needs 17 electrons to balance 17 protons.')
 }
 if(i===1){
  if(a[0]!==2)errors.push('You reached mass number 37, but '+(19-a[0])+' protons change the element. Keep 17 protons.');
  if(a[1]!==0)errors.push(a[1]===1?'The mass numbers differ: 35 and 37. Compare the outer electrons.':'The extra two neutrons distinguish the isotopes. Check the outer shell instead.')
 }
 if(i===2){
  const m=mix(x);
  if(x!==5)errors.push('Your mix is '+m.light+' : '+x+'. The heavier isotope should make up one quarter of the sample.');
  if(a[1]!==0)errors.push(a[1]===1?'36.0 gives both isotopes equal weight. The target contains three times as many light atoms.':'36.5 reverses the proportions. The target mean lies nearer 35.')
 }
 if(i===3){
  if(!a[0])errors.push('That leaves Na with 12 electrons and Cl with 16. Send Na’s single outer electron to Cl instead.');
  if(a[1]!==2)errors.push(a[1]?'A chlorine atom is neutral only with 17 electrons. Gaining one makes its charge negative.':'A positive ion has lost electrons. Chlorine gains an electron to fill its outer shell.')
 }
 if(i===4){
  if(x!==13)errors.push('With 10 electrons, X needs three more protons than electrons to give 3+.');
  if(y!==8)errors.push('Y has two more electrons than protons. Subtract 2 from 10.');
  const q=net(z,w);
  if(q)errors.push('Your unit has net charge '+(q>0?'+':'')+q+'. '+(q>0?'Increase the negative contribution or reduce the positive one.':'Increase the positive contribution or reduce the negative one.'));
  else if(z!==2)errors.push('Balanced, but not simplest. Divide both ion counts by their common factor.')
 }
 return errors.join(' ')
}
function link(i,caption=''){
 const q=stages[i].q;
 return '<a href="microscopic-world-i.html?q='+q+'">'+caption+'Topic II Q'+q+'</a>'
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
 if(type==='adjust'){r.draft=a.slice();return}
 if(type==='test'&&valid(i,a)){
  delete r.draft;r.first??=a.slice();r.last=a.slice();r.ok=!check(i,a);
  if(!r.ok)r.misses=(r.misses||0)+1
 }
}
function award(s,T){
 if(!s.won||!T)return;
 const profile=T.profile();
 if(profile.best?.[key]!=null||T.progress().history.some(h=>h.key===key))return;
 const score=s.records.filter(independent).length;
 T.logSession({type:'game',key,topic:'Microscopic World I',label:'Atomic Kingdom · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="atom.html?drill='+i+'">Retry gate '+(i+1)+'</a> '+link(i));
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain how two ions with identical electron arrangements can have opposite charges.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic II · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=2">Microscopic World I notes</a> '+link(index,'Practise ')
}
window.Atomic={values,initial,shells,mix,transfer,net,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('atomReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#atomReport';
  panel.innerHTML='<h2>Atomic Kingdom · '+(s.won?'Atom Architect':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Restore the beacon and face the Electron Overlord.</p>')+'<a href="atom.html">'+(s.won?'Review victory':'Enter the kingdom')+'</a> <a href="world-map.html?island=2">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
