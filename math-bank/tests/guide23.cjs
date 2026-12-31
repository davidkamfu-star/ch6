const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const context={URL,URLSearchParams,localStorage:{getItem:()=>null},location:{hash:'',search:''},document:{querySelector(){return null}}}
const {articles,helpQuestions,markPositions,idsFor,actionURL,links}=vm.runInNewContext(['icons.js','hub21.js','guide/marks.js','guide/lessons.js','guide/guide.js'].map(f=>f.endsWith('guide.js')?read(f).split('const viewer=')[0]:read(f)).join('\n')+'\n;({articles,helpQuestions,markPositions,idsFor,actionURL,links:Hub21.by})',context)
const valid=new Set(Object.keys(articles))
assert.equal(valid.size,30)
assert.equal(helpQuestions.length,30)
let visited=new Set()
for(const r of ['student','parent','teacher'])for(const id of idsFor(r)){assert(valid.has(id));visited.add(id)}
assert.equal(valid.size,visited.size)
for(const row of helpQuestions){assert.equal(row.length,5);assert(valid.has(row[0]))}
for(const [k,r] of Object.entries(articles)){
 assert.equal(r.length,13)
 assert(r.every(x=>x.trim().length>0))
 for(let i=2;i<13;i+=2)assert(!/[\u4e00-\u9fff]/.test(r[i]),k)
 assert(fs.existsSync(__dirname+'/../'+actionURL(k).replace('../','').split(/[?#]/)[0]),k)
 for(const l of ['zh','en']){
  const file=__dirname+'/../guide/shots/'+k+'-'+l+'.jpg'
  assert(fs.statSync(file).size>15000,file)
  const rects=markPositions[l][k]
  assert.equal(rects.length,3)
  for(const [x,y,w,h] of rects)assert(x>=0&&y>=0&&w>=20&&h>=20&&x+w<=391&&y+h<=715,k+' '+l)
 }
}
for(const page of ['index','practice','assignments','family','report','mistakes']){
 const html=read(page+'.html')
 assert(html.indexOf('sample23.js')>0&&html.indexOf('sample23.js')===html.indexOf('<script')+13,page+' must isolate before dashboard')
}
let host=new Map(),demo=new Map(),session=new Map(),frame={}
let w={frameElement:frame,localStorage:host},env={window:w,parent:{walkthrough23:{frame,localStorage:demo,sessionStorage:session}},URLSearchParams,location:{search:'?walk23=1'}}
vm.runInNewContext(read('sample23.js'),env)
assert(w.guideSample23&&w.localStorage===demo&&w.sessionStorage===session)
w={frameElement:{},localStorage:host}
vm.runInNewContext(read('sample23.js'),{...env,window:w})
assert(!w.guideSample23&&w.localStorage===host)
console.log('Guide OK · 30 chapters · 30 FAQs · 60 screenshots · 180 markers · storage isolation')
