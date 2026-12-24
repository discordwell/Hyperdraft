// look.mjs <desk|phone> <scene> <step>... : a laid match of the draft or of Magic, done to with the mouse or a finger, and its pictures.
// steps: btn <regex> | until <ask> | drag <name> > <target> | aim <name> > <target> | let | tap <name> | over <name> | on <css> | clickon <css> | wait <ms> | shot <name> | eval <js> | moves <regex> | key <k>
import { chromium } from 'playwright';
import { SCENES } from './scenes.mjs';
const [, , size, name, ...steps] = process.argv, [game, d] = SCENES[name], port = process.env.PORT ?? 5195, at = `http://127.0.0.1:${port}`, wait = (n) => new Promise((r) => setTimeout(r, n)), touch = size === 'phone';
const post = (u, b) => fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
const id = await post(game === 'draft' ? '/api/layd' : '/api/lay', d);
if (typeof id !== 'string') { console.log(JSON.stringify(id)); process.exit(1); }
const state = async () => (await fetch(`${at}/api/table/${id}`)).json();
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), [width, height] = touch ? [390, 844] : [1728, 934];
const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch }), page = await context.newPage(), wrong = [];
page.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 900))); page.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)));
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'); } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx, .ty', { timeout: 90000 }); await wait(2600); await page.keyboard.press('Escape'); await wait(700);
const cdp = await context.newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
const mid = async (t) => {
  const own = t.startsWith('my:'); if (own) t = t.slice(3);
  if (/^\d+,\d+$/.test(t)) return t.split(',').map(Number);
  const sel = t.startsWith('place:') ? `[data-place="${t.slice(6)}"]` : t.startsWith('css:') ? t.slice(4) : `.t-thing[aria-label^="${t.split('#')[0]}"]:not([data-ghost])`, nth = +(t.split('#')[1] ?? 1) - 1;
  const n = await page.locator(sel).count(); if (!n) { console.log('not there:', t); return [5, 5]; }
  const b = await (own ? page.locator(sel).last() : page.locator(sel).nth(nth)).boundingBox(); return [b.x + b.width / 2, b.y + (b.y + b.height > height - 10 ? Math.min(b.height * 0.25, 40) : b.height / 2)];
};
let held = null;
const go = async (from, to) => {
  const [x, y] = await mid(from); held = [x, y];
  if (touch) { await T('touchStart', x, y); await wait(60); await T('touchMove', x, y - 20); await T('touchMove', x, y - 40); } else { await page.mouse.move(x, y, { steps: 3 }); await wait(250); await page.mouse.down(); await page.mouse.move(x, y - 40, { steps: 4 }); }
  await wait(250); const [tx, ty] = await mid(to);
  for (let i = 1; i <= 12; i++) { const X = x + (tx - x) * i / 12, Y = y - 40 + (ty - y + 40) * i / 12; touch ? await T('touchMove', X, Y) : await page.mouse.move(X, Y); await wait(16); }
  held = [tx, ty]; await wait(1000);
};
const press = async (x, y) => { if (touch) { await T('touchStart', x, y); await wait(40); await T('touchEnd'); } else { await page.mouse.move(x, y, { steps: 3 }); await wait(200); await page.mouse.click(x, y); } await wait(900); };
for (const s of steps) {
  const how = s.split(' ')[0], a = s.slice(how.length + 1);
  if (how === 'btn') { const said = await page.evaluate((r) => { const all = [...document.querySelectorAll('button')], e = all.find((x) => new RegExp(r).test(x.textContent.trim())); e?.click(); return e ? `pressed ${e.textContent}` : 'no: ' + all.map((x) => x.textContent.trim()).join('|'); }, a); console.log(said); await wait(1300); }
  if (how === 'until') { let ok = false; for (let i = 0; i < 60 && !ok; i++) { await wait(300); const g = await state(); ok = g.board?.ask?.kind === a || g.ask === a || g.now?.board?.ask?.kind === a; ok = ok && !(await page.locator('.t-play[data-watching]').count()); } if (!ok) console.log('never', a, JSON.stringify(Object.keys(await state()))); await wait(1500); }
  if (how === 'drag') { const [f, t] = a.split(' > '); await go(f, t); touch ? await T('touchEnd') : await page.mouse.up(); await wait(1300); }
  if (how === 'aim') { const [f, t] = a.split(' > '); await go(f, t); }
  if (how === 'to') { const [tx, ty] = await mid(a); touch ? await T('touchMove', tx, ty) : await page.mouse.move(tx, ty, { steps: 6 }); held = [tx, ty]; await wait(800); }
  if (how === 'let') { touch ? await T('touchEnd') : await page.mouse.up(); await wait(1300); }
  if (how === 'tap') await press(...await mid(a));
  if (how === 'over') { const [x, y] = await mid(a); if (touch) { await T('touchStart', x, y); await wait(900); } else { await page.mouse.move(x, y, { steps: 3 }); await wait(1100); } }
  if (how === 'lift' && touch) await T('touchEnd');
  if (how === 'wait') await wait(+a);
  if (how === 'slips') { // every slip that comes within so many ms: where it is, whose, and a picture 300 ms later
    const until = Date.now() + +a.split(' ')[0], name = a.split(' ')[1]; let last = '', n = 0;
    while (Date.now() < until) {
      const it = await page.evaluate(() => { const e = document.querySelector('.mx-says'); if (!e) return null; const r = e.getBoundingClientRect(); return { said: e.textContent, at: [r.left, r.top, r.width, r.height].map(Math.round), over: [...document.querySelectorAll('.mx-unit')].map((u) => [u.getAttribute('aria-label'), Object.values(u.getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round), getComputedStyle(u).zIndex, u.getAnimations().map((x) => x.playState + ' ' + JSON.stringify(x.effect.getKeyframes().map((k) => k.zIndex)))]) }; });
      if (it && it.said !== last) { last = it.said; await wait(300); await page.screenshot({ path: `${process.env.HOME}/lab/dr10/out/${name}${n++}-${size}.png` }); console.log(JSON.stringify(it)); } if (!it) last = ''; await wait(40);
    }
  }
  if (how === 'key') { await page.keyboard.press(a); await wait(500); }
  if (how === 'shot') await page.screenshot({ path: `${process.env.HOME}/lab/dr10/out/${a}-${size}.png` });
  if (how === 'eval') console.log(JSON.stringify(await page.evaluate(a)));
  if (how === 'moves') { const g = await state(); console.log((g.moves ?? g.now?.moves ?? []).filter((m) => new RegExp(a || '.').test(m.label)).map((m) => `${m.kind}: ${m.label}${m.why_not ? ` [${m.why_not}]` : ''}`).join('\n')); }
}
if (wrong.length) console.log('WRONG', wrong.join('\n'));
await browser.close();
