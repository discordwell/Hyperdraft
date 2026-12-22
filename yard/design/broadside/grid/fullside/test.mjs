// node --test fullside/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { inLane, name } from './core.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import { future } from '../board/future.js'
import { pages, sail } from '../board/voyage.js'

const has = (s, k) => rules.legal(s).some((q) => q.key === k)
/** A fight played at random; `each` sees every state and the key pressed in it. */
function play(seed, lineup, deck, each) {
  let s = rules.start(seed, lineup, 'hard', deck), n = seed
  for (let i = 0; i < 150 && !rules.over(s); i++) { const keys = rules.legal(s); n = (n * 48271) % 2147483647; const { key } = keys[n % 4 ? n % keys.length : 0]; const to = rules.step(s, key); each(s, key, to); s = to.state }
}
const everyFight = (f) => { for (const { id } of rules.LINEUPS) for (const deck of Object.keys(rules.DECKS)) for (let seed = 1; seed <= 6; seed++) play(seed, id, deck, f) }

test('a lesson is solved by its right moves and by no other', () => {
  const solved = [(s) => s.hull === 12, gone, gone, gone, (s) => s.hull === 12]
  function gone(s) { return !rules.see(s).foes.length }
  lessons.forEach((l, i) => {
    const keys = rules.legal(l.state).map((k) => k.key).filter(l.open); assert.ok(keys.some(l.right) && keys.some((k) => !l.right(k)), l.over)
    for (const key of keys) { let s = rules.step(l.state, key).state; for (const k of l.then(key)) if (has(s, k)) s = rules.step(s, k).state; assert.equal(solved[i](s), l.right(key), `${l.over} ${key}`) }
  })
})
test('every key of a moving picture can be pressed when its turn comes', () => {
  for (const p of where) for (const { state, keys } of p.scenes) keys.reduce((s, k) => { assert.ok(has(s, k), `${p.title}: ${k}`); return rules.step(s, k).state }, state)
})
test('an order changes the state it gives back and never the one it was given', () => { // once a swing counted down in the copies that only looked ahead
  everyFight((s, key) => { const was = JSON.stringify(s); future(rules, s); rules.guess(s, 3); rules.step(s, key); assert.equal(JSON.stringify(s), was, key) })
})
test('what End turn says it costs is what it costs', () => {
  everyFight((s, key, to) => { if (key === 'end') assert.equal(future(rules, s).cost, rules.see(s).me.hull - rules.see(to.state).me.hull) })
})
test('the number on a side is the strength of its shot', () => { // 22 December: a Cross Passage fires a gun of the other side too, and the number left it out
  everyFight((s, key) => { if (!key.startsWith('fire:')) return; const { shot } = rules.step(s, key).events.find((e) => e.t === 'side'); assert.equal(rules.see(s).me.power[key.slice(5)], shot, key) })
})
test('the rows at the wheel name the guns that look at a foe', () => { // 22 December: "I could not see before the swing in which row they would arrive"
  everyFight((s) => { const side = rules.before(s), gun = rules.gun(s); for (const p of s.pieces) if (gun[name(p)] && p.kind !== 'torpedo') { const S = side[name(p)][0] === 'port' ? 'L' : 'R'; const see = [1, 2, 3, 4, 5].filter((g) => inLane(s, S, g - 1).includes(p)); assert.equal(gun[name(p)], see.length > 1 ? `${see[0]} to ${see.at(-1)}` : `${see[0]}`) } })
})
test('nobody stands on somebody, nobody leaves the board, and everything has its word', () => {
  everyFight((s) => {
    const v = rules.see(s), at = [...v.me.cells, ...v.foes.flatMap((q) => q.cells), ...v.small.flatMap((q) => q.cells)].map(String)
    assert.equal(new Set(at).size, at.length); assert.ok(at.every((c) => c.split(',').every((n) => n >= 0 && n < v.size[0])))
    for (const side of ['port', 'starboard']) { assert.equal(v.me.guns[side].length, 5); assert.equal(v.me.guns[side].includes('ready'), v.me.power[side] > 0 && s.guns[side === 'port' ? 'L' : 'R'].some((c) => c?.ready && c.card !== 'shutter'), 'her own guns burn when that side can fire') }
    for (const c of v.hand) assert.ok(WORDS.cards[c.id]?.text); for (const q of [...v.foes, ...v.small]) assert.ok(WORDS.kinds[q.kind]?.text, q.kind)
  })
})

