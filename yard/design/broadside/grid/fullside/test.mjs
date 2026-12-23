// node --test fullside/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { inLane, name } from './core.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import { future, leaves, sides } from '../board/future.js'
import { beaten, pages, sail, take } from '../board/voyage.js'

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
  everyFight((s) => { const side = rules.before(s), at = rules.stands(s); for (const p of s.pieces) if (at[name(p)]?.gun) { const S = side[name(p)][0] === 'port' ? 'L' : 'R'; const see = [1, 2, 3, 4, 5].filter((g) => inLane(s, S, g - 1).includes(p)); assert.equal(at[name(p)].gun, see.length > 1 ? `guns ${see[0]} to ${see.at(-1)}` : `gun ${see[0]}`) } })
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

test('the last one alone turns away, but not from astern and not while it could sink her within two turns', () => { // 22 December: one Freighter was left that could do nothing, and somebody waited two turns for it to come round
  const end = (kind, f, l, hull, late = []) => { const s = rules.start(1, 'quay', 'hard', 'first'), p = s.pieces[0]; s.pieces = [Object.assign(p, { kind, f, l, needs: 9, wait: 5, to: null })]; s.late = late; s.hull = hull; s.hand = []; const { state, events } = rules.step(s, 'end'); return [rules.over(state), events.some((e) => e.t === 'gone' && e.why === 'left')] }
  assert.deepEqual(end('breaker', 5, 0, 12), ['won', true]); assert.deepEqual(end('fireboat', 0, 4, 5), ['won', true])
  assert.deepEqual(end('breaker', 0, 5, 5), [null, false]); assert.deepEqual(end('pilot', -5, 1, 12), [null, false])
  assert.deepEqual(end('breaker', 0, 6, 5), ['won', true]); assert.deepEqual(end('breaker', 5, 0, 5), ['won', true]) // far out, or before her bow, which turns it off: somebody with one light left loaded for two turns against one like that
  assert.deepEqual(end('breaker', 5, 0, 12, [{ t: 9, kind: 'toll', f: 0, l: 4 }]), [null, false])
})

test('an offer has a card of every plan and none that she has taken', () => { // the same card twice, four of one kind, won 35 of 100 last fights, another card of its plan 62 (count/table.mjs, 2026-12-22)
  for (let seed = 1; seed <= 60; seed++) {
    const won = rules.start(1, 'quay'), one = beaten(rules, sail(rules, seed), won), card = one.offer.cards[seed % 3], two = beaten(rules, take(one, card), won)
    for (const v of [one, two]) for (const plan of rules.VOYAGE.cards) assert.equal(v.offer.cards.filter((c) => plan.includes(c)).length, 1)
    assert.ok(!two.offer.cards.includes(card))
  }
})
test('the page says what the next fight is, on Regular and on Hard', () => { // 22 December: the table began to read a line-up's `hard` as a line-up of its own, ours was a list of foes, and on Hard the sentence was gone
  const { choice } = pages(rules, WORDS)
  for (const hard of ['regular', 'hard']) for (let seed = 1; seed <= 6; seed++) for (const leg of [0, 1]) assert.match(choice({ ...sail(rules, seed, hard), leg, offer: { cards: [], parts: ['anchor'] } }, { card: null }, 'card'), /Next: <b>[^<]+<\/b>\. [A-Z]\w* \w/)
})

test('a Freighter keeps the turn it names, and says when somebody stands in its way', () => { // 22 December: one astern showed no timer, and the next turn it said "hits in 1": the Fire Boat before it had gone
  let told = 0, off = 0
  everyFight((s) => {
    if (s.over || s.orders < 1) return
    for (const q of rules.see(s).foes) if (q.kind === 'breaker') {
      if (q.wait === null) { if (q.held) { off++; assert.match(q.says, /in its way/) } continue }
      let t = s; for (let k = 0; k < q.wait && !t.over; k++) { t = rules.step(t, 'end').state; const o = !t.over && rules.see(t).foes.find((p) => p.id === q.id); if (o) assert.equal(o.wait, q.wait - k - 1) }
      if (!t.over && rules.see(t).foes.some((p) => p.id === q.id)) { const r = rules.step(t, 'end'); if (r.state.over || r.events.some((e) => e.t === 'gone' && e.id === q.id)) continue; told++; assert.ok(r.events.some((e) => e.t === 'hit' && (e.by === q.id || e.to === q.id))) }
    }
  })
  assert.ok(told > 50 && off > 0, `${told} ${off}`)
})

