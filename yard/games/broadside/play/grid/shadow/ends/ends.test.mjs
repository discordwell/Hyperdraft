// The rules that only one captain has (index.mjs), each in a match of its own: node --test grid/shadow/ends/ends.test.mjs, from play/.
import test from 'node:test'
import assert from 'node:assert/strict'
import { B, newFight, W } from '../core.mjs'
import { turned } from '../duel.mjs'
import * as rules from '../rules.mjs'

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
test('a match without such a rule knows nothing of it', () => { const s = match(null, [17, 5, 2]); assert.equal(rules.see(s).him.end, null); assert.equal(s.him.bound, null) })
