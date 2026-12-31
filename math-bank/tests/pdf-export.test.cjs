const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
// The deployment restores the verified browser bundle; local development may use npm.
const PDFLib=fs.existsSync(path.join(__dirname,'..','pdf-lib.min.js'))?require('../pdf-lib.min.js'):require('pdf-lib');
globalThis.PDFLib=PDFLib;
const engine=require('../pdf-engine.js');
const segment={asset:'source.pdf',page:0,top:45,bottom:300};
const question=(id,extra={})=>({id,year:2026,number:1,section:'A1',topic:'t',topicName:'Topic',marks:3,student:[{...segment}],teacher:[{...segment}],marking:[{...segment}],...extra});
const options={mode:'student',sort:'topic',language:'en'};

test('missing runtime gives a readable error before any source PDF request',async()=>{
 const context=vm.createContext({});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','pdf-engine.js'),'utf8'),context);
 let reads=0;
 for(const language of ['en','zh-Hant']){
  await assert.rejects(context.BankPDF.build({questions:[question('q')],topics:[],options:{...options,language},readAsset:async()=>{reads++;}}),language==='en'?/PDF export library could not be loaded/:/PDF 匯出元件未能載入/);
 }
 assert.equal(reads,0);
});

test('both complete banks pass preflight',()=>{
 for(const file of ['bank.json','bank-en.json']){
  const bank=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file)));
  for(const mode of ['student','teacher'])engine.validateQuestions(bank.questions,{...options,mode});
 }
});

test('source-booklet topic navigation is excluded without losing real continuation pages',()=>{
 const audit=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','.github','math-bank-navigation-audit.json')));
 for(const file of ['bank.json','bank-en.json']){
  const bank=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file)));
  const byId=new Map(bank.questions.map(q=>[q.id,q]));
  const removed=audit.filter(item=>item.bank===file);
  assert.equal(new Set(removed.map(item=>item.id)).size,15);
  assert.equal(removed.length,30);
  for(const item of removed){
   const segments=byId.get(item.id)[item.kind];
   assert.ok(segments.length>0);
   assert.ok(!segments.some(s=>JSON.stringify(s)===JSON.stringify(item.removedSegment)));
   assert.match(item.sourceText,file==='bank.json'?/目錄\n上一課題/:/Contents\nPrevious Topic/);
  }
  assert.equal(byId.get('A1-2026-2').student.length,1);
  assert.equal(byId.get('A1-2026-2').teacher.length,2);
  assert.equal(byId.get('B-2026-19').marking.length,2);
  assert.equal(byId.get('B-2026-19').teacher.length,file==='bank.json'?3:4);
  if(file==='bank-en.json')assert.equal(byId.get('B-2026-19').student.length,2);
 }
});

test('preflight lists all missing or invalid data before any PDF work',async()=>{
 let calls=0;const fail=()=>{calls++;throw Error('PDF work must not start');};
 const invalid=[question('missing',{marking:undefined}),question('empty',{marking:[]}),question('malformed',{marking:[{...segment,page:-1}]}),question('missing-question',{student:[]})];
 await assert.rejects(engine.build({questions:invalid,topics:[],options,readAsset:fail,renderSheet:fail}),error=>{
  for(const q of invalid)assert.ok(error.message.includes(q.id));
  return true;
 });
 assert.equal(calls,0);
 assert.doesNotThrow(()=>engine.validateQuestions([question('teacher-only',{marking:undefined})],{mode:'teacher'}));
 assert.throws(()=>engine.validateQuestions([question('缺漏',{marking:null})],{mode:'student',language:'zh-Hant'}),/缺少評卷參考/);
});