test('looking at a state and playing from it leave it as it was', () => { // 22 December: a Winch in the hand sent the Fire Boat to another place, because its try-outs wrote into a list that the copy shared
  const frozen = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(frozen) } return o }
  let pulled = 0
  for (const { id } of rules.LINEUPS) for (const deck of ['great', 'boats', 'anvil', { deck: [...rules.DECKS.first, 'tow', 'tow', 'tow', 'torpedo'], parts: ['fires'] }]) for (const seed of [1, 2, 3]) play(seed, id, deck, (s) => {
    frozen(s); rules.see(s)
    for (const { key, card } of rules.legal(s)) { rules.step(s, key); if (s.hand.find((c) => c.uid === card)?.id === 'tow' && s.pieces.some((p) => p.kind === 'fireboat')) pulled++ }
  })
  assert.ok(pulled > 20, `only ${pulled} Winches tried with a Fire Boat there`)
})

test('a torpedo of hers is as good as the side it leaves', () => { // 22 December: it hit for 5 with nothing loaded, and one of them in the deck won the fight for a player who only looks at this turn
  let s = rules.start(1, 'ice', 'hard', { deck: Array(12).fill('torpedo') }); assert.ok(!rules.legal(s).some((k) => k.card))
  const load = (n) => Array.from({ length: 5 }, (_, g) => (g < n ? { card: 'shell', ready: true, holds: 1, waited: 0 } : null))
  for (const n of [1, 4]) {
    const t = structuredClone(s); t.guns = { L: load(n), R: load(0) }; const keys = rules.legal(t).filter((k) => k.card).map((k) => k.key.split(':')[2])
    assert.ok(keys.length && keys.every((k) => k[0] === 'L')); const q = rules.see(rules.step(t, rules.legal(t).find((k) => k.card).key).state).small.find((p) => p.kind === 'torpedo'); assert.equal(q.hits, n + 1)
  }
})

test('on Hard a loaded gun stops 1 of a hit, on Regular the whole of it', () => { // 22 December: a whole first voyage on Hard was won with 12 of 12 lights, because loaded guns stopped everything
  const cost = (difficulty, card) => { const s = rules.start(1, 'quay', difficulty, 'first'), p = s.pieces.find((q) => q.kind === 'toll'); s.pieces = [Object.assign(p, { f: 0, l: -4, wait: 0 })]; s.late = []; if (card) s.guns.L[2] = { card, ready: true, holds: 1, waited: 0 }; return s.hull - rules.step(s, 'end').state.hull }
  assert.deepEqual([cost('regular', null), cost('regular', 'shell'), cost('hard', null), cost('hard', 'shell'), cost('hard', 'breath')], [2, 0, 2, 1, 2])
})

test('the last one alone turns away, but not from astern and not while one hit could sink her', () => { // 22 December: one Freighter was left that could do nothing, and somebody waited two turns for it to come round
  const end = (kind, f, l, hull, late = []) => { const s = rules.start(1, 'quay', 'hard', 'first'), p = s.pieces[0]; s.pieces = [Object.assign(p, { kind, f, l, needs: 9, wait: 5, to: null })]; s.late = late; s.hull = hull; s.hand = []; const { state, events } = rules.step(s, 'end'); return [rules.over(state), events.some((e) => e.t === 'gone' && e.why === 'left')] }
  assert.deepEqual(end('breaker', 5, 0, 12), ['won', true]); assert.deepEqual(end('fireboat', 0, 4, 5), ['won', true])
  assert.deepEqual(end('breaker', 5, 0, 6), [null, false]); assert.deepEqual(end('pilot', -5, 1, 12), [null, false])
  assert.deepEqual(end('breaker', 5, 0, 12, [{ t: 9, kind: 'toll', f: 0, l: 4 }]), [null, false])
})

test('the page says what the next fight is, on Regular and on Hard', () => { // 22 December: the table began to read a line-up's `hard` as a line-up of its own, ours was a list of foes, and on Hard the sentence was gone
  const { choice } = pages(rules, WORDS)
  for (const hard of ['regular', 'hard']) for (let seed = 1; seed <= 6; seed++) for (const leg of [0, 1]) assert.match(choice({ ...sail(rules, seed, hard), leg, offer: { cards: [], parts: ['anchor'] } }, { card: null }, 'card'), /<p>Next: <b>[^<]+<\/b>\. \w{3}/)
})
