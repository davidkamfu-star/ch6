(()=>{
'use strict';
const key='cf-raid-v1',C=window.Cup,regions=C.regions;
const today=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
const date=n=>new Date(n*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
function get(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function read(){
 const raw=get(key),days={};
 for(const [n,r] of Object.entries(raw.days||{})){
  if(!/^\d{1,6}$/.test(n)||!Array.isArray(r?.route)||r.route.length!==3||new Set(r.route.map(t=>t?.i)).size!==3||
     !r.route.every(t=>Number.isInteger(t?.i)&&regions[t.i]&&[0,1].includes(t.v)&&Object.hasOwn(labels,t.reason))||
     !Array.isArray(r.moves)||r.moves.length!==6||!r.moves.every(m=>Array.isArray(m?.tries)&&m.tries.every(i=>[0,1,2].includes(i)))||
     !Number.isInteger(r.step)||r.step<0||r.step>6)continue;
  days[n]=r;
 }
 return {days};
}
const labels={retry:'Raid retry',quiz:'Exam retry',cup:'Championship review',mission:'Mission review',rotation:'Topic rotation',recall:'Recall check'};
const done=r=>r?.step===6;
const clear=m=>m.tries.at(-1)===0;
const clean=m=>clear(m)&&!m.hint&&m.tries.length===1;
const score=r=>r.moves.filter(clean).length;
function missed(i){
 const t=regions[i],q=get(t.key),ret=get('cf-retest:'+t.path);
 return [...t.answers].flatMap((a,k)=>q[k]?.checked&&Number.isInteger(q[k].selected)&&q[k].selected>=0&&q[k].selected<4&&q[k].selected!==+a&&!ret[k]?.passed?[k+1]:[]);
}
function plan(s,n){
 const earlier=Object.keys(s.days).map(Number).filter(d=>d<n&&done(s.days[d])).sort((a,b)=>b-a);
 const cup=C.read();
 const candidates=regions.map((t,i)=>{
  const prev=earlier.find(d=>s.days[d].route.some(x=>x.i===i)),r=s.days[prev],j=r?.route.findIndex(x=>x.i===i);
  const age=n-prev,weak=r&&!r.moves.slice(j*2,j*2+2).every(clean);
  const quiz=missed(i),p=cup.active?.records?.[i],c=p?.first||p?.hint?p:cup.last?.records?.[i];
  const help=Object.values(get('cf-'+t.game+'-v1').records||{}).some(x=>x&&(x.hint||x.errors||x.misses));
  let reason='rotation',weight=0;
  if(weak){reason='retry';weight=90+Math.min(8,age)}
  else if(quiz.length){reason='quiz';weight=65+Math.min(10,quiz.length)}
  else if(c&&!C.clean(c)){reason='cup';weight=55}
  else if(help){reason='mission';weight=45}
  else if(age>=4){reason='recall';weight=Math.min(20,age)}
  if(r&&!weak&&age<4)weight-=100;
  return {i,v:r?1-r.route[j].v:(n+i)%2,reason,weight,prev:prev??-1,order:(i*5+n*3)%12};
 });
 // Two priorities, plus a protected place for the least recently visited topic.
 const ranked=candidates.sort((a,b)=>b.weight-a.weight||a.prev-b.prev||a.order-b.order);
 const chosen=ranked.slice(0,2);
 chosen.push(ranked.slice(2).sort((a,b)=>a.prev-b.prev)[0]);
 return {route:chosen.map(({i,v,reason})=>({i,v,reason})),moves:Array.from({length:6},()=>({tries:[]})),step:0};
}
function streak(s,n){
 let d=done(s.days[n])?n:n-1,count=0;
 while(done(s.days[d--]))count++;
 return count;
}
function move(r,k){
 const t=r.route[Math.floor(k/2)];
 return window.RaidData[t.i][3+t.v][k%2];
}
function answer(r,p){
 if(done(r)||![0,1,2].includes(p))return;
 const m=r.moves[r.step];
 if(!clear(m)&&!m.tries.includes(p))m.tries.push(p);
}
function advance(r){
 if(!done(r)&&clear(r.moves[r.step]))r.step++;
}
function credit(s,n,T){
 const r=s.days[n],id='cf-raid-'+n;
 if(!done(r)||!T)return;
 const p=T.profile();
 if(p.best?.[id]==null){
  p.best={...p.best,[id]:score(r)};p.xp=(Number(p.xp)||0)+60;p.played=(Number(p.played)||0)+1;
  T.writeProfile(p);
 }
 if(!T.progress().history.some(h=>h.key===id))T.logSession({key:id,type:'game',label:'Daily Raid',topic:'Mixed topics',score:score(r),total:6,xp:60});
}
// Related bank exercises for each variant. Two variants use a cross-topic skill.
const bank=[[1,3],[8,5],[40,46],[61,61],[30,23],[6,[1,23]],[36,8],[16,1],[4,15],[21,35],[67,8],[[6,54],11]];
function practice(i,v){
 const t=regions[i],q=missed(i)[0],choice=bank[i][v];
 const [topic,num]=q?[i,q]:Array.isArray(choice)?choice:[i,choice];
 return '<a href="'+regions[topic].path+'?q='+num+(q?'&retry=1':'')+'">'+(q?'Retry':topic===i?'Practise':'Topic '+(topic+1))+' Q'+num+'</a> <a href="revision-notes.html?topic='+(i+1)+'">Topic '+(i+1)+' notes</a>';
}
function report(r){
 return r.route.map(({i},j)=>{
  const moves=r.moves.slice(2*j,2*j+2),solved=moves.filter(clean).length;
  const detail=moves.map((m,k)=>{
   if(!clear(m))return '';
   const d=move(r,2*j+k);
   return '<details><summary>'+(clean(m)?'✓ First try':m.tries.length>1?'Corrected':'Hint used')+' · '+d[0]+'</summary><p>'+
    (m.tries[0]?'First choice: '+d[1+m.tries[0]]+'. ':'')+'<b>'+d[1]+'</b> · '+d[4]+'</p></details>';
  }).join('');
  return '<article><h3>'+regions[i].topic+' · '+solved+'/2 independent</h3>'+detail+'<div class="links">'+practice(i,r.route[j].v)+'</div></article>';
 }).join('');
}
window.Raid={key,read,plan,today,date,streak,labels,done,clear,clean,score,move,answer,advance,credit,missed,practice,report};
const host=document.getElementById('raidReport'),link=document.getElementById('raidLink');
function update(){
 const s=read(),n=today(),r=s.days[n],last=Object.keys(s.days).map(Number).filter(d=>d<=n&&done(s.days[d])).sort((a,b)=>b-a)[0];
 const action=done(r)?'View results':r?'Resume raid':'Start raid';
 if(link)link.textContent=action+' →';
 if(host)host.innerHTML='<h2>Daily Raid · '+(last?date(last):'Three islands')+'</h2><p>'+
  (last?score(s.days[last])+'/6 independent · '+streak(s,n)+'-day streak':'Defend and counterattack on three islands. Raid scores are separate from the daily exam question goal.')+
  '</p><p><a href="raid.html">'+action+' →</a></p>'+(last?report(s.days[last]):'');
}
if(host||link){update();for(const e of ['pageshow','storage','focus'])addEventListener(e,update)}
})();
