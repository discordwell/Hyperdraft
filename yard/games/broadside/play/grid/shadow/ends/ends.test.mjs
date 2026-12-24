// The rules that only one captain has (index.mjs), each in a match of its own: node --test grid/shadow/ends/ends.test.mjs, from play/.
import test from 'node:test'
import assert from 'node:assert/strict'
import { B, newFight } from '../core.mjs'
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
test('Free Fall: a flight that goes away from him gets about half as far, and toward him as far as ever', () => {
  const reach = (end) => { let s = newFight(3, [], { deck: Array(5).fill('fighters'), captain: { hull: 40, deck: ['gun'], at: [0, 14, 1], stays: 1, end } }); s = quiet(press({ ...s, waits: 0 }, 'card:1.0:0')); const { cell, cells } = rules.see(s).ships.find((q) => q.mine !== false), way = Math.sign(his(s)[1] - cell[1]), off = cells.map(([, y]) => (y - cell[1]) * way); return { nearer: Math.max(...off), away: -Math.min(...off) } }
  const falls = reach('fall'), free = reach(null); assert.equal(falls.nearer, free.nearer); assert.ok(falls.away * 2 <= free.away, `${falls.away} spaces away from him, ${free.away} without him`)
})
test('Free Fall: the sign in his bar says how many spaces it is, and from turn twelve on it is two', () => {
  let s = match('fall', [6, 16, 1]); const n = () => rules.see(s).him.end.signs[0].n; assert.equal(n(), 1); while (s.turn < 12) s = quiet(s); assert.equal(n(), 2)
})
test('a match without such a rule knows nothing of it', () => { const s = match(null, [17, 5, 2]); assert.equal(rules.see(s).him.end, null); assert.equal(s.him.bound, null) })
