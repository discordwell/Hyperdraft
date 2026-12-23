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
await page.evaluate(() => { window.__w = []; const seen = () => { const l = []; for (const q of ['.t-announce-card', '.t-moving > *', '.t-lands', '.ty-weave', '.ty-off', '.t-turns-now', '.ty-fire']) { const n = document.querySelectorAll(q).length; if (n) l.push(q.replace('.t-moving > *', 'moving') + n); } for (const c of document.querySelectorAll('canvas')) if (c.width * c.height > 300000 && c.offsetParent !== undefined && !c.closest('[hidden]')) l.push(`cv${c.className || c.parentElement.className}`.slice(0, 18)); return l.join(' '); }; const f = () => { const k = seen(); if (k !== window.__was) { window.__was = k; performance.mark('SEE ' + k); } requestAnimationFrame(f); }; f(); });
const cdp = await page.context().newCDPSession(page); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value));
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz,blink.user_timing' });
await page.evaluate(() => performance.mark('ACT')); await act(); for (const [when, what] of s.then ?? []) { await wait(when); await press(what); } await wait(+ms);
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
const t0 = events.find((e) => e.name === 'ACT').ts, rows = {}; let tot = 0, pics = 0;
for (const e of events) if (e.ph === 'X' && e.ts >= t0) { const k = Math.floor((e.ts - t0) / 1000 / B), r = rows[k] ??= {}; r[e.name] = (r[e.name] ?? 0) + (e.tdur ?? e.dur) / 1000; r['#' + e.name] = (r['#' + e.name] ?? 0) + 1; }
const draws = events.filter((e) => e.ph === 'X' && e.ts >= t0 && e.name === 'DirectRenderer::DrawFrame').map((e) => [(e.ts - t0) / 1000, (e.tdur ?? e.dur) / 1000]); for (const w of (process.env.W ?? '').split(',').filter(Boolean)) { const [a, z] = w.split('-').map(Number), d = draws.filter(([t]) => t >= a && t < z).map((x) => x[1]).sort((x, y) => x - y); console.log(`WIN ${w.padEnd(10)} ${String(d.length).padStart(3)} pics  low quarter ${(d[Math.floor(d.length / 4)] ?? 0).toFixed(1).padStart(5)}  half ${(d[Math.floor(d.length / 2)] ?? 0).toFixed(1).padStart(5)} ms`); }
const sees = events.filter((e) => e.name.startsWith('SEE ') && e.ts >= t0);
for (const [k, r] of Object.entries(rows)) { const d = r['#DirectRenderer::DrawFrame'] ?? 0, p = (n) => ((r[n] ?? 0) / (d || 1)).toFixed(1).padStart(5); tot += r['DirectRenderer::DrawFrame'] ?? 0; pics += d;
  console.log(`${String(k * B).padStart(5)} ${String(d).padStart(3)} pics draw ${p('DirectRenderer::DrawFrame')} pass ${p('#DirectRenderer::DrawRenderPass')} quads ${p('#SoftwareRenderer::DoDrawQuad')} raster ${p('RasterTask')} js ${p('FunctionCall')} style ${((r.UpdateLayoutTree ?? 0) + (r.Layout ?? 0)).toFixed(0).padStart(3)} paint ${((r.Paint ?? 0) + (r.PrePaint ?? 0) + (r.Commit ?? 0) + (r.Layerize ?? 0)).toFixed(0).padStart(3)}  ${sees.filter((e) => Math.floor((e.ts - t0) / 1000 / B) === +k).map((e) => e.name.slice(4)).join(' > ').slice(0, 170)}`); }
console.log(`${scene} ${size}: ${pics} pictures, ${(tot / pics).toFixed(1)} ms each`, JSON.stringify(await problems()).slice(0, 200)); await close();
