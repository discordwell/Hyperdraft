// What a card, a sign or the wiki says is what the fight does, and what the page shows before End turn is the same. Each of these was seen to be otherwise, by two people who played what players ask (24 December 2026). node --test grid/shadow/words.test.mjs, from play/
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { CARDS, PARTS } from './cards.mjs'
import { FOES, W, cell } from './core.mjs'
import { board } from './lessons.mjs'
import { rel } from './ships.mjs'
import { RULE } from './ends/rake.mjs'
import { WORDS } from './words.mjs'

const { see, step } = rules
const press = (s, ...keys) => keys.reduce((q, key) => step(q, key).state, s)
/** End turn: { state, events, tells: what the page showed before it was pressed }. */
const end = (s) => ({ ...step(s, 'end'), tells: see(s) })

test('the Ram: a Breaker straight ahead takes 7 once a turn, however many spaces she shoves it on, and 7 again the turn after', () => {
  const s = { ...board([['breaker', 10, 6, 2, { held: 9 }]]), parts: ['ram'] }, [f] = s.foes, { state, events, tells } = end(s), blows = events.filter((e) => e.t === 'hit' && e.by === 'ram')
  assert.equal(events.filter((e) => e.t === 'shove' && e.by === 'me').length, 2, 'shoved twice'); assert.deepEqual(blows.map((e) => e.n), [PARTS.ram.hits]); assert.equal(tells.foes[0].reached, PARTS.ram.hits); assert.equal(tells.foes[0].ends, null)
  assert.ok(state.foes.some((q) => q.id === f.id)); assert.equal(end({ ...state, foes: state.foes.map((q) => ({ ...q, held: 9 })) }).events.filter((e) => e.t === 'hit' && e.by === 'ram').length, 1)
})

/** A match with nobody out and nothing laid, he far off to one side: t ahead of her, o to her starboard. */
const match = ([t, o, face = 2] = [0, 15], id = 'match.first') => { const s = press(rules.start(1, id, 'hard', { deck: [] }), 'his:'), bare = () => ({ hand: [], deck: [], pile: [], ships: [], helm: null, bays: Array(6).fill(null), guns: Array(6).fill(null) }); [s.him.x, s.him.y] = cell(s, t, o); Object.assign(s.him, bare(), { face: (s.face + face) % 4 }); return Object.assign(s, bare(), { rubble: [], torps: [], foes: [], chains: [] }) }
/** A ship of the one in this chair, at [ahead, to starboard] of `by`. Its id, as the keys name it. */
const out = (s, own, card, by, [t, o], more = {}) => { const K = CARDS[card], [x, y] = cell(by, t, o), p = { id: s.next++, kind: K.of ?? card, card, x, y, face: s.face, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: null, at: null, keep: rel(own, x, y), prey: null, boarded: 0, age: 0, struck: 0, ...more }; own.ships.push(p); return `s${p.id}` }
/** Something of theirs that lies or runs at [ahead, to starboard] of her: a mine, or a torpedo that comes at her bow. */
const lies = (s, kind, [t, o], more = {}) => { const [x, y] = cell(s, t, o), p = { id: s.next++, kind, x, y, face: (s.face + 2) % 4, n: 4, run: 0, turns: 0, hull: 1, ...more }; s.torps.push(p); return p }
const guards = (events) => events.filter((e) => e.t === 'work' && e.how === 'guard').map((e) => e.n)

