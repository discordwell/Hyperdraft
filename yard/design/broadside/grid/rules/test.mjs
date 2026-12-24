// node test.mjs: what a player could see go wrong, on squares and on hexes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { board, long, one, round } from './board.mjs'
import { coming } from './orders.mjs'
import { fireSide } from './side.mjs'
import { redraw, table } from './turn.mjs'
import { make } from '../sample/rules.mjs'

const SHAPES = { her: long(3, 3, 1), pair: long(1, 0), one, block: round([[0, 0], [1, 0], [0, 1], [1, 1]]) }
const BOARDS = [board({ kind: 'square', w: 16, h: 12, shapes: SHAPES }), board({ kind: 'hex', w: 17, h: 13, shapes: SHAPES })]
const text = (cells) => cells.map(String).sort().join(' ')

for (const B of BOARDS) test(`${B.kind}: wherever she may be she can turn, both ways, all the way round, and stays in her ring of three`, () => {
  let places = 0
  for (const at of B.all) for (let face = 0; face < B.turns; face++) {
    const p = { shape: 'her', at, face }
    if (!B.fits(p)) continue
    places++
    for (const by of [1, -1]) {
      let q = p
      for (let i = 0; i < B.turns; i++) {
        const t = B.turnsBy(q, by), to = { shape: 'her', ...t }
        assert.ok(t.fits && t.enters.every((c) => B.on(c) && B.ring(c, at) <= 3))
        assert.equal(text(B.cells({ shape: 'her', ...B.turnsBy(to, -by) })), text(B.cells(q)))
        q = to
        assert.equal(new Set(B.cells(q).map(String)).size, B.kind === 'hex' ? 19 : 21)
      }
      assert.equal(text(B.cells(q)), text(B.cells(p)))
    }
  }
  assert.ok(places > 200, `${places} places`)
})

test('on squares a turn sweeps the box of seven but for two corners of two by two; on hexes it sweeps only where she comes to lie', () => {
  const [S, H] = BOARDS
  const a = S.turnsBy({ shape: 'her', at: [8, 6], face: 0 }, 1)
  assert.equal(text(a.between), text([[10, 8], [11, 8], [10, 9], [11, 9], [5, 3], [6, 3], [5, 4], [6, 4]]))
  assert.equal(H.turnsBy({ shape: 'her', at: [5, 6], face: 0 }, 1).between.length, 0)
})

for (const B of BOARDS) test(`${B.kind}: one ahead takes three new cells; seven lines leave each long side and cover it without a gap`, () => {
  const p = { shape: 'her', at: B.kind === 'hex' ? [5, 6] : [8, 6], face: 0 }
  assert.equal(B.goes(p).enters.length, 3)
  for (let way = 0; way < B.turns; way++) {
    const lines = B.lines(p, way, 2)
    assert.equal(lines.length, way % (B.turns / 2) ? 7 : 3)
    assert.equal(new Set(lines.flatMap((l) => l.cells).map(String)).size, 2 * lines.length)
  }
  assert.ok(B.lines(p, 1, 2)[0].from[0] > B.lines(p, 1, 2)[6].from[0], 'the first gun is the one at her bow')
})

const sample = { square: make('square', { barge: 'pair' }), hex: make('hex', { barge: 'pair' }) }
const pick = (n) => { let a = n; return (list) => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return list[(a >>> 8) % list.length] } }

for (const R of Object.values(sample)) test(`${R.GRID}: on random turns, what is shown is what happens, the events tell all of it, and no two things share a cell`, () => {
  const { B } = R, seen = {}
  let turns = 0
  for (const l of R.LINEUPS) for (let seed = 1; seed <= 60; seed++) {
    const any = pick(seed)
    let s = R.start(seed, l.id)
    for (let i = 0; i < 25 && R.over(s) === null; i++) {
      for (let k = 0; k < 2; k++) s = R.step(s, any(R.legal(s)).key).state
      if (R.over(s) !== null) break
      const before = JSON.stringify(s), shown = coming(R, s), { state, events } = R.step(s, 'end')
      assert.equal(JSON.stringify(s), before, 'step leaves its input alone')
      assert.deepEqual(shown[0].state, state)
      if (shown[1]) assert.deepEqual(shown[1].state, R.step(state, 'end').state)
      assert.equal(shown[0].sure.length, 1 + R.see(state).foes.length + R.see(state).small.length, 'the first turn is sure whatever the dice are')
      const bare = (ps) => ps.map(({ id, at, face, hull }) => ({ id, at, face, hull }))
      assert.deepEqual(bare(redraw(s.pieces, events)), bare(state.pieces))
      const cells = state.pieces.flatMap((p) => B.cells(p))
      assert.ok(cells.every(B.on)); assert.equal(new Set(cells.map(String)).size, cells.length)
      for (const e of events) { const k = e.t === 'gone' ? e.why : e.t; seen[k] = (seen[k] ?? 0) + 1 }
      s = state; turns++
    }
  }
  // Everything that can happen did happen, or this test proves less than it says.
  for (const k of ['turn', 'go', 'shove', 'crash', 'held', 'spent', 'destroyed', 'gun']) assert.ok(seen[k] > 2, `${k}: ${seen[k]} in ${turns} turns`)
})

