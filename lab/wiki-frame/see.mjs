// see.mjs <outdir> <desk|phone|flat> <game>@<hash or path>[@typed] …   pictures of the wiki in the real client (PORT, default 9791)
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...what] = process.argv, port = process.env.PORT ?? 9791;
const size = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 }, flat: { width: 844, height: 390 } }[form], touch = form !== 'desk';
const b = await chromium.launch({ args: ['--disable-gpu'] });
const c = await b.newContext({ viewport: size, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), p = await c.newPage();
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300)));
p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
for (const w of what) {
  const [game, page = '', said] = w.split('@'), type = said?.replaceAll('~', ' ');
  await p.goto('about:blank');
  const t0 = Date.now();
  await p.goto(`http://127.0.0.1:${port}/draft/${game}/wiki${page}`);
  await p.waitForSelector('.wk-root', { timeout: 60000 }).catch(() => console.log('no root', w));
  const t1 = Date.now() - t0;
  await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  if (type) { await p.click('.wk-q'); await p.keyboard.type(type, { delay: 20 }); }
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/${game}-${form}-${(page + (type ? '-' + type : '')).replace(/\W+/g, '_') || 'index'}.jpg`, type: 'jpeg', quality: 86 });
  console.log(w, `${t1} ms`, JSON.stringify(await p.evaluate(() => { const l = document.querySelector('.wk-leaf'); return l && { leaf: [l.clientWidth, l.scrollWidth, l.clientHeight, l.scrollHeight], at: location.hash, broken: [...document.images].filter((i) => !i.naturalWidth && i.getBoundingClientRect().top < innerHeight).length }; })));
}
await b.close();
