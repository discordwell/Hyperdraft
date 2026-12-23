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
if (process.env.ACT) { await act(); await wait(+process.env.ACT); }
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'all'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none;background:#fff'; document.body.append(d); d.animate([{ opacity: 0.004 }, { opacity: 0.012 }], { duration: 300, iterations: Infinity, direction: 'alternate' }); const s = document.createElement('style'); s.id = 'why'; document.head.append(s); });
const cdp = await page.context().newCDPSession(page); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value));
const measure = async (css) => { await page.evaluate((x) => { document.querySelector('#why').textContent = x; }, css); await wait(120); events = []; await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'cc,viz' }); await wait(350); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
  const d = events.filter((e) => e.ph === 'X' && e.name === 'DirectRenderer::DrawFrame').map((e) => (e.tdur ?? e.dur) / 1000).sort((x, y) => x - y); return d; };
const LIST = (process.env.LIST ?? '').split(';').filter(Boolean), base = [], got = {}; const q = (d) => { const s = [...d].sort((a, b) => a - b); return s[Math.floor(s.length / 4)] ?? NaN; }, mid = (d) => { const s = [...d].filter((x) => x === x).sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? NaN; };
let last = q(await measure(''));
for (let r = 0; r < +(process.env.R ?? 5); r++) for (const l of LIST) { const x = q(await measure(/[{]/.test(l) ? l : `${l}{display:none!important}`)), next = q(await measure('')); base.push(next); (got[l] ??= []).push(x / ((last + next) / 2)); last = next; }
console.log(`${scene} ${size}: a whole picture ${mid(base).toFixed(1)} ms, at best ${Math.min(...base).toFixed(1)}`); for (const [l, d] of Object.entries(got).sort((a, b) => mid(a[1]) - mid(b[1]))) console.log(`${((mid(d)) * 100).toFixed(0).padStart(5)}% without ${l}   (${d.map((x) => (x * 100).toFixed(0)).join(' ')})`);
await close();
