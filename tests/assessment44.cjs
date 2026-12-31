const A=require('node:assert/strict')
const {RevisionCore:C}=require('../assets/revision-core.js')
const {Full42:F,Paper38:H}=require('../assets/paper38.js')
const {Written38:W}=require('../assets/written38.js')
const {Marking43:M}=require('../assets/marking43.js')
const {Credits43,Widths43}=require('../assets/marking43-data.js')
const {Assessment44:R}=require('../assets/assessment44.js')
const {ExamPDF:E}=require('../assets/exam-pdf.js')
const {DSELayout:D}=require('../assets/dse-layout.js')
global.window={}
require('../bank28/index.js')
const fonts=E.fontNames.map(n=>require('../assets/exam-fonts/'+n+'.json'))
const all=C.catalogue(window.CF28.items).items.concat(W)
const mc=H.pool(all,H.defaults('1A'))
const past=mc.filter(q=>q.y===2024).sort((a,b)=>a.n-b.n)
const data=(q,l)=>require('../bank'+(l==='zh'?29:28)+'/'+q.b+'.json')[q.id]
const docs=({qs,cfg})=>qs.map(q=>q.mc?(cfg.lang==='both'?['en','zh']:[cfg.lang]).map(l=>({...data(q,l),zh:l==='zh'})):[])
function audit(pages){
 for(const p of pages){
  A.equal(D.svg(p,0).match(/.{0,45}(?:undefined|NaN(?![A-Za-z])|Infinity).{0,45}/)?.[0],undefined)
  for(const m of p.ops){
   A.ok(m.y>=20&&m.y+(m.h||0)<=811,JSON.stringify([m.x,m.y,m.s]))
   if(m.t!=='t') continue
   const w=Array.from(m.s).reduce((v,ch)=>{
    const f=[fonts[+m.b],...fonts.slice(4)].find(f=>f.table[ch])
    A.ok(f,'Missing '+ch+' in '+m.s)
    return v+f.table[ch][1]*m.size/1000
   },0)
   const x=m.x-w*({start:0,middle:.5,end:1})[m.align]
   A.ok(x>=47&&x+w<552,JSON.stringify([x,x+w,m.s]))
   if(p.kind==='report'&&m.x===103)A.ok(x>=62&&x+w<=145,m.s)
  }
 }
}
A.equal(past.length,36)
const expectedRates=[79,83,54,52,57,67,74,70,89,74,77,84,74,82,64,76,77,68,66,51,81,73,75,53,57,86,79,58,69,49,64,62,47,79,56,81]
const expectedKey='CDD CDB AAC BDA ACB CBD ADD ABB DCB CBC DAB CAB'.replaceAll(' ','')
A.equal(expectedKey.length,36)
A.deepEqual(past.map(q=>q.r),expectedRates)
A.equal(past.map(q=>data(q,'en').key).join(''),expectedKey)
A.deepEqual(R.electives.map(x=>x[0]),[98,6,96])
A.equal(R.written.length,14)
for(const [no,[freq,key]] of Object.entries(R.choices)){
 A.equal(freq.reduce((a,b)=>a+b,0),100)
 A.equal(expectedKey[no-1],key)
 A.equal(freq['ABCD'.indexOf(key)],expectedRates[no-1])
}
for(const q of mc){
 A.equal(data(q,'en').key,data(q,'zh').key,q.id)
 A.ok(Number.isFinite(q.r))
 const mini={cfg:{lang:'both',p:'1A'},qs:[q]}
 const files=docs(mini)
 audit([...M.compose(mini,files),...R.report(mini,files)])
}
for(const cfg of [{lang:'en',source:'archive'},{lang:'both',source:'original'}]){
 const qs=H.pool(all,{...H.defaults('1B'),...cfg})
 const set={cfg,qs}
 audit(R.report(set,docs(set)))
}
for(const lang of ['en','zh','both']){
 for(const source of ['archive','original']){
  const cfg={...H.defaults('2'),source,lang}
  const pool=H.pool(all,cfg)
  A.equal(pool.length,2)
  for(const qs of [pool,pool.slice(0,1),pool.slice(1)]){
   const review=R.report({cfg,qs},qs.map(()=>[]))
   audit(review)
   const expected=qs.flatMap(q=>(q.custom38?['a','b']:['a','b','c']).map(part=>(q.t[0]===13?'A  /  1':'C  /  3')+'('+part+')'))
   A.equal(review.length,lang==='both'?2:1)
   for(const page of review)A.deepEqual(page.ops.filter(o=>o.t==='t'&&o.x===103&&o.b).map(o=>o.s),expected)
  }
 }
 const annual={cfg:{lang,p:'1A'},qs:past}
 const d=docs(annual)
 audit([R.keyPage(annual,d,2024),...R.report(annual,d,true)])
 for(const n of [1,5,11,12,13,23,24,35,36]){
  const s={cfg:{lang,p:'1A'},qs:past.slice(-n).reverse()}
  const files=docs(s)
  const key=M.compose(s,files)[0]
  A.equal(key.ops.filter(op=>op.choice).length,n)
  A.deepEqual(key.ops.filter(op=>op.choice).map(op=>op.choice),files.map(ds=>ds[0].key))
  A.deepEqual(key.ops.filter(op=>op.rate!=null).map(op=>op.rate),s.qs.map(q=>q.r))
  audit([key,...R.report(s,files)])
 }
 for(const code of lang==='en'?['A0-26DEMO','M0-26DEMO']:['M0-26DEMO']){
  const s=F.create(all,{lang,code})
  const pages=R.report(s,docs(s))
  audit(pages)
  A.ok(!pages.some(p=>p.ops.some(m=>m.s?.includes('24.8 out of 36')||m.s==='Popularity'||m.s==='選答率')))
  A.ok(pages.every(p=>p.ops.some(m=>m.s==='SET '+code)))
 }
}
for(const [q,m]of [['Set02-S2',4],['Set10-S11',5]]){
 A.deepEqual(Credits43[q].filter(x=>x[2]).map(x=>[x[1],x[2]]),[['Chemical knowledge',m],['Communication mark',1]])
}
console.log('Verified 36 original keys and rates, 3 option distributions, 14 written summaries, 3 elective shares and',mc.length,'bilingual MC reviews.')