function appContext(q){
 const elements=new Map();
 const get=id=>{if(!elements.has(id))elements.set(id,{value:'',checked:false,disabled:false,textContent:'',innerHTML:'',showModal(){this.open=true},querySelector(){return {hidden:false}},classList:{add(){},remove(){}}});return elements.get(id);};
 const context=vm.createContext({window:{addEventListener(){}},BankPDF:engine,URLSearchParams,location:{search:''},document:{documentElement:{},body:get('body'),getElementById:get,addEventListener(){}},localStorage:{setItem(){},getItem(){return null}},console});
 for(const file of ['icons.js','generator.js','study.js','app.js']){
   const source=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
   vm.runInContext(file==='app.js'?source.slice(0,source.lastIndexOf('init().catch')):source,context)
 }
 context.fixture=q;
 vm.runInContext("bank={questions:[fixture],topics:[]};map=new Map([[fixture.id,fixture]]);selected=[fixture.id];opts=options({mode:'student'})",context)
 return {context,get}
}

test('summary survives missing marking and export recovers for retry',async()=>{
 for(const marking of [undefined,[],null,{}]){
  const {context,get}=appContext(question('missing',{marking}));
  assert.doesNotThrow(()=>vm.runInContext('summary()',context));
  for(let i=0;i<2;i++){
    await vm.runInContext('generate()',context);
    assert.equal(vm.runInContext('busy',context),false);
    assert.match(get('dialog').innerHTML,/missing/);
    assert.match(get('dialog').innerHTML,/data-a="retry"/);
  }
 }
});

test('failure during progress setup restores the busy state and enables retry',async()=>{
 const {context,get}=appContext(question('valid'));
 vm.runInContext("const originalModal=modal;let attempts=0;modal=(...args)=>{if(attempts++===0)throw Error('summary failed');return originalModal(...args)};",context);
 await vm.runInContext('generate()',context);
 assert.equal(vm.runInContext('busy',context),false);
 assert.match(get('dialog').innerHTML,/summary failed/);
 assert.match(get('dialog').innerHTML,/data-a="retry"/);
});

test('actual PDF links cover row bottoms and keep destinations after multi-page questions',async()=>{
 const source=await PDFLib.PDFDocument.create();source.addPage([595.28,841.89]).drawText('Source question');const bytes=await source.save();
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG1cAAAAASUVORK5CYII=','base64');
 const questions=Array.from({length:23},(_,i)=>question('q'+i,{number:i+1,student:i===0?[{...segment},{...segment}]:[{...segment}],marking:i===22?[{...segment},{...segment}]:[{...segment}]}));
 const entries=[];
 const result=await engine.build({questions,topics:[{id:'t'}],options:{...options,extraSpace:true},readAsset:async()=>bytes,renderSheet:async(kind,data)=>{if(kind==='contents')entries.push(...data.entries);return png;}});
 const pdf=await PDFLib.PDFDocument.load(result.bytes);const pages=pdf.getPages();
 assert.equal(result.pages,75); // cover + 2 contents + 24 question + 23 working + divider + 24 marking
 for(let i=0;i<23;i++){
  const annotations=pages[1+Math.floor(i/22)].node.lookup(PDFLib.PDFName.of('Annots'),PDFLib.PDFArray);
  const marking=annotations.lookup((i%22)*2,PDFLib.PDFDict),questionLink=annotations.lookup((i%22)*2+1,PDFLib.PDFDict);
  for(const [annotation,start] of [[questionLink,entries[i].start],[marking,entries[i].markingStart]]){
   const dest=annotation.lookup(PDFLib.PDFName.of('Dest'),PDFLib.PDFArray);
   assert.equal(dest.get(0).toString(),pages[start-1].ref.toString());
   const rect=annotation.lookup(PDFLib.PDFName.of('Rect'),PDFLib.PDFArray).asArray().map(n=>n.asNumber());
   const rowTop=152+(i%22)*27,rowBottom=rowTop+27;
   assert.ok(Math.abs(rect[1]-(engine.H-rowBottom))<1e-6);
   assert.ok(Math.abs(rect[3]-(engine.H-rowTop))<1e-6);
   // The old bug sent a click at visible-row y + 23 to the next row.
   const clickY=engine.H-(rowTop+23);
   assert.ok(clickY>rect[1]&&clickY<rect[3]);
  }
 }
});

