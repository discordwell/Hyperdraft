const out = [];
S.fake = S.fake ?? {};
const raw = async (p, path, body) => p.evaluate(async ([u, b]) => (await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body]);
for (const [n, W] of [['desk', D], ['phone', P]]) {
  const p = W.page;
  await p.goto(B + '/draft/hearthstone'); await wait(600);
  await p.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone', 'cats'])); localStorage.setItem('hyperdraft:table:pace', '"slow"') });
  let page = await raw(p, '/api/table', { game: 'hearthstone', level: 'regular', seed: 7 });
  // play on until there are units on both sides
  for (let i = 0; i < 160; i++) {
    page = await raw(p, `/api/table/${page.id}?since=-1&wait=5`);
    if (page.turn !== 'you' || page.over) { if (page.over) break; continue }
    const b = page.steps[page.steps.length - 1].board;
    if (b.turn >= 5 && (b.foe.minions?.length ?? 0) >= 1 && (b.you.minions?.length ?? 0) >= 1) break;
    const rank = (x) => (/toss/.test(x.kind) ? 3 : /end/.test(x.kind) ? 2 : /attack/.test(x.kind) ? 1.5 : 1); const m = page.moves.filter((x) => !x.why_not).sort((a, c) => rank(a) - rank(c))[0];
    await raw(p, `/api/table/${page.id}/move`, { move: m.id, at: page.last });
  }
  const last = page.steps[page.steps.length - 1];
  const b = JSON.parse(JSON.stringify(last.board));
  const hand = b.you.hand; let i = 0; const any = Object.keys(b.cards);
  while (hand.length < 10) { const id = 'x' + i; b.cards[id] = b.cards[hand[i % hand.length] ?? any[i]]; hand.push(id); i++ }
  const base = { ...page, id: 'scene', steps: [{ ...last, n: 0, by: null, kind: 'deal', board: b, undoes: null, beats: [] }], last: 0, turn: 'you', undo: { can: false, why: 'Nothing to undo' }, over: null };
  S.fake[n] = base;
  await p.unroute('**/api/table/scene**').catch(() => {});
  await p.route('**/api/table/scene**', async (r) => {
    const u = new URL(r.request().url()); const f = S.answer?.(u, r.request()) ?? S.fake[n]; if (S.answer && f.steps && !f.steps.length) await wait(9000);
    return f.status ? r.fulfill({ status: f.status, contentType: 'application/json', body: JSON.stringify({ detail: f.detail }) }) : r.fulfill({ contentType: 'application/json', body: JSON.stringify(f) });
  });
  await p.goto(B + '/play/scene'); await wait(1800); await W.shot(n + '-ten');
  out.push(n, await W.problems(), { you: b.you.minions, foe: b.foe.minions, turn: b.turn });
}
return out;
