const out = [];
const mk = (id, o) => ({ id, label: id, kind: 'attack', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...o });
for (const [n, W] of [['desk', D], ['phone', P]]) {
  const p = W.page, base = S.fake[n], b = structuredClone(base.steps[0].board), f = b.foe.minions;
  for (const k of ['m1', 'm2', 'm3']) b.cards[k] = { ...b.cards[f[0]], name: 'Mine ' + k };
  b.you.minions = ['m1', 'm2', 'm3']; b.foe.minions = [f[0], 'e2', 'e3']; b.cards.e2 = { ...b.cards[f[0]], name: 'Foe 2', health: 6 }; b.cards.e3 = { ...b.cards[f[0]], name: 'Foe 3', health: 7 };
  const moves = b.foe.minions.map((t) => mk('h' + t, { source: 'm2', targets: [t] }));
  const a = structuredClone(b); a.foe.minions = ['e2', 'e3']; a.foe.graveyard = [...a.foe.graveyard, f[0]]; a.cards[f[0]].health = -3; for (const [k, v] of [['e2', 3], ['e3', 4], ['m2', 1], ['m1', 1], ['m3', 9]]) a.cards[k].health = v; a.foe.life -= 5;
  S.answer = (u) => (u.pathname.endsWith('/preview') ? { ok: true, sure: true, board: a } : { ...base, steps: [{ ...base.steps[0], board: b }], moves, turn: 'you', ask: 'main' });
  await p.goto(B + '/play/scene'); await wait(5000);
  const mid = async (k) => { const r = await p.locator(`[data-thing="${k}"]`).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] };
  if (n === 'desk') {
    const [x, y] = await mid('m2'), [tx, ty] = await mid(f[0]); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + tx) / 2, (y + ty) / 2, { steps: 5 }); await p.mouse.move(tx, ty, { steps: 5 }); await wait(600); await W.shot('tell-aim');
    await p.keyboard.press('Escape'); await p.mouse.up(); await wait(200);
    const pile = async (label) => { const r = await p.locator(`.t-pile[aria-label^="${label}"]`).first().boundingBox(); await p.mouse.move(r.x + r.width / 2 - 30, r.y - 20); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await wait(700) };
    await pile('Your deck'); await W.shot('tell-deck'); await pile('Your graveyard'); await W.shot('tell-grave');
  } else { const [x, y] = await mid('m2'), [tx, ty] = await mid(f[0]); await p.touchscreen.tap(x, y); await wait(300); await p.touchscreen.tap(tx, ty); await wait(600); await W.shot('tell-phone');
    // the other side plays a card
    await p.keyboard.press('Escape'); const c = b.you.hand[2], b2 = structuredClone(b); delete b2.cards[c]; b2.you.hand = b2.you.hand.filter((x) => x !== c); const s0 = { ...base.steps[0], board: b2 };
    S.answer = (u) => (Number(u.searchParams.get('since')) >= 0 ? { ...base, steps: [{ ...s0, n: 1, by: 'foe', kind: 'play', label: 'x', source: c, placement: 'table', board: { ...b, foe: { ...b.foe, minions: [...b.foe.minions, c] } } }], last: 1, moves: [], turn: 'you' } : { ...base, steps: [s0], moves: [], turn: 'foe' });
    await p.goto(B + '/play/scene'); await wait(1600); await W.shot('tell-phone-foe') }
  out.push(await W.problems());
}
S.answer = null; return out;
