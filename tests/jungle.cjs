const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try{
 for(const width of [1280,820,390]){
  const mobile=width===390;
  const p=await browser.newPage({viewport:{width,height:840},hasTouch:mobile,isMobile:mobile});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
  const base='http://127.0.0.1:8768/';
  await p.route('**/three.module.js',r=>mobile?r.abort():r.continue());
  await p.goto(base+'index.html');await p.click('#island');
  const f=p.frameLocator('iframe[title="Play Elemental Adventure"]');
  await f.locator('#atlas').click();await f.locator('a[href="jungle.html"]').click();
  await p.waitForURL('**/jungle.html');
  if(!mobile)await p.waitForSelector('#world canvas:not(#flat)');
  else await p.waitForSelector('#flat');
  if(!mobile){
   await p.mouse.move(80,260);await p.mouse.down();await p.mouse.move(130,260);await p.mouse.up();
   assert.ok(await p.evaluate(()=>Math.abs(Jungle.angle)>.1));
   await p.click('#act');await p.click('[data-at="0"]');await p.waitForSelector('#a0');
  }
  console.log('Jungle scene loaded',width);
  // Run every wave with a deterministic animation clock and the accessible renderer.
  await p.route('**/three.module.js',r=>r.abort());
  await p.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);let frame,now=0;
   window.requestAnimationFrame=fn=>fn.name==='tick'?(frame=fn,1):raf(fn);
   window.framesForTest=n=>{for(let k=0;k<n;k++){now+=100;frame(now)}};
   window.addEventListener('load',()=>{if(frame)window.framesForTest(1)})
  });
  await p.reload();
  const advance=n=>p.evaluate(n=>framesForTest(n),n);
  const click=id=>p.locator(id)[mobile?'tap':'click']();
  await p.keyboard.down('d');await advance(6);await p.keyboard.up('d');
  assert.ok(await p.evaluate(()=>Jungle.hero.x>1));
  await click('[data-pad="0"]');await advance(25);
  for(let i=0;i<6;i++){
   console.log('Jungle task',width,i);
   if(i){await click('#act');if(i<3)await click('[data-at="'+i+'"]')}
   if(!i){
    for(let j=0;j<3;j++){await click('[data-sample="'+j+'"]');await p.selectOption('#a'+j,['Alkaline','Acidic','Neutral'][j])}
   }else if(i===1){
    await click('#check');assert.match(await p.innerText('#response'),/K₂SO₄/);await click('#help');
    await p.fill('#base','2');await p.fill('#water','2')
   }else if(i<5){
    await p.locator('#vol').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},[10,20,25][i-2])
   }else{
    await p.fill('#conc','0.1');await click('#check');assert.match(await p.innerText('#response'),/Equal volumes/);
    await p.fill('#conc','0.05')
   }
   await click('#check');await click('#leave');
   if(i===5)break;
   if(i===2)await p.reload();
   if(!i)await click('#assist'); // manual defence for the failure and retry scenario
   await click('#act');await advance(2);
   if(!i){
    await click('#pause');await advance(220);assert.equal(await p.innerText('#hp'),'100%');await click('#resume');
    await advance(260);await click('#retry')
   }
   if(!i){await advance(1);await click('#guard');assert.ok(await p.evaluate(()=>Jungle.shield>0))}
   await p.evaluate(()=>{for(let n=0;n<250&&Jungle.battle;n++){
    if(n%4===0)document.querySelector('#pulse').click();
    if(n===75)document.querySelector('#guard').click();
    framesForTest(1)
   }});
   assert.equal(await p.evaluate(()=>Jungle.battle),false);
   assert.equal(await p.locator('#retry').isVisible(),false);
   assert.equal(await p.evaluate(()=>Guardian.read().wave),i+1)
  }
  assert.match(await p.innerText('#panel'),/4\/6 independent/);await p.reload();
  assert.match(await p.innerText('#panel'),/0.1 mol/);
  assert.equal(await p.evaluate(()=>ChemistryTools.progress().history.filter(e=>e.key==='cf-jungle-v1').length),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  await click('a[href="mistakes.html#jungleReport"]');
  await p.waitForSelector('#jungleReport');assert.match(await p.innerText('#jungleReport'),/Hint used/);
  await click('#jungleReport a[href*="review"]');await p.waitForSelector('#water');
  await p.fill('#base','2');await p.fill('#water','2');await click('#check');await click('#leave');
  await p.waitForSelector('#jungleReport');assert.match(await p.innerText('#jungleReport'),/1 KOH/);
  console.log('Jungle passed',width);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