test('2026 marking notes follow the selected questions in each language and edition', async () => {
  const source = await PDFLib.PDFDocument.create();
  source.addPage().drawText('Source');
  const bytes = await source.save();
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG1cAAAAASUVORK5CYII=', 'base64');
  for (const file of ['bank.json', 'bank-en.json']) {
    const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', file)));
    const latest = bank.questions.filter(q => q.year === 2026);
    assert.equal(latest.length, 19);
    assert.equal(latest.reduce((sum, q) => sum + q.marks, 0), 105);
    assert.ok(latest.every(q => q.examReview.marking && q.examReview.performance));
    assert.ok(bank.questions.filter(q => q.year !== 2026).every(q => !q.examReview));
    const selected = [...latest.slice(0, 4), bank.questions.find(q => q.year === 2025)];
    const fixture = selected.map(q => ({...q, student: [segment], teacher: [segment], marking: [segment]}));
    for (const mode of ['student', 'teacher']) {
      const notes = [];
      const result = await engine.build({
        questions: fixture, topics: bank.topics, options: {...options, mode, language: bank.language},
        readAsset: async () => bytes,
        renderSheet: async (kind, data) => {
          if (kind === 'exam-review') notes.push(data.notes.map(q => q.id));
          return png;
        }
      });
      assert.deepEqual(notes.map(chunk => chunk.length), [3, 1]);
      assert.deepEqual(notes.flat(), engine.ordered(fixture, bank.topics, 'topic').filter(q => q.year === 2026).map(q => q.id));
      assert.equal(result.pages, mode === 'student' ? 15 : 9);
    }
  }
});


for (const [lang, filename] of [['zh', 'bank.json'], ['en', 'bank-en.json']]) {
  test(`both ${lang} editions use the complete 2026 marking reference`, async () => {
    const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '..', filename)));
    const questions = bank.questions.filter(q => q.year === 2026).sort((a, b) => a.number - b.number);
    const asset = `assets/${lang}-marking-2026.pdf`;
    const reference = await PDFLib.PDFDocument.load(fs.readFileSync(path.join(__dirname, '..', asset)));
    assert.equal(reference.getPageCount(), 20);
    assert.deepEqual(questions.map(q => q.number), Array.from({length: 19}, (_, i) => i + 1));
    for (const q of questions) {
      assert.ok(q.marking.every(segment => segment.asset === asset));
      assert.deepEqual(q.marking.map(segment => segment.page), q.number === 19 ? [18, 19] : [q.number - 1]);
      assert.deepEqual(q.teacher, [...q.student, ...q.marking]);
    }
  });
}

test('browsing a section scopes results while the booklet keeps both selections', () => {
  for (const name of ['bank.json', 'bank-en.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', name)));
    const sample = data.questions.filter(q => ['A1-14', 'A2-22'].includes(q.topic));
    const {context, get} = appContext(sample[0]);
    context.bankData = data;
    context.sample = sample;
    vm.runInContext("bank=bankData;map=new Map(bank.questions.map(q=>[q.id,q]));f.topics=sample.map(q=>q.topic);selected=sample.map(q=>q.id)",context)
    for(const section of ['A1','A2']){
      context.tabName=section;
      const ids=vm.runInContext('f.sec=tabName;bank.questions.filter(q=>matches(q)).map(q=>q.id)',context);
      assert.deepEqual(Array.from(ids).sort(),sample.filter(q=>q.section===section).map(q=>q.id).sort());
      assert.deepEqual(Array.from(vm.runInContext('chosen().map(q=>q.id)',context)).sort(),sample.map(q=>q.id).sort());
    }
    const summary=vm.runInContext('basket()',context);
    for(const q of sample)assert.ok(summary.includes(q.section+' '+q.topicName));
    for(const id of ['A1-14','A2-22','A1-13','A2-23'])assert.ok(data.topics.find(t=>t.id===id).focus);
  }
});

