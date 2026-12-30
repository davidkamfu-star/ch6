const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
 try{for(const width of [1280,820,390]){
  const mobile=width===390;
  const p=await b.newPage({viewport:{width,height:840},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(10000);
  if(mobile)await p.route('**/three.module.js',r=>r.abort());
  await p.goto('http://127.0.0.1:8768/index.html');await p.click('#island');
  const f=p.frameLocator('iframe[title="Play Elemental Adventure"]');
  await f.locator('#atlas').click();await f.locator('a[href="crystal.html"]').click();
  await p.waitForURL('**/crystal.html');
  if(!mobile){
   await p.waitForSelector('#view canvas');await p.press('#turn','ArrowRight');
   await p.click('#mode');await p.waitForSelector('#flat');await p.click('#mode')
  }else await p.waitForSelector('#flat');
  const choose=i=>p.locator('#actions button').nth(i)[mobile?'tap':'click']();
  await choose(0);assert.match(await p.innerText('#feedback'),/sieve/);
  await choose(1);await choose(0);await p.reload();
  assert.equal(await p.getAttribute('#stage','max'),'2');
  await p.press('#stage','Home');assert.match(await p.innerText('#obs'),/Dry mixture/);
  await p.press('#stage','End');assert.match(await p.innerText('#obs'),/filter paper/);
  for(const i of [1,0,1,0])await choose(i);
  await p.reload();assert.match(await p.innerText('#record'),/5\/6/);
  assert.equal(await p.evaluate(()=>ChemistryTools.progress().history.filter(x=>x.key==='cf-crystal-v1').length),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  console.log('Crystal passed',width);await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})