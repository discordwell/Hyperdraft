import { open } from '~/tools/browse.mjs';
const P = process.argv[2], S = `http://127.0.0.1:${P}`;
const r = await (await fetch(`${S}/api/table`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'mtg', level: 'regular', seed: 7 }) })).json();
const { page, shot, close } = await open({ size: 'desk', delay: 60, dir: process.argv[3] ?? './shots' });
await page.goto(S + '/draft/mtg'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg']))); await page.goto(S + '/play/' + r.id); await page.waitForSelector('.t-play', { timeout: 20000 }); await page.waitForTimeout(5000); await shot('before'); console.log(await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.className + '|' + b.textContent.slice(0, 24) + '|' + (b.dataset.move ?? '')).join('; ')));

const all = await page.evaluate(() => [...document.querySelectorAll('[data-move], .t-end, button')].filter((e) => /keep|new hand/i.test(e.textContent + (e.dataset.move ?? ''))).map((e) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { tag: e.tagName, cls: String(e.className).slice(0, 60), move: e.dataset.move, text: e.textContent.slice(0, 30), at: [b.x, b.y, b.width, b.height].map(Math.round), top: t && (t === e || e.contains(t)) ? 'itself' : t && String(t.className?.baseVal ?? t.className).slice(0, 80), aria: e.getAttribute('aria-disabled') }; }));
console.log(JSON.stringify(all, null, 1));
const now = async () => (await (await fetch(`${S}/api/table/${r.id}`)).json());
const k = all.find((x) => /keep/i.test(x.text) && x.at[2] > 0); const before = (await now()).last;
if (k) { await page.mouse.move(k.at[0] + k.at[2] / 2, k.at[1] + k.at[3] / 2); await page.waitForTimeout(250); await page.mouse.down(); await page.mouse.up(); for (let i = 0; i < 12; i++) { await page.waitForTimeout(250); const n = await now(); console.log(i, n.last, n.turn, before); if (n.last !== before) break; } await shot('after'); }
await close();
