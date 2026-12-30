window.openAtlas=({names,paths,topics,read,done,status})=>{
 const $=id=>document.getElementById(id);
 const goals=[
  'Mine the salt seam, distil water and grow a crystal key to defeat the Crystal Golem.',
  'Restore the chlorine beacon, capture an electron and break the Electron Overlord’s shield.',
  'Build three towers by displacing metals. Shield the iron gate and drive off the Corrosion Dragon.',
  'Stop the Slime King. Test pools, power three towers and defend the lab through five waves.',
  'Refuel the rescue jet, crack decane and clear the harbour to defeat the Smog Serpent.',
  'Build molecules, light the skybridge and expose the Bond Breaker’s decoy.',
  'Build a chemical cell and restore the salt bridge. Power three lightning towers to defeat the Electron Beast.',
  'Cool the cannon, repair the energy ridge and break the Magma Titan’s armour with Hess’s law.',
  'Race Catalyst Cheetah. Tune your reaction, read the gas curves and hit the 24 cm³ trap.',
  'Restore the twin currents, fill the ammonia vault and defeat the Balance Guardian.',
  'Build ethene, synthesise an ester and expose the Carbon Phantom’s switched vial.',
  'Defend the towers, power the crystal cannon and uncover the Halogen Emperor’s secret salt.'
 ];
 const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
 const sprite=(el,i)=>{el.style.setProperty('--x',(i%4)*100/3+'%');el.style.setProperty('--y',Math.floor(i/4)*50+'%')};
 const defences={
  5:{game:City,title:'City rescue',url:'city.html'},
  4:{game:Refinery,title:'Harbour rescue',url:'refinery.html'},
  1:{game:Atomic,title:'Atomic rescue',url:'atom.html'},
  0:{game:Mine,title:'Summit expedition',url:'mine.html'},
  11:{game:Castle,title:'Castle siege',url:'castle.html'},
  10:{game:Carbon,title:'Synthesis mission',url:'carbon.html'},
  9:{game:Temple,title:'Temple trial',url:'temple.html'},
  7:{game:Volcano,title:'Volcano defence',url:'volcano.html'},
  8:{game:Raceway,title:'Reaction race',url:'raceway.html'},
  2:{game:Fortress,title:'Fortress defence',url:'fortress.html'},
  6:{game:Valley,title:'Valley defence',url:'valley.html'},
  3:{game:Guardian,title:'Lab defence',url:'jungle.html'}
 };
 const initial=Number(new URLSearchParams(location.search).get('island'));
 let active=initial>=1&&initial<=12&&Number.isInteger(initial)?initial-1:3;
 const buttons=names.map((n,i)=>{
  const b=document.createElement('button');
  sprite(b,i);b.innerHTML='<span class="art"></span><span class="tag"><b></b>'+n+'</span>';
  b.style.setProperty('--delay',-i*.47+'s');
  b.onclick=()=>choose(i,true);
  $('isles').append(b);return b
 });
 function choose(i,remember=false){
  active=i;
  const defence=defences[i],jungle=i===3,save=defence?.game.read(),won=save?.won;
  const started=!!save?.records?.length;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('landscape').classList.toggle('jungle',jungle);sprite($('landscape'),i);
  $('topic').textContent='Topic '+(i+1)+' · '+topics[i];
  $('name').textContent=names[i];$('story').textContent=goals[i];
  $('type').innerHTML=defence?icon('swords')+defence.title:icon('atom')+'Investigation';
  const stage=read('cf-region-v1-'+i).test;
  const parts=defence?.game.count?defence.game.count(save):jungle?save.records?.filter(r=>r?.ok).length||0:!i?read('cf-crystal-v1').step||0:done(i)?2:stage?1:0;
  const total=defence?.game.stages?.length||(jungle||!i?6:2);
  $('track').innerHTML='<span>'+Array.from({length:total},(_,k)=>'<i class="'+(parts>k?'got':'')+'"></i>').join('')+'</span>' +parts+'/'+total+' '+(jungle?'seals':defence?'stages':'steps');
  const play=$('play');
  play.href=defence?defence.url:i?'regions.html#'+(i+1):'crystal.html';
  play.innerHTML=icon(won?'trophy':'gamepad-2')+(defence?(won?'View badge & replay':i===5?(started?'Resume city':'Start city'):i===4?(started?'Resume refinery':'Start refinery'):i===1?(started?'Resume rescue':'Start rescue'):i===0?(started?'Resume climb':'Start climb'):i===11?(started?'Resume siege':'Start siege'):i===10?(started?'Resume synthesis':'Start synthesis'):i===9?(started?'Resume trial':'Start trial'):i===8?(started?'Resume race':'Start race'):started?'Resume defence':'Start defence'):!i&&done(0)?'Review mission':status(i)+' mission');
  $('quick').hidden=!defence;$('quick').href=i?'regions.html#'+(i+1):'crystal.html';$('quick').textContent=status(i)+(i?' quick puzzle':' salt lab');
  $('notes').href='revision-notes.html?topic='+(i+1);$('quiz').href=paths[i]+'.html';
  if(remember){
   history.replaceState(null,'','?island='+(i+1));
   if(matchMedia('(max-width: 860px)').matches&&play.getBoundingClientRect().bottom>innerHeight)play.scrollIntoView({block:'center'})
  }
 }
 function refresh(){
  const s=Guardian.read(),count=names.filter((_,i)=>done(i)).length;
  const cleared=Object.values(defences).filter(d=>d.game.read().won).length;
  $('count').textContent=cleared+'/12';
  $('journal').setAttribute('aria-label','Collection: '+cleared+' of 12 missions, '+count+' of 12 island puzzles cleared');
  $('medals').replaceChildren();
  const head=document.createElement('p');head.textContent=count+' of 12 island puzzles complete';$('medals').append(head);
  buttons.forEach((b,i)=>{
   const earned=Boolean(done(i)),won=defences[i].game.read().won;b.classList.toggle('cleared',won);
   b.querySelector('b').innerHTML=won?icon('check'):i+1;
   b.setAttribute('aria-label',names[i]+(won?', mission complete':'')+(earned?', puzzle cleared':''));
   const link=document.createElement('button');sprite(link,i);
   link.innerHTML='<span class="art"></span>'+names[i]+'<b>'+(earned?'Cleared':status(i))+'</b>';
   link.onclick=()=>{$('collection').close();choose(i,true);buttons[i].focus({preventScroll:true})};
   $('medals').append(link)
  });
  const boss=document.createElement('a');boss.href=s.records?.length?'mistakes.html#jungleReport':'jungle.html';
  boss.innerHTML=icon('trophy')+'Jungle Guardian <b>'+(s.won?'Earned':(s.records?.filter(r=>r?.ok).length||0)+'/6 seals')+'</b>';
  $('medals').prepend(boss);
  const fort=Fortress.read(),dragon=document.createElement('a');
  dragon.href=fort.won?'mistakes.html#fortressReport':'fortress.html';
  dragon.innerHTML=icon('trophy')+'Dragon Defender <b>'+(fort.won?'Earned':Fortress.count(fort)+'/5 stages')+'</b>';
  $('medals').prepend(dragon);
  const storm=Valley.read(),bolt=document.createElement('a');
  bolt.href=storm.won?'mistakes.html#valleyReport':'valley.html';
  bolt.innerHTML=icon('trophy')+'Storm Keeper <b>'+(storm.won?'Earned':Valley.count(storm)+'/5 stages')+'</b>';
  $('medals').prepend(bolt);
  const race=Raceway.read(),flag=document.createElement('a');
  flag.href=race.won?'mistakes.html#racewayReport':'raceway.html';
  flag.innerHTML=icon('trophy')+'Circuit Champion <b>'+(race.won?'Earned':Raceway.count(race)+'/5 laps')+'</b>';
  $('medals').prepend(flag);
  const lava=Volcano.read(),seal=document.createElement('a');
  seal.href=lava.won?'mistakes.html#volcanoReport':'volcano.html';
  seal.innerHTML=icon('trophy')+'Volcano Guardian <b>'+(lava.won?'Earned':Volcano.count(lava)+'/5 seals')+'</b>';
  $('medals').prepend(seal);
  const balance=Temple.read(),scale=document.createElement('a');
  scale.href=balance.won?'mistakes.html#templeReport':'temple.html';
  scale.innerHTML=icon('trophy')+'Keeper of Balance <b>'+(balance.won?'Earned':Temple.count(balance)+'/5 seals')+'</b>';
  $('medals').prepend(scale);
  const lab=Carbon.read(),flask=document.createElement('a');
  flask.href=lab.won?'mistakes.html#carbonReport':'carbon.html';
  flask.innerHTML=icon('trophy')+'Carbon Architect <b>'+(lab.won?'Earned':Carbon.count(lab)+'/5 seals')+'</b>';
  $('medals').prepend(flask);
  const court=Castle.read(),crown=document.createElement('a');
  crown.href=court.won?'mistakes.html#castleReport':'castle.html';
  crown.innerHTML=icon('trophy')+'Castle Defender <b>'+(court.won?'Earned':Castle.count(court)+'/5 seals')+'</b>';
  $('medals').prepend(crown);
  const climb=Mine.read(),pick=document.createElement('a');
  pick.href=climb.won?'mistakes.html#mineReport':'mine.html';
  pick.innerHTML=icon('trophy')+'Summit Explorer <b>'+(climb.won?'Earned':Mine.count(climb)+'/5 seals')+'</b>';
  $('medals').prepend(pick);
  const kingdom=Atomic.read(),orb=document.createElement('a');
  orb.href=kingdom.won?'mistakes.html#atomReport':'atom.html';
  orb.innerHTML=icon('trophy')+'Atom Architect <b>'+(kingdom.won?'Earned':Atomic.count(kingdom)+'/5 seals')+'</b>';
  $('medals').prepend(orb);
  const ref=Refinery.read(),captain=document.createElement('a');
  captain.href=ref.won?'mistakes.html#refineryReport':'refinery.html';
  captain.innerHTML=icon('trophy')+'Clean Air Captain <b>'+(ref.won?'Earned':Refinery.count(ref)+'/5 seals')+'</b>';
  $('medals').prepend(captain);
  const city=City.read(),architect=document.createElement('a');
  architect.href=city.won?'mistakes.html#cityReport':'city.html';
  architect.innerHTML=icon('trophy')+'Bond Architect <b>'+(city.won?'Earned':City.count(city)+'/5 seals')+'</b>';
  $('medals').prepend(architect);
  const summary=document.createElement('p');
  summary.textContent=cleared===12?'All 12 missions complete!':cleared+' of 12 adventure missions complete';
  $('medals').prepend(summary);
  const cup=document.createElement('a'),runs=Cup.read().history;
  cup.href='championship.html';
  cup.textContent=runs.length?'Prism Crown · Best '+Math.max(...runs)+'/12 independent':'Grand Championship →';
  $('medals').prepend(cup);
  choose(active)
 }
 $('journal').onclick=()=>$('collection').showModal();
 $('more').onclick=()=>$('arcade').showModal();
 function trace(){
  const order=[...buttons],cols=order.findIndex(b=>b.offsetTop!==order[0].offsetTop);
  if(cols<=0)return;
  let path=[];
  for(let j=0;j<12;j+=cols){
   const row=order.slice(j,j+cols);if(j/cols%2)row.reverse();
   for(const b of row)path.push((b.offsetLeft+b.offsetWidth/2)+','+(b.offsetTop+b.offsetHeight*.45))
  }
  $('route').innerHTML='<polyline points="'+path.join(' ')+'"/>'
 }
 new ResizeObserver(trace).observe($('isles'));
 addEventListener('pageshow',refresh);addEventListener('storage',refresh);refresh()
}
