// node test.mjs
import assert from 'node:assert/strict';
import { start, legal, step, forecast, over, living, CARDS, DECKS, FIGHTS } from './rules.mjs';
let r = 12345; const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const J = JSON.stringify, any = (a) => a[Math.floor(rnd() * a.length)];
const all = Object.keys(CARDS);
let turns = 0, steps = 0, longest = 0;

// Random fights, with every card in the game: the forecast is what happens, the input is never changed, no fight locks up.
for (let g = 0; g < 400; g++) {
  const fight = any(Object.keys(FIGHTS)), deck = g % 3 ? any(Object.keys(DECKS)) : Array.from({ length: 14 + Math.floor(rnd() * 20) }, () => any(all));
  let s = start({ seed: g + 1, fight, deck });
  assert.equal(J(s), J(start({ seed: g + 1, fight, deck })), 'the same seed gives the same fight');
  const size = (x) => [...x.front, ...x.back, ...x.pile, ...x.disc, ...x.foes.flatMap((f) => f.parts.flatMap((p) => p.held || []))].filter(Boolean).length + x.gone.length;
  const n = size(s);
  for (;;) {
    const a = legal(s);
    if (over(s)) { assert.equal(a.length, 0); break; }
    assert.equal(a.filter((x) => x.kind === 'end').length, 1);
    assert.ok(s.breath >= 0 && s.moves >= 0);
    const acts = a.filter((x) => x.kind === 'use'), mv = a.filter((x) => x.kind === 'move');
    const key = rnd() < 0.25 || !acts.length ? 'end' : rnd() < 0.2 && mv.length ? any(mv).key : any(acts).key;
    const before = J(s);
    if (key === 'end') {
      const f = forecast(s), e = step(s, 'end');
      assert.equal(J(f), J(e), 'the forecast is what happens'); turns++;
      s = e.state;
    } else { const e = step(s, key); assert.equal(J(s), before, 'step does not change its input'); s = e.state; }
    steps++;
    assert.equal(size(s), n, 'no card is lost or made: ' + key);
    assert.ok(s.turn < 40, 'no fight locks up');
  }
  longest = Math.max(longest, s.turn);
}

// Turn one: the least an opening hand can lose, by trying up to three acts.
const least = (s0) => {
  const n = living(s0); let best = 99, layer = [s0]; const seen = new Set();
  const look = (s) => { const e = step(s, 'end').state; if (e.over !== 'lost') best = Math.min(best, n - living(e)); };
  look(s0);
  for (let d = 0; d < 3 && best > 0; d++) {
    const nx = [];
    for (const s of layer) for (const a of legal(s)) { if (a.kind === 'end') continue; const t = step(s, a.key).state, k = J([t.front, t.back, t.cover, t.foes.map((f) => f.parts.map((p) => p.hp))]); if (seen.has(k)) continue; seen.add(k); look(t); if (best <= 0) return 0; nx.push(t); }
    layer = nx.slice(0, 150);
  }
  return best;
};
for (const f of Object.keys(FIGHTS)) { const l = []; for (let g = 0; g < 25; g++) l.push(least(start({ seed: 900 + g, fight: f }))); const avg = l.reduce((a, b) => a + b, 0) / l.length; console.log(f.padEnd(8), 'least lost on turn one:', avg.toFixed(2)); assert.ok(avg <= 0.6, f); }

const s = start({ seed: 3, fight: 'dread' }), t0 = performance.now(); let k = 0;
while (performance.now() - t0 < 300) { step(s, 'end'); legal(s); k++; }
console.log(`${turns} turns, ${steps} steps, longest fight ${longest} turns, ${Math.round(k / 0.3)} step+legal a second`);