test('a Guard Flight beside her stops the first hit of a turn whatever it is, a mine she goes over, a torpedo her bow runs into and the arm of The Rake too, and never a ram', () => {
  const small = () => board([['carrier', 30, 6, 2, { held: 99 }]]), PLACES = [[0, 2], [-3, -2], [4, 0], [3, 2]], costs = (make, at, ...of) => { const s = make(); if (at) out(s, s, 'guard', s, at); for (const [kind, where] of of) lies(s, kind, where); const { state, events, tells } = end(s), n = s.lights - state.lights; assert.equal(rules.losses(s, 1)[0].n, n, 'as End turn says'); assert.equal(tells.ships.find((p) => p.card === 'guard')?.does ?? '', guards(events).length ? `Stops ${guards(events)[0]} for her` : ''); return n }
  for (const make of [small, match]) for (const kind of ['mine', 'torpedo']) {
    const one = costs(make, null, [kind, [5, 0]]); assert.ok(one > 0 || (make === match && kind === 'torpedo') /* four plates at her bow */)
    for (const at of PLACES) assert.equal(costs(make, at, [kind, [5, 0]]), 0, `${kind}, the flight at ${at}`)
    assert.equal(costs(make, PLACES[0], ['mine', [4, 1]], [kind, [5, 0]]), one, 'the first and no other')
  }
  const rams = (at) => { const s = match([6, 0, 1]); if (at) out(s, s, 'guard', s, at); const { events } = end(s); assert.deepEqual(guards(events), []); return events.filter((e) => e.t === 'ram').map((e) => [e.dmg, e.cost]) }; assert.equal(rams().length, 1); assert.deepEqual(rams([0, 2]), rams())
  const arm = (at) => { const s = match([-2, 5, 0], 'match.rake'); if (at) out(s, s, 'guard', s, at); const { events } = end(s); return [events.filter((e) => e.t === 'hit' && e.by === 'arm').length, guards(events)] }; assert.deepEqual(arm(), [1, []]); assert.deepEqual(arm([0, -2]), [0, [RULE.takes]])
})

test('a flight with one turn of fuel left goes after nobody by itself: his ship that is sent away leaves it where it is, and it can come home; with two it goes after', () => {
  const sent = (fuel) => { const s = match([0, 16]), his = out(s, s.him, 'tender', s, [0, 9]), hers = out(s, s, 'fighters', s, [0, 8], { fuel, on: s.next - 1 }); s.waits = 1; const [x, y] = cell(s, 0, 12), q = press(s, `his:send:${his}:c${x + s.ox},${y + s.oy}`), v = see(q).ships.find((p) => p.id === hers), [a, b] = cell(q, 0, 8); assert.equal(q.him.ships.length, 1); return { q, hers, stays: v.cell.join() === [a + q.ox, b + q.oy].join(), home: v.bays } }
  const last = sent(1); assert.ok(last.stays); assert.ok(last.home.length); assert.ok(press(last.q, `send:${last.hers}:b${last.home[0]}`).hand.some((c) => c.id === 'fighters'))
  assert.ok(!sent(2).stays)
})

test('the first shot does not stop a Slow Torpedo, a gun\'s no more than a Gunship\'s, hers and his: it runs on with hull 1, and the second is its end; one that Hold Fire stops at her side strikes a turn later', () => {
  const load = (own, card, ...bays) => { for (const b of bays) own.bays[b] = { card, what: 'gun', hull: 1 } }, { hull, hits, run } = CARDS.slow, slow = (s, by, o, mine) => { const [x, y] = cell(by, 0, o); return lies(s, 'torpedo', [0, 0], { x, y, face: (by.face + 3) % 4, card: 'slow', n: hits, run, hull, mine }) }, left = (s, p) => s.torps.find((q) => q.id === p.id)?.hull ?? 0
  for (const his of [false, true]) for (const card of ['gun', 'long']) for (const [bays, stays] of [[[4], hull - 1], [[4, 5], 0]]) { // as she goes on, the bay behind comes before it too
    const s = match([0, 15, 0]), by = his ? s.him : s, p = slow(s, by, 6, his ? 1 : 0); load(by, card, ...bays); by.fire = 1; const { state, events } = end(s); assert.equal(new Set(events.filter((e) => e.t === 'gun').map((e) => e.bay)).size, bays.length); assert.equal(left(state, p), stays, `${card} in ${bays}, ${his ? 'his' : 'hers'}`)
  }
  const s = Object.assign(match(), { aim: 1, still: 2 }), p = slow(s, s, 3, 0); load(s, 'gun', 4); const one = end(s), two = end({ ...one.state, waits: 0 }); assert.equal(left(one.state, p), hull - 1); assert.ok(!one.events.some((e) => e.t === 'hit' && e.to === 'me')); assert.equal(two.events.find((e) => e.t === 'hit' && e.to === 'me')?.n, hits)
})

