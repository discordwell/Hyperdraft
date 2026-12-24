// m.mjs scene ms step size [name] : a laid moment. step>0: in virtual time (vt.mjs) a picture every `step` ms; LIVE=1: as it runs, with every sound (film.mjs)
import { open as open_, SIZES } from '~/tools/browse.mjs';
SIZES.small = { width: 360, height: 640 }; SIZES.side = { width: 844, height: 390 }; SIZES.tall = { width: 390, height: 664 };
const open = async ({ size, delay }) => { const as = { ...SIZES.phone }, of = SIZES[size]; if (/^(small|side|tall)$/.test(size)) Object.assign(SIZES.phone, of); const got = await open_({ size: /^(small|side|tall)$/.test(size) ? 'phone' : size, delay }); return got; };
import { film as real, listenIn } from '~/tools/film.mjs';
import { film } from './vt.mjs';
import { SCENES } from './sc12.mjs';
const [scene, ms = '1600', step = '50', size = 'desk', name = `${scene}-${size}`] = process.argv.slice(2), at = `http://127.0.0.1:${process.env.PORT ?? 5212}`, live = !!process.env.LIVE;
const s = SCENES[scene], { page, close, problems } = await open({ size, delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n)), root = s.d ? '.mx' : '.ty';
if (live) await listenIn(page); else if (!process.env.REALT) await page.clock.install(); if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' });
const post = (u, b) => fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
const id = await post(s.d ? '/api/layd' : '/api/lay', s.d ? { ...s.d, all: s.all, blocks: s.blocks, decks: s.decks } : { ...s.lay }), g = async (n = 0) => (await fetch(`${at}/api/table/${id}?since=${n}`)).json();
if (typeof id !== 'string') { console.log(JSON.stringify(id)); process.exit(1); }
await page.addInitScript((pace) => { try { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'); if (pace) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)); } catch { /* none */ } }, process.env.PACE);
await page.goto(`${at}/play/${id}`); await page.waitForSelector(root, { timeout: 90000 }); await wait(+(process.env.SETTLE ?? 3500)); await page.keyboard.press('Escape'); await wait(800);
const box = async (sel, last) => { const e = last ? page.locator(sel).last() : page.locator(sel).first(); return e.boundingBox({ timeout: 4000 }); };
const spot = async (t, own) => (t.startsWith('fig:') ? box(`.ty-fig[aria-label^="${t.slice(4)}"]`) : t.startsWith('place:') ? box(`[data-place="${t.slice(6)}"]`) : t === 'first' ? box('.mx-lanes .mx-unit, .ty-banner') : box(`.t-thing[aria-label^="${t}"]:not([data-ghost])`, own));
const act = async ([how, a, b]) => {
  if (how === 'btn') return page.evaluate((r) => { const all = [...document.querySelectorAll('button')], e = all.find((x) => new RegExp(r).test(x.textContent.trim()) || new RegExp(r).test(x.getAttribute('aria-label') ?? '')); e?.click(); return e ? `pressed ${e.textContent}` : all.map((x) => x.textContent.trim()).join('|'); }, a).then((x) => console.log(x));
  if (how === 'sel') { const q = await page.locator(a).first().boundingBox({ timeout: 4000 }).catch(() => null); if (!q) { console.log(a, 'not there'); return; } await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2, { delay: 60 }); return; }
  if (how === 'press') { const h = await page.evaluateHandle((r) => [...document.querySelectorAll('button')].find((x) => new RegExp(r).test(x.textContent.trim())) ?? null, a), e = h.asElement(), q = e && await e.boundingBox(); if (!q) { console.log('no button', a); return; } await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2, { delay: 60 }); console.log('pressed', a); return; }
  if (how === 'touch') { const f = await spot(a, b); await page.mouse.click(f.x + f.width / 2, f.y + f.height / 2, { delay: 60 }); return; }
  if (how === 'wait') return wait(a);
  if (how === 'over') { const q = await page.locator(a).first().boundingBox({ timeout: 4000 }).catch(() => null); if (!q) { console.log(a, 'not there'); return; } await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2, { steps: 4 }); if (size === 'phone') { await page.mouse.down(); } await wait(+(process.env.REST ?? 1400)); console.log(await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return `${e?.className} in ${e?.closest('.t-thing')?.className} ${e?.closest('.t-thing')?.getAttribute('aria-label')} ${x},${y}`; }, [q.x + q.width / 2, q.y + q.height / 2])); console.log(await page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' // '))); return; }
  if (how === 'says') {
    const read = () => page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => { const r = e.getBoundingClientRect(); return e.innerText.replace(/\s+/g, ' ').slice(0, 260) + ` [${[r.x, r.y, r.right, r.bottom].map(Math.round)}]`; }).join(' // ') || 'nothing');
    const cdp = size === 'desk' ? null : await page.context().newCDPSession(page); let k = 0;
    for (const sel of a) {
      const q = await page.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null); if (!q) { console.log(sel, 'not there'); continue; }
      const x = Math.round(q.x + q.width / 2), y = Math.round(q.y + q.height / 2);
      if (cdp) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(900); }
      else { await page.mouse.move(5, 5); await wait(300); await page.mouse.move(x, y, { steps: 4 }); await wait(1100); }
      console.log(sel, `(${x},${y})`, '|', await read()); if (process.env.SAYPIC) await page.screenshot({ path: `./shots/${name}-say${k++}.png` });
      if (cdp) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500); await page.keyboard.press('Escape'); await wait(300); }
    }
    if (!cdp) await page.mouse.move(5, 5); await wait(400); return;
  }
  if (how === 'under') { for (const sel of a) { const q = await page.locator(sel).first().boundingBox({ timeout: 3000 }).catch(() => null); if (!q) { console.log(sel, 'not there'); continue; } console.log(sel, JSON.stringify(q), await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).slice(0, 7).map((e) => `${e.tagName}.${e.getAttribute('class')}[${e.dataset.thing ?? ''}|${getComputedStyle(e).pointerEvents}]`).join(' < '), [q.x + q.width / 2, q.y + q.height / 2])); } return; }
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
else if (process.env.WAY) { // where what is held up and what hangs is, every `step` ms
  if (process.env.DEEP) await page.evaluate(() => { window.__deep = 1 });
  const rows = [], look = () => page.evaluate(() => [['up', '.t-announce-card .t-announce-face'], ['hangs', '.ty-item:not(.t-moving *), .mx-hangs .t-announce-face'], ['goes', '.t-moving > .ty-item, .t-moving > .t-goes-on, .ty-blows > .ty-item']].flatMap(([k, q]) => [...document.querySelectorAll(q)].filter((e) => k !== 'up' || !e.closest('.mx-hangs')).map((e) => { const r = e.getBoundingClientRect(); return `${k} ${(r.x + r.width / 2).toFixed(1)},${(r.y + r.height / 2).toFixed(1)} w${e.offsetWidth ? (r.width).toFixed(0) : 0}${window.__deep ? ` {${e.style.transform} | ${getComputedStyle(e).transform} | ${getComputedStyle(e).translate} | ${e.getAnimations().map((a) => a.constructor.name + ':' + a.playState + ':' + Math.round(a.currentTime) + ':' + JSON.stringify(a.effect.getKeyframes().map((k) => k.transform ?? k.translate))).join(' ')}} ${(() => { let o = ''; for (let q = e.parentElement; q; q = q.parentElement) { const c = getComputedStyle(q); if (c.transform !== 'none' || c.scale !== 'none' || c.translate !== 'none' || c.zoom !== '1') o += ` <${q.className} ${c.transform} ${c.translate} ${c.scale} ${c.zoom}`; } const f = e.querySelector('.ty-face'); return o + ' face ' + (f && getComputedStyle(f).transform) + ' ' + (f && Math.round(f.getBoundingClientRect().width)) + ' ' + getComputedStyle(e).scale + ' ' + getComputedStyle(e).width; })()}` : ''}`; })).join(' | '));
  if (process.env.REALT) { await go(); const t0 = Date.now(); let k = 0; while (Date.now() - t0 < +ms) { const r = await look(), t = Date.now() - t0; if (r) console.log(String(t).padStart(5), r); await wait(+step); } } else await film(page, { ms: +ms, step: +step, name, act: go, nopic: !process.env.PIC, each: async () => rows.push(await look()) });
  console.log('WAY', await page.evaluate(() => window.__way));
  rows.forEach((r, i) => r && console.log(String(i * +step).padStart(5), r));
} else await film(page, { ms: +ms, step: +step, name, act: go });
const d = await g(steps + 1); if (process.env.DUMP) console.log(d.steps.map((x) => JSON.stringify([x.n, x.by, x.kind, x.source, x.targets, x.board.stack])).join('\n')); console.log(d.ask, d.steps.map((x) => `${x.n} ${x.by} ${x.kind} ${x.label} ${x.beats.map((b) => b.kind)}`).join(' / '));
console.log(JSON.stringify(await problems())); await close();