test('a foe that no gun faces costs at the wheel what it takes from her loaded guns, and a Torpedo meets whom it was said to meet', () => { // 22 December: somebody read "stern: Freighter 5" as "out of the way"; and the only Torpedo they sent ran into a Freighter that moved into its way
  let shot = 0, met = 0
  const alone = (s, p) => { const t = structuredClone(s); t.pieces = t.pieces.filter((q) => q.id === p.id); t.late = []; t.hull = 90; return t }
  everyFight((s) => {
    for (const p of s.pieces) if (p.side === 'foe' && p.wait === 0 && ['toll', 'fireboat', 'pilot'].includes(p.kind) && !p.fighters) { const t = alone(s, p), { gun, costs } = rules.stands(t)[name(p)]; if (gun) { assert.equal(costs, 0); continue } for (const S of 'LR') t.guns[S] = t.guns[S].map((c) => c ?? { card: 'shell', ready: true, holds: 1, waited: 1 }); assert.equal(costs, 90 - rules.step(t, 'end').state.hull); shot++ }
    const key = rules.legal({ ...s, orders: 3, hand: [{ uid: 'x', id: 'torpedo' }] }).find((k) => k.card === 'x')?.key; if (s.over || !key) return
    const on = { ...structuredClone(s), orders: 3, hand: [{ uid: 'x', id: 'torpedo' }] }, m = rules.meets(on, key).at(-1); if (!m.kind) return
    let t = rules.step(on, key).state, last; for (let k = 0; k <= m.in; k++) last = rules.step(t, 'end'), t = last.state
    const hit = last.events.find((e) => e.t === 'hit' && e.by === 'torpedo'); assert.equal(hit.dmg > 0, m.wrecks); assert.equal(hit.shot, m.n); met++
  })
  assert.ok(shot > 20 && met > 10, `${shot} ${met}`)
})

test('her own side fires past the Torpedo it has sent', () => { // 22 December: a side that fired after a Torpedo had gone out past it wrecked that Torpedo
  const s = rules.start(3, 'three'), load = () => ({ card: 'shell', ready: true, holds: 1, waited: 1 })
  s.pieces = s.pieces.filter((p) => p.side === 'mine'); s.guns.R = [load(), load(), load(), load(), load()]; s.hand = [{ uid: 'x', id: 'torpedo' }]
  assert.equal(rules.step(rules.step(s, 'card:x:R1').state, 'fire:starboard').state.pieces.filter((p) => p.kind === 'torpedo').length, 1)
})

test('the shot of a Gun Barge ahead is told from two turns before, and keeps its name until it is there', () => { // the picture follows it by that name (../board/README.md)
  let told = 0, struck = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed < 4; seed++) { let s = { ...rules.start(seed, id, 'hard'), hull: 99 }, last = new Map(); for (let i = 0; i < 12 && !rules.over(s); i++) {
    const now = new Map(rules.see(s).falls.map((c) => [c.id, c])); for (const [name, c] of now) { told++; if (last.has(name)) assert.equal(c.in, last.get(name).in - 1) }
    const { state, events } = rules.step(s, 'end'); for (const e of events.filter((q) => q.falls)) { struck++; assert.equal(now.get(e.falls)?.in, 1); assert.equal(events.filter((q) => q.t === 'hit' && q.by === e.id && q.to === 'me').length, 5) } last = now; s = state
  } }
  assert.ok(told > 20 && struck > 5, `${told} ${struck}`)
})

// Four things a player found on 22 December, on a voyage on Hard.
test('two Bombers that strike in the same turn count for each other, both of them', () => { // they counted 4 and 2 more on a 5, and it stayed afloat: the first was home before the second had struck
  const s = rules.start(1, 'three'), at = (id, kind, f, needs) => ({ id, kind, side: 'foe', f, l: 0, needs, wait: 3, home: 1, to: [f, 0], bombers: 1, bombs: 'bombers', due: 1 }); s.late = []; s.pieces = [at(1, 'gunbarge', 5, 8), at(2, 'breaker', -5, 5)]
  assert.deepEqual(rules.bombs(s).map(({ id, n, wrecks }) => [id, n, wrecks]), [['f1', 6, false], ['f2', 6, true]])
  assert.deepEqual(rules.step(s, 'end').events.filter((e) => e.by === 'bombers').map((e) => [e.to, e.shot]), [['f1', 6], ['f2', 6]])
})
test('a card just laid shows the number it can fire with', () => { // a Hard Over laid after a swing said 4, and 1 when it could fire: "I planned a turn on the 4"
  let laid = 0; const card = (s, g) => rules.see(s).me.loads.find((q) => q.side === g.side && q.gun === g.gun)
  everyFight((s, key, to) => { if (key === 'end' && !rules.over(to.state)) for (const g of rules.see(s).me.loads) if (g.id && g.laid && card(to.state, g).id === g.id) { laid++; assert.equal(g.n, card(to.state, g).n, `${g.id}, turn ${s.turn}`) } }); assert.ok(laid > 100)
})
test('whoever says "now" shoots in this turn', () => { // a Fire Boat said it on two turns running: a swing had laid it on a corner, from where nobody shoots
  let now = 0
  everyFight((s, key, to) => { if (key === 'end' && !rules.over(to.state)) for (const q of rules.see(s).foes) if (q.wait === 0 && !q.rams) { now++; assert.ok(to.events.some((e) => (e.t === 'shot' && e.id === q.id) || (e.t === 'new' && e.piece.kind === 'torpedo') || (e.t === 'gone' && e.id === q.id)), `${q.kind}, turn ${s.turn}`) } }); assert.ok(now > 100)
})
test('the Winch can pull either of two foes that could come to the same space', () => { // "I choose the square, the game chooses the boat, and it took the wrong one twice"
  const s = rules.start(1, 'three'), at = (id, f) => ({ id, kind: 'toll', side: 'foe', f, l: -4, needs: 1, wait: 2, home: -1, to: [f, -4] }); s.late = []; s.pieces = [at(1, 1), at(2, -1)]; s.hand = [{ uid: 'w', id: 'tow' }]
  const to = rules.legal(s).filter((k) => k.card === 'w'), middle = to.filter((k) => String(k.to.cell) === String(to.find((q) => q.key === 'card:w:#1:-1').to.cell)); assert.deepEqual(middle.map((k) => k.to.of).sort(), ['f1', 'f2'])
  for (const k of middle) assert.equal(rules.step(s, k.key).state.pieces.find((p) => name(p) === k.to.of).f, 0)
})