test('flights keep clear of guns, a Flight of theirs too: a Gun goes off at the Gunship behind it, and with nothing behind it stays loaded; a Close Gun still takes it', () => {
  const flight = ['flight', 7, 8, 2, { held: 9 }], gunship = ['gunboat', 7, 10, 2, { held: 9 }]
  const run = (card, ...foes) => { const s = { ...board(foes, { bays: { 4: card } }), fire: card === 'close' ? 0 : 1 }, { state, events, tells } = end(s), took = s.foes.map((f) => events.filter((e) => e.t === 'hit' && e.to === `f${f.id}`).reduce((n, e) => n + e.n, 0))
    assert.deepEqual(tells.foes.map((f) => f.reached), took, 'as the page says before'); return [!!state.bays[4], ...took] }
  assert.deepEqual(run('gun', flight, gunship), [false, 0, CARDS.gun.brings + CARDS.gun.alone]); assert.deepEqual(run('gun', flight), [true, 0]); assert.deepEqual(run('close', flight), [true, CARDS.close.brings])
})

test('a Lead Flight hits 1 harder for every other ship of its side that is on the same foe, wherever on him that one lies, hers and his; what he could do next turn counts them too, and a Grapple that hangs there is no ship', () => {
  const PLACES = [[4, 0], [0, 2], [-4, 0], [1, -2]], fleet = (his, others) => { const s = match([0, 16]), [own, at] = his ? [s.him, s] : [s, s.him], lead = out(s, own, 'lead', at, [0, -2], { on: 'him', keep: [0, -2] }); for (const [card, where] of others) out(s, own, card, at, where, { on: 'him', keep: where, load: 0 }); return { s, lead } }
  const hits = (his, ...others) => { const { s, lead } = fleet(his, others), { events, tells } = end(s), [e] = events.filter((q) => q.t === 'work' && q.how === 'hit' && q.id === lead); if (!his) assert.equal(tells.ships.find((p) => p.id === lead).work.reduce((n, w) => n + w.n, 0), e.n, 'as it is shown'); return e.n }
  for (const his of [false, true]) { for (const at of PLACES) assert.equal(hits(his, ['bombers', at]), CARDS.lead.hits + 1, `${his ? 'his' : 'hers'}, at ${at}`); assert.equal(hits(his, ...PLACES.map((at) => ['bombers', at])), CARDS.lead.hits + 4); assert.equal(hits(his, ['bombers', [0, 4]]), CARDS.lead.hits); assert.equal(hits(his, ['claw', [0, 2]]), CARDS.lead.hits) }
  // three of his that carry nothing lie at her bow, at her stern and at her other side: next turn his Lead Flight does more for each of them
  const { s } = fleet(true, PLACES.slice(0, 3).map((at) => ['bombers', at])), next = end(s), { most } = next.tells.later, { events } = end(press(next.state, 'his:')), came = events.filter((e) => e.t === 'hit' && e.to === 'me').reduce((n, e) => n + e.dmg, 0); assert.ok(came > 0); assert.ok(most >= came, `told ${most}, came ${came}`)
})

test('Seal the Bays: nothing leaves them, not Fighters either nor what lies on the Launch Rail, hers and his; it stays where it was laid, as the page shows before End turn, and goes out when the next turn ends. The refitted one leaves them open', () => {
  const rail = PARTS.catapult.bay
  for (const [seal, leaves] of [['seal', false], ['seal2', true]]) for (const [card, bay, parts] of [['fighters', 4, []], ['corvette', rail, ['catapult']], ['drones', 1, []], ['torpedo', 1, []]]) {
    const s = Object.assign(match(), { parts, hand: [{ uid: 'a', id: seal }, { uid: 'b', id: card }] }), laid = press(s, 'card:a:me', `card:b:${bay}`), v = see(laid), one = end(laid), two = end(press(one.state, 'his:')), many = (q) => q.ships.length + q.torps.length, at = `${seal}, ${card}`
    if (leaves) { assert.ok(many(one.state) > 0, at); assert.ok(!v.me.seals, at); continue }
    assert.equal(laid.bays[bay]?.card, card, at); assert.ok(v.me.seals); assert.equal(v.me.bays[bay].next, undefined, at); assert.equal(v.ships.length, 0); assert.equal(many(one.state), 0, at); assert.equal(one.state.bays[bay].card, card); assert.equal(many(two.state), CARDS[card].flights ?? 1, at)
  }
  const s = match(), his = { ...s, him: { ...s.him, hand: [{ uid: 'a', id: 'seal' }, { uid: 'b', id: 'fighters' }] } }; assert.equal(press({ ...his, waits: 1 }, 'his:card:a:me;card:b:4').him.ships.length, 0)
})

