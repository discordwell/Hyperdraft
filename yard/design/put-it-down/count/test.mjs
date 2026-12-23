// node test.mjs
import assert from 'node:assert/strict'
import { start, step, legal, forecast, over, take, bar, grid, CARDS, DECKS, FIGHTS, PEOPLE, BEATS } from './rules.mjs'
import { bars, play } from './minds.mjs'
const test = (name, f) => { const t = performance.now(); f(); console.log('ok  ' + name + '  ' + Math.round(performance.now() - t) + ' ms') }
let q = 12345; const rnd = () => (q = q * 48271 % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)]
const all = Object.keys(FIGHTS).flatMap((fight) => Object.keys(DECKS).map((deck) => ({ fight, deck })))
// Random turns: a few lays, then the end.
function walk(n, see) {
  for (let i = 0; i < n; i++) {
    let s = start({ ...all[i % all.length], seed: i + 1 })
    for (let t = 0; !over(s) && t < 12; t++) {
      for (let k = Math.floor(rnd() * 6); k > 0; k--) { const l = legal(s).filter((x) => x.kind !== 'end' && (x.kind !== 'off' || rnd() < .15)); if (l.length) s = step(s, pick(l).key).state }
      const n = step(s, 'end').state; see(s, n); s = n
    }
  }
}
test('the forecast is what happens, over a thousand random turns', () => {
  let turns = 0
  walk(320, (s, n) => {
    const f = forecast(s); turns++
    assert.deepEqual([f.health, f.pos, f.will, f.over], [n.health, n.pos, n.people.map((p) => p.will), n.over])
    if (!n.over) assert.deepEqual(f.next, n.marks)
    assert.deepEqual(f.beats, step(s, 'end').events)
  })
  assert.ok(turns > 1000, 'turns seen: ' + turns)
})
test('step never changes its input', () => walk(120, (s) => { const was = JSON.stringify(s); for (const l of legal(s)) step(s, l.key); forecast(s); s.lays.forEach((_, i) => take(s, i)); assert.equal(JSON.stringify(s), was) }))
test('the same seed gives the same fight', () => { for (const o of all) assert.equal(JSON.stringify(play('near', { ...o, seed: 9 })), JSON.stringify(play('near', { ...o, seed: 9 }))) })
test('there is one end to press while the fight is on, and none after', () => walk(60, (s, n) => { assert.equal(legal(s).filter((l) => l.kind === 'end').length, 1); if (n.over) assert.equal(legal(n).length, 0) }))
test('no card is lost or doubled', () => walk(120, (s, n) => { const ids = (x) => [...x.hand, ...x.pile, ...x.drop, ...x.stays, ...x.lays].filter((c) => c.id !== undefined).map((c) => c.id).sort().join(); if (!n.over) assert.equal(ids(n), ids(s)) }))
test('no fight locks up: whoever waits has lost by the ninth bar', () => { for (const { fight, deck } of all) for (let seed = 1; seed < 20; seed++) { let s = start({ fight, deck, seed }); while (!over(s)) { s = step(s, 'end').state; assert.ok(s.turn < 9) } assert.equal(over(s), 'lost') } })
test('an opening hand can bring the first bar to three strength or less, whatever it is', () => {
  for (const { fight, deck } of all) for (let seed = 1; seed <= 25; seed++) { const s = start({ fight, deck, seed }), least = Math.min(...bars(s, 1e9).map((b) => s.health - bar(b).health)); assert.ok(least <= 3, `${fight} ${deck} ${seed}: ${least}`) }
})
test('both on one beat do more than twice what one does; nobody on a beat lets it fall', () => {
  const s = { ...start({ fight: 'first', deck: ['both', 'up', 'up', 'up', 'up'], seed: 1 }), marks: [] }, id = s.hand.find((c) => c.card === 'both').id
  assert.equal(forecast(step(s, id + '@00').state).pos, 10)
  const off = step(step(s, 'off@00').state, 'off@10').state, f = forecast(off); assert.ok(f.beats[0].fall); assert.equal(f.health, s.health - 6)
})
test('a card laid on what stays covers it for the bar, and one that stays goes into the pile', () => {
  let s = { ...start({ fight: 'first', deck: ['swing', 'swing', 'up', 'up', 'up', 'up'], seed: 2 }), marks: [] }
  const a = s.hand.find((c) => c.card === 'swing'); s = step(step(s, a.id + '@10').state, 'end').state
  assert.equal(s.stays.length, 1); const up = s.hand.find((c) => c.card === 'up'), t = step(s, up.id + '@10').state
  assert.equal(grid(t)[1][0].from.card, 'up'); assert.equal(step(t, 'end').state.stays.length, 1)
  const b = s.hand.find((c) => c.card === 'swing'); if (b) { const u = step(step(s, b.id + '@10').state, 'end').state; assert.deepEqual(u.stays.map((l) => l.id), [b.id]) }
})
test('ten thousand steps a second', () => { const s = start({ fight: 'hard', seed: 4 }), l = legal(s).map((x) => x.key), t = performance.now(); let n = 0; while (performance.now() - t < 300) { step(s, l[n++ % l.length]); step(s, 'end'); legal(s) } const each = n / .3; assert.ok(each > 10000, Math.round(each) + ' a second') })
