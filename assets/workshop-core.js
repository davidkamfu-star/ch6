(()=>{
'use strict';
const key='cf-workshop-v1',slots=['Goggles','Coat','Boots'];
const gear=[
 ['Scout goggles','#ffc437',0,'Standard pulse range and recharge.'],
 ['Prism lenses','#16dada',10,'Reach slimes 1 unit farther with your pulse.'],
 ['Ruby sights','#ff547b',20,'Your pulse recharges in 1.10 s instead of 1.35 s.'],
 ['Lab coat','#f4fcff',0,'Standard shield duration and recharge.'],
 ['Cobalt coat','#3468fb',10,'Your shield stays active for 7 s instead of 5 s.'],
 ['Jade armour','#11c79f',20,'Your shield recharges in 6 s instead of 8 s.'],
 ['Scout boots','#3061af',0,'Standard walking and running speed.'],
 ['Solar boots','#ffad16',10,'Walk and run 15% faster.'],
 ['Violet boots','#ac66ff',20,'Walk and run 25% faster.']
];
const towers=[
 ['Mist tower','#15cce4','Slow nearby slimes by',[40,48,55],'%'],
 ['Pulse tower','#ffad15','Fire automatically every',['1.90','1.60','1.30'],' s'],
 ['Shield tower','#a375ff','Damage from a normal slime that passed the tower',[14,10,6],' HP']
];
const prices=[15,25];
function fresh(){return {owned:[0,3,6],wear:[0,3,6],levels:[0,0,0],earned:{}}}
function parse(v){
 if(v==null)return fresh();
 const s=JSON.parse(v);
 if(!Array.isArray(s?.owned)||!Array.isArray(s.wear)||!Array.isArray(s.levels)||s.levels.length!==3||s.wear.length!==3||
    !s.levels.every(i=>[0,1,2].includes(i))||!s.owned.every(i=>Number.isInteger(i)&&gear[i])||new Set(s.owned).size!==s.owned.length||
    ![0,3,6].every(i=>s.owned.includes(i))||!s.wear.every((i,j)=>Math.floor(i/3)===j&&s.owned.includes(i))||
    !s.earned||typeof s.earned!=='object'||Array.isArray(s.earned)||!Object.values(s.earned).every(n=>Number.isSafeInteger(n)&&n>0&&n<=30))throw Error('Invalid equipment save');
 return s;
}
function read(){try{return parse(localStorage.getItem(key))}catch{return fresh()}}
function rewards(get,C,R){
 const earned={};
 function load(k){try{return JSON.parse(get(k))||{}}catch{return {}}}
 for(const [i,t] of C.regions.entries()){
  if(load('cf-'+t.game+'-v1').won===true)earned['mission-'+i]=12;
  const q=load(t.key),retry=load('cf-retest:'+t.path);
  Array.from(t.answers).forEach((a,j)=>{
   if(q[j]?.checked!==true||!Number.isInteger(q[j].selected)||q[j].selected<0||q[j].selected>3)return;
   if(q[j].selected===+a||retry[j]?.passed===true)earned['exam-'+i+'-'+j]=2;
  });
 }
 if(C.read().history.some(x=>Number.isInteger(x)&&x>=0&&x<=12))earned.cup=30;
 for(const [n,r] of Object.entries(R.read().days))
  if(R.done(r)&&r.moves.every(R.clear))earned['raid-'+n]=raidPay(r,R);
 return earned;
}
const raidPay=(r,R)=>12+2*R.score(r);
function tally(s){
 const totals={starter:30,mission:0,raid:0,cup:0,exam:0};
 for(const [id,v] of Object.entries(s.earned)){
  const type=id.split('-')[0];
  if(['mission','raid','exam','cup'].includes(type))totals[type]+=v;
 }
 const spent=s.owned.reduce((a,i)=>a+gear[i][2],0)+s.levels.reduce((a,l)=>a+prices.slice(0,l).reduce((b,c)=>b+c,0),0);
 return {...totals,spent,balance:Object.values(totals).reduce((a,b)=>a+b,0)-spent};
}
function transaction(s,kind,i,level){
 if(!Number.isInteger(i))return false;
 if(kind==='tower'){
  if(!towers[i]||level!==s.levels[i]||level>=2||tally(s).balance<prices[level])return false;
  s.levels[i]++;return true;
 }
 if(kind!=='gear'||!gear[i])return false;
 if(!s.owned.includes(i)){
  if(tally(s).balance<gear[i][2])return false;
  s.owned.push(i);
 }
 s.wear[Math.floor(i/3)]=i;
 return true;
}
function stats(s){
 const [eyes,coat,boots]=s.wear,[mist,pulse,wall]=s.levels;
 return {range:eyes===1?7.3:6.3,reload:eyes===2?1.1:1.35,duration:coat===4?7:5,cooldown:coat===5?6:8,
 speed:[1,1.15,1.25][boots-6],slow:[.60,.52,.45][mist],auto:+towers[1][3][pulse],damage:towers[2][3][wall],
 colors:s.wear.map(i=>gear[i][1]),levels:s.levels.slice(),names:s.wear.map(i=>gear[i][0])};
}
window.Forge={key,gear,slots,towers,prices,fresh,parse,read,rewards,raidPay,tally,transaction,stats};
})();