test('real source PDFs, manual order, page counts and questions-only isolation in both languages', async()=>{
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG1cAAAAASUVORK5CYII=','base64');
  for(const file of ['bank.json','bank-en.json']){
    const bank=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file)));
    const sample=['B-2026-19','A1-2026-7','A2-2026-11'].map(id=>bank.questions.find(q=>q.id===id));
    const {context}=appContext(sample[0]);
    context.sample=sample;
    vm.runInContext('map=new Map(sample.map(q=>[q.id,q]));selected=sample.map(q=>q.id)',context);
    assert.equal(vm.runInContext('sum(chosen())',context),22);
    assert.equal(vm.runInContext("sum(suggest(sample,{A1:1,A2:1,B:1},22))",context),22);
    for(const mode of ['plain','student','teacher']){
      const seen=[],sources=[],sheets=[];
      const opts={mode,language:bank.language,sort:'manual',cover:false,breaks:[sample[1].id]};
      context.testOptions=opts;
      const result=await engine.build({questions:sample,topics:bank.topics,options:opts,
        readAsset:async asset=>{sources.push(asset);return fs.readFileSync(path.join(__dirname,'..',asset))},
        renderSheet:async(kind,data)=>{sheets.push(kind);if(kind==='contents')seen.push(...data.entries.map(q=>q.id));return png}
      });
      assert.deepEqual(seen,sample.map(q=>q.id));
      assert.equal(result.pages,vm.runInContext('opts=options(testOptions);pages(chosen())',context));
      assert.equal(sources.some(p=>p.includes('marking-2026')),mode!=='plain');
      assert.equal(sheets.includes('exam-review'),mode!=='plain');
      assert.ok(!sheets.includes('cover'));
      const pdf=await PDFLib.PDFDocument.load(result.bytes);
      assert.equal(pdf.getPageCount(),result.pages);
      assert.ok(pdf.getPage(0).node.Annots());
    }
  }
});

function studyFixture(file='bank.json'){
 const {context}=appContext(question('fixture'));
 context.bankData=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file)));
 return vm.runInContext("bank=bankData;map=new Map(bank.questions.map(q=>[q.id,q]));Study",context);
}
const msDay=86400000;
const attempt=(day,score=4)=>({id:'A1-2026-7',at:Date.UTC(2025,0,1)+msDay*day,score,reason:score===4?null:1,note:'Check',seconds:30});

test('retests follow Hong Kong days and require full marks on each scheduled date',()=>{
 const study=studyFixture(),base=study.day(attempt(0).at);
 assert.equal(study.day(Date.UTC(2024,11,31,15,59)),base-1);
 assert.equal(study.day(Date.UTC(2024,11,31,16)),base);
 const rows=[attempt(0,2),attempt(0)];
 for(const d of [1,4,11,25]){
  const s=study.analyse(rows,base+d);
  assert.equal(s.due.length,1);
  assert.equal(s.due[0].due,base+d);
  assert.equal(study.analyse(rows,base+d-1).due.length,0);
  rows.push(attempt(d));
 }
 assert.equal(study.analyse(rows).pending.length,0);
 rows.push(attempt(26,1));
 const s=study.analyse(rows,base+27);
 assert.equal(s.due[0].step,0);
 assert.equal(s.got,1);
 assert.equal(s.max,4);
});

test('imports validate marks, topic bank IDs and reason codes, then sort records',()=>{
 const study=studyFixture(),raw={type:'dse-maths-learning',version:1,alias:'test',attempts:[attempt(2),attempt(0,1)]};
 const p=study.validate(raw);
 assert.equal(p.attempts[0].score,1);
 assert.equal(study.analyse(p.attempts).got,4);
 for(const bad of [{id:'unknown'},{score:-1},{score:5},{score:2.5},{reason:10},{reason:null},{at:-1},{seconds:-1},{note:{}}]){
  assert.throws(()=>study.validate({...raw,attempts:[{...attempt(0,2),...bad}]}));
 }
 assert.throws(()=>study.validate({...raw,version:2}));
});

