// The book of acts, on fights written by hand: one thing that gives an act a turn, one that saves, one that returns, one that denies, and one that does none of it. And that the book changes no choice.
//   SHIP=<a laid build>/yard node --test playtests/acts/slow-ahead/acts.test.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { after, beforeEach, test } from 'node:test'
import { again, short } from './again.mjs'
import { open, ruled } from './build.mjs'
import { ledger } from './ledger.mjs'
import { STOPS } from './others.mjs'
import { begin, fight, his, mind, rebook, run } from './play.mjs'
import { idle, known } from './positions.mjs'

const tree = fileURLToPath(new URL('../../../', import.meta.url)), at = process.env.SHIP ?? (existsSync(`${tree}games/broadside/play`) ? tree : null), skip = at ? false : 'no build: say SHIP=<folder>/yard'
const B = at && (await open(at)), { R, CARDS, FOES, RULES } = B || {}, was = B && { chaser: FOES.chaser, screen: FOES.screen, ahead: RULES.ahead }
beforeEach(() => { if (B) plain() })
function plain() { FOES.chaser = was.chaser; FOES.screen = was.screen; RULES.ahead = was.ahead }
after(() => { if (!B) return; plain(); for (const id of ['planted', 'pair']) delete CARDS[id]; delete R.FOES_OF['test.one']; delete R.CAPTAIN_OF['test.match'] })

/** One foe that never fires and cannot be broken: right behind her, or with `beside` before the guns of her starboard side. She lies still, or goes `ahead` a turn, and then it goes after her. */
function stage({ ahead = 0, beside = false } = {}) { RULES.ahead = ahead; FOES.chaser = { ...was.chaser, size: 99, idle: 1 }; FOES.screen = { ...was.screen, size: 99 }; R.FOES_OF['test.one'] = [beside ? [0, 'screen', 0, 4, 0] : [0, 'chaser', -6, 0, 0]]; R.GROUND_OF['test.one'] = {} }
/** A fight by hand: every turn these cards lie in her hand, and the keys are what `plays` says. */
function by(hand, plays, turns = 5, how) {
  stage(how); let s = R.start(1, 'test.one', 'hard', { deck: ['jammed'], lights: 12, of: 12 }); const L = ledger(B, s)
  for (let i = 1; i <= turns; i++) {
    s = { ...s, hand: hand.map((id, k) => ({ uid: `h${i}.${k}`, id })) }; L.begins(s)
    const press = (key) => { const n = R.step(s, key).state; L.key(0, s, key, n); s = n }
    plays(i, press, (id) => s.hand.find((c) => c.id === id)?.uid, () => s)
    const { state, events } = R.step(s, 'end'); L.end(s, state, events); s = state
  }
  return { t: L.told()[0], rows: L.rows, s }
}
/** Does a gun that has fired stay in its bay in this build, for an order to load it again? */
const empties = B && 'guns' in R.start(1, Object.keys(R.FOES_OF)[0], 'hard', { deck: ['gun'], lights: 12, of: 12 })
const four = (t = {}) => [t.gives ?? 0, t.saves ?? 0, t.returns ?? 0, t.denies ?? 0]
/** A Corvette is laid in turn 1, sent to the foe in turn 2, and works there from then on. */
const beside = (i, press, uid, s) => { if (i === 1) press(`card:${uid('corvette')}:2`); if (i === 2) press(`send:s${s().ships[0].id}:${`f${s().foes[0].id}`}`) }

