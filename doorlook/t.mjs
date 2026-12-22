import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const [port, size, path = '/draft/hearthstone'] = process.argv.slice(2);
const b = await chromium.launch(), c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } });
const p = await c.newPage(); const bytes = []; p.on('response', (r) => r.url().includes('/api/pic') && bytes.push([Date.now() - t0, r.status(), r.url().slice(-60)]));
const t0 = Date.now(); await p.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'commit' });
for (const s of [1, 2, 4, 8, 15]) {
  await p.waitForTimeout(Math.max(0, s * 1000 - (Date.now() - t0)));
  const now = await p.evaluate(() => ({ glass: document.querySelectorAll('.hs-glass').length, ready: document.querySelectorAll('.hs-glass[data-ready]').length, img: [...document.querySelectorAll('.hs-glass img')].filter((i) => i.complete && i.naturalWidth).length, imgs: document.querySelectorAll('.hs-glass img').length }));
  await p.screenshot({ path: `/tmp/doorlook/${size}-${s}.png` }); console.log(s, Date.now() - t0, JSON.stringify(now));
}
console.log(bytes.slice(0, 6).join('\n'), bytes.length, bytes.at(-1)?.join()); await b.close();
