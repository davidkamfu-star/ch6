const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const C=require('../assets/revision-core.js').RevisionCore,N=require('../assets/notebook34.js').Notebook34,X=require('../assets/exam33.js').Exam33
global.window={}
require('../bank28/index.js')
const raw=window.CF28.items,{items,by}=C.catalogue(raw),bank=items.filter(C.eligible)
const [a,b,c,d]=bank.filter(N.bilingual),written=bank.find(q=>!q.mc)
const now=Date.now(),records={[a.id]:{ok:false,due:now},[b.id]:{ok:true,due:now+100000,lastHelp:true},[c.id]:{star:true},[written.id]:{ok:false,old:true}}
const notes={[d.id]:'Review equivalents',[a.id]:'<b>private34</b>'},reasons={[a.id]:'reading'}
const rows=N.rows(raw,records,notes,reasons,now)
assert.equal(rows.length,5)
for(const [k,v] of Object.entries({due:2,active:3,booked:1,wrong:2,star:1,notes:2,clear:0}))assert.equal(N.filter(rows,{status:k}).length,v)
assert.equal(N.filter(rows,{term:'EQUIVALENTS'})[0].q,d)
assert.equal(N.filter(rows,{cause:'reading',source:'HKDSE',format:'both',topic:a.t[0],sub:a.sub})[0].q,a)
assert.equal(N.filter(rows,{format:'written'})[0].q,written)
const everything=N.rows(raw,Object.fromEntries(raw.map(q=>[q.id,{star:true}])))
assert.equal(everything.length,1651)
assert.equal(N.filter(everything,{format:'both'}).length,539)
assert.equal(N.pick([],raw).length,36)
const duplicate=bank.find(q=>q.ref&&bank.some(z=>z.id!==q.id&&q.ref===z.ref))
assert.equal(N.pick([],bank.filter(q=>q.ref===duplicate.ref)).length,1)
assert.equal(N.targeted(rows,bank,records,'both').chosen.every(N.bilingual),true)
assert.equal(N.targeted([],bank,records,'en'),null)
let r=C.result({},true,false,1000)
r=C.result(r,false,false,2000)
assert.equal(r.misses,1)
r=C.result(r,true,false,3000)
assert.equal(N.status(r,3000),'booked')
for(let i=0;i<4;i++)r=C.result(r,true,false,r.due)
assert.equal(N.status(r),'clear')
assert.equal(N.status({star:true}),'other')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const handlers={},els={},values={'cf28-progress':JSON.stringify(records),'cf34-notes':JSON.stringify(notes),'cf33-notes':JSON.stringify(reasons),'cf29-builder':JSON.stringify({lang:'en',minutes:12,ids:[d.id]})}
const storage={getItem:k=>values[k],setItem:(k,v)=>values[k]=v},addEventListener=(k,f)=>handlers[k]=f
const node=id=>els[id]??={innerHTML:'',insertAdjacentHTML(_,s){this.innerHTML+=s},querySelector(){return {}},querySelectorAll(){return []},focus(){},scrollIntoView(){}}
const ctx={window:{...window,RevisionCore:C,Notebook34:N,Exam33:X,addEventListener},localStorage:storage,document:{getElementById:node,addEventListener,querySelector:()=>node('print')},location:{hash:'#notebook'},scrollTo(){},setTimeout(){},clearTimeout(){},clearInterval(){},console,confirm:()=>true,fetch:async url=>({ok:true,json:()=>JSON.parse(read(url))})}
const load=()=>vm.runInNewContext(read('assets/revision.js'),ctx)
const press=async(k,v='')=>{handlers.click({target:{closest:()=>({dataset:{do:k,val:v}})},preventDefault(){}});await new Promise(setImmediate)}
const change=(id,value)=>handlers.change({target:{tagName:'SELECT',dataset:{},id,value}})
;(async()=>{
 load()
 assert.match(node('rows34').innerHTML,/&lt;b&gt;private34/)
 await press('toggle34',a.id)
 await press('toggle34',written.id)
 change('language34','both')
 assert.match(node('tray34').innerHTML,/English-only item/)
 assert.match(node('tray34').innerHTML,/data-do="teacher34"[^>]*disabled/)
 await press('toggle34',written.id)
 await press('toggle34',b.id)
 load()
 assert.deepEqual(JSON.parse(values['cf34-selection']).ids,[a.id,b.id])
 for(const language of ['en','zh','both']){
  change('language34',language)
  for(const edition of ['student34','teacher34']){
   node('pages').innerHTML=''
   await press(edition)
   const html=node('pages').innerHTML
   assert.equal(node('printStatus').textContent,'2 / 2')
   assert.equal((html.match(/class="key source"/g)||[]).length,edition==='student34'?0:language==='both'?4:2)
   assert.equal((html.match(/class="write"/g)||[]).length,edition==='student34'?2:0)
   assert.doesNotMatch(html,/private34|Review equivalents|data-note34/)
   await press('return34')
  }
 }
 assert.deepEqual(JSON.parse(values['cf29-builder']),{lang:'en',minutes:12,ids:[d.id]})
 await press('star34',a.id)
 assert.ok(JSON.parse(values['cf28-progress'])[a.id].star)
 await press('test34')
 const run=JSON.parse(values['cf29-work'])
 assert.deepEqual(run.ids,[a.id,b.id]);assert.equal(run.lang,'both')
 console.log('Passed catalogue, filters, review intervals, basket restoration, 6 print templates and isolation checks')
})().catch(err=>{console.error(err);process.exitCode=1})
