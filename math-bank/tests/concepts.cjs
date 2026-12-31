'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const c={}
vm.runInNewContext(['records','daily','topics7','concept-links','concept-models','concept-figures'].map(n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')).join('\n;')+'\nthis.C=Concepts;this.F=Figure11;this.Q=ConceptLinks;this.D=Daily;this.map=Daily.index(rows7,topics7);this.match=conceptForQuestion',c)
const {C,F,Q,D,map,match}=c
const answers=['12','01','20','12','01','12','02','12','02','10','20','10']
let count=0
for(const [i,key] of Object.keys(Q).entries()){
 assert.equal(Q[key].length,3)
 for(const id of Q[key]){
  let q=map.get(id)
  assert(q,id)
  assert.equal(match(id),key)
  for(let lang of ['zh','en'])assert.equal(D.url(id,lang),'practice.html?paper='+q.p+'&lang='+lang+'&item='+id)
 }
 const seed=C.initial(key),ranges=C.model(key,seed).params
 for(let en of [0,1]){
  const m=C.model(key,seed,en)
  assert.equal(m.quiz.map(x=>x[2]).join(''),answers[i])
  assert.equal(m.steps.length,3)
  const check=v=>{
   if(v.length<ranges.length){
    let [,lo,hi]=ranges[v.length]
    for(let n=lo;n<=hi;n++)if(C.clamp(key,v.length,n,1)===n)check([...v,n])
    return
   }
   const result=C.model(key,v,en)
   const [a,b,d]=v
   if(key==='mean')assert(result.result.includes('= '+[1,2,3,b,b,5,a].reduce((x,y)=>x+y)+' / 7'))
   if(key==='chance')assert(result.result.endsWith('= '+a*(a-1)+'/'+((a+b)*(a+b-1))))
   if(key==='series')assert(result.summary.endsWith('= '+Array.from({length:d},(_,j)=>a*b**j).reduce((x,y)=>x+y)))
   assert.doesNotMatch(result.result+' '+result.summary,/NaN|undefined|Infinity/)
   for(let s=0;s<3;s++){
    const svg=F(key,v,en,s)
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
    assert(svg.startsWith('<svg')&&svg.endsWith('</svg>'))
    count++
   }
  }
  check([])
 }
}
assert.equal(C.model('roots',[2,1],1).summary,'Double root  x = −1')
assert.equal(C.model('pythagoras',[3,4],0).result,'3² + 4² = 25')
assert.equal(C.model('line',[0,-3],0).result,'y = −3')
assert.equal(C.model('growth',[10,2],1).summary,'Balance ≈ $1210.00')
console.log('PASS',count,'render states, 12 labs, 24 bilingual checks and 36 unique past questions')
