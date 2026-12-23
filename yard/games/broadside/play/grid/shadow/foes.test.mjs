// node --test grid/shadow/foes.test.mjs: what the foes tell is what they do, and it is told in time.
import test from 'node:test'
import assert from 'node:assert/strict'
import { FOES, W, cellsOf, clone, course, end, her, listen, newFight, B } from './core.mjs'
import { fallsOf, theyFire, tight } from './foes.mjs'
import { DECKS } from './rules.mjs'

const fight = (foes, seed = 1) => newFight(seed, foes, { deck: DECKS.first, lights: 99, place: {} })
/** Plays n turns; `each(before, events, after)`. Where `steer` says so the wheel goes over. */
function sail(s, n, each, steer = () => 0) { for (let i = 0; i < n && !s.over; i++) { const by = s.helm ? 0 : steer(s); if (by) s.helm = { by, in: 2 }; const was = clone(s), seen = []; listen(seen); end(s); listen(null); each(was, seen, s) } }
const boat = (s, x, y) => { const p = { id: s.next++, kind: 'bombers', x, y, face: 0, mine: 1, card: 'bombers' }; s.boats.push(p); return p }
const ALL = [[[0, 'monitor', 3, 8, 2], [0, 'torpedoBoat', 0, -8, 0]], [[0, 'gunboat', 2, 6, 2], [0, 'chaser', -9, 2, 0]], [[0, 'carrier', 13, -4, 2], [0, 'screen', 9, -4, 2], [0, 'minelayer', 9, 1, 2]], [[0, 'carrier', 12, 6, 2], [0, 'monitor', 6, 8, 2], [0, 'gunboat', 2, -7, 0]]]
const every = (each, steer) => { for (const foes of ALL) for (let seed = 1; seed < 9; seed++) sail(fight(foes, seed), 14, each, steer) }
const weave = (s) => (s.turn % 4 ? 0 : s.turn % 8 ? 1 : -1)

test('nothing of theirs costs her anything on the first turn', () => { for (const foes of ALL) for (let seed = 1; seed < 20; seed++) sail(fight(foes, seed), 1, (was, seen) => assert.deepEqual(seen.filter((e) => e.t === 'hit' && e.to === 'me'), [])) })
test('a large shot is told two turns before the one in which it falls, and a mine never lies where the wheel cannot take her out of its way any more', () => {
  const told = new Map() // the shot of a Monitor: the turn it falls -> the turn it was first seen
  every((was, seen, s) => {
    for (const c of s.chains) assert.ok(c.in <= FOES.monitor.long); for (const c of was.chains) if (c.row != null) told.set(c, c.in)
    for (const e of seen) if (e.t === 'hit' && e.to === 'me' && e.dmg >= FOES.monitor.hits) assert.ok(was.chains.some((c) => c.in === 1 && `f${c.by}` === e.by))
    const next = course(s); for (const e of seen) if (e.t === 'new' && e.piece.kind === 'mine') assert.ok(!next.swept[e.piece.at[1] * W + e.piece.at[0]])
  }, weave); assert.ok(told.size)
})
test('the first thing in the line of a Monitor takes its shot, and who shoves the Monitor shoves the line', () => {
  const s = fight([[0, 'monitor', 3, 8, 2]]); while (!s.chains.some((c) => c.in === 1)) end(s)
  const open = clone(s), shut = clone(s), [x, y] = fallsOf(s)[0].cells[1], p = boat(shut, x, y), hull = s.lights; tight(open); tight(shut)
  assert.ok(open.lights < hull); assert.equal(shut.lights, hull); assert.ok(!shut.boats.some((q) => q.id === p.id))
  const was = fallsOf(s)[0].cells; s.foes[0].x -= 1; assert.deepEqual(fallsOf(s)[0].cells, was.map(([a, b]) => [a - 1, b]))
})
test('a Flight goes for the nearest small ship, and for her bays when none is out', () => {
  const s = fight([[0, 'carrier', 13, -8, 2], [0, 'flight', 2, 3, 3]]); end(s); const alone = clone(s), hull = s.lights, f = s.foes.find((q) => q.kind === 'flight'), way = Math.sign(f.y - s.y), far = boat(s, s.x, s.y - 6 * way); boat(s, f.x, f.y + 3 * way); theyFire(s); theyFire(alone)
  assert.deepEqual(s.boats.map((q) => q.id), [far.id]); assert.equal(s.lights, hull); assert.equal(alone.lights, hull - 1)
})
test('whoever is boxed in stays where it is', () => {
  const s = fight([[0, 'gunboat', 2, 5, 3]]), [f] = s.foes; for (const [a, b] of [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) s.ridge.push((f.y + b) * W + f.x + a)
  const was = [f.x, f.y]; end(s); assert.deepEqual([s.foes[0].x, s.foes[0].y], was); assert.ok(B.nums(her(s)).length)
})
test('two foes she has left far behind do not end up in the same place', () => { // 23 December: the window follows her and drew both to its rim, one into the other
  const s = fight([[0, 'gunboat', -11, 3, 0], [0, 'gunboat', -13, 3, 0], [0, 'carrier', 14, -6, 2]]); for (const f of s.foes) f.held = 99
  sail(s, 12, (was, seen, now) => { const cells = now.foes.flatMap((f) => cellsOf(f).map(String)); assert.equal(new Set(cells).size, cells.length) })
})
