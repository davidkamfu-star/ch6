// Serve the repository locally. PRACTICE_URL is its legacy-practice/ URL.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs');
const read = file => JSON.parse(fs.readFileSync(__dirname + '/../legacy-practice/' + file));
const catalog = read('catalog.json').units;
const review = read('choice-content.json'), map = read('player-map.json');
const seen = new Set();
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.PRACTICE_URL);
    await page.locator('.topic-card button').first().waitFor();
    let mc = 0, shared = 0, art = 0;
    for (let topic = 0; topic < await page.locator('.topic-card').count(); topic++) {
      await page.locator('.topic-card button').nth(topic).evaluate(b => b.click());
      const topicId = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','IND','AN'][topic];
      const queue = catalog.filter(u => u.topic === topicId).sort((a,b) => parseInt(a.unit) - parseInt(b.unit))
        .flatMap(u => u.entries.map((e,i) => [u.unit,i,e[0]]));
      const n = await page.locator('#questionGrid button').count();
      for (let j = 0; j < n; j++) {
        await page.waitForFunction(() => [...document.querySelectorAll('#questionView .transcript')].every(n => n.querySelector('.transcript-part')));
        const row = await page.evaluate(async () => {
          const view = document.querySelector('#questionView'), body = document.querySelector('#readerBody');
          const imgs = [...document.querySelectorAll('.choice-figure img')];
          await Promise.all(imgs.map(img => img.decode()));
          return {
            ref: document.querySelector('#playerSource').textContent,
            shared: !!view.querySelector('.shared-context'),
            text: [...view.querySelectorAll(':scope > .typed-stem,:scope > .transcript')].map(el => el.textContent).join(' '),
            notes: [...view.querySelectorAll('.source-note')].map(el => el.textContent),
            options: [...document.querySelectorAll('#choiceGrid .choice-body')].map(el => el.textContent.trim()),
            pictures: imgs.length, overflow: body.scrollWidth - body.clientWidth,
            written: !document.querySelector('#writtenResponse').hidden
          };
        });
        const id = queue[j];
        const key = id[0] + ':' + id[1], rec = review[key];
        assert(!seen.has(key), key); seen.add(key);
        assert(row.ref.includes(id[2]), key + ' wrong displayed ref: ' + row.ref);
        assert.match(row.text, /[a-z]{2}/i, key); assert(row.overflow <= 1, key + ' horizontal overflow');
        const isMC = map[id[0]][id[1]][2] === 'mc';
        assert.equal(row.written, !isMC, key);
        if (isMC) {
          mc++; assert.equal(row.options.length, 4, key);
          assert(row.options.every(Boolean), key + ' blank choice: ' + row.options.join('|'));
        }
        if (rec?.options) assert.deepEqual(row.options, rec.options, key);
        if (rec?.art) {assert.equal(row.pictures, 4, key); art++;}
        for (const [old, replacement] of rec?.edits || []) {
          assert(!row.text.includes(old) && row.text.includes(replacement), key + ' wording: ' + replacement);
        }
        if(rec?.note) assert(row.notes.includes(rec.note),key);
        if (row.shared) shared++;
        if (j < n - 1) await page.locator('#nextQuestion').evaluate(b => b.click());
      }
      await page.locator('#backToList').evaluate(b => b.click());
    }
    assert.equal(seen.size, 904);assert.equal(mc,599);assert.equal(shared,29);assert.deepEqual(errors, []);
    for(const [id,answer] of Object.entries({'9:7':'A','9:8':'B','9:9':'B','13:4':'B','15–17:14':'D','51–53:13':'C'})){
      await page.goto(process.env.PRACTICE_URL+'?question='+encodeURIComponent(id));
      const choice=page.locator('#choiceGrid label').nth('ABCD'.indexOf(answer));
      await choice.tap();await page.locator('#check').tap();
      await page.getByText('Correct. The answer is '+answer+'.',{exact:true}).waitFor();
    }
    console.log({ entries: seen.size, multipleChoice: mc, sharedContexts: shared, illustratedChoiceSets: art });
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
