import { open } from '~/tools/browse.mjs';
const at = 'http://127.0.0.1:5183', { page, close } = await open({ size: 'phone', delay: 0 }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
await page.emulateMedia({ reducedMotion: 'reduce' }); page.on('pageerror', (e) => console.log('ERR', e.message)); page.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
const id = await fetch(at + '/api/layd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene: { mine: ['Attended Knight', 'Baleful Strix'], theirs: ['Swamp', 'Swamp', 'Swamp'], hand: ['Swamp'], their_hand: ['Doom Blade'], colours: 'WB', their_lands: 5 } }) }).then((r) => r.json());
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["draft"]'); } catch { /* none */ } });
await page.goto(`${at}/play/${id}`); await page.waitForSelector('.mx', { timeout: 60000 }); await wait(2500);
await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /^End turn/.test(b.textContent.trim()))?.click());
await page.waitForSelector('.t-announce-card', { timeout: 9000 });
for (let i = 0; i < 3; i++) { console.log(JSON.stringify(await page.evaluate(() => { const b = document.querySelector('.t-announce-card'), r = b?.getBoundingClientRect(), c = b && getComputedStyle(b); return b && { style: b.getAttribute('style'), r: [r.left, r.top, r.width, r.height].map(Math.round), translate: c.translate, left: c.left, top: c.top, anims: b.getAnimations().map((a) => [a.animationName, a.currentTime, a.playState]), knight: document.querySelector('[aria-label="Attended Knight"]')?.getBoundingClientRect().top }; }))); await wait(400); }
await close();
