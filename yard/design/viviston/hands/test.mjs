// node test.mjs: the promises of a toy, on hundreds of random turns.
import assert from 'node:assert/strict';
import * as R from './rules.mjs';
import { dice, plans } from './players.mjs';

const until = Date.now() + 60_000;
let turns = 0, wins = 0, longest = 0;
for (const fight of Object.keys(R.FIGHTS)) for (const deck of Object.keys(R.DECKS)) for (let seed = 1; seed <= 25 && Date.now() < until; seed++) {
  let s = R.start({ seed, fight, deck });
  assert.deepEqual(s, R.start({ seed, fight, deck }), 'the same seed gives the same fight');
  const rnd = dice(seed);
  while (!s.over) {
    for (const key of plans(s, 2, rnd).at(-1).keys) {
      const open = R.legal(s);
      assert.equal(open.filter((a) => a.kind === 'end').length, 1, 'one end');
      assert.equal(new Set(open.map((a) => a.key)).size, open.length, 'no order twice');
      if (!open.some((a) => a.key === key)) break;
      const before = JSON.stringify(s), r = R.step(s, key);
      assert.equal(JSON.stringify(s), before, 'step leaves its input alone');
      s = r.state;
      for (const a of s.arms) if (a.on) assert.ok(a.on[0] === 'w' || R.thing(s, a.on) || R.foe(s, a.on) || R.arm(s, a.on), `${a.card} holds ${a.on}, which is not there after ${key}`);
    }
    const said = R.forecast(s), did = R.step(s, 'end');
    assert.deepEqual(said, did, 'the forecast is what happens');
    // The numbers a player reads add up: blood lost is what bled.
    const bled = did.events.filter((e) => e.t === 'bleed').reduce((n, e) => n + e.n, 0), drunk = did.events.filter((e) => e.t === 'drink').reduce((n, e) => n + e.n, 0);
    assert.equal(did.state.blood, Math.max(0, s.blood + drunk - bled), 'blood is lost by bleeding and by nothing else');
    for (let r = 0; r < R.RIBS; r++) assert.ok(did.state.wounds[r].n >= 0);
    s = did.state; turns++;
    assert.ok(s.turn < 60, 'no fight locks up');
  }
  longest = Math.max(longest, s.turn); wins += s.over === 'won';
}
// An opening hand can bring the first turn's harm to about nothing.
let worst = 0;
for (const fight of Object.keys(R.FIGHTS)) for (let seed = 1; seed <= 40; seed++) {
  const s = R.start({ seed, fight });
  const harm = Math.min(...plans(s, 400, dice(seed)).map((p) => { const t = R.step(p.state, 'end').state; return t.wounds.reduce((n, w) => n + w.n, 0) + s.blood - t.blood; }));
  worst = Math.max(worst, harm);
}
assert.ok(worst <= 8, `turn one costs at least ${worst} somewhere`);
// A shell taken out of the air does not land, whichever rib it was going for (2026-12-22: over the first rib it still did).
for (let rib = 0; rib < R.RIBS; rib++) {
  let s = R.start({ fight: 'pikes', deck: ['palm'] });
  s.foes[0].acts = []; s.foes[1].acts = []; s.foes[2].acts = [];
  s.things.push({ id: 's9', kind: 'shell', name: 'Shell', n: 9, rib: null, home: null, left: null, land: rib });
  s = R.step(R.step(s, 'grab:a0:s9').state, 'end').state;
  assert.equal(s.wounds[rib].n, 0); assert.equal(R.arm(s, 'a0').on, 's9');
}
// One act a turn: a hand that let go lies limp until the turn ends.
{
  let s = R.step(R.start({ deck: ['palm'] }), 'grab:a0:f1').state;
  s = R.step(s, 'drop:a0').state;
  assert.deepEqual(R.legal(s).map((a) => a.key), ['end']);
  s = R.step(s, 'end').state;
  assert.ok(R.legal(s).some((a) => a.key === 'grab:a0:f1'));
}
// Fast enough to look ahead with.
let n = 0; const s = R.start({ fight: 'warden' }), t = Date.now(); while (Date.now() - t < 500) { R.legal(s); R.step(s, 'end'); n++; }
console.log(`fine: ${turns} turns, longest fight ${longest}, random hands won ${wins}, worst first turn ${worst}, ${n * 2} steps a second`);
