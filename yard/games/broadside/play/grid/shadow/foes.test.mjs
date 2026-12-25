// node --test grid/shadow/foes.test.mjs: what the foes tell is what they do, and it is told in time.
import test from 'node:test'
import assert from 'node:assert/strict'
import { W, cellsOf, clone, end, listen, newFight } from './core.mjs'
import { DECKS } from './rules.mjs'

const fight = (foes, seed = 1) => newFight(seed, foes, { deck: DECKS.first, lights: 99 })
/** Plays n turns; `each(before, events, after)`. */
function sail(s, n, each) { for (let i = 0; i < n && !s.over; i++) { const was = clone(s), seen = []; listen(seen); end(s); listen(null); each(was, seen, s) } }
const ALL = [[[0, 'monitor', 3, 8, 2], [0, 'torpedoBoat', 0, -8, 0]], [[0, 'gunboat', 2, 6, 2], [0, 'chaser', -9, 2, 0]], [[0, 'carrier', 13, -4, 2], [0, 'screen', 9, -4, 2], [0, 'minelayer', 9, 1, 2]], [[0, 'carrier', 12, 6, 2], [0, 'monitor', 6, 8, 2], [0, 'gunboat', 2, -7, 0]]]

test('nothing of theirs costs her anything on the first turn', () => { for (const foes of ALL) for (let seed = 1; seed < 20; seed++) sail(fight(foes, seed), 1, (was, seen) => assert.deepEqual(seen.filter((e) => e.t === 'hit' && e.to === 'me'), [])) })
test('two foes she has left far behind do not end up in the same place', () => { // 23 December: the window follows her and drew both to its rim, one into the other
  const s = fight([[0, 'screen', -6, 3, 0], [0, 'screen', -9, 3, 0], [0, 'carrier', 14, -6, 2]]); for (const f of s.foes) f.held = 99
  sail(s, 12, (was, seen, now) => { const cells = now.foes.flatMap((f) => cellsOf(f).map(String)); assert.equal(new Set(cells).size, cells.length) })
})

test('a captain, his friends and the ground lie as the data puts them, whichever way about the seed turns the field', () => { // 23 December: each had a coin of its own, and half the time they were on the wrong side of him
  const about = new Set()
  for (let seed = 1; seed <= 20; seed++) {
    const s = newFight(seed, [[0, 'chaser', 1, -8, 2]], { deck: Array(8).fill('gun'), ground: { rubble: [[4, -8]] }, captain: { deck: Array(8).fill('gun'), at: [15, -8, 2] } }), [f] = s.foes
    assert.equal(Math.sign(s.him.y - s.y), Math.sign(f.y - s.y), `seed ${seed}: he and his friend`); assert.equal(s.him.y, Math.floor(s.rubble[0] / W), `seed ${seed}: he and the ground`); about.add(Math.sign(s.him.y - s.y))
  }
  assert.equal(about.size, 2, 'both ways about come up')
})
test('a captain who begins far off has his standing ships beside him', () => { // 23 December: they came out before the window had moved to him, and a fight with one 24 ahead did not begin
  for (let seed = 1; seed <= 12; seed++) for (const at of [[24, 6, 2], [16, -13, 2], [-14, 7, 0], [6, 14, 3]]) { const { him } = newFight(seed, [], { deck: DECKS.first, captain: { hull: 12, deck: DECKS.first, parts: ['patrol', 'escort'], at } }); assert.equal(him.ships.length, 2); for (const p of him.ships) assert.ok(Math.abs(p.x - him.x) + Math.abs(p.y - him.y) <= 8, `seed ${seed}, at ${at}: ${p.x},${p.y} and he ${him.x},${him.y}`) }
})
