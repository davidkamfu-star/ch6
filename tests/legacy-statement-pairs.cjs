// PRACTICE_URL selects a running archive reader. Set CHROMIUM_PATH for a local browser.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const reading = require('../legacy-practice/reading.json');
const pairs = Object.entries(reading).filter(([, item]) => item.statementPair);
assert.equal(pairs.length, 31);
assert.deepEqual(reading['42:3'].statementPair, [
  'The boiling point of butane is higher than that of methane.',
  'The van der Waals’ forces between butane molecules are stronger than the forces between methane molecules.'
]);
assert.match(reading['39–41:9'].statementPair[0], /reaction is at equilibrium/);
assert.match(reading['32:2'].statementPair[1], /H⁺\(aq\) ions and OH⁻\(aq\) ions/);
assert.match(reading['36 & 37:6'].statementPair[0], /10 cm³/);
assert.match(reading['38:14'].statementPair[1], /O₃\(g\)/);
assert.match(reading['22:11'].statementPair[0], /1,1,1-trichloromethane/);

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    for (const width of [320,1024]) {
      const page = await browser.newPage({viewport: {width, height: 800}});
      for (const [id, item] of pairs) {
        const url = new URL(process.env.PRACTICE_URL);
        url.searchParams.set('question',id);
        await page.goto(url.href);
        const section = page.locator('#questionView .statement-pair');
        await section.waitFor();
        assert.deepEqual(await section.locator('dd').allTextContents(), item.statementPair, id);
        assert.deepEqual(await section.locator('dt').allTextContents(), ['1st statement','2nd statement']);
        assert.deepEqual(await page.locator('#choiceGrid .choice-body').allTextContents(), item.options, id);
        assert.equal(await page.locator('#questionView .trans-layout').count(), 0, id);
        const [a,b] = await section.locator(':scope > div').evaluateAll(nodes =>
          nodes.map(n => { const r=n.getBoundingClientRect(); return {x:r.x, y:r.y, right:r.right, bottom:r.bottom}; }));
        if (width === 320) assert(a.x === b.x && b.y >= a.bottom, id + ' mobile order');
        else assert(a.y === b.y && b.x >= a.right, id + ' desktop columns');
        assert(b.right <= width, id + ' viewport overflow');
      }
      await page.close();
      console.log('Verified all 31 paired questions at ' + width + 'px.');
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
