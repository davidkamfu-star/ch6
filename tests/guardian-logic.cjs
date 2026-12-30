// Run the game logic without a renderer or external dependencies.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const storage=new Map(),history=[],profile={xp:0};
function game(search=''){
 const nodes={};
 const get=id=>nodes[id]??={
   id,value:'',style:{},dataset:{},classList:{toggle(){}},children:[],firstChild:{style:{}},lastChild:{},
   focus(){},setAttribute(){},addEventListener(){},getContext(){return {}},
   append(b){this.children.push(b)},replaceChildren(){this.children=[]},
   showModal(){this.open=true},close(){this.open=false}
 };
 const samples=[0,1,2].map(j=>({dataset:{sample:j}}));
 const ctx=vm.createContext({
  localStorage:{getItem:key=>storage.get(key),setItem:(key,v)=>storage.set(key,v)},
  document:{getElementById:get,createElement:tag=>tag==='canvas'?get('terrain'):{dataset:{}},querySelectorAll:q=>q==='[data-sample]'?samples:[],addEventListener(){}},
  location:{search},URLSearchParams,matchMedia:()=>({matches:true}),
  addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},
  ChemistryTools:{profile:()=>profile,writeProfile(){},progress:()=>({history}),logSession:e=>history.push(e)}
 });
 ctx.window=ctx;
 // Expose module-local simulation steps to tests only.
 vm.runInContext(source('guardian-report.js'),ctx);
 vm.runInContext(source('assets/workshop-core.js'),ctx);
 vm.runInContext(source('assets/companions.js'),ctx);
 vm.runInContext(source('jungle.js').replace('hud();requestAnimationFrame(tick);','Object.assign(window,{lab,defend,start,select:i=>selected=i});hud();'),ctx);
 return {ctx,get,samples}
}
let app=game();
function solve(i){
 const {ctx,get,samples}=app;
 ctx.select(i);ctx.lab(i);
 if(!i)samples.forEach((b,j)=>{b.onclick();get('a'+j).value=['Alkaline','Acidic','Neutral'][j]});
 if(i===1){
  get('base').value=get('water').value='1';get('check').onclick();assert.match(get('response').textContent,/K₂SO₄/);
  get('help').onclick();get('base').value=get('water').value='2'
 }
 if(i>=2&&i<=4){
  const vol=get('vol');
  if(i!==4){
   vol.value=5;vol.oninput();assert.match(get('balance').textContent,/H⁺ equivalents left/);
   vol.value=35;vol.oninput();assert.match(get('balance').textContent,/OH⁻ in excess/)
  }
  vol.value=[10,20,25][i-2];vol.oninput();
  if(i!==4)assert.equal(get('balance').textContent,'Complete neutralisation');
  else assert.match(get('reading').textContent,/pH 7.00/)
 }
 if(i===5){
  get('conc').value='0.1';get('check').onclick();assert.match(get('response').textContent,/Equal volumes/);
  get('conc').value='0.0500'
 }
 get('check').onclick();get('leave').onclick()
}
for(let wave=0;wave<6;wave++){
 solve(wave);
 if(wave===5)break;
 if(wave===2)app=game();
 const {ctx}=app;assert.equal(ctx.Guardian.read().ready,true);
 ctx.start();
 for(let n=0;n<600&&ctx.Jungle.battle;n++)ctx.defend(0.05);
 assert.equal(ctx.Guardian.read().wave,wave+1);
}
const saved=app.ctx.Guardian.read();
assert.equal(saved.won,true);assert.equal(profile.xp,150);assert.equal(history[0].score,4);
app=game();const report=app.get('content').innerHTML;
for(const term of ['4/6 independent','Hint used','0.1 mol','0.0500','jungle.html?review=1'])assert.ok(report.includes(term),term);
app=game('?review=5');app.get('conc').value='.05';app.get('check').onclick();
assert.equal(profile.xp,150);assert.equal(history.length,1);assert.equal(app.ctx.Guardian.read().records[5].first,'0.1 mol dm⁻³');
console.log('PASS: all five auto-defence waves, six seals, reload, feedback, drill and single XP award');
// Replay with a saved workshop loadout, independent of the original result.
const loadout=app.ctx.Forge.fresh();
loadout.earned={cup:30,'mission-0':12,'mission-1':12,'mission-2':12,'mission-3':12,'mission-4':12,'mission-5':12,'mission-6':12,'mission-7':12};
loadout.levels=[2,2,2];loadout.owned.push(1,4,7);loadout.wear=[1,4,7];
storage.set(app.ctx.Forge.key,JSON.stringify(loadout));
app=game();
assert.equal(app.ctx.Jungle.kit.range,7.3);
assert.equal(app.ctx.Jungle.kit.duration,7);
assert.equal(app.ctx.Jungle.kit.auto,1.3);
app.get('again').onclick();
for(let i=0;i<6;i++){
 solve(i);
 if(i===5)break;
 const {ctx}=app;
 ctx.start();
 if(!i){app.get('guard').onclick();assert.equal(ctx.Jungle.shield,7)}
 for(let n=0;n<600&&ctx.Jungle.battle;n++)ctx.defend(.05);
 assert.equal(ctx.Jungle.battle,false);
 assert.equal(ctx.Jungle.wave,i+1);
}
assert.equal(profile.xp,150);assert.equal(history.length,1);
assert.equal(app.ctx.Guardian.read().records[5].first,'0.1 mol dm⁻³');
console.log('PASS: upgraded run, shield duration, tower levels, original answers and original XP preserved');
// Use the real combat loop with manual pulse and controlled slimes.
storage.set('cf-jungle-assist','off');
for(let i=0;i<3;i++){
 const P=app.ctx.Companions,save=P.fresh();save.active=i;
 save.training[i]=Array.from({length:6},()=>[0]);
 storage.set(P.key,JSON.stringify(save));
 const {ctx,get}=game();get('again').onclick();
 ctx.Jungle.built.push(0);ctx.start();ctx.defend(.05);
 const slime=ctx.Jungle.mobs[0];
 assert.equal(get('petCast').disabled,false);
 get('petCast').onclick();assert.equal(get('petCast').disabled,true);
 if(i===0){
  const prev=slime.z;ctx.defend(.1);
  assert(Math.abs(prev-slime.z-.059)<.0001);
 }else if(i===1){
  assert.equal(ctx.Jungle.mobs.length,0);
 }else{
  ctx.Jungle.shield=1;slime.z=-4.51;ctx.defend(.05);
  assert.equal(get('life').value,100);
  ctx.Jungle.mobs.push({...slime,boss:true,z:-4.51});ctx.defend(.05);
  assert.equal(get('life').value,30);
 }
 ctx.start();ctx.defend(.05);assert.equal(get('petCast').disabled,false);
}
assert.equal(history.length,1);assert.equal(profile.xp,150);
console.log('PASS: Jungle mist duration, multi-target attack, shield priority, boss breach reduction and charge reset.');
