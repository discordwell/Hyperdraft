// node test.mjs
import assert from 'node:assert/strict'
import { start, legal, step, forecast, over, wayOut, toRug, tiles, FIGHTS, DECKS, CARDS, LANDS, NOWHERE } from './rules.mjs'
import { LESSON } from './lesson.mjs'
const plain = (s) => JSON.stringify(s), decks = Object.keys(DECKS), fights = Object.keys(FIGHTS)
let turns = 0, quiet = 0, games = 0, longest = 0
for (let seed = 1; seed <= 300; seed++) for (const fight of fights) {
  const o = { seed, fight, deck: decks[seed % decks.length] }; let s = start(o), r = seed * 31 + fight.length; const keys = []
  assert.equal(plain(s), plain(start(o))); assert.equal(s.over, null); games++
  { // an opening hand can bring turn one's loss down to the weight alone
    const list = [s, ...legal(s).filter((l) => l.kind !== 'end').map((l) => step(s, l.key).state)]
    if (list.some((x) => x.over === 'won' || s.hp - forecast(x).state.hp <= 1)) quiet++ }
  while (!over(s)) {
    const L = legal(s), was = plain(s); assert.equal(L.filter((l) => l.kind === 'end').length, 1); assert.equal(new Set(L.map((l) => l.key)).size, L.length)
    r = (r * 1103515245 + 12345) & 0x7fffffff; const key = L[(r >> 8) % L.length].key, f = forecast(s), n = step(s, key); assert.equal(plain(s), was); keys.push(key)
    assert.ok(!n.events.some((e) => e.t === 'stopped') || key[0] === 'c', 'a legal move is stopped: ' + key)
    if (key === 'end') { turns++; for (const k of ['hp', 's', 'd', 'over', 'helpers']) assert.equal(n.state[k], f.state[k], k); assert.deepEqual(n.state.people.map((p) => [p.id, p.cell, p.hp, p.hold]), f.state.people.map((p) => [p.id, p.cell, p.hp, p.hold])); assert.deepEqual(n.state.chairs, f.state.chairs); assert.deepEqual(n.events, f.events) }
    s = n.state; const on = tiles(s.s, s.d), floor = LANDS[s.land].floor, all = [...s.people.filter((p) => !p.hold), ...s.chairs].map((x) => x.cell)
    assert.ok(on.every((c) => floor[c]), 'the piano stands on tiles'); assert.ok(s.eff.q >= 0 && s.eff.s >= 0)
    assert.equal(new Set(all).size, all.length, 'one thing to a tile'); for (const c of all) assert.ok(floor[c] && !on.includes(c), 'nothing under the piano ' + key)
  }
  longest = Math.max(longest, s.turn); assert.ok(s.turn <= 12)
  let b = start(o); for (const k of keys) b = step(b, k).state; assert.equal(plain(b), plain(s))
}
for (const [i, T] of LESSON.entries()) { // every step of the lesson can be done, and the fifth goes wrong when nothing is done
  let ways = [T.at()], found = 0; for (let n = 0; n < 5 && !found; n++) { const next = []; for (const s of ways) for (const l of legal(s)) { const x = step(s, l.key); if (T.done(l.key, x.state, x.events)) found++; else if (!x.state.over && l.kind !== 'end' && T.free?.(l.key)) next.push(x.state) } ways = next.slice(0, 400) }
  assert.ok(found, 'lesson ' + (i + 1)) }
assert.equal(step(LESSON[4].at(), 'end').state.over, 'lost'); assert.equal(wayOut(LESSON[5].at()), 5)
for (const d of Object.values(DECKS)) for (const c of d) assert.ok(CARDS[c], c)
let n = 0; const t0 = performance.now(); { let s = start({ seed: 5, fight: 'hard' }); while (performance.now() - t0 < 500) { const L = legal(s), x = step(s, L[n % L.length].key).state; n++; s = x.over ? start({ seed: n, fight: 'hard' }) : x } }
console.log(`${games} fights, ${turns} turns, the longest ${longest}; turn one can cost only the weight in ${quiet} of ${games}; ${Math.round(n * 2)} legal and step a second`)
