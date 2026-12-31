// Exercise the production question controller against isolated records. Network images and layout are excluded.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
const scripts=[...read('practice.html').matchAll(/<script defer src="([^"?]+)/g)].map(x=>x[1])
const ctl=read(scripts.pop()).split('init().catch')[0]
function load(search){
 const ui={},element=id=>ui[id]??={innerHTML:'',querySelector:()=>null}
 const ctx={innerWidth:390,URL,URLSearchParams,localStorage:storage,location:{search,href:'https://example.org/practice.html'+search},window:{addEventListener(){}},document:{documentElement:{},addEventListener(){},getElementById:element,querySelector:element},clearTimeout(){},setTimeout(){},setInterval(){},fetch:async f=>({ok:true,json:async()=>JSON.parse(read(f))})}
 vm.createContext(ctx)
 for(let s of scripts)vm.runInContext(read(s),ctx,{filename:s})
 vm.runInContext(ctl+`
 draw=()=>{renderBar();left();refreshDaily()}
 responses=right=()=>{}
 feedback=refreshDaily
 showAt=()=>{}
 this.api={init,Smart,MathRecords,patch,commit,grade,settings,smartRun,symbol}
 `,ctx)
 return {...ctx.api,ui}
}
async function run(){
 const {Smart:S,MathRecords:R}=load('')
 const plan=S.start(S.make(S.context(),{count:3}))
 assert.equal(plan.ids.length,3)
 const original=plan.ids[2]
 for(let i=0;i<3;i++){
  const p=S.read(),id=p.ids[i],q=S.map.get(id)
  const route='?'+S.url(p,id,'zh').split('?')[1]
  let page=load(route)
  await page.init()
  assert(page.symbol().includes('smart='+p.uid))
  assert(page.ui.dailyAt.innerHTML.includes('智能題單'))
  assert(page.ui.left.innerHTML.includes(id))
  if(i<2){
   assert.equal(q.p,2)
   page.patch({pick:q.answer})
   page=load(route.replace('lang=zh','lang=en'))
   await page.init()
   assert.equal(page.settings().pick,q.answer)
   page.commit()
   assert.equal(S.read().results[id].score,1)
   assert(page.ui.dailyNext.innerHTML.includes('Next'))
   if(i===1)assert(page.ui.dailyNext.innerHTML.includes('adjusted'))
  }else{
   assert.equal(q.p,1)
   assert.notEqual(id,original)
   assert.equal(q.band,1)
   page.patch({text:'x = 5'})
   page.commit()
   assert(!S.read().results[id])
   page.ui['[data-filter=score]']={value:String(q.max-1)}
   page.ui['[data-filter=reason]']={value:'7'}
   page.grade()
   assert(page.ui.dailyNext.innerHTML.includes('查看結果'))
   assert.equal(S.read().results[id].score,q.max-1)
   assert.equal(S.context().byId.get(id).due,R.day()+1)
   assert.equal(S.context().byId.get(id).last.note,'x = 5')
   assert.equal(S.context().byId.get(id).last.reason,7)
  }
 }
 const attempts=R.snapshot(S.map).attempts
 assert.equal(attempts.length,3)
 assert.equal(S.result(S.read()).n,3)
 assert.equal(S.result(S.read()).full,2)
 assert.equal(S.left(S.read()).length,0)
 assert.equal(R.validate(R.snapshot(S.map),S.map).attempts.length,3)
 console.log('PASS: mixed set, language change, draft reload, 2 correct MCs, Paper 1 automatic substitution, partial self-mark, tomorrow retest, valid backup')
}
run().catch(e=>{console.error(e);process.exitCode=1})
