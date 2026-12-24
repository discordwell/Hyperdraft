import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, game] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu'] });
for (const [n, o] of [['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }], ['desk', { viewport: { width: 1728, height: 934 } }]]) {
const page = await (await browser.newContext(o)).newPage();
await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); await page.waitForTimeout(4000);
await page.screenshot({ path: `/tmp/prof/door-${n}.png` });
console.log(n, await page.evaluate(() => { const d = document.querySelector('.t-wiki-door'), out = []; const go = (e, k) => { if (k > 4 || out.length > 14) return; const r = e.getBoundingClientRect(), s = getComputedStyle(e); out.push('  '.repeat(k) + `${e.tagName}.${e.getAttribute('class')} ${[r.x, r.y, r.width, r.height].map(Math.round)} op ${s.opacity} z ${s.zIndex} vis ${s.visibility} ${s.display} bg ${s.backgroundColor}`); [...e.children].forEach((c) => go(c, k + 1)); }; go(d, 0);
 const r = d.getBoundingClientRect(); out.push('on top there: ' + document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2).slice(0, 6).map((e) => e.tagName + '.' + e.getAttribute('class')).join(' | ')); return out.join('\n'); })); }
await browser.close();
