// The rules that only one captain has (index.mjs), each in a match of its own: node --test grid/shadow/ends/ends.test.mjs, from play/.
import test from 'node:test'
import assert from 'node:assert/strict'
import { CARDS } from '../cards.mjs'
import { B, newFight, W } from '../core.mjs'
import { turned } from '../duel.mjs'
import * as rules from '../rules.mjs'
import { RULE as RAKE } from './rake.mjs'

const press = (s, ...keys) => keys.reduce((q, key) => rules.step(q, key).state, s)
const DECK = ['torpedo', 'torpedo', 'torpedo', 'fighters', 'corvette', 'gun', 'slow', 'tug', 'grapple', 'mine']
/** A match against a captain with this rule who lies at `at` and gives no orders. */
const match = (end, at, more = {}) => { const s = newFight(3, [], { deck: DECK, captain: { hull: 40, deck: ['gun'], at, stays: 1, end, ...more } }); return { ...s, waits: 0 } }
const onBoard = (s, x, y) => [x + s.ox, y + s.oy], her = (s) => onBoard(s, s.x, s.y), his = (s) => onBoard(s, s.him.x, s.him.y)
const quiet = (s) => ({ ...press(s, 'end'), waits: 0 })

test('Free Fall: he lies where he lies, and she comes a space nearer every turn beside what she goes', () => {
  let s = match('fall', [6, 16, 1]); const stood = his(s)
  for (let turn = 1; turn < 5; turn++) { const [x, y] = her(s), face = s.face, [dx, dy] = B.dirs[face], next = quiet(s), [a, b] = her(next); assert.deepEqual(his(next), stood); assert.equal(Math.abs(a - x - 2 * dx) + Math.abs(b - y - 2 * dy), 1, `turn ${turn}`); s = next }
})
test('Free Fall: nothing swings him, and no order of his is offered that would', () => {
  const s = turned(match('fall', [6, 16, 1], { parts: ['bowTugs', 'telegraph'], deck: ['over', 'over', 'over', 'over', 'over'] })); assert.deepEqual(rules.legal(s).filter((k) => /wheel|tugs|:w-?1/.test(k.key)), [])
})
test('what is told of the turn after this one is where the rule has put her by then', () => {
  let s = match('fall', [6, 16, 1]); for (let turn = 1; turn < 14; turn++) { const told = rules.see(s).me.cone.find((w) => w.by === 0).cells.map(String).sort(), then = quiet(quiet(s)), lies = B.cells({ shape: 'her', at: [then.x, then.y], face: then.face }).map(([x, y]) => String(onBoard(then, x, y))).sort(); assert.deepEqual(told, lies, `turn ${turn}`); s = quiet(s) }
})
test('Free Fall: a torpedo falls a space toward him after its run, and one that lies at his side falls onto him', () => {
  const s = match('fall', [0, 14, 1]); s.torps.push({ id: 900, kind: 'torpedo', card: 'torpedo', mine: 1, x: s.x, y: s.y + 4 * Math.sign(s.him.y - s.y), face: s.face, n: 4, run: 3, turns: 0, hull: 1 }); const [x, y] = onBoard(s, s.torps[0].x, s.torps[0].y), next = quiet(s), p = next.torps.find((q) => q.id === 900); assert.ok(p, 'it is there still'); const [a, b] = onBoard(next, p.x, p.y), way = Math.sign(s.him.y - s.y)
  assert.deepEqual([a - x, b - y], [3, way]); assert.equal(p.face, s.face)
  const t = match('fall', [0, 14, 1]), low = Math.min(...B.cells({ shape: 'her', at: [t.him.x, t.him.y], face: t.him.face }).map(([, r]) => r)), high = Math.max(...B.cells({ shape: 'her', at: [t.him.x, t.him.y], face: t.him.face }).map(([, r]) => r)); t.torps.push({ id: 901, kind: 'torpedo', card: 'torpedo', mine: 1, x: t.him.x, y: way > 0 ? low - 1 : high + 1, face: t.face, n: 9, run: 0, turns: 0, hull: 1 })
  const hit = quiet(t); assert.ok(!hit.torps.some((q) => q.id === 901)); assert.ok(hit.him.lights < t.him.lights)
})
test('Free Fall: a flight that goes away from him gets about half as far, and toward him as far as ever', () => {
  const reach = (end) => { let s = newFight(3, [], { deck: Array(5).fill('fighters'), captain: { hull: 40, deck: ['gun'], at: [0, 14, 1], stays: 1, end } }); s = quiet(press({ ...s, waits: 0 }, 'card:1.0:0')); const { cell, cells } = rules.see(s).ships.find((q) => q.mine !== false), way = Math.sign(his(s)[1] - cell[1]), off = cells.map(([, y]) => (y - cell[1]) * way); return { nearer: Math.max(...off), away: -Math.min(...off) } }
  const falls = reach('fall'), free = reach(null); assert.equal(falls.nearer, free.nearer); assert.ok(falls.away * 2 <= free.away, `${falls.away} spaces away from him, ${free.away} without him`)
})
test('Free Fall: the sign in his bar says how many spaces it is, and from turn twelve on it is two', () => {
  let s = match('fall', [6, 16, 1]); const n = () => rules.see(s).him.end.signs[0].n; assert.equal(n(), 1); while (s.turn < 12) s = quiet(s); assert.equal(n(), 2)
})
/** One turn of his, and what is on the board before and after it, in places of the open board. */
const shut = (s, ...keys) => { const places = (q, cells) => cells.map((n) => String(onBoard(q, n % W, Math.floor(n / W)))), next = { ...press(s, ...keys, 'end'), waits: 0 }, had = new Set(places(s, s.rubble)); return { next, told: rules.see(s).him.end.cells.map(String), fell: places(next, next.rubble).filter((c) => !had.has(c)), lane: new Set(places(next, next.wake)), ships: new Set([next, next.him].flatMap((g) => B.cells({ shape: 'her', at: [g.x, g.y], face: g.face })).map(([x, y]) => String(onBoard(next, x, y)))) } }
test('He Shuts: the ice comes where it was told and nowhere else, and what of it stays away lies where a great ship is or was', () => {
  for (const at of [[24, 6, 2], [12, -8, 1], [18, 0, 2]]) { let s = match('shuts', at), all = 0
    for (let turn = 1; turn < 12; turn++) { const { next, told, fell, lane, ships } = shut(s, ...(turn === 3 ? ['wheel:1'] : turn === 7 ? ['wheel:-1'] : [])); assert.equal(told.length % 4, 0); for (const c of fell) assert.ok(told.includes(c), `turn ${turn}: ${c} was not told`); for (const c of told) assert.ok(fell.includes(c) || lane.has(c) || ships.has(c), `turn ${turn}: ${c} was told and did not come`); all += fell.length; s = next; if (rules.over(s)) break }
    assert.ok(all >= 24, `${all} cells of ice from ${at}`) }
})
test('He Shuts: no ice comes onto anybody, small or great, nor into a lane where a great ship has gone', () => {
  const s = match('shuts', [20, 0, 2]), cells = rules.see(s).him.end.cells, [x, y] = cells[0]; assert.ok(cells.length >= 8)
  s.ships.push({ id: 900, kind: 'fighters', card: 'fighters', x: x - s.ox, y: y - s.oy, face: 1, hull: 1, fuel: 9 }); const { next, fell } = shut(s), p = next.ships.find((q) => q.id === 900); assert.ok(p, 'it is there still'); assert.deepEqual(onBoard(next, p.x, p.y), [x, y]); assert.ok(!fell.includes(`${x},${y}`)); assert.ok(fell.includes(String(cells[1])))
  const t = match('shuts', [20, 0, 2]), mid = Math.round((t.x + t.him.x) / 2), lane = Array.from({ length: 12 }, (_, i) => (t.y - 6 + i) * W + mid); t.wake = [...t.wake, ...lane]; const open = new Set(lane.map((n) => String(onBoard(t, n % W, Math.floor(n / W))))); let q = t, all = 0
  for (let turn = 1; turn < 6; turn++) { const { next: n, fell: f } = shut(q); for (const c of f) assert.ok(!open.has(c), `turn ${turn}: ${c}`); all += f.length; q = n } assert.ok(all >= 12)
})
const asleep = (s) => s.him.shut.map((n) => (typeof n === 'number' ? n : 0)), lies = (s) => B.cells({ shape: 'her', at: [s.him.x, s.him.y], face: s.him.face }).map(([x, y]) => String(onBoard(s, x, y))).sort()
test('Cold Start: every turn one more of his bays is awake, and until all of them are he lies still in more armor; that he goes then is told the turn before', () => {
  let s = match('coldstart', [6, 16, 1]); const stood = his(s), armor = (q) => rules.see(q).him.armor.port.armor, more = armor(s); assert.deepEqual(asleep(s).sort(), [1, 2, 3, 4, 5, 6])
  for (let turn = 1; turn <= 7; turn++) {
    const told = rules.see(s).him.cone.find((w) => w.by === 0).cells.map(String).sort(), next = quiet(s); assert.deepEqual(told, lies(quiet(next)), `turn ${turn}`)
    if (turn < 7) { assert.deepEqual([his(next), armor(s)], [stood, more]); assert.deepEqual(asleep(next), asleep(s).map((n) => Math.max(0, n - 1))) } else assert.notDeepEqual(his(next), stood)
    s = next
  }
  assert.ok(armor(s) < more); assert.equal(rules.see(s).him.end.wakes, 0)
})
test('Cold Start: a gun in a bay that sleeps is silent, and a ship there stays; from the turn on in which the bay is awake it counts and goes', () => {
  let s = match('coldstart', [6, 16, 1]), guns = 0, ships = 0
  for (let turn = 1; turn <= 7; turn++) {
    const next = quiet(s); s.him.bays.forEach((c, b) => { if (!c) return; const sleeps = asleep(s)[b] > 0
      if (c.what === 'gun') { assert.equal(rules.see(s).him.bays[b].n > 0, !sleeps, `the gun in bay ${b}, turn ${turn}`); guns++ } else { assert.equal(next.him.bays[b]?.card === c.card, sleeps, `${c.card} in bay ${b}, turn ${turn}`); ships++ } }); s = next
  }
  assert.ok(guns && ships)
})
test('One Cable: from turn two whoever swings turns the other the same way, who does not go in that turn; both told the turn before', () => {
  let s = match('onecable', [4, -14, 0]); const faces = (q) => [q.face, q.him.face]
  s = press(s, 'wheel:1'); const one = quiet(s); assert.deepEqual(faces(one), [0, 0]); const told = rules.see(s).him.cone.map((w) => w.cells.map(String).sort().join()), two = quiet(one)
  assert.deepEqual(faces(two), [1, 1]); assert.deepEqual(his(two), his(one)); assert.ok(told.includes(lies(two).join()), 'where he is dragged to is among the ways that were told'); assert.notDeepEqual(his(quiet(two)), his(two), 'then he goes again')
  const early = match('onecable', [4, -14, 0]); early.helm = { by: 1, in: 1 }; assert.deepEqual(faces(quiet(early)), [1, 0], 'in turn one there is no cable yet')
})
test('One Cable: what he can do from where her swing drags him is told the turn before, also when he is still in a swing of his own', () => { // 2026-12-24: that swing was forgotten, so his guns lay on the wrong side: 2 was told and 10 came
  let hits = 0; for (const x of [-6, -3, 0]) for (const by of [-1, 1]) {
    const s = quiet(match('onecable', [x, -6, 0])); Object.assign(s.him, { bays: Array.from({ length: 6 }, () => ({ card: 'gun2', what: 'gun', hull: 2 })), hand: [], orders: 0, helm: { by, in: 1 } })
    const before = press(s, 'wheel:1'), { ways } = rules.see(before).later, next = press(before, 'end'), took = next.lights - press(next, 'his:fire', 'end').lights
    assert.deepEqual(ways.map((w) => [w.by, w.drag, w.most]), [[1, 1, took]]); hits += took
  } assert.ok(hits > 0)
})
test('One Cable: he drags her as well, what she ordered comes a turn later, and whoever swings of their own accord is not dragged', () => {
  const at = () => quiet(match('onecable', [4, -14, 0])); let s = at(); s.him.helm = { by: -1, in: 1 }; s = press(s, 'wheel:1'); s = quiet(s); assert.deepEqual([s.face, s.him.face, s.helm], [3, 3, { by: 1, in: 1 }]); s = quiet(s); assert.deepEqual([s.face, s.him.face, s.helm], [0, 0, null])
  s = at(); s.helm = { by: 1, in: 1 }; s.him.helm = { by: -1, in: 1 }; s = quiet(s); assert.deepEqual([s.face, s.him.face], [1, 3])
})
test('One Cable: it cuts every small ship between the two, three spaces wide, hers and his, and none beside that', () => {
  const s = quiet(match('onecable', [0, -16, 0])), ship = (q, id, x, y, on = null) => q.ships.push({ id, kind: 'corvette', card: 'corvette', x, y, face: q.face, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on, keep: null, bay: null, prey: null, boarded: 0, age: 0, struck: 0 })
  const far = Math.sign(s.him.y - s.y); ship(s, 801, s.x, s.y + 6 * far); ship(s, 802, s.x + 2, s.y + 6 * far); ship(s.him, 803, s.him.x - 1, s.him.y - 5 * far); ship(s.him, 804, s.him.x - 2, s.him.y - 5 * far); for (const [q, l] of [[s, s.ships], [s.him, s.him.ships]]) for (const p of l) { const [dx, dy] = B.dirs[q.face], a = p.x - q.x, b = p.y - q.y; p.keep = [a * dx + b * dy, b * dx - a * dy] }
  const { state, events } = rules.step(s, 'end'); assert.deepEqual(events.filter((e) => e.t === 'gone').map((e) => [e.id, e.why]).sort(), [['s801', 'cut'], ['s803', 'cut']]); assert.deepEqual([state.ships.map((p) => p.id), state.him.ships.map((p) => p.id)], [[802], [804]])
})
test('One Cable: from turn six he draws it in, a space for each whenever a turn ends; the count, the way and where he will lie are told before', () => {
  let s = match('onecable', [2, -18, 0]), before = null
  for (let turn = 1; turn <= 8; turn++) {
    const { signs, way } = rules.see(s).him.end, { state, events } = rules.step(s, 'end'), next = { ...state, waits: 0 }; assert.deepEqual(signs, [turn < 6 ? { id: 'winds', turns: 7 - turn } : { id: 'winds', n: 1 }])
    const drawn = events.filter((e) => e.t === 'shove' && e.by === 'cable').map((e) => e.id); assert.deepEqual(drawn, turn < 6 ? [] : ['me', 'him'], `turn ${turn}`); assert.equal(!!way, turn >= 6)
    if (before) assert.ok(before.includes(lies(next).join()), `where he lies after turn ${turn} is among the ways that were told a turn before`)
    before = rules.see(s).him.cone.map((w) => w.cells.map(String).sort().join()); s = next
  }
})
/** A Corvette of hers that lies there, t spaces to his bow and o to his starboard, and works on him. */
const beside = (s, id, t, o, card = 'corvette') => { const [dx, dy] = B.dirs[s.him.face]; s.ships.push({ id, kind: card, card, x: s.him.x + t * dx - o * dy, y: s.him.y + t * dy + o * dx, face: s.face, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: 'him', keep: [t, o], bay: null, prey: null, boarded: 0, age: 0, struck: 0 }) }
const raked = (hits = {}) => { const s = match('rake', [6, 16, 1]); for (const [side, n] of Object.entries(hits)) { const o = side === 'port' ? -1 : 1, [dx, dy] = B.dirs[s.him.face]; s.torps.push({ id: 700 + o, kind: 'torpedo', card: 'torpedo', mine: 1, x: s.him.x - 2 * o * dy, y: s.him.y + 2 * o * dx, face: (s.him.face + (o > 0 ? 3 : 1)) % 4, n, run: 3, turns: 0, hull: 1 }) } return s }
const swingsOf = (s) => rules.legal(turned(s)).map((k) => k.key).filter((k) => /^wheel/.test(k)).sort()
test('The Rake: whoever lies under an arm strikes once and is crushed as he goes, whoever lies behind it or before his bow stays; and all of it is told', () => {
  const s = raked(); for (const [id, t, o] of [[1, 2, 2], [2, -1, -2], [3, -3, 2], [4, 4, 0], [5, 0, 2, 'fighters']]) beside(s, 800 + id, t, o, id === 5 ? 'fighters' : 'corvette')
  const told = rules.see(s), { state, events } = rules.step(s, 'end'), lost = ['s801', 's802', 's805'], sweeps = new Set(told.him.end.sweeps.map(String)); assert.deepEqual(events.filter((e) => e.t === 'gone' && e.why === 'crushed').map((e) => e.id).sort(), lost); assert.deepEqual(state.ships.map((p) => p.id), [803, 804])
  assert.deepEqual(told.ships.filter((q) => q.ends === 'crushed').map((q) => q.id).sort(), lost); for (const q of told.ships) assert.equal(sweeps.has(String(q.cell)), lost.includes(q.id), q.id); assert.ok(events.some((e) => e.t === 'hit' && e.by === 's801' && e.to === 'him'))
})
test('The Rake: an arm that goes over her great ship takes hull, once a turn and past her armor, and it is told; where he lies still or the arm is gone it takes nothing', () => {
  const near = (hits) => { const s = raked(hits), [dx, dy] = B.dirs[s.him.face], [x, y] = [s.him.x + 3 * dx - 4 * dy, s.him.y + 3 * dy + 4 * dx]; Object.assign(s, { x, y, face: s.him.face, still: 1 }); return s } // she lies beside him, under his starboard arm
  const arms = (s) => rules.step(s, 'end').events.filter((e) => e.t === 'hit' && e.by === 'arm'), s = near(), [hit, ...more] = arms(s); assert.deepEqual([hit.to, hit.dmg, more.length], ['me', RAKE.takes, 0]); assert.equal(rules.falls(s), RAKE.takes); assert.deepEqual(rules.losses(s, 1)[0].sides[0].by, ['arm']); assert.equal(rules.step(s, 'end').state.lights, s.lights - RAKE.takes)
  const lies = near(); lies.him.still = 1; assert.equal(arms(lies).length, 0); const off = near(); off.him.bound = { arms: [1, 0], by: [-1] }; assert.equal(arms(off).length, 0)
})
test('The Rake: while he lies still nobody is crushed', () => { const s = raked(); s.him.still = 1; beside(s, 801, 2, 2); assert.deepEqual(rules.see(s).him.end.sweeps, []); assert.equal(quiet(s).ships.length, 1) })
test('The Rake: eight on one side in one turn breaks that arm, seven do not; then he turns to that side only, and with both gone to either', () => {
  assert.deepEqual(quiet(raked({ port: 7 })).him.bound.arms, [1, 1]); assert.deepEqual(swingsOf(raked()), ['wheel:-1', 'wheel:1'])
  for (const [side, arms, only] of [['port', [0, 1], -1], ['starboard', [1, 0], 1]]) {
    const s = raked({ [side]: 8 }), told = rules.see(s).him.cone.map((w) => w.by).sort(), next = quiet(s); assert.deepEqual(next.him.bound.arms, arms); assert.deepEqual(swingsOf(next), [`wheel:${only}`]); assert.ok(!told.includes(-only), 'what breaks now is known of the turn after')
    beside(next, 801, 2, 2 * only); beside(next, 802, 2, -2 * only); assert.deepEqual(quiet(next).ships.map((p) => p.id), [801])
  }
  const free = quiet(raked({ port: 8, starboard: 8 })); assert.deepEqual(swingsOf(free), ['wheel:-1', 'wheel:1']); assert.deepEqual(rules.see(free).him.end.signs, [])
})
test('The Rake: after No Time to Weld eight break an arm in two turns', () => { const arms = (seam) => { const s = quiet({ ...blow(match('rake', [6, 16, 1]), 5), seam }); assert.deepEqual(s.him.bound.arms, [1, 1]); return quiet(blow(s, 3, 701)).him.bound.arms }; assert.deepEqual(arms(1), [0, 1]); assert.deepEqual(arms(0), [1, 1]) })
test('The Rake: a swing to the other side that he had ordered does not come when the arm breaks', () => { const s = raked({ port: 8 }); s.him.helm = { by: 1, in: 1 }; const { face } = s.him, next = quiet(s); assert.equal(next.him.face, face); assert.equal(next.him.helm, null) })
test('The Rake: a full side that breaks the arm takes the swing with it as well, and the match goes on', () => {
  const s = match('rake', [0, 6, 0]), side = rules.see(s).him.at[1] > her(s)[1] ? 3 : 0; for (const b of [0, 1, 2]) s.bays[side + b] = { card: 'gun', what: 'gun', hull: 1 }; s.fire = 1
  for (const by of [-1, 1]) { const t = { ...s, him: { ...s.him, helm: { by, in: 1 } } }, { state } = rules.step(t, 'end'), broke = state.him.bound.arms.indexOf(0); assert.ok(broke >= 0); assert.equal(state.him.face !== t.him.face, by === (broke ? 1 : -1)) }
})
/** The same at his side as he goes: a torpedo of hers that takes so much. */
const blow = (s, n, id = 700) => { const [dx, dy] = B.dirs[s.him.face]; s.torps.push({ id, kind: 'torpedo', card: 'torpedo', mine: 1, x: s.him.x + 2 * dy, y: s.him.y - 2 * dx, face: (s.him.face + 1) % 4, n, run: 3, turns: 0, hull: 1 }); return s }
const halved = (at = [4, -14, 0]) => quiet(blow(match('halves', at, { hull: 16 }), 40)), backOf = (s) => rules.see(s).foes.find((f) => f.kind === 'half')
test('The Halves: the blow that takes him to half his hull ends there, and each half has as much as he had left', () => {
  const s = blow(match('halves', [4, -14, 0], { hull: 16 }), 7); assert.equal(rules.see(s).him.end.breaks, 8); assert.equal(backOf(quiet(s)), undefined)
  const { state, events } = rules.step(blow(match('halves', [4, -14, 0], { hull: 16 }), 40), 'end'), next = { ...state, waits: 0 }; assert.equal(events.filter((e) => e.t === 'parts').length, 1); assert.deepEqual([next.him.lights, backOf(next).hull, rules.over(next)], [8, 8, null])
  const him = B.cells({ shape: 'front', at: [next.him.x, next.him.y], face: next.him.face }).map(([x, y]) => String(onBoard(next, x, y))); assert.ok(!backOf(next).cells.some((c) => him.includes(String(c))), 'the two halves lie clear of each other')
})
test('The Halves: where she lies close behind him as he breaks the front goes a space ahead, and nobody lies in anybody', () => {
  const s = blow(match('halves', [4, -14, 0], { hull: 16 }), 40), [dx, dy] = B.dirs[s.him.face], [cx, cy] = [s.him.x - 7 * dx, s.him.y - 7 * dy]; Object.assign(s, { x: cx, y: cy, face: s.him.face, still: 1 }); s.him.still = 1
  const next = quiet(s), cells = (shape, g) => B.cells({ shape, at: [g.x, g.y], face: g.face }).map(([x, y]) => String(onBoard(next, x, y))), all = [...cells('her', next), ...cells('front', next.him), ...backOf(next).cells.map(String)]; assert.equal(new Set(all).size, all.length)
})
test('The Halves: the back runs where it was told a turn before, and whoever is in its way is rammed', () => {
  let s = halved(), rams = 0, runs = 0; for (let i = 0; i < 24 && !rules.over(s); i++) {
    const { end, id = end.back } = rules.see(s).him, lane = new Set(end.sweeps.map(String)), { state, events } = rules.step(s, 'end'), went = events.filter((e) => e.t === 'go' && e.id === id && Array.isArray(e.at))
    if (end.in === 1) { runs++; const now = rules.see(state).foes.find((f) => f.kind === 'half'); if (now) for (const c of now.cells) assert.ok(lane.has(String(c)) || backOf(s).cells.some((q) => String(q) === String(c)), `turn ${s.turn}`) }
    const hit = events.filter((e) => e.t === 'ram' && e.by === end.back && e.to === 'me'); if (hit.length) { assert.equal(end.in, 1, 'it rams on its way and at no other time'); rams += hit.length }
    s = { ...state, lights: 12, waits: 0 }
  }
  assert.ok(runs >= 3, `${runs} runs`); assert.ok(rams, 'a ship that gives no order is met')
})
test('The Halves: a Grapple on the back holds it from the next turn on, for two: laid in the turn in which it runs it comes too late; and no sign counts down to a run while it is held', () => { // it stopped the ram of that very turn and held for three (24 December 2026)
  const told = (s) => rules.see(s).him.end.in, rams = (r) => r.events.filter((e) => e.t === 'ram' && e.to === 'me').length, turns = (s, ...keys) => { const out = []; let q = keys.reduce((a, key) => rules.step(a, key).state, { ...s, orders: 3, waits: 0 }); for (let i = 0; i < 4; i++) { const b = backOf(q), r = rules.step(q, 'end'); out.push({ in: told(q), rams: rams(r), lies: String(b.at) === String(backOf(r.state).at) }); q = { ...r.state, lights: 12, waits: 0, hand: [] } } return out }
  let s = halved(); const lays = (q) => { const r = { ...q, orders: 3, hand: [{ uid: 'g', id: 'grapple' }] }; return rules.legal(r).find((k) => k.key.startsWith('card:g:f'))?.key }
  for (let i = 0; i < 40 && !(told(s) === 1 && lays(s) && rams(rules.step(s, 'end'))); i++) s = { ...rules.step(s, 'end').state, lights: 12, waits: 0 }
  const held = turns({ ...s, hand: [{ uid: 'g', id: 'grapple' }] }, lays(s)); assert.deepEqual(held.slice(0, 3), [{ in: 1, rams: 1, lies: false }, { in: 0, rams: 0, lies: true }, { in: 0, rams: 0, lies: true }]); assert.ok(held[3].in > 0, 'and then it looks for a way again')
})
test('The Halves: the back is he at once when Hit and Run+ breaks the front; its own armor is whole, and the front was a foe broken', () => {
  const s = halved(), back = backOf(s); s.him.lights = 1; s.him.took = { bow: 6, plates: 1, hull: 0 }; s.him.ships = []; s.hand = [{ uid: 'h', id: 'hitrun2' }]; s.ships = []; beside(s, 800, 0, 2); beside(s, 801, 1, 2)
  const next = press(s, 'card:h:me'), { him } = rules.see(next); assert.deepEqual([backOf(next), him.hull, next.him.took], [undefined, back.hull, { hull: 0 }]); assert.equal(next.orders, s.orders - CARDS.hitrun2.cost + 1); assert.deepEqual(him.open, {})
  const named = press({ ...s, waits: 0, hand: [...s.hand, { uid: 'c', id: 'call' }] }, 'card:c:call1'); assert.ok(rules.see(named).him.called); assert.equal(rules.see(press(named, 'card:h:me')).him.called, undefined, 'the back never swings, so no side of it stays named')
})
test('The Halves: No Time to Weld does nothing to the back, whose losses stay anyway', () => { const s = halved(); s.seam = 2; s.foes.find((f) => f.kind === 'half').took = 4; assert.equal(backOf(quiet(s)).open, null) })
test('The Halves: when the front is gone first he is the back, and the match is won with both gone and not before', () => {
  const s = halved(), back = backOf(s), next = { ...s, him: { ...s.him, lights: 1 } }, then = quiet(blow(next, 4)), told = rules.see(then); assert.equal(rules.over(then), null); assert.equal(backOf(then), undefined); assert.deepEqual([told.him.hull, told.him.hullMax, told.him.end.back], [back.hull, back.hull, 'him'])
  let last = then; for (let i = 0; i < 12 && !rules.over(last); i++) last = quiet(blow({ ...last, lights: 12 }, 4, 710 + i)); assert.equal(rules.over(last), 'won')
})
test('a match without such a rule knows nothing of it', () => { const s = match(null, [17, 5, 2]); assert.equal(rules.see(s).him.end, null); assert.equal(s.him.bound, null) })
