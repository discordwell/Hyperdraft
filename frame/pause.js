S.answer = null; const out = [];
const real = async (W, n, game, moves) => { const p = W.page; await p.goto(B + '/draft/' + game); await wait(500);
  const id = await p.evaluate(async (g) => (await (await fetch('/api/table', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game: g, level: 'regular', seed: 11 }) })).json()).id, game);
  await p.goto(B + '/play/' + id); await wait(2500); return id };
const p = D.page; await real(D, 'desk', 'hearthstone');
for (let t = 0; t < 4; t++) { const end = p.locator('.t-controls .t-end:not([data-quiet])'); await end.waitFor({ timeout: 30000 }).catch(() => {}); if (await end.count()) await end.click(); await wait(1200) }
await p.locator('.t-controls .t-end:not([data-quiet])').waitFor({ timeout: 30000 }).catch(() => {});
await p.locator('[aria-label="What happened"]').click(); await wait(400);
const line = p.locator('.t-log button[data-look]').last(); await line.hover(); await wait(1000); await D.shot('desk-log-read');
out.push(await D.problems());
return out;