test('both language banks schedule overdue items first and build the same targeted paper without duplicates',()=>{
 const papers=[];
 for(const bank of ['bank.json','bank-en.json']){
  const study=studyFixture(bank),s=study.analyse([attempt(0,2)]);
  const paper=study.weakRows(s),plan=study.calendar(s);
  assert.equal(paper.length,5);
  assert.equal(paper[0].id,attempt(0).id);
  assert.equal(new Set(paper.map(x=>x.id)).size,5);
  assert.ok(paper.every(q=>q.topic===s.topics[0].id));
  assert.equal(plan.length,7);
  assert.equal(plan[0].items[0].id,attempt(0).id);
  const ids=plan.flatMap(x=>x.items.map(q=>q.id));
  assert.equal(ids.length,new Set(ids).size);
  assert.ok(plan.every(x=>x.items.reduce((n,q)=>n+q.marks*1.5,0)<=15));
  assert.equal(study.weakRows(study.analyse([attempt(0)])).length,0);
  papers.push(Array.from(paper,x=>x.id));
 }
 assert.deepEqual(papers[0],papers[1]);
});

test('practice clock respects paused, expired and untimed states',()=>{
 const study=studyFixture();
 assert.equal(study.remaining({left:null,start:Date.now()}),null);
 assert.equal(study.remaining({left:60000,start:null}),60000);
 assert.equal(study.remaining({left:10,start:Date.now()-1000}),0);
});


test('a cached Pages 404 is retried once and only PDF responses are retained', async()=>{
 const calls=[];
 const responses=[[404,'missing'],[200,'%PDF-1.7'],[404,'missing'],[404,'missing'],[200,'<html>'],[200,'%PDF-1.7']];
 const ctx=vm.createContext({T:(_,en)=>en,fetch:async(url,options)=>{
  calls.push({url,cache:options.cache});
  const [status,body]=responses.shift();
  return {status,ok:status===200,arrayBuffer:async()=>Buffer.from(body)};
 }});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','pdf-view.js'),'utf8'),ctx);
 const first=await ctx.readAsset('a.pdf');
 assert.match(calls[1].url,/^a\.pdf\?retry=\d+$/);
 assert.equal(calls[1].cache,'no-store');
 assert.equal(await ctx.readAsset('a.pdf'),first);
 await assert.rejects(ctx.readAsset('b.pdf'),/b\.pdf, 404/);
 await assert.rejects(ctx.readAsset('b.pdf'),/not a PDF/);
 assert.equal((await ctx.readAsset('b.pdf')).length,8);
 assert.equal(calls.length,6);
});

test('bank shortcuts keep full paper order, bilingual previews and all PDF editions',()=>{
 const paths=new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'../../.github/dse-bank-manifest.json'),'utf8')).map(e=>e.path));
 for(const [lang,file,prefix] of [['zh-Hant','bank.json',''],['en','bank-en.json','en/']]){
  const data=JSON.parse(fs.readFileSync(path.join(__dirname,'..',file)));
  const {context,get}=appContext(data.questions[0]);
  context.data=data;
  context.lang=lang;
  vm.runInContext("bank=data;language=lang;map=new Map(bank.questions.map(q=>[q.id,q]));selected=[];f.sec='A2';expanded=true;renderHeader()",context);
  assert.match(get('top').innerHTML,/data-a="start"/);
  const ids=vm.runInContext('selected=latestQuestions();renderHeader();selected',context);
  assert.deepEqual(Array.from(ids,id=>mapQuestion(id).number),Array.from({length:19},(_,i)=>i+1));
  function mapQuestion(id){return data.questions.find(q=>q.id===id&&q.year===2026)}
  assert.equal(vm.runInContext('sum(chosen())',context),105);
  assert.match(get('top').innerHTML,/data-a="format"/);
  const cards=vm.runInContext('bank.questions.map(card)',context);
  data.questions.forEach((q,i)=>{
   const pathName=prefix+'stems/'+q.id+'.webp';
   assert.ok(paths.has(pathName),pathName);
   assert.ok(cards[i].includes('src="'+pathName+'?'),q.id);
  });
  const html=vm.runInContext("view='builder';stepIndex=2;renderHeader();builder()",context);
  for(const mode of ['plain','student','teacher','pair'])assert.ok(html.includes('value="'+mode+'"'));
  assert.match(get('top').innerHTML,/data-a="step" data-v="3"/);
  assert.doesNotMatch(vm.runInContext('expanded=false;card(bank.questions[0])',context),/<img/);
 }
});

