// Run with a static server at PRACTICE_URL and Playwright Chromium installed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    for (const width of [320, 390, 1024]) {
      const page = await browser.newPage({viewport:{width,height:720},hasTouch:true,isMobile:width<700});
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.PRACTICE_URL || 'http://localhost:8779/legacy-practice/');
      const button = page.getByRole('button',{name:'Start topic: Planet Earth'});
      await button.tap();
      const read = page.locator('#readerBody'), next = page.locator('#nextQuestion');
      const pos = ()=>page.evaluate(()=>[scrollY,document.querySelector('#nextQuestion').getBoundingClientRect().top]);
      const initial = await pos();
      assert(await page.locator('.typed-stem').first().isVisible());
      assert.equal(await page.locator('.source-figure').evaluate(img=>img.complete && img.naturalWidth>0),true);
      await page.getByText('View original question',{exact:true}).tap();
      await page.locator('#questionView canvas').first().waitFor({state:'visible'});
      await page.locator('#choiceGrid label').first().tap();
      await page.locator('#check').tap();
      await page.getByText(/The symbol warns/).waitFor();
      await page.getByText('Compare with the original annotated answer').tap();
      await page.locator('#answerView canvas').first().waitFor({state:'visible'});
      for(let q=2;q<=5;q++){
        await read.evaluate(n=>{n.scrollTop=n.scrollHeight});
        await next.tap();
        await page.getByText('Question '+q+' of 5',{exact:true}).first().waitFor();
        assert.deepEqual(await pos(),initial,'Next moved the page or the button');
        assert.equal(await read.evaluate(n=>n.scrollTop),0);
        assert.ok(await read.evaluate(n=>n.scrollWidth<=n.clientWidth));
      }
      await page.locator('#previousQuestion').tap();
      assert.deepEqual(await pos(),initial);
      await page.locator('#sequenceStatus > summary').tap();
      await page.locator('#questionGrid button').first().tap();
      assert.match(await page.locator('#answerStatus').innerText(),/Correct/);
      await page.getByRole('button',{name:'Back to topics'}).tap();
      await page.getByRole('button',{name:'Continue topic: Planet Earth'}).tap();
      assert.equal(await page.locator('#readerPosition').innerText(),'Question 2 of 5');
      await page.keyboard.press('Escape');
      assert(!(await page.locator('#player').isVisible()));
      await page.locator('#browsePanel summary').tap();
      await page.locator('#search').fill('AL/91/I/4b');
      await page.getByRole('button',{name:'Practise →'}).tap();
      await page.locator('#questionView > .transcript .transcript-part').first().waitFor();
      await page.locator('#written').fill('Apply Hess’s law.');
      await page.locator('#check').tap();
      await page.locator('#answerView .worked-steps').waitFor();
      assert.match(await page.locator('#answerView').innerText(),/enthalpy/i);
      for(const [ref,shared,parts] of [['CE/93/II/21',true,1],['AL/09/II/2a',false,3],['CE/94/I/6a',false,2],['CE/09/I/2',false,2]]){
        await page.keyboard.press('Escape');
        await page.locator('#search').fill(ref);
        await page.getByRole('button',{name:'Practise →'}).first().tap();
        const setup=page.locator('#questionView .shared-context');
        assert.equal(await setup.count(),Number(shared));
        if(shared)await setup.locator('.transcript-part').first().waitFor();
        const text=page.locator('#questionView > .transcript .transcript-part');
        await text.first().waitFor();
        assert.equal(await text.count(),parts);
        assert.match(await text.allTextContents().then(parts=>parts.join('')),/[a-z]{4}/i);
        assert.equal(await page.locator('#questionView canvas').count(),0);
        if(ref==='CE/09/I/2'){
          const prompt=await text.allTextContents().then(s=>s.join(' '));
          assert.match(prompt,/expected observation/i);
          assert.doesNotMatch(prompt,/Bright light|White powder is formed/i);
        }
        if(ref==='AL/09/II/2a')assert(await text.locator('sub, sup').count()>0);
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('PASS at '+width+' px');
    }
    const base = new URL('../', process.env.PRACTICE_URL || 'http://localhost:8779/legacy-practice/');
    const topicFiles = ['planet-earth','microscopic-world-i','metals','acids-and-bases','fossil-fuels-carbon',
      'microscopic-world-ii','redox-reactions-cells-electrolysis','chemical-reactions-energy','rate-of-reaction',
      'chemical-equilibrium','chemistry-of-carbon-compounds','patterns-in-the-chemical-world'];
    const p = await browser.newPage({viewport:{width:375,height:760},isMobile:true,hasTouch:true});
    for (const topic of topicFiles) {
      await p.goto(new URL(topic+'.html',base).href);
      const next=p.locator('#nextButton');
      await next.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
      const y=await p.evaluate(()=>scrollY);
      assert(y>100);
      await next.tap();
      await p.waitForFunction(()=>new URL(location.href).searchParams.get('q')==='2');
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await p.evaluate(()=>scrollY),y,topic+' moved on Next');
    }
    console.log('PASS: Next leaves scroll position unchanged in all 12 HKDSE topics');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
