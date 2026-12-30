(()=>{
const $=id=>document.getElementById(id),read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
const names=['Crystal Mountain','Atomic Kingdom','Metal Fortress','Acid Jungle','Hydrocarbon Island','Molecular City','Electric Valley','Energy Volcano','Reaction Raceway','Equilibrium Temple','Organic Laboratory','Elemental Castle'];
const paths='planet-earth microscopic-world-i metals acids-and-bases fossil-fuels-carbon microscopic-world-ii redox-reactions-cells-electrolysis chemical-reactions-energy rate-of-reaction chemical-equilibrium chemistry-of-carbon-compounds patterns-in-the-chemical-world'.split(' ');
const topics=['Planet Earth','Microscopic World I','Metals','Acids and Bases','Fossil Fuels and Carbon','Microscopic World II','Redox and Electrolysis','Chemical Reactions and Energy','Rate of Reaction','Chemical Equilibrium','Chemistry of Carbon Compounds','Patterns in the Chemical World'];
const colors=['#9384ed','#ffc048','#a3b7cc','#53d987','#ff9458','#69ddf4','#ffda50','#fc6c54','#f28dbd','#77d7ca','#b099ff','#62a8fa'];
const quests=[['Rescue the salt from a sandy shipment.'],
['Restore the gate with a ²⁴Mg²⁺ ion. Set the neutrons and electrons for 12 protons.',[['Neutrons',11,10,14],['Electrons',12,8,13]],([n,e])=>n===12&&e===10,'Mass number = protons + neutrons. A 2+ ion has lost two electrons.','A ²⁶Mg²⁺ ion passes through the gate. What changes compared with ²⁴Mg²⁺?',['Two more electrons','Two more neutrons','Two more protons'],1,'Isotopes have the same proton number. Both ions have 10 electrons; the neutron count rises from 12 to 14.'],
['Recover copper from CuSO₄(aq) using the least reactive strip that displaces it.',[['Strip',['Ag','Cu','Fe','Zn']]],([m])=>m===2,'Zn and Fe both displace Cu. In the order Zn > Fe > Cu > Ag, which is closer to Cu?','An iron strip is placed in ZnSO₄(aq). What happens?',['Zinc coats the strip','Iron dissolves and H₂ forms','No displacement'],2,'Iron is less reactive than zinc. Fe cannot reduce Zn²⁺ under these conditions.'],
['Neutralise 20.0 cm³ of 0.100 mol dm⁻³ H₂SO₄ with 0.200 mol dm⁻³ NaOH. Adjust the burette.',[['NaOH / cm³',10,0,40,5]],([v])=>v===20,'There are 2 mmol of H₂SO₄. Each mole needs two moles of NaOH.','Replace the acid with 20.0 cm³ of 0.100 mol dm⁻³ HCl. How much of the same NaOH is needed?',['10 cm³','20 cm³','40 cm³'],0,'HCl supplies one H⁺ per molecule. 2 mmol ÷ 0.20 mmol cm⁻³ = 10 cm³.'],
['Trap hexane vapour (b.p. 69 °C) while pentane (b.p. 36 °C) stays gaseous. Choose the warmest suitable tray in this simplified model.',[['Tray / °C',90,20,100,10]],([t])=>t===60,'Cool below 69 °C but stay above 36 °C. Pick the highest available setting in that interval.','Which compound tends to condense higher in a fractionating column?',['Hexane','Pentane'],1,'The column is cooler near the top. Pentane has the lower boiling point.'],
['Power the city. Transfer electrons from one Mg atom to two Cl atoms so all three ions have full outer shells.',[['To left Cl',0,0,1],['To right Cl',0,0,1]],([l,r])=>l===1&&r===1,'Each Cl atom needs one electron. Mg loses two in total.','How many oxide ions balance two Al³⁺ ions in aluminium oxide?',['2','6','3'],2,'Two Al³⁺ give +6. Three O²⁻ give −6, giving Al₂O₃.'],
['Plate a key in CuSO₄(aq) without depleting Cu²⁺. Set the key polarity and the other electrode. Assume ideal electrolysis.',[['Key',['Positive','Negative']],['Other electrode',['Graphite','Copper']]],([p,a])=>p&&a,'Cu²⁺ gains electrons at the negative cathode. A copper anode replaces those ions.','With the key negative, replace the copper anode by graphite. What happens to the blue solution as copper deposits?',['It fades','It darkens','It stays equally blue'],0,'Cu²⁺ + 2e⁻ → Cu. Graphite does not supply fresh Cu²⁺, so the concentration falls.'],
['Repair the energy profile. Reactants start at 100 kJ mol⁻¹. Set ΔH = −60 kJ mol⁻¹ and forward activation energy = 80 kJ mol⁻¹.',[['Products',80,20,120,20],['Peak',140,140,240,20]],([p,h])=>p===40&&h===180,'ΔH = products − reactants. Forward activation energy = peak − reactants.','What is the reverse activation energy on the repaired profile?',['60 kJ mol⁻¹','140 kJ mol⁻¹','80 kJ mol⁻¹'],1,'Measure up from products: 180 − 40 = 140 kJ mol⁻¹.'],
['Make CO₂ faster than the reference (chips, same mass) without changing its final CO₂ volume. Use CaCO₃ and excess acid at fixed temperature.',[['CaCO₃ mass',['Half','Same','Double']],['Particle size',['Chips','Powder']]],([m,p])=>m===1&&p,'Keep the amount of limiting reagent fixed. Smaller particles expose more surface area.','Double the mass of chips at the same particle size. Acid is still in excess. What happens to the final gas volume at the same temperature and pressure?',['Unchanged','Halved','Doubled'],2,'CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O. Twice the amount of carbonate gives twice the amount of gas.'],
['Maximise the equilibrium yield of NH₃. N₂(g) + 3H₂(g) ⇌ 2NH₃(g). The forward reaction is exothermic.',[['Pressure',['Low','High']],['Temperature',['High','Low']]],([p,t])=>p&&t,'High pressure favours fewer gas molecules. Lower temperature favours the exothermic direction.','At fixed temperature and pressure, what does an iron catalyst do?',['Speeds up approach to the same equilibrium','Raises the equilibrium yield','Shifts equilibrium towards N₂'],0,'A catalyst increases both rates without changing the equilibrium constant or composition.'],
['Rebuild the missing ester, ethyl propanoate. Match the acid and alcohol for esterification.',[['Acid',['Ethanoic','Propanoic']],['Alcohol',['Methanol','Ethanol','Propan-1-ol']]],([a,b])=>a===1&&b===1,'The alcohol supplies ethyl. The acid supplies propanoate, including the carbonyl carbon.','Which alcohol is obtained by hydrolysing methyl butanoate?',['Butan-1-ol','Methanol','Ethanol'],1,'The methyl group attached to oxygen gives CH₃OH. The butanoate part comes from the acid.'],
['Open the violet vault. Choose a halogen that releases iodine from iodide but cannot oxidise bromide. Compare the cyclohexane layers with excess halide and a small amount of halogen.',[['Halogen',['Cl₂','Br₂','I₂']]],([x])=>x===1,'Oxidising power decreases down Group 17. Find the halogen between chlorine and iodine.','Chlorine water is added to excess aqueous KBr. Which equation explains the change?',['Br₂ + 2Cl⁻ → 2Br⁻ + Cl₂','Cl₂ + Br⁻ → Cl⁻ + Br₂','Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂'],2,'Cl₂ accepts two electrons from two Br⁻ ions. Both charge and atom counts must balance.']
];

const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>',dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#28518a" stroke-width="1.6"/>',box=(x,y,w,h,c)=>'<rect rx="5" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',line=(d,c='#245287')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="4" stroke-linecap="round"/>';
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
function model(i,[a,b]){
 let g='',caption='';
 const tube=(x,c,label)=>box(x-39,53,78,103,c)+line('M'+(x-40)+' 36v122h80V36')+txt(x,185,label);
 switch(i){
 case 1:{
 const shells=[Math.min(2,b),Math.min(8,b-2),Math.max(0,b-10)].filter(Boolean);
 g=dot(126,106,28,'#ffd35e')+txt(126,111,'Mg')+shells.map((n,j)=>{let r=46+j*24;return dot(126,106,r,'none')+repeat(n,k=>dot(126+r*Math.cos(k*6.283/n),106+r*Math.sin(k*6.283/n),6,'#2587ff'))}).join('')+txt(292,72,'12 protons')+txt(292,106,a+' neutrons')+txt(292,140,b+' electrons');
 caption='Mass number '+(12+a)+' · Charge '+(12-b>0?'+':'')+(12-b)+' · Shells '+shells.join(', ');break}
 case 2:g=tube(190,a===2?'#b1e6c1':a===3?'#e9ffff':'#58b3ef','After exposure')+box(176,12,28,123,a===1?'#ca764e':'#889eaa')+(a>1?repeat(18,k=>dot(178+k%3*12,66+Math.floor(k/3)*12,6,'#ca6635')):'');
 caption=a>1?'Red-brown copper deposits. '+(a===2?'Fe²⁺ forms.':'Zn²⁺ forms.'):'No visible reaction.';break;
 case 3:g=tube(190,'#ccedfc','Colourless solution')+box(182,3,16,44,'#51c2ec')+box(35,164-Math.max(0,20-a)*6,60,Math.max(0,20-a)*6,'#f48854')+box(285,164-Math.max(0,a-20)*6,60,Math.max(0,a-20)*6,'#716bd3')+txt(65,185,'Acid left')+txt(315,185,'Base left');caption=a===20?'Equivalence reached.':(Math.abs(20-a)*.2).toFixed(1)+' mmol excess '+(a<20?'H⁺ equivalents':'OH⁻');break;
 case 4:g=box(53,10,92,190,'#8accdd')+repeat(9,j=>box(49,18+j*21,100,9,a===20+j*10?'#ff8b31':'#fff'))+txt(99,24+(a-20)*21,a+'°C')+txt(260,65,'Pentane · '+(a<36?'liquid':'gas'))+txt(260,125,'Hexane · '+(a<69?'liquid':'gas'));caption='Pure boiling points at 1 atm. Real fractions can overlap.';break;
 case 5:g=[7+a,2-a-b,7+b].map((n,j)=>{let x=65+j*125;return dot(x,95,46,j===1?'#ffd868':'#83ecc7')+txt(x,100,j===1?'Mg':'Cl')+repeat(Math.max(0,n),k=>dot(x+46*Math.cos(k*.785),95+46*Math.sin(k*.785),6,k>6?'#ff9c34':'#4572db'))+txt(x,177,n+' outer e⁻')}).join('');caption=a+b>2||a>1||b>1?'Invalid transfer: Mg has two outer electrons and each Cl can accept one here.':a+b===2?'Mg²⁺ + 2Cl⁻ · attraction between opposite charges':'Move the two Mg outer electrons. Only original outer shells shown.';break;
 case 6:g=box(65,68,250,102,a&&!b?'#abdfff':'#54b4fa')+line('M63 50v122h254V50')+box(104,35,24,112,a?'#c16238':'#aaa')+box(245,35,24,112,b?'#c16238':'#424c66')+txt(116,25,'Key '+(a?'−':'+'))+txt(257,25,b?'Copper':'Graphite')+txt(190,198,'CuSO₄(aq)');caption=!a?'The key is the anode. Copper deposits on the other electrode.':b?'Copper coats the key. The anode dissolves; blue intensity stays steady.':'Copper coats the key. The blue fades; oxygen forms at the anode.';break;
 case 7:g=line('M36 16V175H350')+line('M40 115H94C138 115 132 '+(175-b*.6)+' 190 '+(175-b*.6)+' S249 '+(175-a*.6)+' 285 '+(175-a*.6)+'H340','#db581f')+txt(190,162-b*.6,b)+txt(75,104,'100')+txt(310,162-a*.6,a)+txt(187,200,'Reaction progress →');caption='Energy / kJ mol⁻¹ · ΔH = '+(a-100)+' · Forward Eₐ = '+(b-100);break;
 case 8:{const curve=(m,k,c)=>line('M33 170'+repeat(65,j=>' L'+(33+j*5)+' '+(170-m*68*(1-Math.exp(-j*k)))),c);
 g=line('M33 24V170H359')+curve(1,.075,'#7075ab')+curve([.5,1,2][a],b?.17:.075,'#d95621')+txt(130,18,'CO₂ volume (relative)')+txt(185,196,'Time →');caption='Orange: your run. Purple: reference. Final volume ×'+[.5,1,2][a]+'.';break}
 case 9:g=box(40,79,300,44,'#96b5d7')+box(40,79,85*(a+b)+55,44,'#48cb99')+txt(190,53,'Equilibrium NH₃ yield')+txt(190,154,['Lowest','Competing effects','Highest'][a+b]);caption='Qualitative comparison only. A high yield does not imply a fast reaction.';break;
 case 10:g=box(4,70,172,64,'#ffc558')+box(192,70,168,64,'#67e2cd')+txt(90,107,(a?'CH₃CH₂':'CH₃')+'C(=O)')+txt(287,107,'O'+['CH₃','CH₂CH₃','CH₂CH₂CH₃'][b])+line('M150 101H214')+txt(106,160,'Acid part')+txt(272,160,'Alcohol part');caption=['Methyl','Ethyl','Propyl'][b]+(a?' propanoate':' ethanoate')+' + water';break;
 case 11:g=tube(102,a===2?'#bd9be5':'#9964d4','With KI')+tube(278,a===0?'#ff9942':a===1?'#ff9942':'#9964d4','With KBr');caption=['I₂ liberated from KI; Br₂ from KBr.','I₂ liberated from KI. Br₂ stays orange with KBr.','I₂ is already violet. No displacement in either test.'][a];break
 }
 $('model').innerHTML=g;$('readout').textContent=caption
}

const key=i=>'cf-region-v1-'+i,done=i=>i?read(key(i)).done:read('cf-crystal-v1').step===6;
const status=i=>done(i)?'Replay':(i?read(key(i)).v:read('cf-crystal-v1').step)?'Resume':'Start';
if(window.openAtlas){window.openAtlas({names,paths,topics,read,done,status});return}
let active=1;
function select(i){
 active=(i+12)%12;$('atlasLink').href='world-map.html?island='+(active+1);
 $('topic').textContent='TOPIC '+(active+1)+' / '+topics[active];
 $('name').textContent=names[active];$('goal').textContent=quests[active][0];
 $('launch').href=active?'#'+(active+1):'crystal.html';
 $('launch').textContent=(!active&&done(0)?'Review':status(active))+' mission →';
 [...$('pins').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===active));
 const defence={5:['city.html','Face the Bond Breaker'],4:['refinery.html','Face the Serpent'],1:['atom.html','Face the Overlord'],0:['mine.html','Face the Golem'],11:['castle.html','Defend the castle'],10:['carbon.html','Face the Phantom'],9:['temple.html','Face the Guardian'],7:['volcano.html','Defend the volcano'],8:['raceway.html','Race the Cheetah'],2:['fortress.html','Defend the fortress'],3:['jungle.html','Defend the lab'],6:['valley.html','Defend the valley']}[active];
 $('defend').hidden=!defence;
 if(defence){$('defend').href=defence[0];$('defend').textContent=defence[1]}
 if(defence)$('launch').textContent=active?'Quick puzzle →':'Salt lab →';
 window.focusIsland?.(active)
}
function position(){
 const mobile=$('sky').clientWidth<600,cols=mobile?3:4;
 [...$('pins').children].forEach((p,i)=>{
 p.style.left=((i%cols+.5)/cols*100)+'%';p.style.top=((Math.floor(i/cols)+.38)/(12/cols)*100)+'%'})
}
names.forEach((n,i)=>{
 const pin=document.createElement('button');pin.textContent=i+1;pin.setAttribute('aria-label',n);pin.style.setProperty('--hue',colors[i]);pin.onclick=()=>select(i);$('pins').append(pin);
 const a=document.createElement('a');a.textContent=(i+1)+' · '+n;a.href=i?'#'+(i+1):'crystal.html';$('list').append(a)
});
new ResizeObserver(position).observe($('sky'));
$('prev').onclick=()=>select(active-1);$('next').onclick=()=>select(active+1);$('back').onclick=()=>location.hash='map';
$('trophy').onclick=()=>{
 $('records').innerHTML='<strong>'+names.filter((_,i)=>done(i)).length+' / 12 islands cleared</strong>'+names.map((name,i)=>{
 let r=read(key(i));
 return '<a href="'+(i?'#'+(i+1):'crystal.html')+'">'+(done(i)?'◆ ':'')+name+' · '+(!i&&done(0)?'Crystal Keeper':r.done?(r.first===quests[i][6]&&!r.hint&&!r.miss?'First try':r.hint?'With hint':'After feedback'):status(i))+'</a>'
 }).join('');$('report').showModal()
};
function route(){
 if($('report').open)$('report').close();
 const i=Number(location.hash.slice(1))-1;
 const play=Number.isInteger(i)&&i>=1&&i<12;
 $('world').hidden=play;$('lab').hidden=!play;
 $('atlasLink').href='world-map.html?island='+(play?i+1:active+1);
 if(play){active=i;mission(i)}else{position();select(active)}
 window.scrollTo(0,0)
}
function mission(i){
 const [goal,fields,pass,hint,question,answers,correct,why]=quests[i];
 let s=read(key(i)),practice=!!s.done;
 function fresh(){return {v:fields.map(f=>typeof f[1]==='number'?f[1]:0)}}
 const draft=key(i)+'-replay';
 if(practice)s=read(draft);
 if(!s.v)s=fresh();
 function save(){try{
  if(practice&&s.done)localStorage.removeItem(draft);
  else localStorage.setItem(practice?draft:key(i),JSON.stringify(s))
 }catch{}}
 $('unit').textContent='TOPIC '+(i+1)+' / '+topics[i];$('region').textContent=names[i];
 const ui=$('controls'),msg=$('msg');
 const button=(t,fn,parent=ui)=>{let el=document.createElement('button');el.textContent=t;el.onclick=fn;parent.append(el);return el};
 const extra={6:'electrolysis-workshop',8:'reaction-rate-lab',11:'chem-master-world'};
 $('links').innerHTML=(i===5?'<a class="gold" href="city.html">Face the Bond Breaker</a>':i===4?'<a class="gold" href="refinery.html">Face the Serpent</a>':i===1?'<a class="gold" href="atom.html">Face the Overlord</a>':i===11?'<a class="gold" href="castle.html">Defend the castle</a>':i===10?'<a class="gold" href="carbon.html">Face the Phantom</a>':i===9?'<a class="gold" href="temple.html">Face the Guardian</a>':i===7?'<a class="gold" href="volcano.html">Defend the volcano</a>':i===8?'<a class="gold" href="raceway.html">Race the Cheetah</a>':i===6?'<a class="gold" href="valley.html">Defend the valley</a>':i===2?'<a class="gold" href="fortress.html">Defend the fortress</a>':i===3?'<a class="gold" href="jungle.html">Defend the lab →</a>':'')+'<a href="revision-notes.html?topic='+(i+1)+'">Topic notes</a><a href="'+paths[i]+'.html">Exam practice</a>'+(extra[i]?'<a href="'+extra[i]+'.html">Extended lab</a>':'');
 function draw(){
 ui.replaceChildren();msg.textContent='';model(i,s.v);
 $('step').textContent=(practice?'REPLAY · ':'')+(s.done?'◆ ISLAND CLEARED':s.test?'02 / APPLY':'01 / INVESTIGATE');
 $('objective').textContent=s.done?(practice?'Practice complete':'Badge earned · 100 XP'):s.test?question:goal;
 if(s.done){
 msg.textContent=s.first===correct?why:'';
 const review=document.createElement('div');review.innerHTML='<b>1 · What you showed</b><p></p><b>2 · What to strengthen</b><p></p><b>3 · What to practise next</b><p></p>';
 let p=review.querySelectorAll('p');
 p[0].textContent='You solved the model'+(s.hint?' with a hint':s.miss?' after feedback':' independently')+'. '+$('readout').textContent;
 p[1].textContent='First answer: “'+answers[s.first]+'”. '+(s.first===correct?'Correct. Explain your reasoning without the model.':why);
 if(practice){
 const original=read(key(i));
 p[1].textContent+=' Original attempt: “'+answers[original.first]+'”.';
 }
 p[2].textContent=hint+' Review Topic '+(i+1)+', then try the exam practice below.';ui.append(review);
 button(i===11?'Return to map':'Next island →',()=>location.hash=i===11?'map':String(i+2)).className='gold';
 button('Replay without extra XP',()=>{practice=true;s=fresh();save();draw()});return
 }
 if(s.test){
 answers.forEach((a,j)=>button(a,()=>{
 s.first??=j;
 if(j!==correct){msg.textContent='You chose “'+a+'”. '+why+' Try again.';save();return}
 s.done=true;save();draw();
 let t=window.ChemistryTools;
 if(!practice&&t&&!t.progress().history.some(x=>x.key===key(i))){
  t.logSession({type:'game',key:key(i),topic:topics[i],label:names[i]+' · independent first attempts',score:Number(!s.hint&&!s.miss)+Number(s.first===correct),total:2,xp:100});
  const profile=t.profile();profile.xp=(+profile.xp||0)+100;profile.played=(+profile.played||0)+1;t.writeProfile(profile)
 }
 }));return
 }
 fields.forEach(([name,opts,min,max,delta=1],j)=>{
 const row=document.createElement('div');row.className='row';ui.append(row);
 if(Array.isArray(opts)){min=0;max=opts.length-1}
 const change=d=>{s.v[j]+=d;save();sync();model(i,s.v);msg.textContent=''};
 const minus=button('−',()=>change(-delta),row),label=document.createElement('span');row.append(label);
 const plus=button('+',()=>change(delta),row);
 minus.setAttribute('aria-label','Decrease '+name);plus.setAttribute('aria-label','Increase '+name);
 function sync(){minus.disabled=s.v[j]<=min;plus.disabled=s.v[j]>=max;label.textContent=name+': '+(Array.isArray(opts)?opts[s.v[j]]:s.v[j])}sync()
 });
 button('Test my setup',()=>{if(pass(s.v)){s.test=true;save();draw();msg.textContent='Evidence secured. '+$('readout').textContent}else{s.miss=true;save();msg.textContent=$('readout').textContent+' '+hint}}).className='gold';
 button('Ask Pip for a hint',()=>{s.hint=true;save();msg.textContent=hint})
 }
 draw()
}
window.onhashchange=route;route();
})();
