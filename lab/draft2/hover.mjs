import { open } from '~/tools/browse.mjs';
const size = process.argv[2] ?? 'desk', at = 'http://127.0.0.1:5183', { page, close, problems, shot } = await open({ size, delay: 0, dir: '~/lab/draft2/out/shots' }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const id = await fetch(at + '/api/layd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene: { mine: ['Attended Knight'], theirs: ['Pestermite', 'Grave Titan'], hand: ['Swamp', 'Doom Blade', 'Blade Splicer', 'Scavenging Ooze', 'Grave Titan', 'Plains', 'Swords to Plowshares'], colours: 'WB', their_lands: 5 } }) }).then((r) => r.json());
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 60000 }); await wait(3500);
const b = await page.locator('.t-hand-card[aria-label="Blade Splicer"], .t-hand-card:has([aria-label="Blade Splicer"])').first().boundingBox();
if (size === 'phone') await page.touchscreen.tap(b.x + 20, b.y + 60); else await page.mouse.move(b.x + 60, b.y + 120, { steps: 4 });
await wait(900); await shot(`hover-${size}-1`);
if (size === 'desk') { await page.mouse.down(); await page.mouse.move(860, 520, { steps: 12 }); await wait(500); await shot(`hover-${size}-2`); }
await close();
