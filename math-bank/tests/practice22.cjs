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
 const key='math.practice.v2.2',open=id=>load('?paper=2&item='+id+'&lang=zh')
 const a=open('2026-01'), b=open('2026-02'),c=open('2026-01')
 await a.init();await b.init();await c.init()
 a.patch({pick:'A'});b.patch({pick:'B'});c.patch({memo:'x'})
 const get=()=>JSON.parse(mem.get(key))
 assert.deepEqual(get().work,{'2026-01':{pick:'A',memo:'x'},'2026-02':{pick:'B'}})
 mem.set(key,JSON.stringify({...get(),stars:['2026-03']}))
 a.patch({pick:'D'});assert.deepEqual(get().stars,['2026-03'])
 for(const bad of ['{','null','{"stars":1}','{"work":"bad"}','{"filters":{"search":9}}']){
  mem.set(key,bad)
  const badTab=open('2026-02');await badTab.init();badTab.patch({pick:'C'})
  assert.equal(badTab.settings().pick,'C');assert.equal(mem.get(key),bad)
  assert.ok(badTab.ui.toast.textContent)
 }
 mem.clear()
 const f=open('2026-01');await f.init()
 storage.setItem=()=>{throw Error('full')}
 f.patch({pick:'D'});f.patch({memo:'test'})
 assert.equal(f.settings().pick,'D');assert.equal(f.settings().memo,'test')
 console.log('PASS concurrent edits, favourites, malformed records, quota failure')
}
run().catch(e=>{console.error(e);process.exitCode=1})
