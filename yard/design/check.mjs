import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../packages/client/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('requestfailed', request => errors.push(request.url()));
  page.setDefaultTimeout(3000);
  const click = async (...actions) => {
    for (const action of actions) await page.locator(`[data-action="${action}"]`).click();
  };
  for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768], [390, 844], [320, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto(new URL('index.html', import.meta.url).href);
    for (const game of ['last-train', 'only-skating']) {
      await page.evaluate(() => document.fonts.ready);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${game}-${width}.png` });
      if (game === 'last-train') {
        await click('card:1', 'slot:1', 'end');
        assert.deepEqual(await page.evaluate(() => [heat, foes[0].hp, hp]), [0, 0, 69]);
        await click('slot:1', 'close', 'route', 'start:1', 'route', 'start:2', 'menu');
        await page.locator('a').click();
        await page.waitForURL(/only-skating/);
      } else {
        await click('borrow', 'card:1', 'play', 'card:1', 'play', 'card:1', 'play', 'end', 'card:0', 'play', 'card:3', 'play');
        assert.deepEqual(await page.evaluate(() => [spin, debt, energy, hp]), [0, 0, 1, 65]);
        await click('route', 'start:1', 'route', 'start:2', 'route', 'start:3', 'target:1', 'route', 'start:4', 'route', 'start:5', 'route', 'start:6', 'deck', 'close', 'help', 'close');
      }
    }
    console.log(`${width}×${height} passed`);
  }
  if (process.env.YARD_URL) {
    page.setDefaultTimeout(12000);
    for (const game of ['last-train', 'only-skating']) {
      for (const [width, height] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({ width, height });
        await page.goto(`${process.env.YARD_URL}?game=${game}&motion=lively`);
        await page.waitForSelector('.volume canvas');
        await click('card:1', game === 'last-train' ? 'slot:1' : 'play');
        await page.waitForSelector('.playing', { state: 'detached' });
        for (let act = 0; act < (game === 'last-train' ? 3 : 7); act++) {
          if (act) await click('route', `start:${act}`);
          await click('end');
          await page.waitForSelector('.playing', { state: 'detached' });
          assert.equal(await page.evaluate(() => turn), 2);
          assert.equal(await page.locator('.volume canvas').count(), 1);
        }
        console.log(`${game} ${width} all acts passed`);
      }
      await page.goto(`${process.env.YARD_URL}?game=${game}&motion=off`);
      await page.waitForSelector('.volume canvas');
      await click('end');
      assert.equal(await page.locator('.skip').count(), 0);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
