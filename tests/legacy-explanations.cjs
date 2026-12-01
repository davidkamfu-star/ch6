// Run from the repository root. The first pass does not need a browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.join(__dirname,'../legacy-practice'), read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const units=read('catalog.json').units, map=read('player-map.json'), index=read('explanations/index.json');
const notes=read('teaching-notes.json'),files=new Set(), totals={CE:0,AL:0};
for(const unit of units){
  const key=unit.unit; let expected=0;
  for(const [first,name] of index[key]){
    assert.equal(first,expected);assert(!files.has(name));files.add(name);
    const bytes=fs.readFileSync(path.join(root,'explanations',name));
    assert(name.includes(createHash('sha256').update(bytes).digest('hex').slice(0,12)));
    const chunk=JSON.parse(bytes);
    for(const [i,row] of Object.entries(chunk)){
      assert.equal(Number(i),expected++);const ref=unit.entries[i][0], id=key+':'+i;
      assert.equal(row.ref,ref,id);totals[ref.split('/')[0]]++;
      assert.ok((row.why||row.guide)?.length>=50,id+' reasoning');
      if(!row.why)assert.ok(row.work?.join('').length>40,id+' missing steps');
      if(row.standalone)assert.ok(row.why && !row.work,id+' standalone teaching text');
      if(notes[id]?.key)assert.equal(row.key,notes[id].key,id);
      if(map[key][i][2]==='mc')assert.match(row.key||map[key][i][3],/^[ABCD]$/,id);
      const markup=(row.work||[]).join('');
      assert.doesNotMatch(markup.replace(/<[^>]*>/g,''),/[\uE000-\uF8FF\uFFFD]/u,id+' unresolved PDF glyph');
      assert.doesNotMatch(markup,/<(?:script|iframe|foreignObject)|\son[a-z]+\s*=|(?:href|src)="https?:/i,id);
      assert.doesNotMatch(markup.replace(/<[^>]+>/g,''),/(?:CE|AL)\s*\/\s*(?:\d\d|II?)\s*\//,id+' neighbouring exam reference');
    }
  }
  assert.equal(expected,unit.entries.length,key);
}
assert.deepEqual(totals,{CE:804,AL:100});
assert.deepEqual(new Set(fs.readdirSync(path.join(root,'explanations')).filter(p=>p!=='index.json')),files);
console.log('PASS: matched references, reasoning, working and grading across all 904 questions.');
if(process.env.PRACTICE_URL)(async()=>{
  const {chromium}=require('playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage({viewport:{width:375,height:740},isMobile:true,hasTouch:true});
    const base=process.env.PRACTICE_URL, answer=page.locator('#answerView');
    async function open(id){await page.goto(base+'?question='+encodeURIComponent(id));await page.locator('#player[open]').waitFor();}
    async function choose(letter){await page.locator('#choiceGrid label').nth('ABCD'.indexOf(letter)).tap();await page.locator('#check').tap();}
    await open('20:10');await choose('B');await page.getByText('Correct. The answer is B.').waitFor();assert.match(await answer.innerText(),/archive marks C/);
    await page.reload();await page.getByText('Correct. The answer is B.').waitFor();
    const status=page.locator('#answerStatus');
    await page.locator('#retry').tap();assert.equal(await answer.innerText(),'');await choose('C');await page.getByText('Not quite. The answer is B.').waitFor();
    await open('24:5');assert.equal(await answer.innerText(),'');
    await page.locator('#written').fill('Five and six bonding domains');await page.locator('#check').tap();
    await answer.getByText(/five bonding regions/).waitFor();assert.ok(await answer.locator('svg').count()>0);
    assert(!/Correct\.|Not quite/.test(await status.innerText()));
    await page.route('**/explanations/u*.json',route=>route.abort());
    await open('51–53:0');await page.locator('#written').fill('k[A][B]²');await page.locator('#check').tap();
    await page.getByRole('button',{name:'Reload explanation'}).waitFor();
    await page.unroute('**/explanations/u*.json');await page.getByRole('button',{name:'Reload explanation'}).tap();
    await answer.getByText(/doubling A doubles/).waitFor();
    await page.locator('#nextQuestion').tap();assert.equal(await answer.innerText(),'');
    console.log('PASS: corrected key, reload, retry, written diagram, failed pack recovery and Next at 375 px.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
