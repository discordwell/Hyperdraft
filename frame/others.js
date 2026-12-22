// the other side's cards as the frame holds them up, in the other games
const out = []; const p = D.page;
const raw = async (path, body) => p.evaluate(async ([u, b]) => (await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body]);
await p.goto(B + '/draft/cats'); await p.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone', 'cats', 'pokemon', 'draft'])); localStorage.setItem('hyperdraft:table:pace', '"normal"') });
for (const g of ['cats', 'pokemon', 'draft']) {
  let page = await raw('/api/table', { game: g, level: 'regular', seed: 3 }); if (!page.id) { out.push([g, JSON.stringify(page).slice(0, 200)]); continue }
  const id = page.id; await p.goto(B + '/play/' + id); await p.waitForSelector('.t-play'); await wait(1500); let pics = 0, n = 0, seen = new Set();
  for (let i = 0; i < 220 && pics < 2; i++) {
    const is = await p.evaluate(() => document.querySelector('.t-announce-card')?.dataset.card ?? null);
    if (is && !seen.has(is)) { seen.add(is); await wait(500); await D.shot(`other-${g}-${pics++}`); }
    const now = await raw(`/api/table/${id}?since=999999`); if (now.over) break;
    if (now.turn === 'you' && !(await p.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) {
      const ok = now.moves.filter((x) => !x.why_not); const m = ok.find((x) => /end|pass|done|keep/.test(x.kind)) ?? ok[0];
      await raw(`/api/table/${id}/move`, { move: m.id, at: now.last }); await p.goto('about:blank'); await p.goto(B + '/play/' + id); await p.waitForSelector('.t-play'); n++;
    }
    await wait(150);
  }
  out.push([g, n, pics]);
  if (await p.locator('[aria-label="What happened"]').count()) { await p.locator('[aria-label="What happened"]').first().click(); await wait(400); await D.shot(`other-${g}-log`) }
}
return out;
