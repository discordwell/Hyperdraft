// again.mjs <size> <name> [seed] : a match opened, given up, and "Again" pressed: filmed from the press, and the first hand kept
import { open } from '~/tools/browse.mjs'; import { film, listenIn } from '~/tools/film.mjs';
const [size, name, seed = '4'] = process.argv.slice(2), at = 'http://127.0.0.1:5193', wait = (n) => new Promise((ok) => setTimeout(ok, n));
const { page, close, problems } = await open({ size, delay: 30 }); await listenIn(page); await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'));
const post = async (u, b) => (await fetch(at + u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
const made = await post('/api/table', { game: 'mtg', you: 'mono_red_netdeck', foe: 'golgari_midrange_netdeck', level: 'regular', seed: +seed }), id = made.id ?? made.match ?? made;
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.ty .t-hand-card'); await wait(4500);
const n = (await (await fetch(`${at}/api/table/${id}?since=0`)).json()).last; const gone = await post(`/api/table/${id}/concede`, { n, at: n, step: n }); if (gone.detail) console.log(JSON.stringify(gone).slice(0, 300));
await page.reload(); await page.waitForSelector('text=/^Again/', { timeout: 20000 }).catch(() => console.log('no Again')); await wait(3500);
const reel = await film(page, `./shots/${name}`, { width: size === 'phone' ? 390 : 1152 }); await wait(300); reel.mark('again');
await page.evaluate(() => [...document.querySelectorAll('button, a')].find((b) => /^Again/.test(b.textContent.trim()))?.click()); await wait(4500); reel.mark('keep');
await page.evaluate(() => [...document.querySelectorAll('.mx-asked .t-button')].find((b) => /^Keep/.test(b.textContent.trim()))?.click()); await wait(3500);
console.log(JSON.stringify(await reel.end()), JSON.stringify(await problems())); await close();
