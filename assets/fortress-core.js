// Shared by the arena, the world map and the mission report.
(()=>{
 const key='cf-fortress-v1';
 const stages=[
  {
   name:'Copper tower',skill:'Displacement of Cu²⁺',task:'Recover copper from blue CuSO₄(aq). Which strip will collect a new coating?',
   strips:['Ag','Fe','Cu'],target:'Fe',metal:'Cu',solution:'CuSO₄(aq)',before:'Blue',after:'Pale green',
   observation:'Red-brown copper coats the iron. With excess iron, the blue solution turns pale green.',
   why:'Fe is more reactive than Cu. Fe atoms lose electrons and Cu²⁺ ions gain them.',
   reaction:'Fe(s) + Cu²⁺(aq) → Fe²⁺(aq) + Cu(s)',
   question:'Which particles formed the red-brown coating?',
   choices:['Fe atoms from the strip','Cu²⁺ ions that gained electrons','Cu²⁺ ions that lost electrons'],answer:1,
   hint:'The strip must be more reactive than copper. The coating comes from ions in solution.',
   next:'Predict whether silver can displace copper, then write the ionic equation for iron instead.',q:15
  },
  {
   name:'Silver tower',skill:'Balancing electron transfer',task:'Collect silver from colourless AgNO₃(aq). Test a strip from the stores.',
   strips:['Cu','Ag'],target:'Cu',metal:'Ag',solution:'AgNO₃(aq)',before:'Colourless',after:'Blue',
   observation:'Silver crystals grow on the copper. The solution turns blue as Cu²⁺ forms.',
   why:'Each Cu atom loses two electrons. Each Ag⁺ takes one, so two Ag⁺ ions react per Cu atom.',
   reaction:'Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)',
   question:'How many Ag⁺ ions are reduced per Cu atom oxidised?',
   choices:['One Ag⁺','Three Ag⁺','Two Ag⁺'],answer:2,
   hint:'Copper forms Cu²⁺, but each silver ion has a single positive charge.',
   next:'Balance both charge and atoms in the silver reaction. Practise using the smallest whole-number coefficients.',q:13
  },
  {
   name:'Iron tower',skill:'Reactivity order',task:'Recover iron from fresh pale green FeSO₄(aq). Choose a strip.',
   strips:['Cu','Ag','Zn'],target:'Zn',metal:'Fe',solution:'FeSO₄(aq)',before:'Pale green',after:'Colourless',
   observation:'Grey iron forms on the zinc. The pale green colour fades as Fe²⁺ is used up.',
   why:'Zn displaces Fe, Fe displaces Cu and Cu displaces Ag. The metal that gives up electrons more readily is more reactive.',
   reaction:'Zn(s) + Fe²⁺(aq) → Zn²⁺(aq) + Fe(s)',
   question:'Combine your three tests. Which order is most to least reactive?',
   choices:['Zn > Fe > Cu > Ag','Ag > Cu > Fe > Zn','Fe > Zn > Ag > Cu'],answer:0,
   hint:'Use the strip that can lose electrons more readily than iron. Copper failed to displace iron in the reverse order of the first test.',
   next:'For each successful test, write strip > deposited metal. Join the three inequalities.',q:16
  },
  {
   name:'Shield the gate',skill:'Sacrificial protection',task:'The gate is wet with salty water and exposed to air. Bolt a metal block directly to the bare iron to protect it.',
   strips:['Cu','Zn','Ag'],target:'Zn',
   observation:'The zinc block wears away. The iron stays protected while enough zinc remains connected.',
   why:'Zinc oxidises more readily than iron. It supplies electrons through the metal contact, suppressing oxidation of iron.',
   reaction:'Zn(s) → Zn²⁺(aq) + 2e⁻',
   question:'Why can the uncovered iron stay protected?',
   choices:['Zinc keeps all oxygen out','Zinc oxidises instead of iron','Iron loses electrons first'],answer:1,
   hint:'A small block cannot cover the gate. Choose a metal above iron in the reactivity series.',
   next:'Draw the path of electrons from zinc to iron, then explain why copper cannot act as the sacrificial metal.',q:46
  },
  {
   name:'Final strike',skill:'Barrier vs sacrificial protection',task:'A harbour has two iron chains. One is zinc-plated, the other tin-plated. Both coatings are scratched down to iron in aerated seawater. Which remains protected at the scratch?',
   observation:'At the scratch, zinc can protect exposed iron. The iron beside tin can rust faster.',
   why:'Intact tin acts as a barrier. Tin is less reactive than iron and cannot sacrifice itself when scratched. Zinc is more reactive and oxidises first.',
   reaction:'Zn > Fe > Sn  ·  decreasing reactivity',
   choices:['Tin: it blocks water even at the scratch','Both: any plating protects exposed iron','Zinc: it oxidises in preference to iron'],answer:2,
   hint:'The scratch breaks the barrier. Which coating can still supply electrons to exposed iron?',
   next:'Compare intact and scratched tin plating. State which metal loses electrons in each scratched pair.',q:44
  }
 ];
 const fresh=()=>({step:0,records:[],won:false});
 function read(){
  try{
   const s=JSON.parse(localStorage.getItem(key));
   if(s&&Array.isArray(s.records)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=5&&s.won===(s.step===5))return s
  }catch{}
  return fresh()
 }
 const independent=r=>!!r?.done&&!r.hint&&!r.errors;
 function take(s,action,value){
  if(s.won)return;
  const i=s.step,d=stages[i],r=s.records[i]??={};
  if(r.done){
   if(action==='advance')s.step++;
   return
  }
  if(action==='hint'){r.hint=true;return}
  if(action==='test'&&d.strips?.includes(value)&&r.test!==d.target){
   r.firstStrip??=value;r.test=value;
   if(value!==d.target)r.errors=(r.errors||0)+1;
   return
  }
  if(action!=='answer'||(d.strips&&r.test!==d.target)||!Number.isInteger(value)||!d.choices[value])return;
  r.firstAnswer??=value;r.answer=value;
  if(value!==d.answer){r.errors=(r.errors||0)+1;return}
  r.done=true;
  if(i===stages.length-1){s.step=stages.length;s.won=true}
 }
 function failed(d,metal){
  if(!d.strips?.includes(metal)||metal===d.target)return '';
  if(!d.metal)return 'Rust forms on exposed iron. '+metal+' is less reactive than Fe. In aerated salt water, contact with it can speed up iron corrosion.';
  return 'No new coating. '+d.before+' solution unchanged. '+(metal===d.metal?'The strip and dissolved ions are of the same metal.':metal+' is less reactive than '+d.metal+' and cannot displace it.')
 }
 function award(s,T){
  if(!s.won||!T||T.progress().history.some(x=>x.key===key))return;
  const p=T.profile();
  if(p.best?.[key]!=null)return;
  const score=s.records.filter(independent).length;
  T.logSession({type:'game',key,topic:'Metals',label:'Metal Fortress · independent stages',score,total:stages.length,xp:150});
  p.best={...p.best,[key]:score};p.xp=(+p.xp||0)+150;p.played=(+p.played||0)+1;T.writeProfile(p)
 }
 const count=s=>s.records.filter(r=>r?.done).length;
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function report(s){
  const good=[],review=[],actions=[];
  stages.forEach((d,i)=>{
   const r=s.records[i];if(!r)return;
   if(independent(r)){good.push(d.skill);return}
   if(!r.hint&&!r.firstStrip&&r.firstAnswer==null)return;
   const strip=d.strips?.includes(r.firstStrip)?r.firstStrip:null;
   const answer=d.choices[r.firstAnswer];
   const error=failed(d,strip);
   const first=[strip?'First metal: '+strip+'.':'',answer?'You answered “'+esc(answer)+'”.':'',r.hint?'Hint used.':''].filter(Boolean).join(' ');
   review.push('<p><b>'+d.skill+' · '+(r.done?r.errors?'Corrected':'With help':'In progress')+'</b><br>'+first+'</p><p>'+(error?error+' ':'')+d.observation+' '+d.why+'</p>');
   if(r.errors||r.hint)actions.push(i)
  });
  const i=actions[0]??Math.min(s.step,4),d=stages[i];
  return '<h3>1 · What you mastered</h3><p>'+(good.length?'Independent first attempts: '+good.join(' · ')+'.':'No independent stages completed yet.')+'</p>'+
   '<h3>2 · What to strengthen</h3>'+(review.join('')||'<p>'+(s.won?'All five stages were independent. Try explaining why a scratched coating changes the result.':'No errors recorded yet. Continue to collect evidence.')+'</p>')+
   '<h3>3 · What to practise next</h3><p><strong>Topic III · '+d.skill+'</strong><br>'+d.next+'</p><p>'+d.reaction+'</p>'+
   '<div class="resources"><a href="revision-notes.html?topic=3">Metals notes</a> <a href="metals.html?q='+d.q+'">Practise Metals Q'+d.q+'</a> <a href="fortress.html?drill='+i+'">Retry this skill</a></div>'
 }
 window.Fortress={key,stages,read,fresh,take,independent,count,award,report,failed};
 const panel=document.getElementById('fortressReport');
 if(panel){
  const show=()=>{
   const s=read();panel.hidden=!s.records.length&&location.hash!=='#fortressReport';
   panel.innerHTML='<h2>Metal Fortress · '+(s.won?'Dragon Defender':count(s)+'/5 stages')+'</h2>'+(s.records.length?report(s):'<p>Recover three metals to power your towers.</p>')+'<a href="fortress.html">'+(s.won?'Review victory':'Enter fortress')+'</a> <a href="world-map.html?island=3">World map</a>'
  };
  show();addEventListener('pageshow',show);addEventListener('storage',show)
 }
})();
