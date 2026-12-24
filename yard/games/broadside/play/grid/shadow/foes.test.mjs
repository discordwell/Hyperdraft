// node --test grid/shadow/foes.test.mjs: what the foes tell is what they do, and it is told in time.
import test from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, FOES, W, cell, cellsOf, clone, course, end, her, listen, newFight, reach, sizeOf, B } from './core.mjs'
import { rel, send, sid } from './ships.mjs'
import { fallsOf, theyFire, tight } from './foes.mjs'
import { DECKS, losses, see, step } from './rules.mjs'

const fight = (foes, seed = 1) => newFight(seed, foes, { deck: DECKS.first, lights: 99 })
/** Plays n turns; `each(before, events, after)`. Where `steer` says so the wheel goes over. */
function sail(s, n, each, steer = () => 0) { for (let i = 0; i < n && !s.over; i++) { const by = s.helm ? 0 : steer(s); if (by) s.helm = { by, in: 2 }; const was = clone(s), seen = []; listen(seen); end(s); listen(null); each(was, seen, s) } }
/** A ship of hers at x, y that is hit for one and gone, or whichever `card` it is. */
const boat = (s, x, y, card = 'tug') => { const p = { id: s.next++, kind: card, card, x, y, face: 0, hull: CARDS[card].hull, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: rel(s, x, y), bay: null, prey: null, boarded: 0, age: 0, struck: 0 }; s.ships.push(p); return p }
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
test('a ship in the line of a Monitor takes its own hull off the shot, and who shoves the Monitor shoves the line', () => {
  const s = fight([[0, 'monitor', 3, 8, 2]]); while (!s.chains.some((c) => c.in === 1)) end(s)
  const open = clone(s), shut = clone(s), [x, y] = fallsOf(s)[0].cells[1], p = boat(shut, x, y), hull = s.lights; tight(open); tight(shut)
  assert.ok(open.lights < hull); assert.equal(shut.lights, open.lights + CARDS.tug.hull); assert.ok(!shut.ships.some((q) => q.id === p.id))
  const was = fallsOf(s)[0].cells; s.foes[0].x -= 1; assert.deepEqual(fallsOf(s)[0].cells, was.map(([a, b]) => [a - 1, b]))
})
test('a Flight goes for the nearest small ship, and for her bays when none is out', () => {
  const s = fight([[0, 'carrier', 13, -8, 2], [0, 'flight', 2, 3, 3]]); end(s); const alone = clone(s), hull = s.lights, f = s.foes.find((q) => q.kind === 'flight'), way = Math.sign(f.y - s.y), far = boat(s, s.x, s.y - 6 * way); boat(s, f.x, f.y + 3 * way); theyFire(s); theyFire(alone)
  assert.deepEqual(s.ships.map((q) => q.id), [far.id]); assert.equal(s.lights, hull); assert.equal(alone.lights, hull - 1)
})
test('whoever is boxed in stays where it is', () => {
  const s = fight([[0, 'gunboat', 2, 5, 3]]), [f] = s.foes; for (const [a, b] of [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) s.rubble.push((f.y + b) * W + f.x + a)
  const was = [f.x, f.y]; end(s); assert.deepEqual([s.foes[0].x, s.foes[0].y], was); assert.ok(B.nums(her(s)).length)
})
test('two foes she has left far behind do not end up in the same place', () => { // 23 December: the window follows her and drew both to its rim, one into the other
  const s = fight([[0, 'screen', -6, 3, 0], [0, 'screen', -9, 3, 0], [0, 'carrier', 14, -6, 2]]); for (const f of s.foes) f.held = 99
  sail(s, 12, (was, seen, now) => { const cells = now.foes.flatMap((f) => cellsOf(f).map(String)); assert.equal(new Set(cells).size, cells.length) })
})
test('whoever aims, aims at a Decoy that lies nearer than she does, and nobody shoots past an upgraded Corvette beside it', () => {
  const s = fight([[0, 'gunboat', 2, 5, 3]]); while (!s.foes[0].aims) end(s); const [f] = s.foes, way = Math.sign(f.y - s.y), [lured, stood] = [clone(s), clone(s)], hull = s.lights
  const d = boat(lured, f.x - 1, f.y, 'decoy'), c = boat(stood, f.x, f.y + (way > 0 ? 2 : -1), 'corvette2'); theyFire(lured); theyFire(stood); assert.equal(lured.lights, hull); assert.ok(!lured.ships.includes(d) && !lured.ships.some((q) => q.id === d.id)); assert.equal(stood.lights, hull); assert.ok(!stood.ships.some((q) => q.id === c.id))
})

test('rubble: whoever is sent into it stays there and no shot reaches it, a torpedo breaks that block and they go along again; a swing into it costs what the page says, straight on nothing', () => {
  const far = [[0, 'monitor', 17, -14, 2]], [ox, oy] = [fight(far).ox, fight(far).oy], lies = (rubble, comes = true) => { // a Corvette goes a space further out, and a torpedo comes down that row
    const s = fight(far), [x, y] = cell(s, 2, 5), p = boat(s, ...cell(s, 2, 4), 'corvette'); p.go = CARDS.corvette.go; if (rubble) s.rubble.push(y * W + x)
    assert.ok(send(s, sid(p), `c${x + s.ox},${y + s.oy}`)); if (comes) s.torps.push({ id: s.next++, kind: 'torpedo', x: x + 2, y, face: 2, n: 3, run: 3 })
    const seen = []; listen(seen); end(s); end(s); listen(null); const q = s.ships.find((r) => r.id === p.id); return { hit: seen.some((e) => e.t === 'hit' && e.to === sid(p)), stays: !!q && q.x + s.ox === x + ox && q.y + s.oy === y + oy }
  }
  assert.deepEqual([lies(true), lies(true, false)], [{ hit: false, stays: false }, { hit: false, stays: true }]); assert.equal(lies(false).hit, true)
  for (const [by, o, costs] of [[1, 2, 2], [1, -2, 0], [-1, -2, 2], [0, 0, 0]]) {
    let s = fight(far); const [x, y] = cell(s, 5, o); s.rubble.push(y * W + x); if (by) s = step(s, `wheel:${by}`).state; s = step(s, 'end').state
    assert.equal(losses(s)[0].n, costs, `told, ${by} ${o}`); assert.equal(s.lights - step(s, 'end').state.lights, costs, `is, ${by} ${o}`)
  }
})

test('a foe with a shell takes twice as much to break until the turn in which it strikes, and that turn is told', () => {
  let struck = 0, closed = 0
  for (const kind of ['breaker', 'chaser', 'gunboat', 'monitor', 'boarder']) for (let seed = 1; seed < 9; seed++) sail(fight([[0, kind, 5, seed % 2 ? 6 : -7, 2, 1]], seed), 8, (was, seen) => {
    const [f] = was.foes; if (!f) return; const { size } = FOES[kind], told = see(was).foes[0], needs = told.shell === 'open' ? size : 2 * size; assert.equal(told.size ?? told.hull, needs); assert.equal(sizeOf(f), needs)
    if (seen.some((e) => e.t === 'hit' && e.to === 'me' && e.by === `f${f.id}`)) { struck++; assert.equal(told.shell, 'open', `${kind} ${seed} struck in turn ${was.turn} with its shell shut`) } else closed += told.shell === 'shut'
    for (const [n, breaks] of [[needs - 1, false], [needs, true]]) { const c = clone(was); reach(c, c.foes[0], n, 'me'); assert.equal(!c.foes.length, breaks) }
  })
  assert.ok(struck > 10 && closed > 10, `${struck} ${closed}`)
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
