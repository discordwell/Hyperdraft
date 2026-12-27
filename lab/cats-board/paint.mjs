// how long after a match opens every cat on the screen has its fur, cold and by way of the door. far node paint.mjs 8201 desk [door seconds]
import { open } from '~/tools/browse.mjs';
const [, , port, size = 'desk', door = '0'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const { page, problems, close } = await open({ size, delay: 0 });
const m = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'cats', deck: 'Couch Empire', foe_deck: 'Shadow Cats', level: 'regular', seed: 5 }) })).json();
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); } catch {} });
let t0;
if (Number(door)) { await page.goto(`${base}/draft/cats`); await page.waitForSelector('.t-door button'); await wait(Number(door) * 1000); const bs = page.locator('.t-door button', { hasText: /^(Play|Start)/ }).first(); console.log('press', await bs.innerText()); t0 = Date.now(); await bs.click(); }
else await page.goto(`${base}/play/${m.id}`);
t0 ??= Date.now(); let said = '';
await page.waitForSelector('.cats-thing');
console.log('board', Date.now() - t0);
for (let k = 0; k < 200; k++) {
  const s = await page.evaluate(() => { const c = [...document.querySelectorAll('.cats-whole')]; return `${c.filter((e) => 'ready' in e.dataset).length}/${c.length}`; });
  if (s !== said) console.log(Date.now() - t0, s); said = s; const [a, b] = s.split('/'); if (a === b && Number(b) > 4) break; await wait(60);
}
console.log((await problems()).join('\n')); await close();
