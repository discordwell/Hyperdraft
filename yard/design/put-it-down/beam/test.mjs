// node test.mjs
import assert from 'node:assert/strict'
import { start, step, legal, forecast, over, FIGHTS, DECKS, slope } from './rules.mjs'
import { plans, playOut } from './players.mjs'
const fights = Object.keys(FIGHTS), decks = Object.keys(DECKS)
const dice = (n) => () => ((n = (n * 48271) % 2147483647) / 2147483647)
let turns = 0, steps = 0
for (let g = 1; g <= 300; g++) {
  const r = dice(g * 7919), o = { seed: g, fight: fights[g % 3], deck: decks[g % 4] }
  let s = start(o), t = start(o)
  assert.deepEqual(s, t, 'the same seed deals the same fight')
  let n = 0
  while (!over(s)) {
    const l = legal(s); assert.equal(l.filter((m) => m.kind === 'end').length, 1)
    const key = r() < 0.25 ? 'end' : l[Math.floor(r() * l.length)].key
    const before = JSON.stringify(s), seen = key === 'end' ? forecast(s) : null, a = step(s, key)
    assert.equal(JSON.stringify(s), before, 'step leaves its input alone')
    if (seen) { assert.deepEqual(seen, a, 'the forecast is what happens'); turns++ }
    s = a.state; t = step(t, key).state; assert.deepEqual(s, t); steps++
    const at = s.who.filter((w) => w.place >= 0).map((w) => w.place)
    assert.equal(new Set(at).size, at.length, 'two never stand in one place'); assert.ok(at.every((p) => p < 9))
    if (!over(s)) for (const w of s.who) assert.ok(w.place >= 0 || w.side >= 0, 'everybody is somewhere')
    if (!over(s) && key !== 'end') assert.ok(s.h[0] > s.floor[0] && s.h[1] > s.floor[1], 'the movers never set it down themselves')
    // what lies loose on a slope does not lie there: a box goes at a slope of 1
    if (!over(s) && slope(s) && key.length === 2) { const low = slope(s) > 0 ? 0 : 1, box = s.who.find((w) => w.kind === 'box' && w.place === (low ? 8 : 0)); assert.ok(!box || s.stop[low], 'a box does not rest at an open low end') }
    assert.ok(++n < 600, 'no fight locks up')
  }
}
// arms tire, so nobody can stand there for ever, whatever he does
for (const who of ['hold', 'level', 'steep', 'steepHer']) for (const fight of fights) for (let i = 1; i <= 4; i++) assert.notEqual(playOut(start({ seed: i, fight }), who, 40).end, 'long')
// turn one costs a fair hand nothing, or one step at the worst
let same = 0; for (let i = 1; i <= 60; i++) { const s = start({ seed: i, fight: fights[i % 3] }), e = plans(s, (e) => Math.min(...e.h.map((h, k) => h - e.floor[k])), 10, 5)[0].after, low = Math.min(e.h[0] - e.floor[0], e.h[1] - e.floor[1]); assert.ok(low >= 3, 'seed ' + i); if (low >= 4) same++ }
const s = start({ seed: 4, fight: 'hard' }), t0 = performance.now(); for (let i = 0; i < 20000; i++) step(s, 'end')
console.log(`ok: ${turns} turns forecast, ${steps} steps; ${Math.round(20000 / (performance.now() - t0) * 1000)} enemy turns a second; turn one free in ${same} of 60 deals, one step in the others`)
