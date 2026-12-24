// pictures of the trial, and which cards have more words than room
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, out, form, ...what] = process.argv;
const b = await chromium.launch({ args: ['--disable-gpu'] }); const size = form === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 };
const p = await b.newPage({ viewport: size, hasTouch: form === 'phone', isMobile: form === 'phone' });
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
for (const w of what) { const [game, page] = w.split('@'); await p.goto(`http://127.0.0.1:9791/?game=${game}&page=${encodeURIComponent(page)}`); try { await p.waitForSelector('.wk-root', { timeout: 25000 }) } catch { console.log('no root', w); continue }
  await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${game}-${form}-${page.replace(/\W+/g, '_')}.jpg`, type: 'jpeg', quality: 88 });
  const r = page === '/cards' ? await p.evaluate(async () => { const l = document.querySelector('.wk-leaf'), bad = new Map(); let n = new Set(), least = 1; for (let y = 0; y < l.scrollHeight; y += 700) { l.scrollTop = y; await new Promise((r) => setTimeout(r, 60)); for (const c of document.querySelectorAll('.gw-card')) { const name = c.querySelector('h5').textContent, h = c.clientHeight, pl = c.querySelector('.gw-plate').offsetHeight; n.add(name); least = Math.min(least, 1 - pl / h); if (pl > h * .84 + 1) bad.set(name, Math.round(pl / h * 100)); } } return { cards: n.size, least: +least.toFixed(2), bad: [...bad].slice(0, 8), over: bad.size, wide: l.scrollWidth - l.clientWidth }; }) : '';
  console.log(game, form, page, JSON.stringify(r)); }
await b.close();