test('a ship that stays and works saves one act in every turn after the one it was sent in', { skip }, () => {
  const { t, rows } = by(['corvette'], beside); assert.deepEqual(four(t.corvette), [0, 3, 0, 0]); assert.equal(t.corvette.did, 4); assert.deepEqual(rows.map((r) => r.self), [0, 0, 1, 1, 1]); assert.deepEqual(rows.map((r) => r.done), [1, 1, 0, 0, 0])
  const K = CARDS.corvette; CARDS.corvette = { ...K, hits: 0 }; try { assert.deepEqual(four(by(['corvette'], beside).t.corvette), [0, 0, 0, 0], 'without its work it saves nothing') } finally { CARDS.corvette = K }
})
test('an order that lets every ship work twice gives one act a turn for one ship', { skip }, () => {
  const plays = (i, press, uid, s) => { beside(i, press, uid, s); if (i >= 2) press(`card:${uid('planted')}:me`) }
  CARDS.planted = { ...CARDS.again, of: 'again', cost: 0 }; const { t, rows } = by(['corvette', 'planted'], plays); assert.deepEqual(four(t.planted), [4, 0, 0, 0]); assert.deepEqual(four(t.corvette), [0, 3, 0, 0]); assert.deepEqual(rows.map((r) => r.back), [0, 1, 1, 1, 1], 'an order that costs nothing is an act that came within the turn')
  CARDS.planted = { ...CARDS.seal, of: 'seal', cost: 0 }; assert.deepEqual(four(by(['corvette', 'planted'], plays).t.planted), [0, 0, 0, 0], 'without its rule it gives nothing')
})
test('an order that calls a flight home into the hand returns one act a turn', { skip }, () => {
  const plays = (i, press, uid) => { press(`card:${uid('pair')}:1`); press(`card:${uid('planted')}:me`) }
  CARDS.pair = { ...CARDS.fighters, of: 'fighters' }; CARDS.planted = { ...CARDS.aboard, of: 'aboard', cost: 0 }; assert.deepEqual(four(by(['pair', 'planted'], plays).t.planted), [0, 0, 5, 0])
  CARDS.planted = { ...CARDS.seal, of: 'seal', cost: 0 }; assert.deepEqual(four(by(['pair', 'planted'], plays, 4).t.planted), [0, 0, 0, 0])
})
test('an order that holds a foe that would have gone denies one act a turn', { skip }, () => {
  CARDS.planted = { ...CARDS.grapple, of: 'grapple', cost: 0, within: 99, turns: 1 }; const plays = (i, press, uid, s) => press(`card:${uid('planted')}:f${s().foes[0].id}`), { t, rows } = by(['planted'], plays, 5, { ahead: 2 })
  assert.deepEqual(four(t.planted), [0, 0, 0, 4]); assert.deepEqual(rows.map((r) => r.foes), [0, 1, 1, 1, 1].map((n) => ({ meant: n, did: 0, denied: { dead: 0, held: n, other: 0 } })), 'in the first turn it lies where it wants to be')
  const free = by(['jammed'], () => {}, 5, { ahead: 2 }); assert.deepEqual(free.rows.map((r) => r.foes.did), [0, 1, 1, 1, 1], 'left alone it goes every turn')
})
test('a gun that is laid and fired does none of the four', { skip }, () => {
  const plays = (i, press, uid, s) => { const { x, y, face, foes: [f] } = s(), right = (f.y - y) * [1, 0, -1, 0][face] - (f.x - x) * [0, 1, 0, -1][face] > 0; if (i % 3 === 1) press(`card:${uid('gun')}:${right ? 4 : 1}`); if (i % 3 === 2) press('fire') } /* the seed turns port and starboard about */, { t, rows } = by(['gun'], plays, 8, { beside: true })
  assert.deepEqual(four(t.gun), [0, 0, 0, 0]); assert.equal(t.gun.laid, 3); assert.equal(t.gun.did, 3); assert.deepEqual(rows.map((r) => r.self), Array(8).fill(0))
})
test('an empty gun that is loaded again is an order like any other: the shot after it is neither given nor saved', { skip: skip || (!empties && 'this build loads no empty gun') }, () => {
  let bay; const plays = (i, press, uid, s) => { if (i === 1) { const { x, y, face, foes: [f] } = s(); bay = (f.y - y) * [1, 0, -1, 0][face] - (f.x - x) * [0, 1, 0, -1][face] > 0 ? 4 : 1; press(`card:${uid('gun')}:${bay}`) } else press(`load:${bay}`); press('fire') }, { t, rows } = by(['gun'], plays, 4, { beside: true })
  assert.deepEqual(four(t.gun), [0, 0, 0, 0]); assert.deepEqual([t.gun.laid, t.gun.loaded, t.gun.orders, t.gun.did], [1, 3, 4, 4]); assert.deepEqual(rows.map((r) => [r.done, r.orders, r.self]), Array(4).fill([2, 2, 0])); assert.equal(rows[1].acts[0], 'load:gun')
})
test('a ship that works twice for an order gives nothing beyond it, and rests in the next turn', { skip: skip || (RULES.twice === undefined && 'no ship works twice in this build') }, () => {
  const { t, rows } = by(['corvette'], (i, press, uid, s) => { beside(i, press, uid, s); if (i === 3) press(`twice:s${s().ships[0].id}`) })
  assert.deepEqual(four(t.corvette), [0, 2, 0, 0]); assert.deepEqual([t.corvette.orders, t.corvette.twice, t.corvette.did], [2, 1, 3]); assert.deepEqual(rows.map((r) => [r.done, r.self, r.idle]), [[1, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 0]])
})
test('a flight that is sent home is one act returned, whether it is aboard at once or when the turn is over', { skip }, () => {
  const { t } = by(['fighters'], (i, press, uid, s) => { if (i === 1) press(`card:${uid('fighters')}:1`); if (i === 2) press(R.legal(s()).map((k) => k.key).find((k) => /^send:s\d+:b/.test(k))) }, 3); assert.deepEqual(four(t.fighters), [0, 0, 1, 0]); assert.equal(t.fighters.sent, 1)
})
test('a foe that is broken is denied its act in every later turn, and what broke it has the credit', { skip }, () => {
  stage(); FOES.chaser = { ...was.chaser, size: 2, idle: 1 }; R.FOES_OF['test.one'] = [[0, 'chaser', -6, 0, 0], [0, 'chaser', -9, 5, 0]]
  let s = R.start(1, 'test.one', 'hard', { deck: ['jammed'], lights: 12, of: 12 }); FOES.chaser = { ...FOES.chaser, size: 2 }; const L = ledger(B, s), first = s.foes[0].id
  for (let i = 1; i <= 4 && !s.over; i++) { s = { ...s, hand: [{ uid: 'c', id: 'corvette' }] }; L.begins(s); const press = (key) => { const n = R.step(s, key).state; L.key(0, s, key, n); s = n }; if (i === 1) press('card:c:2'); if (i === 2) press(`send:s${s.ships[0].id}:f${first}`); const { state, events } = R.step(s, 'end'); L.end(s, state, events); s = state }
  assert.ok(!s.foes.some((f) => f.id === first)); assert.ok(L.rows.length >= 3); assert.deepEqual(L.rows.map((r) => r.foes.denied.dead), L.rows.map((_, i) => (i > 1 ? 1 : 0))); assert.equal(L.told()[0].corvette.denies, L.rows.reduce((n, r) => n + r.foes.denied.dead, 0))
})
test('his acts are booked as hers are: the same match from both chairs', { skip }, () => {
  RULES.ahead = was.ahead
  const id = Object.keys(R.CAPTAIN_OF)[0], s = R.start(3, id), quick = { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 }, she = (q) => B.answer(R.veiled(q), undefined, quick), he = (q) => B.captain(R.veiled(R.turned(q)), undefined, quick), f = fight(B, s, she, he)
  for (const r of f.rows) { assert.equal(r.foes.did, r.him.done + r.him.self); assert.equal(r.him.foes.did, r.done + r.self); assert.ok(r.orders <= r.fresh && r.him.orders <= r.him.fresh); assert.equal(r.foes.meant, r.foes.did + r.foes.denied.dead + r.foes.denied.held + r.foes.denied.other); assert.ok(r.done <= r.fresh + r.kept + r.back, `turn ${r.turn}: ${r.done} acts out of ${r.fresh}+${r.kept}+${r.back}`) }
})
test('the book changes no choice: the same start with it and without it, act for act', { skip }, () => {
  FOES.chaser = was.chaser; FOES.screen = was.screen; RULES.ahead = was.ahead; const quick = { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 }, she = (q) => (q.him ? B.answer(R.veiled(q), undefined, quick) : mind(B, 'simple')(q)), he = (q) => B.captain(R.veiled(R.turned(q)), undefined, quick), id = Object.keys(R.CAPTAIN_OF).at(-1)
  for (const lineup of [id, R.ROAD.acts[0].first[0]]) { const [a, b] = [true, false].map((book) => fight(B, R.start(5, lineup), she, he, { book, choices: book })); assert.deepEqual(a.keys, b.keys); assert.deepEqual(a.state, b.state) }
})
test('a card taken away is a blank in the same place of the same deck', { skip }, () => {
  const has = { deck: ['gun', 'torpedo', 'corvette', 'gun', 'fighters'], parts: [], lights: 12, of: 12, taken: [] }, id = R.ROAD.acts[0].first[0], a = begin(B, { seed: 9, id, has }), b = begin(B, { seed: 9, id, has }, { without: 'gun' }), all = (s) => [...s.hand.map((c) => c.id), ...s.deck]
  assert.deepEqual(all(b), all(a).map((c) => (c === 'gun' ? 'jammed' : c)))
})

