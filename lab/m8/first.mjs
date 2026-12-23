// first.mjs <tag> [sizes] [seeds] : stills of the first hand, of a new hand, and of the page on which cards go to the bottom
import { open, SIZES } from '~/tools/browse.mjs';
import { execFileSync } from 'node:child_process';
SIZES.small = { width: 360, height: 640 }; SIZES.wide = { width: 1920, height: 1080 }; SIZES.low = { width: 1366, height: 768 };
const [tag, sizes = 'desk,phone', seeds = '4,5', deck = 'mono_red_netdeck'] = process.argv.slice(2), at = 'http://127.0.0.1:5193', wait = (n) => new Promise((ok) => setTimeout(ok, n));
const post = async (u, b) => (await fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
for (const size of sizes.split(',')) {
  const { page, close, problems } = await open({ size, delay: 0, dir: './shots' });
  await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'); } catch { /* none */ } });
  for (const seed of seeds.split(',')) {
    const made = await post('/api/table', { game: 'mtg', you: deck, foe: 'golgari_midrange_netdeck', level: 'regular', seed: +seed }), id = made.id ?? made.match ?? made;
    if (typeof id !== 'string') { console.log(JSON.stringify(made).slice(0, 400)); process.exit(1); }
    await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty .t-hand-card', { timeout: 90000 }); await wait(4000);
    const n = `${tag}-${size}-${seed}`; await page.screenshot({ path: `shots/${n}-a.png` });
    const box = () => page.evaluate(() => { const r = (e) => { const q = e?.getBoundingClientRect(); return q && [q.left, q.top, q.right, q.bottom].map(Math.round).join(' '); }; return { cards: [...document.querySelectorAll('.t-hand-card')].map(r), p: r(document.querySelector('.mx-asked p, .ty-asks')), buttons: [...document.querySelectorAll('.mx-asked .t-button')].map((b) => `${b.textContent.slice(0, 12)} ${r(b)}`), flag: r(document.querySelector('.ty-life[data-who=you]')) }; });
    console.log(n, JSON.stringify(await box()), JSON.stringify(await problems()));
    const press = (t) => page.evaluate((t) => { const b = [...document.querySelectorAll('.mx-asked .t-button')].find((x) => x.textContent.startsWith(t)); b?.click(); return !!b; }, t);
    if (process.env.ONE) continue;
    await press('New hand'); await wait(3500); await press('New hand'); await wait(3500); await page.screenshot({ path: `shots/${n}-b.png` }); console.log(await press('Keep')); await wait(3500);
    await page.screenshot({ path: `shots/${n}-c.png` }); console.log(n, 'bottom', JSON.stringify(await box()), JSON.stringify(await problems()));
    const c = page.locator('.t-hand-card').nth(2), q = await c.boundingBox(); await page.mouse.move(q.x + q.width / 2, q.y + 40); await wait(700); await page.screenshot({ path: `shots/${n}-d.png` });
    if (size === 'phone') await page.touchscreen.tap(q.x + q.width / 2, q.y + 40); else await page.mouse.click(q.x + q.width / 2, q.y + 40);
    await wait(1500); await page.screenshot({ path: `shots/${n}-e.png` });
  }
  await close();
}
