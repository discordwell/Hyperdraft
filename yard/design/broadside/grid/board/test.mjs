// node --test test.mjs: what the table shows of the future and of the past, held against the fight itself, on squares and on hexes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { acts } from './acts.js'
import { bodies, future, sides } from './future.js'
import { pulse } from './pulse.js'
import { taken, worst } from './worst.js'
import { make } from '../sample/rules.mjs'

const pick = (n) => { let a = n; return (list) => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return list[(a >>> 8) % list.length] } }
/** Random turns of the sample; each(rules, state before END, state after, events). */
function turns(kind, each) {
  const R = make(kind, { barge: 'pair' })
  for (const l of R.LINEUPS) for (const deck of Object.keys(R.DECKS)) for (let seed = 1; seed <= 12; seed++) {
    const any = pick(seed * 7)
    let s = R.start(seed, l.id, 'hard', deck)
    for (let i = 0; i < 20 && R.over(s) === null; i++) {
      for (let k = 0; k < 3; k++) s = R.step(s, any(R.legal(s)).key).state
      if (R.over(s) !== null) break
      const r = R.step(s, 'end'); each(R, s, r.state, r.events); s = r.state
    }
  }
}

for (const kind of ['square', 'hex']) test(`${kind}: the cost on the button, every outline and every loss shown are what END does`, () => {
  let shots = 0, twice = 0
  turns(kind, (R, s, next, events) => {
    const f = future(R, s), a = f.turns[0], was = new Map(bodies(R.see(s)).map((b) => [b.id, b])), is = new Map(bodies(R.see(next)).map((b) => [b.id, b]))
    assert.equal(f.cost, was.get('me').hull - is.get('me').hull)
    assert.deepEqual(a.after.me.cells, is.get('me').cells)
    for (const [id, b] of was) {
      const n = is.get(id), gone = a.gone.some((e) => e.id === id)
      assert.equal(!n, gone, `${id} is shown as gone when it is`)
      if (n) { assert.equal(Math.max(0, b.hull - (a.hurt.get(id)?.dmg ?? 0)), n.hull); assert.deepEqual(a.paths.get(id)?.at(-1) ?? b.at, n.at) }
    }
    assert.equal(a.shots.reduce((n, q) => n + (q.guns ? q.lines.length : 1), 0), events.filter((e) => e.t === 'gun' || e.t === 'shot').length)
    shots += a.shots.length
    if (f.turns[1]) { assert.deepEqual(f.turns[1].after.me.cells, R.see(R.step(next, 'end').state).me.cells); twice++ }
    for (const [side, q] of Object.entries(sides(R, s))) assert.equal(q.shot.lines.length, 7, `${side} has seven guns`)
  })
  assert.ok(shots > 300 && twice > 100, `${shots} shots, ${twice} turns after`)
})

for (const kind of ['square', 'hex']) test(`${kind}: a turn played act by act leaves everybody where the fight has them, and loses no hit`, () => {
  turns(kind, (R, s, next, events) => {
    const list = acts(events, bodies(R.see(s))), at = new Map(bodies(R.see(s)).map((b) => [b.id, String(b.at)])), hits = [], gone = []
    for (const a of list) {
      if (a.do === 'move' || a.do === 'turn') at.set(a.id, String(a.to))
      if (a.do === 'gone') gone.push(a.id)
      for (const w of a.with) at.set(w.id, String(w.to))
      for (const d of a.does) { assert.ok(d.f >= 0 && d.f <= 1); if (d.t === 'hit') hits.push(d); else gone.push(d.id) }
    }
    for (const b of bodies(R.see(next))) assert.equal(at.get(b.id), String(b.at), `${b.id} ends in its place`)
    assert.equal(hits.length, events.filter((e) => e.t === 'hit').length)
    assert.deepEqual(gone.sort(), events.filter((e) => e.t === 'gone').map((e) => e.id).sort())
    // What the eye is shown comes in the order it happened.
    const order = events.filter((e) => ['go', 'turn', 'shot', 'gun'].includes(e.t)).map((e) => e.id).filter((id, i, all) => id !== all[i - 1]), seen = list.filter((a) => ['move', 'turn', 'shot', 'side'].includes(a.do)).map((a) => a.id).filter((id, i, all) => id !== all[i - 1])
    assert.deepEqual(seen, order)
  })
})

test('an order that ends the fight has a future that says so, and no turn after it', () => { // the table once read a turn that was not there
  const rules = { see: () => ({ me: { hull: 5 }, foes: [] }), over: () => 'won', legal: () => [], step: () => { throw new Error('it is over') }, now: (s) => s, guess: (s) => s }
  const f = future(rules, {}); assert.equal(f.over, 'won'); assert.deepEqual(f.turns, []); assert.equal(f.cost, 0)
})

test('a torpedo that reaches her strikes and all its hits are shown, however many of her cards it finds', () => { // in Full Side it finds three, and six lights once went out with nothing seen
  const hit = (x) => ({ t: 'hit', by: 'f9', to: 'me', dmg: 2, stopped: 0, cell: [x, 6] }), list = acts([{ t: 'held', id: 'f9', by: 'me' }, hit(5), hit(6), hit(7), { t: 'gone', id: 'f9', at: [6, 6], why: 'spent' }], [{ id: 'me', at: [6, 6] }, { id: 'f9', at: [6, 8] }])
  assert.deepEqual(list.map((a) => a.do), ['strike']); assert.equal(list[0].does.length, 4)
})

