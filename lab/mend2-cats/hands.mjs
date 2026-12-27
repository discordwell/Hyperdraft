// far node hands.mjs desk|phone <port> <tag> [id...] : the opening hand of every deck: labels, tags, touch strips, and pictures; or the matches named
import { open } from '~/tools/browse.mjs';
const [, , size, port, tag, ...ids] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json();
const { page, shot, problems, close } = await open({ size, delay: 20 });
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
const decks = [['Couch Empire', 'Shadow Cats'], ['Shadow Cats', 'Couch Empire'], ['Snack Rush', 'Shadow Cats'], ['Naptime Tyrants', 'Snack Rush'], ["Greg's Diary", 'Snack Rush'], ['Naptime Denial', 'Snack Rush']];
const worst = {};
for (const [k, one] of (ids.length ? ids : decks).entries()) for (const seed of ids.length ? [0] : [1, 2, 3]) {
  const m = ids.length ? await get(`/api/table/${one}`) : await get('/api/table', { game: 'cats', deck: one[0], foe_deck: one[1], level: 'regular', seed: seed * 31 + k });
  await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-thing'); await wait(seed > 1 ? 1200 : 4000);
  if (seed < 2) await shot(`${tag}-${size}-${ids.length ? one : one[0].replace(/\W/g, '')}`);
  const said = await page.evaluate(() => {
    const out = [], hand = [...document.querySelectorAll('.cats-thing[data-where=hand]:not([data-ghost])')], tools = document.querySelector('.cats-tools').getBoundingClientRect();
    for (const e of hand) {
      const l = e.querySelector('.cats-label'), r = l.getBoundingClientRect(), t = e.querySelector('.cats-act .cats-tag')?.getBoundingClientRect(), box = e.getBoundingClientRect(), name = l.querySelector('b').textContent;
      const wide = [...l.children].filter((c) => getComputedStyle(c).display !== 'none' && !c.classList.contains('cats-patch')).map((c) => { const g = document.createRange(); g.selectNodeContents(c); const q = g.getBoundingClientRect(); return Math.round(Math.max(q.right - r.right, r.left - q.left)); });
      out.push({ name, label: Math.round(r.height), w: Math.round(r.width), out: Math.max(...wide), tag: t ? Math.round(r.top - t.bottom) : null, strip: Math.round(box.width), below: Math.round(r.bottom - (r.right > tools.left && innerWidth < 700 ? tools.top : innerHeight)) });
    }
    return out;
  });
  if (seed < 2) console.log(ids.length ? one : one.join(' v '), 'hand', said.length, 'strip', said[0]?.strip, 'their ears', await page.evaluate(() => document.querySelectorAll('.cats-ears, .cats-thing[data-where=ears]').length));
  for (const s of said) worst[s.name] = s;
}
for (const s of Object.values(worst)) if (s.out > -2 || (s.tag !== null && s.tag < 0) || s.below > 0) console.log('  look:', JSON.stringify(s));
console.log(Object.keys(worst).length, 'cats seen; tallest label', Math.max(...Object.values(worst).map((s) => s.label)), (await problems()).join('\n')); await close();
