// look.mjs <port> <out> <desk|phone> game "question" …   what the page shows for a question
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, port, out, form, game, ...qs] = process.argv, phone = form === 'phone', b = await chromium.launch({ args: ['--disable-gpu'] });
const p = await (await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone })).newPage();
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
await p.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); await p.waitForSelector('.wk-q', { timeout: 60000 }); await p.waitForTimeout(800);
for (const [i, q] of qs.entries()) { await p.fill('.wk-q', q); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${game}-${form}-${i}.jpg`, type: 'jpeg', quality: 85 });
  console.log(q, '=>', await p.evaluate(() => { const s = document.querySelector('.wk-shown'); return (s?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 260); })); }
await b.close();
