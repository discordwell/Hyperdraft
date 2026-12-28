// node --test test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, DECKS, FIGHTS, choices, forecast, legal, over, score, start, step } from './rules.mjs';
import { plans } from './players.mjs';

const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const every = (f) => { for (const deck of Object.keys(DECKS)) for (let fight = 0; fight < FIGHTS.length; fight++) for (let seed = 1; seed <= 25; seed++) f({ deck, fight, seed }); };
/** One fight by a player that presses anything. */
function wander(opt, see = () => {}) {
  const rnd = dice(opt.seed * 31 + opt.fight); let s = start(opt), presses = 0; const keys = [];
  while (!over(s)) {
    const can = legal(s); assert.equal(can.filter((a) => a.kind === 'end').length, 1);
    const key = presses++ % 5 === 4 ? 'end' : can[Math.floor(rnd() * can.length)].key;
    see(s, key); s = step(s, key).state; keys.push(key);
    assert.ok(presses < 400, 'a fight ends');
  }
  assert.equal(legal(s).length, 0);
  return { s, keys };
}

test('the forecast is what happens, and step leaves its input alone', () => {
  let turns = 0;
  every((opt) => wander(opt, (s, key) => {
    const before = JSON.stringify(s), f = forecast(s), r = step(s, key);
    assert.equal(JSON.stringify(s), before);
    if (key !== 'end') return;
    turns++;
    assert.deepEqual(f, r);
    const lost = r.events.filter((e) => e.t === 'hurt').reduce((a, e) => a + e.n, 0);
    assert.equal(r.state.her.hp, Math.max(0, s.her.hp - lost));
  }));
  assert.ok(turns > 1000);
});

test('the same seed and keys give the same fight', () => every((opt) => {
  const a = wander(opt); let s = start(opt); for (const k of a.keys) s = step(s, k).state; assert.deepEqual(s, a.s);
}));

test('no piece is lost or doubled', () => every((opt) => {
  const n = DECKS[opt.deck].cards.length + FIGHTS[opt.fight].foes.reduce((a, f) => a + f.own.length, 0);
  wander(opt, (s) => {
    const all = [...s.holds.flat(), ...s.deck, ...s.disc, ...s.grown, ...s.foes.flatMap((f) => f.held)].map((c) => c.u);
    assert.equal(new Set(all).size, all.length); assert.ok(all.length >= n);
  });
}));

test('nobody can be hurt on the first turn who does not choose it', () => every((opt) => {
  const s = start(opt); assert.ok(plans(s, 250).some((p) => p.to.her.hp === s.her.hp));
}));

test('a foe takes the hold that looks best to it, and nothing when two look the same', () => every((opt) => wander(opt, (s) => {
  const left = s.holds.map((_, h) => h);
  for (const { foe, hold } of choices(s).takes) {
    const looks = left.map((h) => score(s, foe, s.holds[h])), top = Math.max(...looks), best = left.filter((h, i) => looks[i] === top);
    if (hold < 0) assert.ok(best.length > 1); else { assert.deepEqual(best, [hold]); left.splice(left.indexOf(hold), 1); }
  }
})));

test('a player who only waits is not left alone', () => {
  for (const deck of Object.keys(DECKS)) for (let fight = 0; fight < FIGHTS.length; fight++) for (let seed = 1; seed <= 5; seed++) {
    let s = start({ deck, fight, seed });
    while (!over(s)) { s = plans(s, 60, dice(seed)).map((p) => p.to).sort((a, b) => b.her.hp - a.her.hp || b.foes[0].hp - a.foes[0].hp)[0]; assert.ok(s.turn < 60, `${deck} ${fight} ${seed} goes on for ever`); }
  }
});

test('every card says what it does for both', () => { for (const c of Object.values(CARDS)) assert.ok(c.name && c.p > 0 && c.me && c.it); });

test('step and legal run 10,000 a second', () => {
  const s = start({ seed: 1, fight: 4 }), t0 = performance.now(); for (let i = 0; i < 5000; i++) { legal(s); step(s, 'end'); }
  assert.ok(performance.now() - t0 < 500);
});
