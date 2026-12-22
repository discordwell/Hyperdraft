const out = []; const p = D.page;
const raw = async (path, body) => p.evaluate(async ([u, b]) => (await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body]);
const picked = () => p.evaluate(() => [...document.querySelectorAll('[role=radio][aria-checked=true]')].map((e) => e.getAttribute('aria-label') ?? e.textContent));
await p.goto(B + '/draft/hearthstone'); await p.waitForSelector('.t-start'); out.push(['new', await picked()]);
await p.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone', 'cats'])));
const page = await raw('/api/table', { game: 'hearthstone', level: 'hard', deck: 'Mage', foe_deck: 'Priest', seed: 3 });
await p.goto(B + '/play/' + page.id); await p.waitForSelector('.t-play'); await wait(1500);
out.push(['undo before anything', await p.locator('.t-undo').first().textContent()]); await D.shot('door-mull');
await p.locator('[aria-label="Menu"]').click(); await p.locator('text=Give up').click(); await p.locator('text=Yes, give up').click(); await p.locator('text=Other decks').click({ timeout: 8000 }); await p.waitForSelector('.t-start'); await wait(300);
out.push(['after', await picked()]); await D.shot('door-after');
// reduced motion: a whole foe turn, no errors, and a match left standing is offered on the shelf and at the door
await p.emulateMedia({ reducedMotion: 'reduce' });
const two = await raw('/api/table', { game: 'hearthstone', level: 'hard', seed: 4 }); await p.goto(B + '/play/' + two.id); await p.waitForSelector('.t-play'); await wait(1200);
for (let i = 0; i < 6; i++) { const s = await raw(`/api/table/${two.id}?since=999999`); if (s.turn !== 'you') { await wait(1500); continue } const b = p.locator('.t-controls .t-end:not([data-quiet])'); if (await b.count()) await b.click(); await wait(2500) }
out.push(['reduced', await D.problems(), (await raw(`/api/table/${two.id}?since=999999`)).last]); await D.shot('door-reduced');
await p.emulateMedia({ reducedMotion: 'no-preference' });
await p.goto(B + '/draft'); await wait(1500); await D.shot('door-shelf'); out.push(['shelf', await p.evaluate(() => [...document.querySelectorAll('a[href^="/play/"]')].map((a) => a.textContent.trim().slice(0, 80)))]);
await p.goto(B + '/draft/hearthstone'); await wait(1000); out.push(['door', await p.evaluate(() => [...document.querySelectorAll('a[href^="/play/"]')].map((a) => a.textContent.trim().slice(0, 80)))]);
out.push(await D.problems()); return out;
