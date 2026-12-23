// go.mjs port scene [ms=2600] [size] : a laid moment. LIVE=1 (default) as it runs with every sound (film.mjs, lay out with sheet.py); STEP=40 in virtual time, a picture every so many ms.
import { open } from '~/tools/browse.mjs';
import { film as real, listenIn } from '~/tools/film.mjs';
import { film as slow } from './vt.mjs';
import { SCENES } from './scenes.mjs';
const [port, scene, ms = '2600', size = 'desk'] = process.argv.slice(2), at = `http://127.0.0.1:${port}`, step = +(process.env.STEP || 0), phone = size === 'phone';
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 60 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' });
await listenIn(page); if (step) await page.clock.install();
const post = async (u, b) => (await fetch(`${at}${u}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
const id = await post(s.d ? '/api/layd' : '/api/lay', s.d ?? s.lay), g = async (q = '?since=0') => (await fetch(`${at}/api/table/${id}${q}`)).json();
let d = await g(); console.log(id, d.turn, d.moves?.map((m) => `${m.kind}:${m.label}`).join(' | ').slice(0, 700));
await page.goto(`${at}/play/${id}`); await page.evaluate((s) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg', 'draft'])); if (s) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(s)) }, process.env.PACE); await page.reload(); await page.waitForSelector('.ty, .mx', { timeout: 60000 }); await wait(4000);
const press = (re) => page.evaluate((r) => { const b = [...document.querySelectorAll('button')].find((b) => new RegExp(r).test(b.textContent.trim()) || new RegExp(r).test(b.getAttribute('aria-label') ?? '')); if (!b) return 'NOT THERE: ' + [...document.querySelectorAll('button')].map((b) => b.textContent.trim()).join('|'); b.click(); return 'pressed ' + b.textContent; }, re).then((x) => console.log(x));
const from = (await g()).last;
// what comes before the moment
for (const p of s.pre ?? []) { await press(p); await wait(1800); }
let act;
if (s.move && !s.move.startsWith('^')) {
  const [name, x, y] = s.move.split('@'), box = await page.locator('.t-hand-card', s.nth !== undefined ? {} : { hasText: name }).nth(s.nth ?? 0).boundingBox(), k = phone ? 390 / 1728 : 1;
  const [a, b] = [box.x + box.width / 2, box.y + box.height * 0.3], to = [phone ? (s.phone?.[0] ?? 200) : +x || 900, phone ? (s.phone?.[1] ?? 430) : +y || 560];
  await page.mouse.move(a, b); await wait(400); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(...to, { steps: 14 }); await wait(900);
  act = () => page.mouse.up();
} else act = () => press(s.move ?? '^Attack|^All attack');
const out = `./shots/${scene}${phone ? '-phone' : ''}`;
if (step) { const { mkdirSync, rmSync } = await import('node:fs'); await slow(page, { name: `${scene}${phone ? '-phone' : ''}`, ms: +ms, step, act }); }
else { const reel = await real(page, out, { width: phone ? 390 : 1152 }); await wait(200); reel.mark(`you: ${s.move ?? 'attack'}`); await act(); for (const [when, what] of s.then ?? []) { await wait(when); reel.mark(`you: ${what}`); await press(what); } await wait(+ms); console.log(JSON.stringify(await reel.end())); }
d = await g(`?since=${from}`); console.log(d.steps.filter((x) => x.kind !== 'still').map((x) => `${x.n} ${x.kind} ${x.label} ${x.beats.map((b) => b.kind + JSON.stringify(b.blows ?? ''))}`).join('\n'));
console.log(JSON.stringify(await problems())); await close();
