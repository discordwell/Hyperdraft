const out = [];
for (const [n, W] of [['desk', D], ['phone', P]]) {
  const p = W.page, base = S.fake[n], b = base.steps[0].board;
  if (b.foe.minions.length < 2) { b.cards.zz = { ...b.cards[b.foe.minions[0]] }; b.foe.minions = [b.foe.minions[0], 'zz']; }
  const b2 = JSON.parse(JSON.stringify(b)); const [u1, u2] = b2.foe.minions;
  b2.cards[u1] = { ...b2.cards[u1], health: 0 }; b2.foe.minions = [u2]; b2.you.life -= 4;
  const step = { ...base.steps[0], n: 1, by: 'foe', kind: 'resolve', label: 'The lanes fight', board: b2, beats: [
    { kind: 'strike', source: u1, targets: ['@'], set: { 'you.life': b.you.life - 4 } }, { kind: 'strike', source: u2, targets: [u1], set: { [u1 + '.health']: 0, 'foe.minions': [u2] } }, { kind: 'mend', source: u2, targets: [u2], words: 'Healed', good: true, set: { [u2 + '.health']: 5 } } ] };
  b2.cards[u2] = { ...b2.cards[u2], health: 5 };
  let first = true;
  const heroes = Object.keys(b.cards).filter((k) => /Uther/.test(b.cards[k].name)); if (heroes[0]) step.beats[0].targets = heroes;
  S.answer = (u) => { const s = Number(u.searchParams.get('since')); return s < 0 ? { ...base, watch: true, guest: { side: 'you', code: 'X', name: 'Claude', here: true, said: { at: 0, text: 'I hold the weapon back for the big one.' } }, moving: 'foe', turn: 'foe' } : { ...base, watch: true, guest: { side: 'you', code: 'X', name: 'Claude', here: true, said: { at: 0, text: 'I hold the weapon back for the big one.' } }, steps: s < 1 ? [step] : [], last: 1, turn: 'foe', moving: 'you' } };
  await p.goto(B + '/play/scene'); await p.waitForSelector('.t-play');
  for (let i = 0; i < 9; i++) { await wait(i ? 330 : 900); await W.shot(`${n}-beat${i}`) }
  out.push(n, heroes, await W.problems());
}
S.answer = null;
return out;
