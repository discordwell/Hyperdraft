// on a phone: which cat a finger at each point of the hand picks up, and what the sunbeam's cats lie on. far node hits.mjs 8201 seed
import { open } from '~/tools/browse.mjs';
const [, , port, seed = 5] = process.argv, base = `http://127.0.0.1:${port}`;
const { page, shot, problems, close } = await open({ size: 'phone', delay: 40 });
const m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cats', deck: 'Couch Empire', foe_deck: 'Snack Rush', level: 'regular', seed: Number(seed) }) })).json();
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-thing'); await new Promise((r) => setTimeout(r, 4000));
console.log(await page.evaluate(() => {
  const cats = [...document.querySelectorAll('.cats-thing[data-where=hand]')].map((e) => ({ id: e.dataset.thing, name: e.innerText.split('\n').filter((x) => x.length > 2)[0], r: e.getBoundingClientRect() }));
  const out = cats.map((c) => `${c.id} ${c.name} ${Math.round(c.r.left)}..${Math.round(c.r.right)} y ${Math.round(c.r.top)}..${Math.round(c.r.bottom)}`);
  for (const y of [660, 700, 730, 765]) out.push(y + ': ' + Array.from({ length: 26 }, (_, i) => { const e = document.elementFromPoint(i * 15 + 7, y)?.closest('[data-thing]'); const k = cats.findIndex((c) => c.id === e?.dataset.thing); return k < 0 ? '.' : k; }).join(''));
  return out.join('\n');
}));
console.log((await problems()).join('\n')); await close();
