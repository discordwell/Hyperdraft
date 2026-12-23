// heavy.mjs port scene [ms] [size] : a laid moment, not filmed but traced: each fifth of a second, how many pictures and what one cost. CSS= adds a style. OFF=sel|rule,... 
import { open } from '~/tools/browse.mjs';
import { SCENES } from './scenes.mjs';
const [port, scene, ms = '2600', size = 'desk'] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, phone = size === 'phone', B = +(process.env.B || 200);
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const post = async (u, b) => (await fetch(`${at}${u}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
const id = await post(s.d ? '/api/layd' : '/api/lay', s.d ?? s.lay);
await page.goto(`${at}/play/${id}`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg', 'draft']))); await page.reload(); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(4000);
if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
const press = (re) => page.evaluate((r) => { const b = [...document.querySelectorAll('button')].find((b) => new RegExp(r).test(b.textContent.trim()) || new RegExp(r).test(b.getAttribute('aria-label') ?? '')); b?.click(); return b ? 'pressed ' + b.textContent : 'NOT THERE'; }, re).then((x) => console.log(x));
for (const p of s.pre ?? []) { await press(p); await wait(1800); }
let act;
if (s.move && !s.move.startsWith('^')) {
  const [name, x, y] = s.move.split('@'), box = await page.locator('.t-hand-card', s.nth !== undefined ? {} : { hasText: name }).nth(s.nth ?? 0).boundingBox();
  const [a, b] = [box.x + box.width / 2, box.y + box.height * 0.3], to = [phone ? (s.phone?.[0] ?? 200) : +x || 900, phone ? (s.phone?.[1] ?? 430) : +y || 560];
  await page.mouse.move(a, b); await wait(400); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(...to, { steps: 14 }); await wait(900); act = () => page.mouse.up();
} else act = () => press(s.move ?? '^Attack|^All attack');
await page.evaluate(() => { const t = window.__t = []; const f = (n) => { t.push(n); requestAnimationFrame(f); }; requestAnimationFrame(f); });
await act(); const t0 = await page.evaluate(() => performance.now()); await wait(+ms);
const d = await page.evaluate((from) => { const t = window.__t.filter((x) => x >= from), d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b); return { n: t.length, half: d[Math.floor(d.length / 2)], p95: d[Math.floor(d.length * .95)], worst: d.at(-1), late: d.filter((x) => x > 50).length }; }, t0);
console.log(`${port} ${scene} ${size}: ${(d.n / ms * 1000).toFixed(0)} a second, half within ${d.half.toFixed(0)} ms, 95% within ${d.p95.toFixed(0)}, worst ${d.worst.toFixed(0)}, over 50 ms ${d.late} times`); await close();
