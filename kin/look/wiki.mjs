import { createRequire } from 'node:module';
const { chromium } = createRequire('~/tools/browse.mjs')('playwright');
const b = await chromium.launch();
const out = '~/wt/kin/shots';
for (const [name, w, h] of [['desk', 1728, 934], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto('http://127.0.0.1:8291/draft/kindling/wiki'); await p.waitForSelector('.wiki-card', { timeout: 60000 });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/w-${name}-1.jpg`, type: 'jpeg', quality: 80 });
  for (const [i, a] of [[2, 'manual-candles'], [3, 'cards-dragonets'], [4, 'cards-charms'], [5, 'wiki-decks']]) {
    await p.evaluate((x) => document.getElementById(x)?.scrollIntoView(), a); await p.waitForTimeout(1500);
    if (i === 3 && name === 'desk') { await p.hover('.wiki-card .wiki-term a'); await p.waitForTimeout(500); }
    await p.screenshot({ path: `${out}/w-${name}-${i}.jpg`, type: 'jpeg', quality: 80 });
  }
  console.log(name, 'wide by', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errs.slice(0, 5));
  const cards = await p.evaluate(() => [...document.querySelectorAll('.wiki-card')].map((c) => c.id));
  console.log(cards.length, cards[0]);
}
await b.close();
