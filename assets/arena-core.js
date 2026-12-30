(()=>{
'use strict';
const key='cf-arena-v1',C=window.Cup,P=window.Companions,R=window.Raid;
const teams=P.teams;
const owner=i=>teams.findIndex(row=>row.includes(i));
const bosses=[['Magma Titan','volcano','titan'],['Halogen Emperor','citadel','emperor'],['Astral Griffin','stadium','astral-3']];
const reasons=['Topic rotation','Arena retry','Exam retry','Pet training','Championship','Raid review','New topic'];
const fresh=()=>({wins:0,best:0,badges:[false,false,false],stars:[],active:null,last:null});
const solved=m=>m?.tries.at(-1)===0;
const clean=m=>solved(m)&&m.tries.length===1&&!m.hint;
const points=r=>r.moves.filter(clean).length;
function round(r,b=r.b){
 const moves=r.moves.filter(m=>m.b===b),combo=moves.slice(1,3).some((m,k)=>clean(m)&&clean(moves[k]));
 return {moves,combo,hp:Math.max(0,4-moves.filter(solved).length-Number(combo))};
}
function next(r){
 const {moves,hp}=round(r);
 if(!hp){r.b++;if(r.b===3)return false}
 const pos=!hp?0:moves.length;
 r.moves.push({b:r.b,i:r.route[r.b*4+pos],hint:false,tries:[]});
 return true;
}
function valid(r,done){
 if(!r||!Array.isArray(r.route)||r.route.length!==12||new Set(r.route).size!==12||!r.route.every(i=>Number.isInteger(i)&&owner(i)>=0)||
 !Array.isArray(r.why)||r.why.length!==12||!r.why.every(i=>Number.isInteger(i)&&reasons[i])||![0,1].includes(r.v)||
 !Array.isArray(r.moves)||!r.moves.length||r.moves.length>12)return false;
 const test={route:r.route,b:0,moves:[]};
 for(const m of r.moves){
  if(test.moves.length&&!solved(test.moves.at(-1)))return false;
  if(!next(test)||m?.b!==test.b||m.i!==test.moves.at(-1).i||typeof m.hint!=='boolean'||!Array.isArray(m.tries)||
   !m.tries.every(n=>[0,1,2].includes(n))||new Set(m.tries).size!==m.tries.length||(m.tries.includes(0)&&!solved(m)))return false;
  test.moves[test.moves.length-1]=m;
 }
 return done?r.b===3&&test.b===2&&!round(test).hp:r.b===test.b;
}
function read(){
 const raw=localStorage.getItem(key);
 if(!raw)return fresh();
 const s=JSON.parse(raw);
 if(!s||!Number.isSafeInteger(s.wins)||s.wins<0||!Number.isInteger(s.best)||s.best<0||s.best>9||
 !Array.isArray(s.stars)||!s.stars.every(i=>owner(i)>=0)||new Set(s.stars).size!==s.stars.length||
 !Array.isArray(s.badges)||s.badges.length!==3||!s.badges.every(v=>typeof v==='boolean')||
 (s.active!==null&&!valid(s.active,false))||(s.last!==null&&!valid(s.last,true)))throw Error('Unreadable arena record');
 return s;
}
function plan(s,pet){
 const cup=C.read(),raid=R.read(),day=Object.keys(raid.days).map(Number).filter(d=>R.done(raid.days[d])).sort((a,b)=>b-a)[0],prior=raid.days[day];
 const why=[],rank=[];
 for(const [i,t] of C.regions.entries()){
  const last=s.last?.moves.find(m=>m.i===i),p=owner(i),c=cup.last?.records?.[i],j=prior?.route.findIndex(x=>x.i===i);
  const wrong=P.pets[p].chapter===i+1&&pet.training[p].some(a=>a.length&&a[0]!==0),miss=R.missed(i).length;
  const trouble=j>=0&&prior.moves.slice(j*2,j*2+2).some(m=>!clean(m));
  const reason=last&&!clean(last)?1:miss?2:wrong?3:c&&!C.clean(c)?4:trouble?5:!s.stars.includes(i)?6:0;
  why[i]=reason;
  rank[i]=[0,90,70,60,50,40,20][reason]+Math.min(9,miss)+(last?0:12)+(s.stars.includes(i)?0:65);
 }
 const pools=teams.map(row=>row.slice().sort((a,b)=>rank[b]-rank[a]));
 const route=[];
 for(let b=0;b<3;b++){
  const picks=[0,1,2].map(k=>pools[(b+k)%3][b]);
  route.push(...picks.sort((a,b)=>rank[b]-rank[a]),pools[b][3]);
 }
 return {route,why,b:0,v:s.wins%2,moves:[]};
}
function start(s,pet){
 if(s.active)return false;
 s.active=plan(s,pet);return next(s.active);
}
function answer(s,k){
 const m=s.active?.moves.at(-1);
 if(!m||solved(m))return false;
 if(k==='hint'){if(m.hint)return false;m.hint=true;return true}
 if(![0,1,2].includes(k)||m.tries.includes(k))return false;
 m.tries.push(k);return true;
}
function advance(s){
 const r=s.active;
 if(!r||!solved(r.moves.at(-1)))return false;
 if(next(r))return true;
 s.wins++;s.last=r;s.active=null;s.best=Math.max(s.best,points(r));
 s.stars=[...new Set(s.stars.concat(r.moves.filter(clean).map(m=>m.i)))];
 s.badges[0]=true;
 if([0,1,2].every(b=>round(r,b).combo))s.badges[1]=true;
 if(r.moves.every(clean))s.badges[2]=true;
 return true;
}
function question(r,m){return window.ArenaData[m.i][r.v]}
function practice(i){
 const t=C.regions[i],miss=R.missed(i)[0];
 return '<a href="revision-notes.html?topic='+(i+1)+'">Topic '+(i+1)+' notes</a> <a href="'+t.path+'?q='+(miss||t.q)+(miss?'&retry=1':'')+'">'+(miss?'Retry':'Practise')+' Q'+(miss||t.q)+'</a>';
}
function review(r){
 const needs=r.moves.filter(m=>solved(m)&&!clean(m));
 return needs.length?needs.map(m=>{
  const d=question(r,m);
  return '<article><b>'+C.regions[m.i].topic+' · '+(m.tries.length>1?'Corrected':'Used a hint')+'</b><p>'+d[0]+'</p>'+
   (m.tries.length>1?'<p>Your first choice was “'+d[m.tries[0]+1]+'”.</p>':'')+'<p><strong>'+d[1]+'</strong> · '+d[5]+'</p>'+practice(m.i)+'</article>';
 }).join(''):'<p>No corrections so far. Keep practising without hints.</p>';
}
window.Arena={key,fresh,read,start,plan,advance,answer,points,solved,clean,question,round,bosses,owner,teams,reasons,review,practice};
const host=document.getElementById('arenaReport');
if(host){
 function update(){
  let s;
  try{s=read()}catch{host.textContent='Arena record unavailable.';return}
  const r=s.active||s.last;
  host.innerHTML='<h2>Companion Arena</h2>'+(r?'<p>'+points(r)+' independent out of '+r.moves.filter(solved).length+' solved · '+s.wins+(s.wins===1?' victory':' victories')+'</p>'+review(r):'<p>Team up with Dew, Volt and Jade to challenge three bosses.</p>')+'<p><a href="arena.html">'+(s.active?'Resume battle':'Open arena')+' →</a></p>';
  if(s.active&&s.last)host.innerHTML+='<details><summary>Previous battle · '+points(s.last)+'/'+s.last.moves.length+' independent</summary>'+review(s.last)+'</details>';
 }
 update();for(const event of ['pageshow','storage'])addEventListener(event,update);
}
})();
