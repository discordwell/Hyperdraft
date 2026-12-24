// door.mjs <out> <desk|phone> <path…>   pictures of pages with the wiki's button
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...paths] = process.argv, port = process.env.PORT ?? 9790, touch = form !== 'desk', b = await chromium.launch({ args: ['--disable-gpu'] });
const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
for (const path of paths) { await p.goto(`http://127.0.0.1:${port}${path}`); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/door-${form}-${path.replace(/\W+/g, '_')}.jpg`, type: 'jpeg', quality: 86 });
  console.log(path, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[data-opens=wiki], .t-door-wiki')].map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, r.x, r.y, r.width, r.height].map((x) => (typeof x === 'number' ? Math.round(x) : x)); })))); }
await b.close();