// Reported 2026-12-22 by somebody who played: the number of a hit lay as a yellow bar across the whole ship, because the rows beside the wheel had taken its class name and its shape.
test('no mark on the board shares its class with something that is laid out elsewhere', () => {
  for (const toy of ['fullside', 'sixsides', 'shadow']) {
    const css = ['./table.css', `../${toy}/page.css`].map((f) => new URL(f, import.meta.url)).filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
    const rules = [...css.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()))
    const marks = new Set(rules.flatMap((s) => [...s.matchAll(/\.tag((?:\.[\w-]+)+)/g)].flatMap((m) => m[1].slice(1).split('.'))))
    const alone = new Set(rules.map((s) => /^\.([\w-]+)$/.exec(s)?.[1]).filter(Boolean))
    assert.ok(marks.size > 5, 'the marks were found')
    assert.deepEqual([...marks].filter((c) => alone.has(c)), [], `${toy}: named twice`)
  }
})
test('the last page says a hit as the board said it, and what she had left', () => { // 22 December: 'it cost 4 lights' when she had 3; and 'it cost 3 lights' when the board had said 6
  const before = [{ id: 'me', kind: 'her', hull: 3 }, { id: 'f1', kind: 'freighter' }], hit = { t: 'hit', by: 'f1', to: 'me', dmg: 2 }
  assert.equal(worst(taken([hit, hit], before, 9), { freighter: { name: 'Freighter' } }, (n) => `${n} left over`), 'The worst was in turn 9: a Freighter hit her for 4, and she had 3 left over left.')
})
test('who only turns where it lies is drawn with no way to go', () => { // 22 December: a ship held fast by a Hook had an arrow
  const at = [4, 4], seen = { turn: 1, me: { at: [0, 0], cells: [[0, 0]], hull: 5 }, foes: [{ id: 'f1', kind: 'x', at, cells: [at] }] }
  const rules = { see: () => seen, over: () => null, legal: () => [{ key: 'end', kind: 'end' }], step: (s) => ({ state: s, events: [{ t: 'turn', id: 'f1', at, face: 1, by: 1 }] }), guess: (s) => s }
  assert.equal(future(rules, {}).turns[0].paths.get('f1'), undefined)
})

const beats = (p, every, n, goes = true, t = 0) => { const l = []; for (let i = 0; i < n; i++) l.push(p.steps(t += every, goes)); return { l, t, sum: l.flat().reduce((a, b) => a + b, 0) } }
test('a card that keeps up draws every picture, and a picture that is late once does not make the clock jump', () => {
  const p = pulse(), a = beats(p, 16, 600, false); assert.ok(a.l.every((s) => s.length === 1)); const b = p.steps(a.t + 4000, true); assert.deepEqual(b, [0.1]); assert.equal(p.steps(a.t + 4016, true).length, 1)
})
test('on a machine that needs a second for a picture a turn lasts as long as anywhere', () => { // at a tenth of a second for each picture a turn once took minutes there
  const p = pulse(), a = beats(p, 1000, 8), b = beats(p, 1000, 10, true, a.t); assert.ok(Math.abs(b.sum - 10) < 1e-6); assert.ok(b.l.flat().every((s) => s <= 0.1 + 1e-9))
})
test('and when nothing goes on there, the picture stays, until somebody stirs', () => {
  const p = pulse(), a = beats(p, 1000, 10); let t = a.t, drawn = 0; for (const end = t + 60000; t < end;) { const on = p.steps(t, false).length > 0; drawn += on; t += on ? 1000 : 16 } assert.ok(drawn > 5 && drawn < 18, `${drawn} pictures in a minute of quiet`)
  while (p.steps(t, false).length) t += 1000; p.stir(); assert.deepEqual(p.steps(t + 3000, true), [0.1]) // and what he begins is seen from its beginning
})
// "What carries a drawback can be refused, wherever it comes from." (The owner, by way of the lead, 2026-12-22.)
test('on a voyage card and part lie on one page and each can be refused, in every toy', async () => {
  const { fight, pages, sail, take } = await import('./voyage.js')
  for (const toy of ['sixsides', 'fullside', 'shadow']) {
    const rules = await import(`../${toy}/rules.mjs`), { WORDS } = await import(`../${toy}/words.mjs`), v = { ...sail(rules, 3), leg: 1, lights: 9, back: 2, of: 12, offer: { cards: rules.VOYAGE.cards.flat().slice(0, 3), parts: rules.VOYAGE.parts.slice(0, 3).map((p) => p.id), copies: rules.VOYAGE.copies ?? 1 } }
    const says = (chosen) => { const page = pages(rules, WORDS).choice(v, chosen), [, off, text] = page.match(/data-do="took" class="go"( disabled)?>([^<]*)</); return { page, off: !!off, text } }, [card] = v.offer.cards, [part] = v.offer.parts
    // both stand on one page, each with its None, and he goes on when both are answered
    const { page, off } = says({}); assert.ok(off && ['card:', 'part:', `card:${card}`, `part:${part}`].every((k) => page.includes(`data-pick="${k}"`)), toy); assert.ok(!/\blights?\b/i.test(page), toy)
    for (const half of [{ card }, { card: null }, { part }, { part: null }]) assert.ok(says(half).off); assert.match(says({ card: null, part: null }).text, /^Take neither, on to fight 3$/)
    assert.ok(says({ card, part }).text.startsWith(`Take ${WORDS.parts[part].name} and `)); assert.match(says({ card, part: null }).text, /, no part, on/); assert.match(says({ card: null, part }).text, /, no card, on/)
    const next = take(v, null, null); assert.deepEqual(next.parts, []); assert.equal(rules.over(fight(rules, next)), null)
  }
})
