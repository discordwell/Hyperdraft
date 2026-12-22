const p = P.page, out = [];
await p.goto(B + '/draft/hearthstone'); await wait(400);
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["hearthstone"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'hearthstone', level: 'regular', seed: 5 }) })).json()).id });
await p.goto(B + '/play/' + id); await wait(2500);
const keep = p.locator('.t-controls .t-end'); if (await keep.count()) await keep.click(); await wait(6000);
await p.evaluate(() => { window.log = []; for (const t of ['pointerdown', 'pointermove', 'pointerup']) window.addEventListener(t, (e) => log.push([t, Math.round(e.clientX), Math.round(e.clientY), e.target.closest?.('[data-thing]')?.getAttribute('aria-label')]), true) });
const cards = await p.evaluate(() => [...document.querySelectorAll('.t-hand [data-thing]')].map((e) => { const r = e.getBoundingClientRect(); const s = [[0.5, 0.5], [0.3, 0.5], [0.15, 0.4], [0.15, 0.7]].map(([a, b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b, a })).filter((q) => document.elementFromPoint(q.x, q.y)?.closest('[data-thing]') === e); return { name: e.getAttribute('aria-label'), id: e.dataset.thing, s } }));
for (const c of cards) for (const s of c.s.slice(0, 1)) { await p.evaluate(() => { log.length = 0 }); await p.touchscreen.tap(s.x, s.y); await wait(500); out.push([c.name, s.a, Math.round(s.x), await p.evaluate(() => JSON.stringify(log)), await p.evaluate(() => [document.querySelector('.t-inspect-name')?.textContent, document.querySelector('.t-note')?.textContent, document.querySelector('[data-held]')?.getAttribute('aria-label')])]); await p.keyboard.press('Escape'); await wait(400) }
return out;
