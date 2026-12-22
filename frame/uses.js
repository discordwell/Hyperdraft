const out = [];
const mk = (id, o) => ({ id, label: id, kind: 'use', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...o });
for (const [n, W] of [['desk', D], ['phone', P]]) {
  const p = W.page, base = S.fake[n], b = base.steps[0].board, h = b.you.hand;
  if (!(b.you.minions ?? []).length) { b.cards.mm = { ...b.cards[b.foe.minions[0]] }; b.you.minions = ['mm'] }
  const me = b.you.minions[0], t = b.foe.minions;
  const moves = [mk('send', { source: me, label: 'Line up to attack' }), mk('b1', { source: me, label: 'Borrow 1' }), mk('b2', { source: me, label: 'Borrow 2' }), mk('rep', { source: me, label: 'Repay 1', why_not: 'It owes nothing' }),
    ...t.map((x) => mk('hit' + x, { source: me, targets: [x], kind: 'attack', label: 'hits ' + x })),
    mk('up', { source: h[1], placement: 'faceup', label: 'Summon' }), mk('down', { source: h[1], placement: 'facedown', label: 'Set face-down' }),
    mk('fight', { kind: 'fight', label: 'Attack with two' })];
  S.answer = (u) => (u.pathname.endsWith('/preview') ? { ok: true, sure: true, board: b } : { ...base, moves, turn: 'you', ask: 'main' });
  await p.goto(B + '/play/scene'); await wait(1800);
  const act = async (id) => { const r = await p.locator(`[data-thing="${id}"]`).first().boundingBox(); const x = r.x + Math.min(20, r.width / 2), y = r.y + r.height / 2; if (n === 'phone') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await wait(700) };
  await act(me); await W.shot(n + '-uses');
  await act(h[1]); await W.shot(n + '-faces');
  out.push(n, await W.problems());
}
S.answer = null; return out;
