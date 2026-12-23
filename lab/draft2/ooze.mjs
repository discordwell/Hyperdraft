import { open } from '~/tools/browse.mjs';
const size = process.argv[2] ?? 'desk', at = 'http://127.0.0.1:5183', { page, close, problems, shot } = await open({ size, delay: 0, dir: '~/lab/draft2/out/shots' }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const id = await fetch(at + '/api/layd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene: { mine: ['Scavenging Ooze', 'Attended Knight'], theirs: ['Pestermite'], hand: ['Swamp'], their_grave: ['Mulldrifter', 'Flickerwisp'], grave: ['Doom Blade'], colours: 'GB', their_lands: 5 } }) }).then((r) => r.json());
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 60000 }); await wait(3500);
const tap = async (sel) => { const b = await page.locator(sel).first().boundingBox(); if (!b) return console.log('none', sel); const x = b.x + b.width / 2, y = b.y + b.height / 2; if (size === 'phone') await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await wait(700); };
await tap('.t-board [aria-label="Scavenging Ooze"]'); await shot(`ooze-${size}-1`);
await tap('.mx-use'); await shot(`ooze-${size}-2`); if (size === 'phone') { await tap('.mx-use'); await shot(`ooze-${size}-2b`); }
await tap('.mx-buried [aria-label="Mulldrifter"], .mx-buried-card'); await shot(`ooze-${size}-3`); await wait(2500); await shot(`ooze-${size}-4`);
const s = await (await fetch(`${at}/api/table/${id}?since=0`)).json(); console.log(s.steps.map((x) => x.label).join(' / ')); await close();
