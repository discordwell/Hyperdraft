// far node page.mjs <desk|phone> <port> <path> <prefix> [scrolls] [screen h]: pictures of any page
import { open } from '~/tools/browse.mjs';
const [, , size, port, path, prefix, n = 1, step = 800, intro] = process.argv;
const { page, shot, problems, close } = await open({ size, delay: 20 });
if (!intro) await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`http://127.0.0.1:${port}${path}`); await page.waitForTimeout(3500);
for (let i = 0; i < Number(n); i++) { await shot(`${prefix}-${i}`); await page.evaluate((y) => { const e = [document.scrollingElement, ...document.querySelectorAll('main, .wiki-pages')].find((x) => x && x.scrollHeight > x.clientHeight + 20); e?.scrollBy(0, y); }, Number(step)); await page.waitForTimeout(1500); }
console.log((await problems()).join('\n')); await close();