test('a fight booked again out of its keys is the same fight with the same book', { skip }, () => {
  const { stops: [s] } = run(B, 'simple', 2, { acts: 1 }), q = rebook(B, s); assert.deepEqual(q.rows, s.rows); assert.deepEqual(q.told, s.told); assert.throws(() => rebook(B, { ...s, turns: s.turns + 1 }), /another way/)
})
test('a run gone through by its keys ends where it ended, and goes its own way from the first choice that is turned round', { skip }, () => {
  const was = run(B, 'simple', 2, { acts: 1 }), end = ({ end: e, act, day, left, deck, steel }) => ({ e, act, day, left, deck, steel }); assert.deepEqual(end(run(B, 'simple', 2, { acts: 1, book: false, was })), end(was))
  const now = run(B, 'simple', 2, { acts: 1, book: false, was, turned: { stop: STOPS.nocard(B) } }); assert.equal(now.turnedAt, 0); assert.deepEqual(now.deck.length < was.deck.length || now.day !== was.day, true); assert.deepEqual(end(now), end(run(B, 'simple', 2, { acts: 1, book: false, turned: { stop: STOPS.nocard(B) } })), 'the same as thought over from the start')
})
test('a rule of the players is lifted beside the build and not in it: a whole Corvette may be sent home, and only there', { skip: skip || (!ruled(B, 'home') && 'this build has no such rule') }, async () => {
  const L = await open(at, 'home'); assert.notEqual(L.R, B.R); stage(); L.FOES.chaser = { ...FOES.chaser }; const file = join(B.at, 'grid/players/sends.mjs'); assert.ok(readFileSync(file, 'utf8').includes('p.fuel <= 2'))
  const { sendings: plain, look } = await import(pathToFileURL(file).href), { sendings: free } = await import(`${pathToFileURL(file).href}?lifted=home`), { G } = await import(pathToFileURL(join(B.at, 'grid/players/game.mjs')).href)
  let s = R.start(1, 'test.one', 'hard', { deck: ['jammed'], lights: 12, of: 12 }); s = R.step(R.step({ ...s, hand: [{ uid: 'c', id: 'corvette' }] }, 'card:c:2').state, 'end').state; const homes = (f) => f(G, s, s.ships[0], look(G, s)).filter((q) => q.why === 'home').length; assert.equal(homes(plain), 0); assert.ok(homes(free) > 0)
})
test('the positions laid by hand: with no order the turn does not end as the line ends it, for either chair', { skip }, () => {
  for (const p of known(B)) for (const chair of [0, 1]) { const [me, other] = idle(B, p, chair); if (p.end === 'won') assert.equal(other, p.hull[1], p.name); else assert.ok(me < p.hull[0], p.name) }
})

