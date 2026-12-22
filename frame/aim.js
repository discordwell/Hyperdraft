const out = [];
const mk = (id, o) => ({ id, label: id, kind: 'play', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...o });
for (const [n, W] of [['desk', D]]) {
  const p = W.page, base = S.fake[n], b = structuredClone(base.steps[0].board), foe = b.foe.minions[0];
  for (const k of ['m1', 'm2', 'm3']) b.cards[k] = { ...b.cards[foe], name: 'Mine ' + k };
  b.you.minions = ['m1', 'm2', 'm3'];
  const c = b.you.hand.find((x) => b.cards[x].kind === 'minion') ?? b.you.hand[0];
  const moves = [...b.you.minions, ...b.foe.minions].map((t) => mk('p' + t, { source: c, placement: 'table', targets: [t] }));
  const at = { ...base, steps: [{ ...base.steps[0], board: b }] };
  const after = (t) => { const a = structuredClone(b); a.you.hand = a.you.hand.filter((x) => x !== c); a.you.minions = ['m1', 'm2', 'm3', c]; a.cards[t].health = (a.cards[t].health ?? 1) + 5; a.cards[t].attack += 3; return a };
  let asked = [];
  S.answer = (u, post) => { if (u.pathname.endsWith('/preview')) { const m = JSON.parse(post.postData()).move; asked.push(m); return { ok: true, sure: true, board: after(m.slice(1)) } } return { ...at, moves, turn: 'you', ask: 'main' } };
  await p.goto(B + '/play/scene'); await wait(2500);
  const box = async (sel) => p.locator(sel).first().boundingBox();
  const h = await box(`[data-hand] [data-thing="${c}"]`); await p.mouse.move(h.x + 20, h.y + 30); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(h.x + 20 + (860 - h.x) * i / 8, h.y + (560 - h.y) * i / 8); await wait(15) }
  await wait(300); await W.shot('aim-1-over'); await p.mouse.up(); await wait(500); await W.shot('aim-2-put');
  const xs = async () => Promise.all(['m1', 'm2', 'm3'].map(async (k) => Math.round((await box(`[data-thing="${k}"]:not([data-ghost])`)).x)));
  const was = await xs(); const r = await box('[data-thing="m2"]');
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 6 }); await wait(500); await W.shot('aim-3-on');
  out.push({ was, is: await xs(), aimed: await p.evaluate(() => [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.className)) });
  await p.mouse.move(60, 500, { steps: 4 }); await p.mouse.down(); await p.mouse.up(); await wait(200); await W.shot('aim-4-beside');
  out.push({ held: await p.evaluate(() => !!document.querySelector('[data-held]')), said: await p.evaluate(() => document.querySelector('.t-note')?.textContent), asked: asked.length }, await W.problems());
}
S.answer = null; return out;
