import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...what] = process.argv;
const b = await chromium.launch(); const size = form === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 };
const p = await b.newPage({ viewport: size, hasTouch: form === 'phone', isMobile: form === 'phone' });
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300)));
p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
for (const w of what) { const [game, page, type] = w.split('@'); await p.goto(`http://127.0.0.1:9791/?game=${game}&page=${encodeURIComponent(page)}`); await p.waitForSelector('.wk-root', { timeout: 60000 }).catch((e) => console.log('no root', w)); await p.waitForTimeout(1200); if (type) { await p.click('.wk-q'); await p.keyboard.type(type); await p.waitForTimeout(500); } await p.screenshot({ path: `${out}/${game}-${form}-${page.replace(/\W+/g, '_')}${type ? '-asked' : ''}.png` }); const o = await p.evaluate(() => { const l = document.querySelector('.wk-leaf'); return l && [l.clientWidth, l.scrollWidth, l.clientHeight, l.scrollHeight]; }); console.log(w, JSON.stringify(o)); }
await b.close();
