// Serve the repository root. Set PRACTICE_URL to the archive reader URL.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}, hasTouch: true});
    const answer = page.locator('#answerView');
    for (const [id, key, clue] of [
      ['10 & 11:5', 'B', 'Y < Z < X'],
      ['10 & 11:10', 'A', 'Z > Y > X'],
      ['6:4', 'A', 'halogens']
    ]) {
      await page.goto(process.env.PRACTICE_URL + '?question=' + encodeURIComponent(id));
      await page.locator('#choiceGrid label').nth('ABCD'.indexOf(key)).tap();
      await page.locator('#check').tap();
      await page.getByText('Correct. The answer is ' + key + '.').waitFor();
      await answer.locator('dl').waitFor();
      assert((await answer.locator('dl').innerText()).toLowerCase().includes(clue.toLowerCase()));
      assert.equal(await answer.locator('.option-review li').count(), 3);
      await page.reload();
      await page.getByText('Correct. The answer is ' + key + '.').waitFor();
      assert.equal(await answer.locator('.lesson-steps dt').count(), 4);
    }
    console.log('PASS: all three corrected explanations, distractors, grading and saved progress.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
