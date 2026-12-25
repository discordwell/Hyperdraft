// node --test grid/shadow/ends/ends.test.mjs, from play/. The rule that only one captain has, as his box tells it. What the page foretells of his turns is held in ../test.mjs, which plays every one of them.
import test from 'node:test'
import assert from 'node:assert/strict'
import { bare, gun, press, put, shipOf, torpedo } from '../bare.mjs'
import { cell } from '../core.mjs'
import * as rules from '../rules.mjs'

const { see, step, over } = rules, on = (s, n = 1) => { for (let i = 0; i < n; i++) s = { ...press(s, 'end'), waits: 0 }; return s }, lies = (g, s = g) => [g.x + s.ox, g.y + s.oy], backOf = (s) => see(s).foes.find((f) => f.kind === 'half')
const same = (...lists) => new Set(lists.map((cells) => cells.map(String).sort().join())).size === 1
/** Torpedoes of hers that take so much of one side of him in this turn: -1 port, 1 starboard. */
const blow = (s, n, side = -1) => { const q = { ...s, torps: s.torps.slice() }; torpedo(q, cell(s.him, 0, 2 * side), (s.him.face + (side < 0 ? 1 : 3)) % 4, { mine: 1, n, turns: 3 }); return q }
const halved = () => { const s = bare([4, -14], {}, { lights: 16, lightsMax: 16 }, 'match.halves'); s.him.bound = { ...s.him.bound }; return on(blow(s, 40)) }

test('whoever holds the end of an act does what his box says', () => {
  { let s = bare([6, 16, 1], {}, {}, 'match.coldstart'); const stood = lies(s.him, s), sleeps = (q) => q.him.shut.filter((n) => typeof n === 'number').length; s.him.bays = s.him.bays.map(() => gun()); let n = sleeps(s); assert.ok(n)
    for (; n; n--) { assert.equal(sleeps(s), n, 'Cold Start: every turn one more of his bays is awake'); assert.deepEqual(see(s).him.bays.map((b) => b.n > 0), s.him.shut.map((k) => typeof k !== 'number'), 'Cold Start: a gun in a bay that sleeps is silent'); assert.deepEqual(lies(s.him, s), stood, 'Cold Start: until all of them are he lies still'); s = on(s) }
    assert.notDeepEqual(lies(on(s).him, on(s)), stood) }
  { const s = on(bare([4, -14], {}, {}, 'match.onecable')), swung = on({ ...s, helm: { by: 1, in: 1 } }); assert.deepEqual([swung.face, swung.him.face], [(s.face + 1) % 4, (s.him.face + 1) % 4], 'One Cable: whoever swings turns the other the same way')
    const cut = put(s, 'corvette', cell(s, 2, -7)), safe = put(s, 'corvette', cell(s, -4, -7)), next = on(s); assert.deepEqual([!!shipOf(next, cut), !!shipOf(next, safe)], [false, true], 'One Cable: it cuts what lies between the two, and nothing beside that') }
  { const s = bare([6, 16, 1], {}, {}, 'match.rake'), { n } = see(s).him.end.signs[0], under = put(s, 'corvette', cell(s.him, 2, 2), { on: 'him', keep: [2, 2] }), behind = put(s, 'corvette', cell(s.him, -3, 2), { on: 'him', keep: [-3, 2] }), next = on(s); assert.deepEqual([!!shipOf(next, under), !!shipOf(next, behind)], [false, true], 'The Rake: whoever lies under an arm is crushed as he goes')
    assert.deepEqual([n - 1, n].map((k) => on(blow(s, k)).him.bound.arms), [[1, 1], [0, 1]], 'The Rake: so much on one side in one turn breaks that arm')
    const lame = blow({ ...s, him: { ...s.him, helm: { by: 1, in: 1 } } }, n), { orders, shadow } = see(lame).him, way = new Set(shadow.map(String)), then = on(lame); assert.equal(then.him.face, s.him.face); assert.equal(orders.find((o) => o.by !== undefined).by, 0, 'The Rake: and the swing that goes with it is told as stopped'); assert.ok(see(then).him.cells.every((c) => way.has(String(c)))) }
  { const s = halved(), back = backOf(s); assert.deepEqual([s.him.lights, back.hull, over(s)], [8, 8, null], 'The Halves: the blow that takes him to half his hull ends there, and each half has as much')
    const front = on(blow({ ...s, him: { ...s.him, lights: 1 } }, 8)); assert.deepEqual([over(front), backOf(front), see(front).him.hull], [null, undefined, back.hull], 'The Halves: without his front he is the back'); assert.equal(over(on(blow({ ...front, him: { ...front.him, lights: 1 } }, 8))), 'won') }
  { const s = bare([6, 16, 1], {}, {}, 'match.fall'), [x, y] = lies(s), next = on(s), free = bare([6, 16, 1], {}, { still: 1 }), was = lies(free), then = on(free), [a, b] = lies(next), [c, d] = lies(then); assert.deepEqual(lies(next.him, next), lies(s.him, s), 'Free Fall: he lies where he lies'); assert.equal(Math.abs(a - x - c + was[0]) + Math.abs(b - y - d + was[1]), 1, 'Free Fall: she comes a space nearer'); assert.ok(see(s).me.cone.some((q) => same(q.cells, see(on(s, 2)).me.cells)), 'Free Fall: and so it is told, a turn before') }
  { const s = bare([20, 0, 2], {}, {}, 'match.shuts'), { cells } = see(s).him.end; assert.ok(cells.length && same(see(on(s)).rubble, cells), 'He Shuts: the ice comes where it was told, and nowhere else') }
})

test('One Cable: what he can do from where her swing drags him is told the turn before, also when he is still in a swing of his own', () => { // 24 December 2026: that swing was forgotten, 2 was told and 10 came
  let hits = 0; for (const by of [-1, 1]) { const s = on(bare([-3, -6], {}, {}, 'match.onecable')); Object.assign(s.him, { bays: s.him.bays.map(() => gun('gun2')), helm: { by, in: 1 } }); const before = press(s, 'wheel:1'), next = press(before, 'end'), took = next.lights - press(next, 'his:fire', 'end').lights; assert.deepEqual(see(before).later.ways.map((w) => w.most), [took]); hits += took } assert.ok(hits)
})
test('The Halves: a Grapple on the back holds it from the next turn on, for two, and no sign counts down to a run while it is held', () => { // 24 December 2026: it stopped the ram of that very turn, and held for three
  const told = (s) => see(s).him.end.in, rams = (s) => step(s, 'end').events.some((e) => e.t === 'ram' && e.to === 'me'), hold = (s) => ({ ...s, orders: 3, hand: [{ uid: 'g', id: 'grapple' }] }), lays = (s) => rules.legal(hold(s)).find((k) => k.key.startsWith('card:g:f'))?.key, next = (s) => ({ ...on(s), lights: 12 })
  let s = halved(); for (let i = 0; i < 40 && !(told(s) === 1 && lays(s) && rams(s)); i++) s = next(s)
  let q = press(hold(s), lays(s)); const turns = []; for (let i = 0; i < 4; i++) { const then = next(q); turns.push([told(q) > 0, rams(q), String(backOf(q).at) === String(backOf(then).at)]); q = then }
  assert.deepEqual(turns.slice(0, 3), [[true, true, false], [false, false, true], [false, false, true]]); assert.ok(turns[3][0], 'and then it looks for a way again')
})
