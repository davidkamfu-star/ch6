(()=>{
'use strict';
const key='cf-temple-v1';
const stages=[
 {
  title:'Wake the twin currents',skill:'Equal rates at dynamic equilibrium',q:5,
  task:'Restore the missing reverse-rate reading. The gas amounts have stayed constant in a closed chamber. Must the concentrations all be equal?',
  setup:'Forward rate: 2 units. Match the reverse rate to keep the amounts steady.',
  rows:[['Reverse rate / model units',0,1,2,3,4],['Equal concentrations required?','Yes','No']],
  action:'Test the currents',next:'Open the water gate',
  hint:'A steady level can hide movement. Each forward event must be balanced by a reverse event on average.',
  result:'Both rates are 2 units. The amounts stay at 1 mol N₂, 3 mol H₂ and 2 mol NH₃.',
  why:'At dynamic equilibrium, both reactions continue at equal non-zero rates. Each concentration is constant, but the concentrations need not be equal.',
  eq:'Forward rate = reverse rate ≠ 0',practice:'Draw two equal rate arrows and three horizontal concentration lines at different heights.'
 },
 {
  title:'Refill the ammonia vault',skill:'Instant change versus equilibrium shift',q:19,
  task:'Choose a valve to make more NH₃. Predict [NH₃] at the instant you operate the valve, before either reaction can respond.',
  setup:'Start at equilibrium. Only N₂ can pass through the valve. Keep temperature and volume fixed, then reseal.',
  rows:[['Valve','Remove N₂','Add N₂'],['[NH₃] immediately','Falls','Same','Rises']],
  action:'Run the valve',next:'Charge the first crystal',
  hint:'Which gas actually passes through the valve? The amount of the other gases cannot jump.',
  result:'Adding N₂ leaves [NH₃] at 2.00 mol dm⁻³ initially. It rises as the forward reaction uses some of the added nitrogen.',
  why:'At fixed volume, only the added gas shows an immediate concentration jump. The subsequent shift restores equilibrium at the same Kc.',
  eq:'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',practice:'Sketch [N₂] with a sudden rise and a partial fall. Give [NH₃] a smooth rise from its old level.'
 },
 {
  title:'Move the stone piston',skill:'Gas pressure and equilibrium amount',q:21,
  task:'Move the piston to obtain more moles of NH₃ at equilibrium. Predict what happens to Kc.',
  setup:'Closed chamber at constant temperature. Compare the amounts in mol, not just the concentrations.',
  rows:[['Change volume','Double','Halve'],['Kc','Smaller','Unchanged','Larger']],
  action:'Move piston',next:'Raise the temple shield',
  hint:'Count gaseous coefficients: 1 + 3 on the left and 2 on the right. Only temperature can change Kc for this equation.',
  result:'Halving the volume immediately doubles each concentration but leaves the mole amounts unchanged. Then more NH₃ forms.',
  why:'Compression favours the side with fewer gas molecules. The equilibrium position shifts right. Kc is unchanged at fixed temperature.',
  eq:'4 mol gas ⇌ 2 mol gas',practice:'Compare the Now and Settled readings for NH₃ in mol and mol dm⁻³. Identify which change came from the piston alone.'
 },
 {
  title:'Turn the sun dial',skill:'Temperature, catalyst and yield',q:25,
  task:'Increase the final amount of NH₃ at fixed volume. Choose one change and predict its effect on Kc.',
  setup:'The forward reaction releases heat (ΔH < 0). Each test starts from the same equilibrium.',
  rows:[['Change','Heat','Catalyst','Cool'],['Kc','Larger','Unchanged','Smaller']],
  action:'Test the dial',next:'Charge the second crystal',
  hint:'Which direction releases heat to oppose cooling? A catalyst speeds up both reactions.',
  result:'Cooling favours NH₃ formation. At the new equilibrium the amount of NH₃ and Kc are both higher.',
  why:'Cooling favours the exothermic direction. A catalyst speeds up both reactions without changing the equilibrium composition or Kc.',
  eq:'Exothermic forward reaction: lower T → larger Kc',practice:'Explain how cooling can increase the equilibrium yield even if the reaction takes longer.'
 },
 {
  title:'Outwit the Balance Guardian',skill:'Applying two changes to a new gas system',q:35,
  task:'New reaction! Make more X atoms. Choose a volume change and a temperature change that each favour X. What happens to Kc overall?',
  setup:'X₂(g) ⇌ 2X(g) is endothermic forwards. Use the two controls together in a closed vessel.',
  rows:[['Piston','Compress','Expand'],['Temperature','Cool','Heat'],['Kc','Smaller','Larger','Unchanged']],
  action:'Unlock the scales',next:'Defeat the Guardian',
  hint:'The product side has more gas particles and the forward reaction absorbs heat. Think about each change separately.',
  result:'Expansion and heating both favour X. The final number of moles of X increases, even though expansion initially dilutes the gases.',
  why:'Expansion favours two gas particles over one. Heating favours the endothermic direction and increases Kc. The volume change alone cannot change Kc.',
  eq:'X₂(g) ⇌ 2X(g)   ΔH > 0',practice:'Reverse the equation. Explain how the signs of ΔH and the direction of the shift change for the reversed equation.'
 }
];
// Idealised, independent trials. Solve Qc = Kc by bisection in the physical
// interval of reaction extent. Illustrative Kc factors, not experimental data.
function model(i,a){
 const boss=i===4,labels=boss?['X₂','X']:['N₂','H₂','NH₃'];
 const nu=boss?[-1,2]:[-1,-3,2],base=boss?[2,1]:[1,3,2];
 const quotient=(n,v)=>n.reduce((q,x,j)=>q*(x/v)**nu[j],1);
 const k0=quotient(base,1),amounts=base.slice();
 let v=1,factor=1,boost=1;
 if(i===1)amounts[0]+=a[0]?1:-.5;
 if(i===2)v=a[0] ? .5 : 2;
 if(i===3){factor=[.5,1,2][a[0]];if(a[0]===1)boost=2}
 if(boss){v=a[0]?2:.5;factor=a[1]?2:.5}
 const k=k0*factor;
 const at=x=>amounts.map((n,j)=>n+x*nu[j]);
 let lo=-amounts.at(-1)/2,hi=Math.min(...amounts.slice(0,-1).map((n,j)=>n/-nu[j]));
 for(let j=0;j<56;j++){
  const mid=(lo+hi)/2;
  if(quotient(at(mid),v)<k)lo=mid;else hi=mid
 }
 const extent=Math.abs(lo)<1e-10?0:lo;
 const frame=(n,volume,kc,scale=1)=>({n,v:volume,k:kc,c:n.map(m=>m/volume),ratio:quotient(n,volume)/kc,scale});
 return {labels,nu,extent,frames:[frame(base,1,k0),frame(amounts,v,k,boost),frame(at(extent),v,k,boost)]}
}
function check(i,a){
 if(!valid(i,a))return 'Choose every setting.';
 const [x,y,z]=a,issues=[];
 if(i===0){
  if(x!==2)issues.push(x===0?'A zero reverse rate would leave only the forward reaction. Both must continue.':x<2?'The forward rate exceeds your reverse rate. NH₃ would build up.':'Your reverse rate is higher. NH₃ would be used up.');
  if(y!==1)issues.push('In 1 dm³ the concentrations are 1, 3 and 2 mol dm⁻³. They are steady, not equal.')
 }
 if(i===1){
  if(!x)issues.push('Removing N₂ favours the reverse reaction, so NH₃ is used up.');
  if(y!==1)issues.push('Only N₂ crosses the valve. Compare Before and Now: [NH₃] is unchanged until the reactions respond.')
 }
 if(i===2){
  if(!x)issues.push('Expansion favours the four gas molecules on the left. To make more NH₃, favour the side with two.');
  if(y!==1)issues.push('Volume affects concentrations but temperature is fixed. Kc stays the same.')
 }
 if(i===3){
  if(x!==2)issues.push(x?'A catalyst increases both rates equally at equilibrium. It cannot raise the final yield.':'Heating favours the endothermic reverse reaction and reduces NH₃ yield.');
  if(y!==2-x)issues.push(['Heating an exothermic system decreases Kc.','A catalyst cannot change Kc.','Cooling an exothermic system increases Kc.'][x])
 }
 if(i===4){
  if(!x)issues.push('Compression favours the single X₂ molecule. Expansion favours two X atoms.');
  if(!y)issues.push('Cooling favours the exothermic reverse reaction here.');
  if(z!==y)issues.push('Only the temperature change affects Kc. For an endothermic forward reaction, '+(y?'heating raises Kc.':'cooling lowers Kc.'))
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
 T.logSession({type:'game',key,topic:'Chemical Equilibrium',label:'Equilibrium Temple · independent stages',score,total:5,xp:150});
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
  needs.push('<h4>'+d.skill+'</h4><p>First attempt: '+first+'. '+(r.hint?'Hint used. ':'')+(r.ok?(mistake?'Corrected.':'Solved with help.'):'In progress.')+'</p><p>'+mistake+' '+(r.ok?d.result:d.why)+'</p><a href="temple.html?drill='+i+'">Retry seal '+(i+1)+'</a> <a href="chemical-equilibrium.html?q='+d.q+'">Topic X Q'+d.q+'</a>');
  actions.push(i)
 });
 const index=actions[0]??Math.min(s.step,4),d=stages[index];
 return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
  '<h3>2 · What to strengthen</h3>'+(needs.join('')||'<p>'+(s.won?'All five stages solved independently. Explain why expansion favours different directions in the two gas systems.':'No errors recorded yet.')+'</p>')+
  '<h3>3 · What to practise next</h3><p><b>Topic X · '+d.skill+'</b><br>'+d.why+'</p><p>'+d.eq+'</p><p>'+d.practice+'</p>'+
  '<a href="revision-notes.html?topic=10">Equilibrium notes</a> <a href="chemical-equilibrium.html?q='+d.q+'">Practise Topic X Q'+d.q+'</a>'
}
window.Temple={model,stages,key,read,fresh,act,award,count,independent,valid,check,report};
const panel=document.getElementById('templeReport');
if(panel){
 const show=()=>{
  const s=read();panel.hidden=!s.records.length&&location.hash!=='#templeReport';
  panel.innerHTML='<h2>Equilibrium Temple · '+(s.won?'Keeper of Balance':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Restore the twin currents and face the Balance Guardian.</p>')+'<a href="temple.html">'+(s.won?'Review victory':'Enter temple')+'</a> <a href="world-map.html?island=10">World map</a>'
 };
 show();addEventListener('pageshow',show);addEventListener('storage',show)
}
})();