test('a fight with one choice turned round is the same whether what had been thought before is thought again or not', { skip }, async () => {
  const { stops } = run(B, 'strongest', 3, { acts: 1 }), s = stops[0]; for (const turn of ['she:fire', 'she:hide:gun', 'she:home']) assert.deepEqual(await again(B, { match: s.match, turn, was: s.keys }), await again(B, { match: s.match, turn }), turn)
  assert.deepEqual(await again(B, { match: s.match }), short(s), 'and with nothing turned round it is the fight as it was')
})

/** The stops of a run, one after the other: at(state, keys) before each. */
function stopsOf(was, at) { const W = B.road(R); let s = W.start(was.seed, 'hard'), i = 0, j = 0; while (i < was.choices.length && !s.end) { if (s.place === 'fight') { let f = s.fight; for (const k of was.stops[j].keys) f = R.step(f, k).state; j++; s = W.stands(s, f, true); continue } const keys = [...was.choices[i++].did, 'sail']; at(W, s, keys); for (const k of keys) s = W.step(s, k).state } }
const go = (W, s, keys) => keys.reduce((q, k) => W.step(q, k).state, s)
test('the other answers between fights are answers the run takes: a part that is bought or left by a captain has its place and is hers afterwards', { skip }, () => {
  const seen = { buys: 0, part: 0, nothing: 0 }; for (let seed = 1; seed <= 10 && Object.values(seen).some((n) => !n); seed++) stopsOf(run(B, 'simple', seed, { acts: 1 }), (W, s, keys) => {
    const { part, buys, nothing } = Object.fromEntries(Object.keys(seen).map((k) => [k, STOPS[k](B)(W, s, keys)])), plain = go(W, s, keys).parts.length
    if (part) { assert.ok(go(W, s, part).parts.includes(s.here.one.part)); seen.part++ } if (nothing) { const q = go(W, s, nothing); assert.equal(q.parts.length, s.parts.length); assert.equal(q.deck.length, s.deck.length); seen.nothing++ }
    if (buys) { const q = go(W, s, buys), did = buys.filter((k) => k.startsWith('buy:')); assert.ok(did.length && did.every((k) => q.parts.includes(k.slice(4)))); assert.equal(q.parts.length, plain + did.length); seen.buys++ }
  }); assert.ok(Object.values(seen).every(Boolean), `one of each was met: ${JSON.stringify(seen)}`)
})
