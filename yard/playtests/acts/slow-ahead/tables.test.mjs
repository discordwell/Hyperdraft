// What the tables make of the rows, on rows written by hand: no build is needed.
//   node --test playtests/acts/slow-ahead/tables.test.mjs
import assert from 'node:assert/strict'
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { short } from './again.mjs'
import { read } from './jobs.mjs'
import { came } from './plan.mjs'
import * as T from './tables.mjs'
import { pages } from './pages.mjs'

const near = (a, b, d = 0.06) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`)
const none = () => ({ meant: 0, did: 0, denied: { dead: 0, held: 0, other: 0 }, by: { dead: {}, held: {} }, out: {} })
const row = (foes = {}, more = {}) => ({ turn: 1, done: 0, self: 0, orders: 0, idle: 0, kept: 0, acts: [], open: [], hull: [12, 12], ...more, foes: { ...none(), ...foes } })
const run = (seed, choices = [], stops = []) => ({ key: `strongest-${seed}`, player: 'strongest', seed, end: 'won', act: 3, day: 9, choices, stops })

test('a job that was played twice counts once, and one that went wrong is there to be played again', () => {
  const dir = mkdtempSync(join(tmpdir(), 'acts-')), file = join(dir, 'rows.jsonl'), line = (r) => `${JSON.stringify(r)}\n`
  try {
    writeFileSync(file, line({ key: 'a', n: 1 }) + line({ key: 'b', error: 'x' }) + line({ key: 'a', n: 2 })); appendFileSync(file, line({ key: 'b', n: 3 }) + line({ key: 'c', error: 'y' }) + '{"key":"d","n"')
    assert.deepEqual(read(file), [{ key: 'a', n: 1 }, { key: 'b', n: 3 }, { key: 'c', error: 'y' }]); assert.deepEqual(read(join(dir, 'nowhere')), [])
  } finally { rmSync(dir, { recursive: true }) }
})
test('what a dead ship is denied counts for as much as the living ones of its kind did', () => {
  const told = [{ gun: { denies: 6, stopped: { corvette: 4, tug: 1 } } }, {}], rows = [row({ out: { corvette: [30, 15] } }), row({ did: 2, denied: { dead: 5, held: 1, other: 1 }, by: { dead: { corvette: 4 }, held: { corvette: 1 } } })]
  const [r] = T.rated([run(1, [], [{ rows, told, his: [9, 0] }])]), { foes } = r.stops[0].rows[1]; near(foes.denied.dead, 3); near(foes.denied.held, 0.5); assert.equal(foes.denied.other, 1); near(foes.meant, 6.5); near(r.stops[0].told[0].gun.denies, 6 - 2 - 0.5)
  assert.deepEqual(foes.most, { dead: 5, held: 1, other: 1 }); assert.equal(rows[1].foes.denied.dead, 5, 'the rows themselves stay as they were')
  const same = { how: 'won', turns: 2, before: 9, left: 9, his: [9, 0] }; assert.equal(short({ ...same, rows: r.stops[0].rows }).denied, short({ ...same, rows }).denied, 'a fight and the same fight once more are measured alike')
  const small = T.rated([run(1, [], [{ told: [{}, {}], rows: [row({ out: { 'foe:raft': [40, 10] } }), row({ denied: { dead: 2, held: 0, other: 0 }, by: { dead: { 'foe:raft': 2 }, held: {} } })] }])]); near(small[0].stops[0].rows[1].foes.denied.dead, 0.5)
})
test('a share that did not move has an interval all the same, and one that did is counted both ways', () => {
  const pair = (a, b) => ({ was: { how: a }, now: { how: b } }), won = (q) => q.how === 'won', l = (n, a, b) => Array.from({ length: n }, () => pair(a, b))
  const still = T.swung(l(39, 'won', 'won'), won); assert.equal(still.m, 0); near(still.e, 9, 0.2)
  const moved = T.swung([...l(16, 'won', 'lost'), ...l(2, 'lost', 'won'), ...l(20, 'won', 'won')], won); near(moved.m, -100 * 14 / 38); assert.ok(moved.m + moved.e < 0)
  assert.match(T.sign({ m: 0, e: 0, n: 39, moved: 3 }), /3 of 39 moved/); assert.doesNotMatch(T.sign({ m: 1, e: 1, n: 39, moved: 20 }), /moved/)
})
test('pairs out of one run are no strangers: the interval over many of them is as wide as the runs make it', () => {
  const pair = (seed, d) => ({ r: { seed }, was: { cost: 0 }, now: { cost: d } }), once = [1, 2, 3, 4, 5, 6].map((s) => pair(s, s % 2)), often = once.flatMap((q) => Array(10).fill(q)), cost = (q) => q.cost, a = T.pooled(once, cost), b = T.pooled(often, cost)
  assert.deepEqual([b.n, b.groups], [60, 6]); near(a.m, b.m, 1e-9); near(a.e, b.e, 1e-9)
})

const captain = (did, more) => ({ act: 1, at: 1, kind: 'captain', hull: 9, steel: 0, deck: 12, parts: 0, did, keys: [], ...more })
/** What a captain leaves, as builds have told it: his cards one of the things to choose from, a choice of their own beside his part and his crew, and more than one part held out. */
const OLD = { one: { cards: ['gun', 'guard'], part: 'ram', crew: 4 } }, NEW = { offer: ['gun', 'guard'], one: { part: 'ram', crew: 4 } }, MORE = { offer: ['gun', 'guard'], one: { parts: ['crew', 'ram'], crew: 4 } }
test('what a captain leaves is counted in every shape', () => {
  const of = (l) => T.stops([run(1, l)], 'strongest'), shown = (l) => Object.fromEntries(T.shown([run(1, l)], 'strongest').map(({ id, shown, took }) => [id, [shown, took]]))
  for (const [l, card, part] of [[[captain(['card:0', 'after:0'], OLD)], 1, 0], [[captain(['part', 'place:0'], OLD)], 0, 1], [[captain(['part', 'place:0', 'card:0'], NEW)], 1, 1], [[captain(['crew', 'card:none'], NEW)], 0, 0]]) assert.deepEqual(shown(l), { gun: [1, card], guard: [1, 0], 'part:ram': [1, part] })
  const m = of([captain(['crew', 'card:1'], NEW)]); assert.deepEqual([m.get('captain: his yard crew (mends)').k, m.get('captain: nothing').k, m.get('captain: a card and not none').k], [1, 0, 1]); assert.equal(m.has('captain: a card of his'), false); assert.equal(of([captain(['none', 'card:1'], NEW)]).get('captain: nothing').k, 1, 'his card is no answer to what else he leaves')
  assert.deepEqual(shown([captain(['part:1', 'card:none'], MORE)]), { gun: [1, 0], guard: [1, 0], 'part:crew': [1, 0], 'part:ram': [1, 1] }); const p = of([captain(['part:1', 'card:0'], MORE)]); assert.deepEqual([p.get('captain: his part').k, p.get('captain: nothing').k], [1, 0])
})
test('a card that is chosen by a fixed list is told from one that is weighed, and what it never takes is named', () => {
  const B = { VALUES: { frigate: 0.6, gun: 0, guard: -0.1, spread: -1 } }, fight = (offer, k) => captain([k], { kind: 'fight', offer }), l = [...Array.from({ length: 40 }, () => fight(['guard', 'frigate2', 'gun'], 'card:1')), fight(['guard', 'spread'], 'card:none')], q = T.ruledCards(B, [run(1, l)], 'strongest')
  assert.deepEqual([q.offers, q.took, q.highest, q.none, q.below], [41, 40, 40, 1, 1]); const w = T.ruledCards(B, [run(1, [...l, fight(['gun', 'frigate'], 'card:0')])], 'strongest'); assert.deepEqual([w.took, w.highest], [41, 40])
  assert.deepEqual(T.settled(T.shown([run(1, l)], 'strongest')).map(({ id, took }) => [id, took > 0]), [['guard', false], ['frigate2', true], ['gun', false]])
})
test('one part that cannot be told of a build does not lose the others, and what broke off is counted', () => {
  const B = { VALUES: {}, R: { get CAPTAIN_OF() { throw new Error('moved') } } }, runs = [run(1, Array(5).fill(captain(['crew', 'card:0'], NEW)))], said = pages(B, runs, [{ key: 'turn she:full 1.0', error: 'Error: cannot card:1\n at x' }])
  assert.match(said, /COULD NOT BE TOLD of this build: Error: moved/); assert.match(said, /captain: his part/); assert.match(said, /turn she:full: 1, the first: Error: cannot card:1/); assert.equal(came(runs, [{ key: 'stop nocard 1', error: 'x' }], B).stops.size, 0)
})
