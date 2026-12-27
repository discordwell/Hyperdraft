// hov.mjs <tag> [size] [seed] [nth] : the pointer on a card of the first hand, then straight down onto the answer below it
import { open } from '~/tools/browse.mjs';
const [tag, size = 'desk', seed = '4', nth = '3', bottom] = process.argv.slice(2), at = 'http://127.0.0.1:5193', wait = (n) => new Promise((ok) => setTimeout(ok, n));
const { page, close } = await open({ size, delay: 0 }); await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'));
const made = await (await fetch(at + '/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: 'mtg', you: 'mono_red_netdeck', foe: 'golgari_midrange_netdeck', level: 'regular', seed: +seed }) })).json();
await page.goto(`${at}/play/${made.id ?? made.match ?? made}`); await page.waitForSelector('.ty .t-hand-card'); await wait(4000);
if (bottom) { const press = (t) => page.evaluate((t) => [...document.querySelectorAll('.mx-asked .t-button')].find((x) => x.textContent.startsWith(t))?.click(), t); await press('New hand'); await wait(3000); await press('Keep'); await wait(3000); }
const q = await page.locator('.t-hand-card').nth(+nth).boundingBox(); await page.mouse.move(q.x + q.width / 2, q.y + 90, { steps: 6 }); await wait(900); await page.screenshot({ path: `shots/${tag}-1.png` });
const what = () => page.evaluate(() => { const r = document.querySelector('.t-read')?.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom].map(Math.round).join(' '); }); console.log('reads at', await what());
let b = null; for (const s of ['.mx-asked .t-main', '.ty-buttons .t-end']) { const l = page.locator(s); if (!b && (await l.count())) b = await l.first().boundingBox(); } console.log('button', JSON.stringify(b));
await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 14 }); await wait(500);
console.log('under the pointer on the button:', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return `${e?.tagName}.${e?.className} in button: ${!!e?.closest('button')}`; }, [b.x + b.width / 2, b.y + b.height / 2]), await what()); await page.screenshot({ path: `shots/${tag}-2.png` });
await close();
