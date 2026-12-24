// node test.mjs : the forecast is what happens, step is pure, seeds repeat, nothing locks up, every opening hand can stay whole
import * as T from './rules.mjs'
import assert from 'node:assert/strict'
let r = 12345; const R = (n) => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return Math.floor(r / 0x7fffffff * n) }
const decks = Object.keys(T.DECKS), END = (l) => l.find((a) => a.kind === 'end')
let turns = 0, steps = 0, ends = { won: 0, lost: 0 }
for (const F of T.FIGHTS) for (let g = 0; g < 48; g++) {
  const deck = T.DECKS[decks[g % decks.length]], seed = g + 1
  let S = T.start({ seed, fight: F.id, deck }), log = []
  assert.deepEqual(JSON.parse(JSON.stringify(S)), S, 'the state is plain JSON')
  for (let n = 0; !S.end; n++) {
    assert.ok(n < 4000, `fight locked up: ${F.id} seed ${seed}`)
    const l = T.legal(S)
    assert.equal(l.filter((a) => a.kind === 'end').length, 1); assert.ok(l.length <= 80, 'too many choices ' + l.length); assert.equal(new Set(l.map((a) => a.key)).size, l.length, 'keys are unique')
    const a = R(6) === 0 ? END(l) : l[R(l.length)], before = JSON.stringify(S)
    if (a.kind === 'end') {
      const f = T.forecast(S), q = T.step(S, a).state; turns++
      assert.equal(f.health, q.me.hp); assert.equal(f.end, q.end)
      assert.deepEqual(f.foes, q.foes.map((e) => ({ id: e.i, health: e.hp, x: T.CELLS[e.c].x, y: T.CELLS[e.c].y, heading: e.h })))
    }
    const o = T.step(S, a), at = o.state; steps++
    assert.equal(JSON.stringify(S), before, 'step changed its input')
    const held = [at.me.c, ...at.foes.map((e) => e.c), ...at.wr.map((w) => w.c), ...at.rocks]; assert.equal(new Set(held).size, held.length, 'two things in one place'); assert.ok(held.every((c) => c >= 0 && c < T.N))
    if (a.kind !== 'end' && !a.moves) assert.ok(at.me.c === S.me.c || o.events.some((e) => e.t === 'crash'), `${a.key} moved the ship and did not say so`)
    // what the events tell is what the state says: the page shows events
    const hp = o.events.filter((e) => e.t === 'hurt' && e.i === 0).reduce((s, e) => s + e.n, 0); assert.equal(Math.max(0, S.me.hp - hp), at.me.hp)
    for (const e of o.events) if (e.t === 'slide' || e.t === 'sail') assert.ok(e.path.length, 'a slide over no hexes froze the page once')
    log.push(a.key); S = at
  }
  ends[S.end]++
  let Q = T.start({ seed, fight: F.id, deck }); for (const k of log) Q = T.step(Q, T.legal(Q).find((a) => a.key === k)).state
  assert.deepEqual(Q, S, 'the same seed and plan give the same fight')
}
console.log(`forecast = what happens on ${turns} turns, ${steps} steps, both sides; ${ends.won} won, ${ends.lost} lost at random`)
// turn one can always be brought to nothing
let worst = 0, n = 0
for (const F of T.FIGHTS) for (const d of decks) for (let seed = 1; seed <= 25; seed++) {
  const S = T.start({ seed, fight: F.id, deck: T.DECKS[d] }); let best = S.me.hp - T.forecast(S).health, front = [S]
  for (let k = 0; k < 4 && best > 0 && front.length; k++) { const next = []; for (const s of front) for (const a of T.legal(s)) if (a.kind !== 'end') { const q = T.step(s, a).state; q.f = 60 - T.forecast(q).health; best = Math.min(best, q.f); next.push(q) } next.sort((a, b) => a.f - b.f); front = next.slice(0, 10) }
  worst = Math.max(worst, best); n++
}
assert.ok(worst <= 3, 'an opening hand must take ' + worst)
console.log(`${n} opening hands: the worst can keep turn one to ${worst} damage`)
// the rule in one line each
{ const S = T.start({ seed: 1, fight: 'first', deck: ['cannon', 'cannon', 'brace', 'harpoon', 'swivel'] }), at = (x, y) => T.CELLS.findIndex((c) => c.row === y && c.col === x)
  S.rocks = []; S.wr = []; S.later = []; S.me.c = at(4, 2); S.foes = [{ ...S.foes[1], k: 'gunboat', c: at(6, 2), h: 0, hp: 26, m: 26, spent: 0 }]
  const go = (Q, k) => { const a = T.legal(Q).find((a) => a.key === k); assert.ok(a, k); return T.step(Q, a).state }
  let q = go(S, 'cannon>0'); assert.deepEqual([q.me.c, q.foes[0].c, q.foes[0].hp], [at(2, 2), at(8, 2), 20], 'a kick goes both ways')
  q = go({ ...S, foes: [{ ...S.foes[0], h: 3 }] }, 'cannon>0'); assert.equal(q.foes[0].hp, 14, 'down the barrel hits double')
  q = go({ ...S, rocks: [at(7, 2)] }, 'cannon>0'); assert.equal(q.foes[0].hp, 26 - 6 - 2 * T.CRASH, 'what cannot slide crashes')
  q = go(go(S, 'brace'), 'cannon>0'); assert.equal(q.me.c, S.me.c, 'braced, no kick')
  console.log('kick, barrel, crash, brace: as written') }