for (const R of Object.values(sample)) test(`${R.GRID}: the wheel ordered now brings her bow round at the second END, and at the first when orders are at once`, () => {
  const s = R.start(1, 'hunters'), face = (t) => String(R.see(t).me.facing), end = (t) => R.step(t, 'end').state
  const slow = R.step(s, 'wheel:1').state, fast = R.step(R.now(s), 'wheel:1').state
  assert.deepEqual(R.see(slow).me.orders, [{ text: 'wheel to starboard', in: 2 }])
  assert.equal(face(end(slow)), face(s)); assert.equal(face(end(end(slow))), String(R.B.dirs[1])); assert.equal(face(end(fast)), String(R.B.dirs[1]))
})

for (const B of BOARDS) test(`${B.kind}: a swing lays everything it meets against her side, in the order it stood, and breaks what has no room`, () => {
  const at = B.kind === 'hex' ? [4, 6] : [7, 5], her = { id: 'me', n: 1, shape: 'her', at, face: 0, w: 9, hull: 9 }
  // two in the way of her bow, in one line along her, the way she swings
  const way = B.turnsBy(her, 1).bow, a = way.reduce((x, c) => (B.g.at(c)[0] > B.g.at(x)[0] ? c : x)), b = B.next(a, B.turns / 2)
  const s = { pieces: [her, { id: 'a', n: 2, shape: 'one', at: a, face: 0, w: 1, hull: 1 }, { id: 'b', n: 3, shape: 'one', at: b, face: 0, w: 1, hull: 1 }] }
  const t = table(B, s, [])
  t.pace(s.pieces[0], { turn: 1 })
  const lie = new Set(B.cells(s.pieces[0]).map(String)), [pa, pb] = [t.get('a').at, t.get('b').at]
  assert.ok(!lie.has(String(pa)) && !lie.has(String(pb)))
  assert.ok(lie.has(String(B.next(pb, 0))) || lie.has(String(B.next(pa, 0))), 'the first of them lies against her')
  assert.equal(B.ring(pa, pb), 1, 'and the other behind it')
  // The same swing with something too heavy to push standing where the first of them would have come to lie.
  const u = { pieces: [{ ...her, at, face: 0 }, { id: 'b', n: 3, shape: 'one', at: b, face: 0, w: 1, hull: 1 }, { id: 'rock', n: 4, shape: 'one', at: lie.has(String(B.next(pb, 0))) ? pb : pa, face: 0, w: 9, hull: 1 }] }, out = []
  table(B, u, out).pace(u.pieces[0], { turn: 1 })
  assert.deepEqual(u.pieces.map((p) => p.id), ['me', 'rock']); assert.equal(out.at(-1).why, 'crushed')
})

test('a full side: the first ship in each line, or all of it; what the first gun breaks no longer covers what is behind', () => {
  const [B] = BOARDS, small = (id, at, hull) => ({ id, n: 2, shape: 'one', at, face: 0, w: 1, hull })
  const field = () => ({ pieces: [{ id: 'me', n: 1, shape: 'her', at: [7, 5], face: 0, w: 9, hull: 9 }, small('near', [10, 7], 1), small('far', [10, 9], 1), { id: 'wide', n: 3, shape: 'block', at: [6, 8], face: 0, w: 2, hull: 99 }] })
  const fire = (all) => { const s = field(), out = [], t = table(B, s, out); fireSide(t, s.pieces[0], 1, { reach: 5, all }, ({ piece, cell }, gun) => t.hit(piece, { by: 'guns', dmg: 4, cell })); return { hits: out.filter((e) => e.t === 'hit').map((e) => e.to), guns: out.filter((e) => e.t === 'gun'), left: s.pieces.map((p) => p.id) } }
  const first = fire(false), whole = fire(true)
  assert.deepEqual(first.hits, ['near', 'wide', 'wide']); assert.deepEqual(first.left, ['me', 'far', 'wide'])
  assert.deepEqual(whole.hits, ['near', 'far', 'wide', 'wide'])
  assert.deepEqual(whole.guns.map((g) => g.from[0]), [10, 9, 8, 7, 6, 5, 4]); assert.equal(whole.guns.flatMap((g) => g.cells).length, 7 * 5)
  // A second shot down the same line now finds the one behind.
  const s = field(), out = [], t = table(B, s, out)
  for (let i = 0; i < 2; i++) fireSide(t, s.pieces[0], 1, { reach: 5 }, ({ piece, cell }) => t.hit(piece, { by: 'guns', dmg: 4, cell }))
  assert.ok(!s.pieces.some((p) => p.id === 'far'))
})
