// m.mjs scene ms step size [name] : a laid moment. step>0: in virtual time (vt.mjs) a picture every `step` ms; LIVE=1: as it runs, with every sound (film.mjs)
import { open } from '~/tools/browse.mjs';
import { film as real, listenIn } from '~/tools/film.mjs';
import { film } from './vt.mjs';
import { SCENES } from './sc8.mjs';
const [scene, ms = '1600', step = '50', size = 'desk', name = `${scene}-${size}`] = process.argv.slice(2), at = `http://127.0.0.1:${process.env.PORT ?? 5193}`, live = !!process.env.LIVE;
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n)), root = s.d ? '.mx' : '.ty';
if (live) await listenIn(page); else await page.clock.install(); if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' });
const post = (u, b) => fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
const id = await post(s.d ? '/api/layd' : '/api/lay', s.d ? { ...s.d, all: s.all, blocks: s.blocks, decks: s.decks } : { ...s.lay }), g = async (n = 0) => (await fetch(`${at}/api/table/${id}?since=${n}`)).json();
if (typeof id !== 'string') { console.log(JSON.stringify(id)); process.exit(1); }
await page.addInitScript((pace) => { try { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'); if (pace) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)); } catch { /* none */ } }, process.env.PACE);
await page.goto(`${at}/play/${id}`); await page.waitForSelector(root, { timeout: 90000 }); await wait(+(process.env.SETTLE ?? 3500)); await page.keyboard.press('Escape'); await wait(800);
const box = async (sel, last) => { const e = last ? page.locator(sel).last() : page.locator(sel).first(); return e.boundingBox({ timeout: 4000 }); };
const spot = async (t, own) => (t.startsWith('fig:') ? box(`.ty-fig[aria-label^="${t.slice(4)}"]`) : t.startsWith('place:') ? box(`[data-place="${t.slice(6)}"]`) : t === 'first' ? box('.mx-lanes .mx-unit, .ty-banner') : box(`.t-thing[aria-label^="${t}"]:not([data-ghost])`, own));
const act = async ([how, a, b]) => {
  if (how === 'btn') return page.evaluate((r) => { const all = [...document.querySelectorAll('button')], e = all.find((x) => new RegExp(r).test(x.textContent.trim()) || new RegExp(r).test(x.getAttribute('aria-label') ?? '')); e?.click(); return e ? `pressed ${e.textContent}` : all.map((x) => x.textContent.trim()).join('|'); }, a).then((x) => console.log(x));
  if (how === 'press') { const h = await page.evaluateHandle((r) => [...document.querySelectorAll('button')].find((x) => new RegExp(r).test(x.textContent.trim())) ?? null, a), e = h.asElement(), q = e && await e.boundingBox(); if (!q) { console.log('no button', a); return; } await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2, { delay: 60 }); console.log('pressed', a); return; }
  if (how === 'touch') { const f = await spot(a, b); await page.mouse.click(f.x + f.width / 2, f.y + f.height / 2, { delay: 60 }); return; }
  if (how === 'wait') return wait(a);
  if (how === 'fig') { const f = await page.locator(`.ty-fig[aria-label^="${a}"]`).nth(b ?? 0).boundingBox({ timeout: 4000 }); await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2, { steps: 5 }); await page.mouse.click(f.x + f.width / 2, f.y + f.height / 2, { delay: 60 }); return; }
  if (how === 'bloom') { const f = await page.locator(`.ty-land[aria-label^="${a}"]`).nth(b ?? 0).boundingBox({ timeout: 4000 }); await page.mouse.click(f.x + f.width / 2, f.y + f.height / 2, { delay: 60 }); return; }
  if (how === 'until') { for (let i = 0; i < 80; i++) { await wait(400); const ask = (await g()).ask; if (ask && ask !== a) await page.evaluate(() => document.querySelector('.ty-buttons .t-end:not([aria-disabled])')?.click()); if (ask === a && !(await page.locator('.t-play[data-watching]').count())) return; } console.log('never', a, (await g()).ask); return; }
  const f = await spot(a, true), hand = f.y > (size === 'desk' ? 640 : 560); let x = f.x + f.width / 2, y = f.y + f.height * (hand ? 0.25 : 0.5);
  await page.mouse.move(x, y); await wait(250); await page.mouse.down(); await page.mouse.move(x, y - 40, { steps: 5 }); await wait(200);
  const t = Array.isArray(b) ? { x: b[0], y: b[1], width: 0, height: 0 } : await spot(b); await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 }); await wait(900);
  if (process.env.HELD) await page.screenshot({ path: `./shots/${name}-held.png` });
};
for (const b of s.before ?? []) { await act(b); if (b[0] === 'drag') await page.mouse.up(); await wait(1300); }
if (process.env.STILL) { await page.screenshot({ path: `./shots/${name}-still.png` }); console.log((await g()).ask, (await g()).moves.map((m) => `${m.kind}:${m.label}`).join(' | ').slice(0, 900)); console.log(JSON.stringify(await problems())); await close(); process.exit(0); }
const steps = (await g()).last;
if (s.film[0] === 'drag') await act(s.film);
const go = () => (s.film[0] === 'drag' ? page.mouse.up() : act(s.film));
if (live) { const reel = await real(page, `./shots/${name}`, { width: size === 'phone' ? 390 : 1152 }); await wait(200); reel.mark(scene); await go(); for (const [when, a] of s.then ?? []) { await wait(when); await act(a); } await wait(+ms); console.log(JSON.stringify(await reel.end())); }
else await film(page, { ms: +ms, step: +step, name, act: go });
const d = await g(steps + 1); if (process.env.DUMP) console.log(d.steps.map((x) => JSON.stringify([x.n, x.by, x.kind, x.source, x.targets, x.board.stack])).join('\n')); console.log(d.ask, d.steps.map((x) => `${x.n} ${x.by} ${x.kind} ${x.label} ${x.beats.map((b) => b.kind)}`).join(' / '));
console.log(JSON.stringify(await problems())); await close();
