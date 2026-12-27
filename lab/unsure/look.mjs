// look.mjs <port> <id> <name> desk|phone <out>: the page of that match, the card dragged from the hand over the table, a picture while it is held, let go, a picture after
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, port, id, name, form, out] = process.argv, desk = form === 'desk', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ args: ['--disable-gpu'] });
const c = await b.newContext({ viewport: desk ? { width: 1728, height: 934 } : { width: 390, height: 844 } });
await c.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft', 'mtg'])) } catch { /* */ } });
const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-hand-card', { timeout: 40000 }); await wait(2500); await p.keyboard.press('Escape'); await wait(400);
const card = p.locator(`.t-hand-card[aria-label="${name}"]`).first(), r = await card.boundingBox();
await p.mouse.move(r.x + r.width / 2, r.y + r.height / 3); await wait(300); await p.mouse.down();
for (let i = 1; i <= 12; i++) { await p.mouse.move(r.x + r.width / 2 + i * 6, r.y + r.height / 3 - i * (desk ? 32 : 26)); await wait(25); }
await wait(1500); await p.screenshot({ path: `${out}-held.jpg`, type: 'jpeg', quality: 86 });
await p.mouse.up(); await wait(5000); await p.screenshot({ path: `${out}-after.jpg`, type: 'jpeg', quality: 86 });
console.log(form, name, 'in hand after:', await card.count(), 'errors:', JSON.stringify(errs)); await b.close();
