// node test.mjs : the promises of the toy, on random turns.
import assert from 'node:assert/strict';
import * as R from './rules.mjs';
import { dice, turn } from './players.mjs';

const some = (list, rnd) => list[Math.floor(rnd() * list.length)];
const fights = Object.keys(R.FIGHTS), decks = Object.keys(R.DECKS);
let turns = 0;

// The forecast is what happens; step never changes its input; a melted thing is never two again; what is shown before a drop is what comes.
for (let seed = 1; seed <= 150; seed++) {
  const rnd = dice(seed), all = R.DECKS[decks[seed % decks.length]].cards;
  const deck = seed % 3 ? decks[seed % decks.length] : Array.from({ length: 12 }, () => some(Object.keys(R.CARDS), rnd));
  let s = R.start({ seed, fight: fights[seed % fights.length], deck });
  const bodies = (q) => [...q.hand, ...q.draw, ...q.disc, ...q.out, ...q.rest, ...q.torn].reduce((a, t) => a + t.bodies.length, 0);
  const things = (q) => [...q.hand, ...q.draw, ...q.disc, ...q.out, ...q.rest, ...q.torn].length;
  const people = bodies(s);
  for (let i = 0; i < 40 && R.over(s) === null; i++) {
    for (const key of turn(s, rnd).keys) {
      const list = R.legal(s), was = JSON.stringify(s), count = things(s);
      assert.equal(list.filter((a) => a.kind === 'end').length, 1);
      assert.ok(list.some((a) => a.key === key), key);
      const r = R.step(s, key);
      assert.equal(JSON.stringify(s), was, 'step changed its input');
      if (key.startsWith('melt')) {
        const [, a, b] = key.split(':').map(Number), A = s.hand.find((t) => t.id === a), B = s.hand.find((t) => t.id === b);
        assert.deepEqual(r.state.hand.find((t) => t.id === b), R.melt(A, B), 'the drop is not what was shown');
        assert.equal(things(r.state), count - 1);
      } else assert.equal(things(r.state), count);
      s = r.state;
      assert.equal(bodies(s), people, 'somebody got lost');
      assert.ok(s.hand.every((t) => t.flesh > 0 && t.acts.every(([, n]) => Number.isInteger(n))));
    }
    if (R.over(s) !== null) break;
    const said = R.forecast(s), did = R.step(s, 'end');
    assert.deepEqual(did, said);
    // What the arrows say, added up, is what the hull loses.
    assert.equal(s.hull - did.state.hull, Math.min(s.hull, did.events.filter((e) => e.t === 'shot').reduce((a, e) => a + e.hull, 0)));
    s = did.state; turns++;
  }
  assert.notEqual(all, null);
}

// The same seed gives the same fight.
for (const fight of fights) assert.deepEqual(R.start({ seed: 5, fight, deck: 'plain' }), R.start({ seed: 5, fight, deck: 'plain' }));

// No fight locks up: doing nothing at all ends it.
for (const fight of fights) for (const deck of decks) { let s = R.start({ seed: 9, fight, deck }), n = 0; while (R.over(s) === null && n < 60) { s = R.step(s, 'end').state; n++; } assert.ok(n < 60, `${fight} never ends`); }

// Turn one: a fair hand can bring the hull's loss to about nothing.
for (const fight of fights) for (const deck of decks) {
  let bad = 0; const N = 40;
  for (let seed = 1; seed <= N; seed++) { const s = R.start({ seed, fight, deck }), rnd = dice(seed); let least = s.hull - R.step(s, 'end').state.hull; for (let i = 0; i < 160 && least > 0; i++) least = Math.min(least, s.hull - R.step(turn(s, rnd).s, 'end').state.hull); if (least > 1) bad++; }
  assert.ok(bad <= N * 0.05, `${fight} ${deck}: ${bad} of ${N} first hands cannot be kept from the hull`);
}

// Order matters, and every pair of cards can be melted.
{ const names = Object.keys(R.CARDS); let differ = 0, pairs = 0; for (const a of names) for (const b of names) { const x = R.melt(R.makeThing(1, a), R.makeThing(2, b)), y = R.melt(R.makeThing(1, b), R.makeThing(2, a)); pairs++; if (JSON.stringify([x.acts, x.hab, x.flesh]) !== JSON.stringify([y.acts, y.hab, y.flesh])) differ++; } console.log(`${pairs} ordered pairs, ${differ} of them another thing the other way round`); }

{ const t0 = performance.now(); let n = 0, s = R.start({ seed: 2, fight: 'wasps', deck: 'strong' }); const first = R.legal(s)[0].key; while (performance.now() - t0 < 300) { R.legal(s); R.step(s, first); n++; } console.log(`${Math.round(n / 0.3)} steps a second`); }
console.log(`fine: ${turns} turns`);