test('Paper 1 restores standard titles in the active language and distinguishes downloads',()=>{
 const {context}=appContext(question('sample'));
 const run=source=>vm.runInContext(source,context);
 run("banks={en:bank,'zh-Hant':bank};setLang('en');opts=options({title:'2026 HKDSE 數學卷一'})");
 assert.equal(run('opts.title'),'2026 HKDSE Mathematics Paper 1');
 assert.equal(run("paperFilename('plain')"),'2026 HKDSE Mathematics Paper 1_EN_Student.pdf');
 assert.equal(run("paperFilename('teacher')"),'2026 HKDSE Mathematics Paper 1_EN_Teacher.pdf');
 assert.equal(run("paperFilename('pair')"),'2026 HKDSE Mathematics Paper 1_EN_Student_Teacher.zip');
 assert.equal(run("setLang('zh-Hant');paperFilename('student')"),'2026 HKDSE 數學卷一_ZH_Revision.pdf');
 assert.equal(run("opts=options({title:'Class A/B 測驗'});setLang('en');opts.title"),'Class A/B 測驗');
 assert.equal(run("paperFilename('plain')"),'Class A_B 測驗_EN_Student.pdf');
});

test('Paper 2 keeps bilingual year and topic selections intact with isolated student images',()=>{
 const read=file=>fs.readFileSync(path.join(__dirname,'../paper2',file),'utf8');
 const {DATA,Paper2PDF,ClassMedia}=vm.runInNewContext(read('../classroom-media.js')+'\n'+read('bank.js')+'\n'+read('pdf.js')+'\n;({DATA,Paper2PDF,ClassMedia})');
 assert.equal(DATA.items.length,675);
 const years=[...new Set(DATA.items.map(q=>q.y))];
 const groups=[...years.map(y=>DATA.items.filter(q=>q.y===y)),
  ...DATA.topics.map((_,i)=>DATA.items.filter(q=>q.t===i).sort((a,b)=>a.n-b.n||b.y-a.y))];
 for(const items of groups)for(const lang of ['EN','ZH'])for(const teacher of [false,true]){
  const {pages,entries,offset}=Paper2PDF.plan(items,lang,teacher);
  assert.deepEqual(entries.map(e=>e.q.id),items.map(q=>q.id));
  assert.equal(offset,Math.ceil(items.length/23));
  for(const [i,page] of pages.entries()){
   assert.ok(page.length>=1&&page.length<=(teacher?1:2));
   let last=0;
   for(const e of page){
    assert.equal(e.page,offset+i);
    assert.equal(e.index,page[0].index);
    const id=e.q.id+lang;
    assert.equal(e.parts.length,teacher?2:1);
    let bottom=56;
    for(const [j,part] of e.parts.entries()){
     const key=j===1;
     assert.equal(part.key,key);
     assert.deepEqual([part.w,part.h],Array.from(ClassMedia[id+(key?'m':'')]));
     assert.ok(part.top>=bottom&&part.height>0&&part.width>0&&part.width<=1039);
     bottom=part.top+part.height;
    }
    assert.equal(bottom,e.height);
    assert.ok(e.y>=last);
    last=e.y+e.height+(teacher?0:60);
    assert.ok(last<=1611);
   }
  }
 }
});
