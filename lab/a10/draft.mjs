import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const size = process.argv[2] ?? 'desk', base = 'http://127.0.0.1:8139', phone = size === 'phone';
const b = await chromium.launch(); fs.mkdirSync('shots', { recursive: true });
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } });
const p = await c.newPage(); const errs = [];
p.on('pageerror', (e) => errs.push('page: ' + e.message)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let k = 0;
const shot = (n) => p.screenshot({ path: `shots/dr-${size}-${String(k++).padStart(2, '0')}-${n}.png` });
const press = async (l) => (phone ? l.tap({ timeout: 1500 }) : l.click({ timeout: 1500 }));
await p.goto(base + '/draft', { waitUntil: 'networkidle' }); await shot('shelf');
await p.goto(base + '/draft/draft', { waitUntil: 'networkidle' }); await shot('door');

const start = p.locator('.t-door-top button, .t-door-top a').first(); await press(start); await wait(1500); await shot('first');
for (let i = 0; i < 4; i++) { const nx = p.getByRole('button', { name: /^(Next|Play|Start|Begin|Got it|Open the packs?|Draft)$/ }).last(); if (!(await p.locator('[role=dialog], .t-sheet').count())) break; await press(nx).catch(() => {}); await wait(500); await shot('intro' + i) }
if (await p.locator('[role=dialog], .t-sheet').count()) await p.keyboard.press('Escape');
const main = () => p.locator('.dr-pass, .t-main').first();
let picks = 0;
for (let i = 0; i < 80 && p.url().includes('/run/'); i++) {
  if (await p.locator('.dr-build').count()) break;
  const cards = p.locator('[data-pack-card]'); const n = await cards.count();
  if (n) { // take the first two that are not taken yet
    for (let j = 0; j < 2; j++) { const c1 = p.locator('[data-pack-card]').nth(j === 0 ? 0 : 0); if (await c1.count()) { await press(c1).catch((e) => errs.push('tap card: ' + e.message.split('\n')[0])); await wait(350); if (i < 2 || i === 9) await shot(`tap${j}`); if (phone) { const t = p.locator('[data-take], .dr-take').first(); if (await t.count()) await press(t) } } }
  }
  const m = main(); if (await m.count() && await m.isEnabled()) { await press(m).catch((e) => errs.push('main: ' + e.message.split('\n')[0])); picks++ }
  await wait(700); if (i < 3 || i % 7 === 0) await shot('pick' + i);
}
console.log('presses', picks, p.url()); await shot('build');
const go = p.locator('.dr-go .dr-pass'); console.log('build says', await go.allInnerTexts()); if (await go.count()) { await press(go).catch((e) => errs.push('go: ' + e.message.split('\n')[0])); await wait(2500) }
console.log(p.url()); await shot('match'); console.log([...new Set(errs)].slice(0, 12)); await b.close();