test('a Minelayer\'s mine goes off under a ship of hers that lies on it, goes over it or is carried onto it, in a small fight as in a match, and under no flight; its box says what it costs', () => {
  const { lays } = FOES.minelayer, small = () => board([['carrier', 30, 6, 2, { held: 99 }]]), took = (make, card, at, mine, ...keys) => { const s = make(), p = out(s, s, card, s, at), q = lies(s, 'mine', mine, { n: lays }), { state, events, tells } = end(press(s, ...keys.map((k) => k(s, p)))), hit = events.filter((e) => e.t === 'hit' && e.by === `s${q.id}`).map((e) => [e.to, e.dmg]); assert.equal(!hit.length, state.torps.some((r) => r.id === q.id), 'it is there, or it went off'); assert.equal(!tells.ships.find((r) => r.id === p).ends, state.ships.some((r) => `s${r.id}` === p), 'as it is shown'); return hit.map(([to, n]) => [to === p, n]) }
  const to = (t, o) => (s, p) => { const [x, y] = cell(s, t, o); return `send:${p}:c${x + s.ox},${y + s.oy}` }
  for (const make of [small, match]) {
    assert.deepEqual(took(make, 'corvette', [0, 5], [0, 7], to(0, 7)), [[true, lays]], 'sent onto it'); assert.deepEqual(took(make, 'corvette', [0, 5], [1, 5]), [[true, lays]], 'carried onto it')
    assert.deepEqual(took(make, 'fighters', [0, 5], [0, 7], to(0, 7)), []); assert.deepEqual(took(make, 'corvette', [0, 5], [0, 8]), [])
  }
  assert.match(WORDS.theirMine.text, new RegExp(`\\b${lays}\\b`)); assert.match(WORDS.kinds.minelayer.text, new RegExp(`\\b${lays}\\b`))
})

test('rubble: a small ship of hers in it is safe from shots and torpedoes, as its box says, and a ship of his that goes to it strikes it', () => {
  assert.match(WORDS.rubble.text.join(' '), /safe from shots and torpedoes/)
  const lost = (hides, ...of) => { const s = match(), p = out(s, s, 'corvette', s, [0, 6], { on: hides ? 'here' : null }), [x, y] = cell(s, 0, 6); if (hides) s.rubble = [y * W + x]; for (const f of of) f(s, p); return !end(s).state.ships.some((q) => `s${q.id}` === p) }
  const torpedo = (s) => lies(s, 'torpedo', [0, 9], { face: 3, run: 6, n: 8 }), bombers = (s, p) => out(s, s.him, 'bombers', s, [0, 7], { on: s.ships[0].id })
  assert.deepEqual([lost(false, torpedo), lost(true, torpedo)], [true, false]); assert.deepEqual([lost(false, bombers), lost(true, bombers)], [true, true])
})

test('a Repair Ship gives no fuel back: what lies within so many spaces of it burns none, is whole again and has its load, and its card says that and no more', () => {
  for (const [id, words] of [['tender', 'two'], ['tender2', 'four']]) {
    for (const face of ['text', 'brief']) { assert.match(WORDS.cards[id][face], new RegExp(`within ${words}\\b.*burn no fuel`)); assert.doesNotMatch(WORDS.cards[id][face], /\bfuels\b|refuel/) }
    const s = match(), near = CARDS[id].mends, tender = out(s, s, id, s, [0, 5]), flight = out(s, s, 'fighters', s, [0, 5 + near], { fuel: 1 }), far = out(s, s, 'fighters', s, [0, 6 + near], { fuel: 2 }), bombers = out(s, s, 'bombers', s, [1, 5], { fuel: 2, load: 0 }), hurt = out(s, s, 'corvette', s, [-1, 5], { hull: 1 }), after = end(s).state, at = (id) => after.ships.find((p) => `s${p.id}` === id)
    assert.ok(at(tender)); assert.deepEqual([at(flight).fuel, at(far).fuel, at(bombers).fuel, at(bombers).load, at(hurt).hull], [1, 1, 2, CARDS.bombers.loads, CARDS.corvette.hull])
  }
})