test('the road has three fights of each trade and four hard ones, all different, and nobody loses a district in the first turn of one', () => {
  const all = [...rules.ROAD.fights.trades.flat(), ...rules.ROAD.hard.map((h) => h.id), ...rules.ROAD.last]; assert.equal(new Set(all).size, 14); assert.ok(rules.ROAD.hard.every((h) => rules.ROAD.parts[h.part]))
  for (const id of [...all, ...rules.ROAD.fights.first]) for (let seed = 0; seed < 12; seed++) { const s = rules.start(seed, id, 'hard', { deck: rules.DECKS.first, parts: [], lights: 12, of: 12 }); assert.equal(rules.step(s, 'end').state.hull, 12, `${id} ${seed}`) }
})

// ---------------------------------------------------------------- the drilled cards: each does what its text has more than the plain one, and the plain one does not
const foe = (id, kind, f, l, needs, wait = 5, more = {}) => ({ id, kind, side: 'foe', f, l, needs, wait, home: l < 0 ? -1 : 1, to: [f, l], ...(kind === 'fireboat' ? { row: f } : {}), ...more })
const gun = (card, more = {}) => ({ card, ready: true, holds: card.startsWith('shutter') ? 2 : 1, waited: 0, ...more })
/** A board of our own. port, starboard: { 1: 'shell' }, the guns from the bow. */
function board({ port = {}, starboard = {}, foes = [], hand = [], ...more }) {
  const s = rules.start(3, 'three', 'hard', { deck: rules.DECKS.first, parts: [], lights: 12, of: 12 })
  for (const [S, guns] of [['L', port], ['R', starboard]]) for (const [n, c] of Object.entries(guns)) s.guns[S][n - 1] = typeof c === 'string' ? gun(c) : c
  return Object.assign(s, { pieces: foes, late: [], next: 50, turn: 4, hand: hand.map((id, i) => ({ uid: `x${i}`, id })) }, more)
}
const n = (s, g, side = 'port') => rules.see(s).me.loads.find((q) => q.side === side && q.gun === g).n, both = (id, f) => [f(id), f(`${id}*`)], end = (s) => rules.step(s, 'end').state, far = [foe(8, 'gunbarge', 5, 0, 8, 9), foe(9, 'gunbarge', -5, 0, 8, 9)] // two, for the last one alone turns away
test('each drilled card does what its text has more than the plain one', () => {
  assert.deepEqual(both('shell', (id) => n(board({ port: { 2: id, 1: 'shell', 3: 'shell*', 4: 'shell' } }), 2)), [1, 3])
  assert.deepEqual(both('double', (id) => n(end(end(board({ port: { 2: id }, foes: far, helm: { by: 1, in: 1 } }))), 2)), [1, 2])
  assert.deepEqual(both('breath', (id) => n(end(rules.step(board({ port: { 2: 'double' }, foes: far, hand: [id] }), 'card:x0:L0').state), 1)), [1, 3])
  assert.deepEqual(both('lamp', (id) => { const s = rules.step(board({ port: { 1: id, 2: 'shell' }, foes: far, out: ['barge', 'bombers*'] }), 'fire:port').state; return [s.pile.includes(id), s.hand.map((c) => c.id)] }), [[false, ['barge', 'bombers*']], [true, ['barge', 'bombers*']]])
  assert.deepEqual(both('grudge', (id) => n(board({ port: { 1: id }, lost: 6, dark: 3, sprung: 1 }), 1)), [7, 11])
  // the Fire Boat hits guns 3 and 4: the Shutter in gun 4 takes the whole shot, and the open gun 3 costs nothing
  const fire = foe(1, 'fireboat', 0, -4, 4, 0), took = (id) => { const s = end(board({ port: { 4: id }, foes: [fire, ...far] })); return [12 - s.hull, !!s.guns.L[3]] }
  assert.deepEqual(both('shutter', took), [[3, true], [1, true]])
  const toll = (more) => foe(1, 'toll', 0, -4, 1, 0, more)
  // of a Line Boat, a Fire Boat two cells from it and a Chaser far off, the one that knocks it out goes, and the nearest to that one
  assert.deepEqual(both('trap', (id) => end(board({ port: { 3: id }, foes: [toll(), foe(2, 'fireboat', 2, -4, 4, 9), foe(3, 'pilot', -5, 1, 3, 9)] })).pieces.map((p) => p.kind)), [['fireboat', 'pilot'], ['pilot']])
  assert.deepEqual(both('fighters', (id) => { const s = end(board({ foes: [toll({ fighters: 1, flies: id }), ...far] })); return [s.hull, s.out.includes(id), s.pile.concat(s.deck, s.hand.map((c) => c.id)).includes(id)] }), [[12, true, false], [12, false, true]])
  // past a drilled Tug she fires
  assert.deepEqual(both('barge', (id) => { const s = board({ port: { 3: 'shell' }, foes: [toll(), ...far], hand: [id] }); return rules.step(rules.step(s, 'card:x0:L2').state, 'fire:port').state.pieces.some((p) => p.kind === 'toll') }), [true, false])
  const may = (id, foes, more) => rules.legal(board({ foes, hand: [id], ...more })).filter((k) => k.card).map((k) => k.key.slice(8))
  assert.deepEqual(both('bombers', (id) => rules.bombs(board({ foes: [foe(1, 'pilot', -5, 1, 3), ...far], hand: [id] }), 'card:x0:#1').map((q) => [q.in, q.n])), [[[1, 4]], [[0, 4]]])
  assert.deepEqual(both('tow', (id) => may(id, [foe(1, 'pilot', -5, 1, 3), foe(2, 'gunbarge', 5, 0, 8)])), [[], ['#1:-5', '#2:-5', '#1:5', '#2:5']])
  for (const k of ['#1:-5', '#2:5']) { const s = rules.step(board({ foes: [foe(1, 'pilot', -5, 1, 3), foe(2, 'gunbarge', 5, 0, 8)], hand: ['tow*'] }), `card:x0:${k}`).state, q = s.pieces.find((p) => p.id === Number(k[1])); assert.deepEqual([q.f, q.l], k[1] === '1' ? [-2, -4] : [1, 4]) }
  // out of a side of 3 a Torpedo hits for 4: the first Toll Boat takes 1, and what is behind it 3
  assert.deepEqual(both('torpedo', (id) => { let s = rules.step(board({ port: { 1: 'shell', 2: 'shell', 3: 'shell' }, foes: [foe(1, 'toll', 0, -3, 1, 5), foe(2, 'pilot', 0, -4, 3, 5), ...far], hand: [id] }), 'card:x0:L2').state; s = end(s); return s.pieces.filter((p) => p.side === 'foe').length - 2 }), [1, 0])
})
test("each of the road's sixteen more cards does what it says, and the drilled one more", () => {
  const shells = (...g) => Object.fromEntries(g.map((k) => [k, 'shell'])), line = (id, f, l, more) => foe(id, 'toll', f, l, 1, 5, more), play = (s, key) => rules.step(s, key).state, kinds = (s) => s.pieces.filter((p) => p.side === 'foe' && Math.abs(p.f) < 5).map((p) => p.kind)
  // One Great Side
  assert.deepEqual(both('allfive', (id) => [n(board({ port: { 1: id, ...shells(2, 3, 4) } }), 1), n(board({ port: { 1: id, ...shells(2, 3, 4, 5) } }), 1)]), [[1, 3], [3, 3]])
  assert.deepEqual(both('follow', (id) => { const s = play(board({ port: shells(1, 2, 3), hand: [id], foes: far }), 'card:x0:L3'); return [s.orders, play(board({ port: shells(1, 2), hand: [id], foes: far }), 'card:x0:L3').orders, rules.see(s).me.power.port] }), [[3, 2, 3], [3, 2, 4]])
  const row = [foe(1, 'fireboat', 0, -4, 4), foe(2, 'fireboat', 0, -5, 4), ...far] // two behind each other before gun 3, and a side of 5
  assert.deepEqual(both('runon', (id) => kinds(play(board({ port: { 3: id, ...shells(1, 2, 4, 5) }, foes: row }), 'fire:port'))), [[], []])
  assert.deepEqual(both('runon', (id) => kinds(play(board({ port: { 1: id, ...shells(2, 3, 4, 5) }, foes: row }), 'fire:port'))), [['fireboat'], []])
  assert.deepEqual(both('reload', (id) => { const s = play(board({ port: { 1: id, 2: 'shell' }, foes: far, hand: ['shell'] }), 'fire:port'); return [s.orders, rules.legal(s).some((k) => k.key === 'card:x0:L1')] }), [[3, true], [4, true]])
  assert.deepEqual(both('weight', (id) => { const s = board({ port: { 1: id, ...shells(2, 3) }, foes: far }), t = play(s, 'fire:port'); return [rules.see(s).me.power.port, t.out.includes(id), t.pile.includes(id)] }), [[4, true, false], [4, false, true]])
  // The Boats
  assert.deepEqual(both('castoff', (id) => { let s = play(board({ hand: [id, 'bombers', 'fighters'], foes: [line(1, 0, 4), ...far] }), 'card:x0:all'); s = play(play(s, 'card:x1:#8'), 'card:x2:#1'); const o = s.orders; s = end(s); s.hand = [{ uid: 'y', id: 'bombers' }]; return [o, play(s, 'card:y:#9').orders] }), [[3, 2], [3, 3]])
  assert.deepEqual(both('convoy', (id) => [0, 1, 2].map((k) => n(board({ port: { 1: id }, out: ['bombers', 'shell'], foes: [line(1, 0, 4, { fighters: k > 0 ? 1 : 0, flies: 'fighters' }), line(2, 1, 4, { bombers: k > 1 ? 1 : 0, bombs: 'bombers', due: 2 }), ...far] }), 1))), [[1, 2, 3], [2, 3, 4]])
  // on an 8 with Fighters out as well: 6 wrecks it; then it is home, or on the nearest
  assert.deepEqual(both('spotter', (id) => { let s = play(board({ port: { 3: 'plate' }, foes: [foe(1, 'laden', 0, -4, 8), foe(2, 'pilot', 2, -5, 3, 5, { fighters: 1, flies: 'fighters' }), ...far], hand: [id] }), 'card:x0:#1'); const size = rules.see(s).foes[0].hull; s.guns.L[2].took = 3; s = play(s, 'fire:port'); return [size, kinds(s), s.pile.includes(id), s.pieces.find((p) => p.kind === 'pilot').spotter] }), [[6, ['pilot'], true, undefined], [6, ['pilot'], false, 'spotter*']])
  assert.deepEqual(both('empty', (id) => { const s = play(board({ hand: [id], foes: [foe(1, 'pilot', 0, -4, 3), foe(2, 'fireboat', 0, 4, 4, 5, { fighters: 1, flies: 'fighters' }), ...far] }), 'card:x0:#1'); return [kinds(s), s.out.includes(id)] }), [[['fireboat'], true], [['fireboat'], false]])
  assert.deepEqual(both('allboats', (id) => { const s = board({ hand: [id], foes: [foe(1, 'breaker', 0, -4, 5, 5, { bombers: 1, bombs: 'bombers', due: 2 }), line(2, 0, 4, { fighters: 1, flies: 'fighters' }), ...far] }), t = play(s, 'card:x0:#1'); return [kinds(t), t.out.includes(id)] }), [[['toll'], true], [['toll'], false]])
  assert.ok(!rules.legal(board({ hand: ['allboats'], foes: far })).some((k) => k.card)) // nobody is out
  // Give It Back
  const shot = (f, more) => foe(1, 'toll', f, -4, 1, 0, more)
  assert.deepEqual(both('plate', (id) => { const s = end(board({ port: { 3: gun(id, { holds: 3 }), 4: 'shutter' }, foes: [shot(0), foe(2, 'toll', -1, -4, 1, 0), ...far] })); return [s.guns.L[2].holds, n(s, 3)] }), [[2, 3], [2, 5]])
  const lost = { out: ['shell', 'trap', 'grudge'], fallen: ['trap', 'grudge'] }
  assert.deepEqual(both('putback', (id) => { const s = play(board({ hand: [id], foes: far, ...lost }), 'card:x0:all'); return [s.orders, s.hand.map((c) => c.id), s.out, play(s, `card:${s.hand[0].uid}:L0`).orders] }), [[3, ['grudge'], ['shell', 'trap'], 2], [3, ['trap', 'grudge'], ['shell'], 2]])
  assert.ok(!rules.legal(board({ hand: ['putback'], foes: far })).some((k) => k.card)) // none is out
  assert.deepEqual(both('gap', (id) => [1, 2, 3].map((g) => n(board({ port: { [g]: id }, gaps: { L0: 1 } }), g))), [[3, 1, 1], [3, 3, 1]])
  // the Line Boat that knocks it out is wrecked by a shot of 3; with the drilled one the Charges fire too, and the Chaser before gun 1 goes
  assert.deepEqual(both('word', (id) => { const s = end(board({ port: { 3: id, 1: 'shell', 2: 'shell' }, foes: [shot(0), foe(2, 'pilot', 2, -4, 3, 9), ...far] })); return [s.pieces.some((p) => p.kind === 'toll'), s.pieces.some((p) => p.kind === 'pilot'), s.pile.filter((c) => c === 'shell').length, s.out] }), [[false, true, 0, ['word']], [false, false, 2, ['word*']]])
  assert.deepEqual(both('reckon', (id) => { let s = end(board({ port: { 3: 'shell', 1: id }, foes: [shot(0), ...far] })); const a = n(s, 1); s = end(s); return [a, n(s, 1)] }), [[4, 1], [4, 4]])
  assert.equal(rules.see(play(board({ hand: ['reckon'], foes: far, fell: 2 }), 'card:x0:L0')).me.power.port, 7) // it fires in the turn it is laid
  assert.deepEqual(both('pays', (id) => { const s = end(play(board({ hand: [id], foes: [shot(0), foe(2, 'toll', 0, 4, 1, 3), ...far] }), 'card:x0:all')); return [12 - s.hull, s.pieces.filter((p) => p.kind === 'toll').length, s.out] }), [[2, 1, ['pays']], [0, 1, ['pays*']]])
})
test('each part on her deck gives what it says and takes what it says', () => {
  const with_ = (id, spec) => [[], [id]].map((parts) => board({ ...spec, parts: Array.from({ length: 5 }, (_, g) => parts.find((q) => rules.ROAD.seats[q] === g) ?? null) })), power = (s) => rules.see(s).me.power.port, lost = (s) => 12 - end(s).hull
  const toll = (f, more) => foe(1, 'toll', f, -4, 1, 0, more), shells = (...g) => Object.fromEntries(g.map((k) => [k, 'shell']))
  // on a loaded gun and on an open one, there and beside there
  assert.deepEqual([{ port: { 1: 'shell' }, foes: [toll(2), ...far] }, { foes: [toll(2), ...far] }, { foes: [toll(-1), ...far] }].map((spec) => with_('battery', spec).map(lost)), [[1, 2], [2, 3], [2, 2]])
  assert.deepEqual(with_('mast', { port: shells(1), foes: [foe(1, 'toll', 0, 4, 1, 5, { fighters: 1, flies: 'fighters' }), ...far] }).map(power), [1, 4]); assert.deepEqual([shells(1), shells(1, 2, 3)].map((port) => with_('mast', { port, foes: far }).map(power)), [[1, 1], [3, 2]])
  assert.deepEqual(with_('ironbow', { foes: [foe(1, 'breaker', 4, 0, 5, 0, { hits: 1 }), foe(2, 'toll', 0, 4, 1), foe(3, 'toll', 0, -4, 1)] }).map((s) => end(s).pieces.some((p) => p.kind === 'breaker')), [true, false])
  assert.deepEqual(with_('ironbow', { foes: [foe(1, 'gunbarge', 5, 0, 8, 0), ...far.slice(1)] }).map(lost), [5, 6])
  assert.deepEqual([['fireboat', 4], ['laden', 8]].map(([kind, needs]) => with_('ironbow', { foes: [foe(1, kind, 4, 0, needs, 9), foe(2, 'toll', 0, 4, 1)] }).map((s) => end(s).pieces.some((p) => p.kind === kind))), [[true, false], [true, true]])
  assert.deepEqual(with_('doors', { port: { 3: 'shell' }, foes: [toll(0), ...far] }).map((s) => [lost(s), end(s).pieces.some((p) => p.kind === 'toll')]), [[1, true], [1, false]]); assert.deepEqual(with_('doors', { foes: [toll(0), ...far] }).map(lost), [2, 3])
  assert.deepEqual(with_('doors', { port: { 3: 'shutter' }, foes: [toll(0), ...far] }).map((s) => [end(s).guns.L[2]?.card, end(s).pieces.some((p) => p.kind === 'toll')]), [['shutter', true], ['shutter', false]]) // the card need not fall
  assert.deepEqual(with_('gallery', { port: shells(1, 2, 3, 4, 5), foes: far }).map(power), [5, 9]); assert.deepEqual(with_('gallery', { port: shells(1, 2, 3, 4), foes: far }).map(power), [4, 8]); assert.deepEqual(with_('gallery', { port: shells(1, 2, 3), foes: far }).map(power), [3, 7]); assert.deepEqual(with_('gallery', { port: shells(1, 2), foes: far }).map(power), [2, 0])
  assert.deepEqual(with_('gallery', { port: { ...shells(2, 3), 1: 'lamp' }, foes: far }).map(power), [2, 6]) // every loaded card is a gun there, also a Roll Call that counts 0. (A person, 2026-12-23: "four guns loaded and the 4 did not come".)
  assert.deepEqual([1, 2].map((g) => with_('magazine', { port: shells(g), foes: far }).map(power)), [[1, 1], [1, 2]])
  assert.deepEqual(with_('bench', { port: { 3: 'gap', 1: 'reckon' }, foes: [toll(0), foe(2, 'toll', 2, -4, 1, 1), ...far] }).map((s) => { const a = end(s), b = end(a); return [a.hand.some((c) => c.id === 'gap'), b.hand.some((c) => c.id === 'reckon') && b.out.length === 0] }), [[false, false], [true, true]])
  assert.equal(with_('bench', { port: { 3: 'gap', 1: 'reckon' }, foes: [toll(0), foe(2, 'toll', 2, -4, 1, 0), ...far] }).map((s) => end(s).hand.filter((c) => ['gap', 'reckon'].includes(c.id)).length).join(), '0,2') // every one of a turn
  const starts = (...parts) => rules.start(3, 'three', 'hard', { deck: rules.DECKS.first, parts, lights: 12, of: 12 })
  assert.deepEqual([starts(), end(end(starts('deck'))), starts('bench')].map((s) => [s.hand.length, s.hand.filter((c) => c.own).length, end(s).hand.length]), [[5, 0, 5], [5, 1, 5], [4, 0, 5]])
  assert.deepEqual([starts(), starts('boatyard')].map((s) => [rules.see(s).small.filter((q) => q.kind === 'barge').length, rules.step(s, 'wheel:1').state.orders]), [[0, 2], [2, 1]])
  const third = end(end(starts('deck'))), own = third.hand.find((c) => c.own); assert.equal(rules.step(third, rules.legal(third).find((k) => k.card === own.uid).key).state.orders, third.orders - 1) // an order, as for any others
  for (const id of [...Object.keys(rules.ROAD.parts), ...rules.ROAD.ways]) assert.ok(rules.ROAD.seats[id] >= 0 && WORDS.parts[id].text && WORDS.parts[id].text.length < 137, id) // a longer one covers its own price at the Works (a person, 2026-12-23)
})
test('what a person did not see before they fired and swung is told', () => { // 23 December: their Roll Call called the Bombers home before they struck; three rows at the wheel were alike, and none said why
  const s = board({ port: { 1: 'lamp', 2: 'shell' }, starboard: { 1: 'shell' }, foes: [foe(1, 'toll', 0, 4, 1, 5, { bombers: 1, bombs: 'bombers', due: 2 }), foe(2, 'fireboat', 0, -4, 5), ...far] })
  assert.deepEqual(rules.see(s).me.calls, { port: ['bombers'], starboard: [] }); assert.equal(rules.step(s, 'fire:port').state.pieces.some((p) => p.bombers), false)
  assert.deepEqual([0, 1].map((wait) => rules.see(board({ foes: [foe(1, 'tug', 0, 4, 2, wait), ...far], helm: { by: 1, in: 1 } })).me.orders.map((o) => o.held).filter(Boolean)), [[WORDS.held], []])
})
test('at the chain a line holds the wheel, coming up against it makes it smaller, and whoever breaks it is through', () => {
  const chain = (f, l, needs, wait) => foe(1, 'chain', f, l, needs, wait), tug = (wait) => foe(2, 'tug', 0, 4, 2, wait), helm = { by: 1, in: 1 }
  assert.deepEqual([1, 0].map((wait) => { const s = end(board({ foes: [chain(5, 0, 10, 5), tug(wait)], helm })); return [s.face !== 3, !!s.helm] }), [[true, false], [false, true]])
  const s = end(board({ foes: [chain(5, 0, 10, 0), tug(1)] })); assert.deepEqual([12 - s.hull, s.pieces[0].needs, s.pieces[0].wait], [3, 8, 2]) // every third turn
  const side = board({ port: Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, 'shell'])), foes: [chain(0, -4, 6, 5), tug(0)], late: [{ t: 9, kind: 'toll', f: 0, l: 4, wait: 1 }] })
  assert.deepEqual([rules.step(side, 'fire:port').state.over, rules.step({ ...side, pieces: [chain(0, -4, 5, 5), tug(0)] }, 'fire:port').state.over], [null, 'won'])
  assert.equal(end(board({ foes: [chain(5, 0, 10, 5)] })).over, null) // alone, it does not turn away
})
test('the first line of a fight on Hard is true for the parts she has', () => { // 23 December: it said "The wheel answers one turn late" to somebody with the Anchor, and an Iron Bow made the shot dearer than it said
  for (const part of [null, 'anchor', 'ironbow']) for (const kind of ['gunbarge', 'chain']) {
    const parts = part ? [part] : [], s = { ...board({ foes: [foe(1, kind, 5, 0, 12, 0), foe(2, 'toll', 0, 4, 2, 9)], parts }), turn: 1, delay: part === 'anchor' ? 1 : 2 }, note = rules.see(s).note
    assert.match(note, new RegExp(` ${s.hull - end(s).hull} districts`), note); assert.equal(rules.see(s).falls[0].n, s.hull - end(s).hull)
    if (kind === 'gunbarge') assert.equal(/answers this turn/.test(note), end(rules.step(s, 'wheel:1').state).face !== s.face, note)
  }
})
test('an Anchor swings her at the end of this turn for no order, and then the wheel does not answer for two turns, and says so', () => { // the lead, 2026-12-23: "a great deed, not a habit"
  const here = (s) => [has(s, 'wheel:1'), rules.see(s).idle?.wheel ?? null], far5 = [foe(8, 'gunbarge', 5, 0, 8, 9), foe(9, 'toll', 0, -4, 1, 9)], start = { ...board({ foes: far5, parts: ['anchor'] }), delay: 1 }, ordered = rules.step(start, 'wheel:1').state
  assert.deepEqual([ordered.orders, here(start)], [start.orders, [true, null]]); let s = end(ordered); assert.notEqual(s.face, start.face)
  assert.deepEqual([here(s), here(s = end(s)), here(end(s))], [[false, 'hauling in, 2 turns'], [false, 'hauling in, 1 turn'], [true, null]])
  const plain = end({ ...board({ foes: far5 }), helm: { by: 1, in: 1 } }); assert.deepEqual(here(plain), [true, null]) // without it the wheel is slow and never hauls
})
test('a Powder Boat fires first from where no gun reaches it, at the two guns nearest to it, as the first line says, and then comes beside her', () => {
  for (const [f, l, side, guns] of [[-5, 4, 'starboard', [4, 5]], [5, -4, 'port', [1, 2]]]) {
    const all = Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, 'shell'])), at = (wait, more) => ({ ...board({ foes: [foe(1, 'powder', f, l, 4, wait), ...far], ...more }), turn: 1 }), lost = (loaded) => 12 - end(at(0, { [side]: Object.fromEntries(loaded.map((k) => [k, 'shell'])) })).hull
    assert.ok(rules.see(at(1)).note.includes(`fires in 1 at ${side} guns ${guns.join(' and ')}`)); assert.deepEqual([lost([]), lost(guns), lost([3])], [4, 2, 4])
    const s = rules.step(at(1, { port: all, starboard: all }), `fire:${side}`).state; assert.ok(s.pieces.some((p) => p.kind === 'powder')) // five guns, and none reaches it
    const after = end(end(at(0))).pieces.find((p) => p.kind === 'powder'); assert.ok(Math.abs(after.f) <= 2 && Math.abs(after.l) === 4, `${after.f} ${after.l}`)
  }
})
test('the two others who share its place: one takes an order from the next turn, one shuts two guns with ice for two, and both say so', () => { // the lead, 2026-12-23: "each asking its own question"
  const five = Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, 'shell'])), at = (kind, wait, more) => ({ ...board({ foes: [foe(1, kind, -5, 4, 4, wait), ...far], ...more }), turn: 1 }), power = (s) => rules.see(s).me.power.starboard, laid = (s) => rules.legal(s).filter((k) => /:R[34]$/.test(k.key)).length
  assert.match(rules.see(at('inspect', 1)).note, /comes aboard in 1: one order fewer the turn after/); assert.match(rules.see(at('water', 1)).note, /shuts starboard guns 4 and 5 with ice in 1/)
  let s = end(at('inspect', 0)); assert.deepEqual([s.hull, s.orders, end({ ...s, pieces: s.pieces.filter((p) => p.id !== 1) }).orders], [12, 2, 3])
  // the loaded ones do not fire, the empty ones take no card, for two turns; then all is as it was
  s = end(at('water', 0, { starboard: five })); assert.equal(s.hull, 12); s.pieces = s.pieces.filter((p) => p.id !== 1); const seen = [s, end(s), end(end(s))]; assert.deepEqual(seen.map(power), [3, 3, 5])
  s = end(at('water', 0)); s.pieces = s.pieces.filter((p) => p.id !== 1); assert.deepEqual([s, end(s), end(end(s))].map(laid).map((n) => n > 0), [false, false, true])
  assert.deepEqual(rules.see(s).me.loads.filter((g) => g.ice).map((g) => [g.side, g.gun, g.ice]), [['starboard', 4, 2], ['starboard', 5, 2]])
  for (const kind of ['inspect', 'water']) { const p = end(end(at(kind, 0))).pieces.find((q) => q.id === 1); assert.ok(Math.abs(p.f) <= 2 && Math.abs(p.l) === 4) } // then beside her, where her guns are
})
test('a fight that is won while one is still on its way says that this one turns back', () => { // 23 December: "The last ones run: you win", and a Line Boat had been said to come next turn
  const says = (late, foes) => { const s = board({ foes, late }), t = future(rules, { ...s, turn: 1 }, 1).turns[0]; assert.equal(t.over, 'won'); return WORDS.ran(leaves(t).map((q) => ({ ...q, name: WORDS.kinds[q.kind].name }))) }
  assert.equal(says([{ t: 1, kind: 'toll', f: 0, l: 4, wait: 1 }], []), `the ${WORDS.kinds.toll.name}, on its way here, turns back: you win`)
  assert.equal(says([], [foe(1, 'toll', 0, 4, 2, 9)]), `the ${WORDS.kinds.toll.name} turns away: you win`)
})
test('a deck of every card, plain or drilled, can be played to the end, and every key it offers can be pressed', () => {
  const all = Object.keys(rules.ROAD.drilled)
  for (let seed = 1; seed < 13; seed++) play(seed, seed % 2 ? 'three' : 'behind', { deck: all.filter((_, i) => (i + seed) % 2).concat('shell', 'shell').map((id) => (seed % 4 > 1 ? rules.ROAD.drilled[id] : id)), parts: [], lights: 12, of: 12 }, (s) => { if (seed < 3) for (const k of rules.legal(s)) rules.step(s, k.key); rules.see(s) })
})
test('no two cards of a hand have the same uid, whatever draws in the middle of a turn', () => { // 23 December: the Boat Yard drew one with the uid of a card that lay there, and a press on it laid a Petition into a gun
  const uids = (s) => assert.equal(new Set(s.hand.map((c) => c.uid)).size, s.hand.length, s.hand.map((c) => `${c.uid} ${c.id}`).join(', '))
  for (let seed = 1; seed < 25; seed++) play(seed, 'three', { deck: ['barge', 'barge', 'fighters', 'bombers', 'castoff', 'castoff*', 'spotter', 'empty', 'shell', 'shell', 'petition', 'petition'], parts: ['boatyard'], lights: 12, of: 12 }, uids)
})
test('under a side stands who falls to its shot, and nobody who only leaves later in the same turn', () => { // a player, 2026-12-23: "fire: wrecks Fire Boat" on a side of 1 against a 4
  // Bombers take the one astern at this END, and then the Fire Boat is the last one alone and turns away
  const s = board({ port: { 3: 'shell' }, foes: [foe(1, 'fireboat', 0, -4, 4, 2), foe(2, 'pilot', -5, 1, 3, 2, { bombers: 1, bombs: 'bombers', due: 1 })] }), { shot } = sides(rules, s).port
  assert.equal(shot.hits[0].to, name(s.pieces[0])); assert.deepEqual(shot.gone, []); assert.ok(future(rules, rules.step(s, 'fire:port').state, 1).turns[0].gone.some((e) => e.id === name(s.pieces[0]) && e.why === 'left'))
  let seen = 0
  for (const lineup of ['three', 'behind']) for (let seed = 1; seed < 9; seed++) play(seed, lineup, 'boats', (q) => { for (const [side, { shot: one }] of Object.entries(rules.over(q) ? {} : sides(rules, q))) if (one) { const falls = rules.step(q, `fire:${side}`).events.filter((e) => e.t === 'gone' && !['left', 'home'].includes(e.why) && one.hits.some((h) => h.to === e.id)).map((e) => e.id); assert.deepEqual([...one.gone].sort(), falls.sort()); seen += falls.length } })
  assert.ok(seen > 20, `${seen}`)
})
