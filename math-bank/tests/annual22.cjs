// Check the annual paper session writer against shared and damaged storage.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const main=fs.readFileSync(__dirname+'/../paper2/main.js','utf8')
const ctl=main.slice(0,main.indexOf('const art='))+`
this.api={db,save,syncMarks}
})();`
const store=new Map(),key='wongsir.math.p2.v1'
function tab(){
 const alert={}
 const ctx={document:{querySelector:()=>alert},window:{addEventListener(){}},location:{search:''},URLSearchParams,
 DATA:{items:[{id:'2026-01',y:2026},{id:'2025-02',y:2025}]},
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}}
 vm.runInNewContext(ctl,ctx)
 return {...ctx.api,alert}
}
const get=()=>JSON.parse(store.get(key))
const a=tab(),b=tab()
a.db.sessions.one={a:{},ids:['2026-01'],flag:{},i:0}
b.db.sessions.two={a:{},ids:['2025-02'],flag:{},i:0}
a.save();b.save()
assert.equal(Object.keys(get().sessions).length,2)
store.set(key,JSON.stringify({...get(),log:{'2026-01':{answer:'B',time:1918}}}))
a.syncMarks();a.db.sessions.one.a['2026-01']='B';a.save()
b.syncMarks();b.db.sessions.two.flag['2025-02']=true;b.save()
assert.equal(get().sessions.one.a['2026-01'],'B')
assert.equal(get().sessions.two.flag['2025-02'],true)
assert.equal(get().log['2026-01'].answer,'B')
for(const bad of ['{','[]','null','{"log":"bad"}','{"sessions":{"t":{}}}']){
 store.set(key,bad)
 const f=tab();f.save()
 assert.equal(store.get(key),bad);assert.ok(f.alert.textContent)
}
console.log('PASS annual papers in two tabs, current progress, damaged storage')
