// The book of acts, on fights written by hand: one thing that gives an act a turn, one that saves, one that returns, one that denies, and one that does none of it. And that the book changes no choice.
//   SHIP=<a laid build>/yard node --test playtests/acts/slow-ahead/acts.test.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { after, beforeEach, test } from 'node:test'
import { again, short } from './again.mjs'
import { open, ruled } from './build.mjs'
import { cut, door, tell } from './door.mjs'
import { leaves } from './leaves.mjs'
import { ledger } from './ledger.mjs'
import { STOPS, stop, TURNS } from './others.mjs'
import { begin, fight, his, mind, rebook, run } from './play.mjs'
import { idle, known, lay } from './positions.mjs'

const tree = fileURLToPath(new URL('../../../', import.meta.url)), at = process.env.SHIP ?? (existsSync(`${tree}games/broadside/play`) ? tree : null), skip = at ? false : 'no build: say SHIP=<folder>/yard'
const B = at && (await open(at)), { R, CARDS, FOES, RULES } = B || {}, was = B && { chaser: FOES.chaser, screen: FOES.screen, ahead: RULES.ahead }
beforeEach(() => { if (B) plain() })
function plain() { FOES.chaser = was.chaser; FOES.screen = was.screen; RULES.ahead = was.ahead }
after(() => { if (!B) return; plain(); for (const id of ['planted', 'pair']) delete CARDS[id]; delete R.FOES_OF['test.one']; delete R.CAPTAIN_OF['test.match'] })

/** One foe that never fires and cannot be broken: right behind her, or with `beside` before the guns of her starboard side, or `at` [ahead, to starboard]. She lies still, or goes `ahead` a turn, and then it goes after her. */
function stage({ ahead = 0, beside = false, at: lies } = {}) { RULES.ahead = ahead; FOES.chaser = { ...was.chaser, size: 99, idle: 1 }; FOES.screen = { ...was.screen, size: 99 }; R.FOES_OF['test.one'] = [lies || beside ? [0, 'screen', ...(lies ?? [0, 4]), 0] : [0, 'chaser', -6, 0, 0]]; R.GROUND_OF['test.one'] = {} }
/** A fight by hand: every turn these cards lie in her hand, and the keys are what `plays` says. */
function by(hand, plays, turns = 5, how) {
  stage(how); let s = R.start(1, 'test.one', 'hard', { deck: how?.deck ?? ['jammed'], lights: 12, of: 12, parts: how?.parts ?? [] }); const L = ledger(B, s)
  for (let i = 1; i <= turns; i++) {
    s = { ...s, hand: hand.map((id, k) => ({ uid: `h${i}.${k}`, id })) }; L.begins(s)
    const press = (key) => { const n = R.step(s, key).state; L.key(0, s, key, n); s = n }
    plays(i, press, (id) => s.hand.find((c) => c.id === id)?.uid, () => s)
    const { state, events } = R.step(s, 'end'); L.end(s, state, events); s = state
  }
  return { t: L.told()[0], rows: L.rows, s }
}
/** The same against another great ship, five spaces to her starboard: these cards lie in her hand and in his every turn. she, he: (turn, give, state): give(what) orders the first legal key that `what` says yes to. */
function match({ hers = [], theirs = [], she = () => {}, he = () => {}, turns = 3 }) {
  let s = lay(B, { hull: [12, 12], hand: [] }, 0); const L = ledger(B, s), cards = (l, i, w) => l.map((id, k) => ({ uid: `${w}${i}.${k}`, id })), give = (get, set, c) => (what) => { const a = get(), key = R.legal(a).map((l) => l.key).find((k) => what(k, a)); assert.ok(key, `turn ${a.turn}: no such order: ${what}`); const b = R.step(a, key).state; L.key(c, a, key, b); set(b); return key }
  for (let i = 1; i <= turns; i++) {
    s = { ...s, waits: 1, hand: cards(hers, i, 'h'), him: { ...s.him, hand: cards(theirs, i, 'm') } }; L.begins(s); let c = R.turned(s); const keys = [], of = give(() => c, (b) => { c = b }, 1); he(i, (w) => keys.push(of(w)), () => c)
    s = R.step(s, `his:${keys.join(';')}`).state; she(i, give(() => s, (b) => { s = b }, 0), () => s); const { state, events } = R.step(s, 'end'); L.end(s, state, events); s = state
  }
  return { told: L.told(), rows: L.rows, s }
}
/** That card, to that bay if one is said. */
const card = (id, bay) => (k, s) => { const [w, uid, to] = k.split(':'); return w === 'card' && s.hand.find((c) => c.uid === uid)?.id === id && (bay === undefined || to === String(bay)) }
/** That ship, sent to a place that begins so. */
const send = (id, to) => (k, s) => { const p = s.ships.find((q) => k.startsWith(`send:s${q.id}:`)); return p?.card === id && k.split(':').slice(2).join(':').startsWith(to) }
/** The first bay of the side on which the foe lies: the seed turns port and starboard about. */
const side = ({ x, y, face, foes: [f] }) => ((f.y - y) * [1, 0, -1, 0][face] - (f.x - x) * [0, 1, 0, -1][face] > 0 ? 3 : 0)
/** Does a gun that has fired stay in its bay in this build, for an order to load it again? */
const empties = B && 'guns' in R.start(1, Object.keys(R.FOES_OF)[0], 'hard', { deck: ['gun'], lights: 12, of: 12 })
/** Does a loaded gun stop what strikes at its side under Hold Fire? */
const parries = B && readFileSync(join(B.at, 'grid/shadow/core.mjs'), 'utf8').includes('function parry(')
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
test('an order that holds a foe that would have gone denies one act for each time it is given', { skip }, () => {
  CARDS.planted = { ...CARDS.grapple, of: 'grapple', cost: 0, within: 99, turns: 1 }; const plays = (i, press, uid, s) => { const key = `card:${uid('planted')}:f${s().foes[0].id}`; if (R.legal(s()).some((k) => k.key === key)) press(key) }, { t, rows } = by(['planted'], plays, 5, { ahead: 2 })
  assert.deepEqual(four(t.planted), [0, 0, 0, 2]); assert.deepEqual(rows.map(({ foes: { meant, did, denied } }) => ({ meant, did, denied })), [[0, 0], [0, 1], [1, 0], [0, 1], [1, 0]].map(([did, held]) => ({ meant: did + held, did, denied: { dead: 0, held, other: 0 } })), 'in the first turn it lies where it wants to be; what is held is not to be held again')
  const free = by(['jammed'], () => {}, 5, { ahead: 2 }); assert.deepEqual(free.rows.map((r) => r.foes.did), [0, 1, 1, 1, 1], 'left alone it goes every turn')
})
test('a gun that is laid and fired does none of the four', { skip }, () => {
  const plays = (i, press, uid, s) => { if (i % 3 === 1) press(`card:${uid('gun')}:${side(s()) + 1}`); if (i % 3 === 2) press('fire') }, { t, rows } = by(['gun'], plays, 8, { beside: true })
  assert.deepEqual(four(t.gun), [0, 0, 0, 0]); assert.equal(t.gun.laid, 3); assert.equal(t.gun.did, 3); assert.deepEqual(rows.map((r) => r.self), Array(8).fill(0))
})
test('an empty gun that is loaded again is an order like any other: the shot after it is neither given nor saved', { skip: skip || (!empties && 'this build loads no empty gun') }, () => {
  let bay; const plays = (i, press, uid, s) => { if (i === 1) { bay = side(s()) + 1; press(`card:${uid('gun')}:${bay}`) } else press(`load:${bay}`); press('fire') }, { t, rows } = by(['gun'], plays, 4, { beside: true })
  assert.deepEqual(four(t.gun), [0, 0, 0, 0]); assert.deepEqual([t.gun.laid, t.gun.loaded, t.gun.orders, t.gun.did], [1, 3, 4, 4]); assert.deepEqual(rows.map((r) => [r.done, r.orders, r.self]), Array(4).fill([2, 2, 0])); assert.equal(rows[1].acts[0], 'load:gun')
})
test('a ship that works twice for an order gives nothing beyond it, and rests in the next turn', { skip: skip || (RULES.twice === undefined && 'no ship works twice in this build') }, () => {
  const { t, rows } = by(['corvette'], (i, press, uid, s) => { beside(i, press, uid, s); if (i === 3) press(`twice:s${s().ships[0].id}`) })
  assert.deepEqual(four(t.corvette), [0, 2, 0, 0]); assert.deepEqual([t.corvette.orders, t.corvette.twice, t.corvette.did], [2, 1, 3]); assert.deepEqual(rows.map((r) => [r.done, r.self, r.idle]), [[1, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 0]])
})
test('a flight that is sent home is one act returned, whether it is aboard at once or when the turn is over', { skip }, () => {
  const { t } = by(['fighters'], (i, press, uid, s) => { if (i === 1) press(`card:${uid('fighters')}:1`); if (i === 2) press(R.legal(s()).map((k) => k.key).find((k) => /^send:s\d+:b/.test(k))) }, 3); assert.deepEqual(four(t.fighters), [0, 0, 1, 0]); assert.equal(t.fighters.sent, 1)
})
test('the second ship out of one bay is given once, when it does something, and saves nothing by its first deed', { skip }, () => {
  const plays = (send) => (i, press, uid, s) => { if (i === 1) press(`card:${uid('drones')}:1`); if (send && i === 2) for (const p of s().ships) press(R.legal(s()).map((k) => k.key).find((k) => k.startsWith(`send:s${p.id}:f`))) }
  const { t } = by(['drones'], plays(true), 4, { at: [0, -4] }); assert.equal(t.drones.laid, 1); assert.deepEqual([t.drones.free, t.drones.gives], [1, 1]); assert.equal(t.drones.did, 6, 'two of them in three turns'); assert.equal(t.drones.saves, 4, 'an order was behind the first deed of each')
  const still = by(['drones'], plays(false), 4).t.drones; assert.deepEqual([still.free, still.gives ?? 0], [1, 0], 'it lies there and does nothing: nothing is given')
  const once = by(['drones'], (i, press, uid, s) => { if (i === 1) { press(`card:${uid('drones')}:0`); assert.equal(s().ships.length, 2, 'off the Catapult both are out at once') } if (i === 2) for (const p of s().ships) press(R.legal(s()).map((k) => k.key).find((k) => k.startsWith(`send:s${p.id}:`))) }, 2, { at: [0, -4], parts: ['catapult'] }).t.drones; assert.deepEqual([once.free, once.gives], [1, 1])
})
test('a torpedo that a ship lets go is given when it strikes somebody, and not when it runs past', { skip }, () => {
  const plays = (i, press, uid, s) => { if (i === 1) press(`card:${uid('destroyer2')}:${side(s()) + 1}`) }, hit = by(['destroyer2'], plays, 5, { at: [8, 2] }), past = by(['destroyer2'], plays, 5, { at: [-8, 2] })
  assert.ok(hit.t.destroyer2.free >= 3); assert.ok(hit.t.destroyer2.gives >= 1 && hit.t.destroyer2.gives < hit.t.destroyer2.free, 'the last ones are still on their way'); assert.equal(past.t.destroyer2.free, hit.t.destroyer2.free); assert.deepEqual(four(past.t.destroyer2), [0, 0, 0, 0]); assert.equal(past.rows.reduce((n, r) => n + r.self, 0), 0)
})
test('the torpedoes of one card beside the first are given when they strike', { skip }, () => {
  const lays = match({ hers: ['spread'], turns: 3, she: (i, give) => { if (i === 1) give(card('spread', 4)) } }).told[0].spread; assert.deepEqual([lays.laid, lays.free, lays.gives], [1, 2, 2]); const past = by(['spread'], (i, press, uid, s) => { if (i === 1) press(`card:${uid('spread')}:${4 - side(s())}`) }, 3, { at: [0, 4] }).t.spread; assert.deepEqual([past.free, past.gives ?? 0], [2, 0])
})
test('a card laid in the tube at the bow is booked as itself, and what runs beside its first torpedo is given', { skip: skip || (!('tube' in lay(B, { hull: [12, 12], hand: [] }, 0)) && 'no tube at the bow in this build') }, () => {
  const lays = (id) => by([id], (i, press, uid) => { if (i === 1) press(`card:${uid(id)}:bow`) }, 3, { at: [6, 0] }).t, slow = lays('slow2'), wide = lays('spread')
  assert.deepEqual([slow.slow2.laid, slow.slow2.did, slow.slow2.free ?? 0, slow.torpedo], [1, 1, 0, undefined]); assert.deepEqual([wide.spread.laid, wide.spread.free, wide.torpedo], [1, 2, undefined])
})
test('a gun that a part lays ready is given when it hits', { skip: skip || (!B?.PARTS.gundeck.bays && 'no part lays a gun in this build') }, () => {
  const fires = (i, press) => { if (i % 2 === 0) press('fire') }, deck = by([], fires, 4, { beside: true, parts: ['gundeck'] }).t['part:gundeck'], none = by([], fires, 4, { parts: ['gundeck'] }).t['part:gundeck'] ?? {}
  assert.ok(deck.free > deck.gives); assert.equal(deck.gives, 2, 'two shots, no gun laid'); assert.equal(none.gives ?? 0, 0)
})
test('a gun that goes off by itself and stays loaded because of a part: every shot after the first is given by the part, and none by Hold Fire', { skip: skip || (!B?.PARTS.gundeck.reach && 'no part does that in this build') }, () => {
  const shots = (parts, beside = true) => by(['gun'], (i, press, uid, s) => { if (i === 1) press(`card:${uid('gun')}:${side(s()) + 1}`) }, 4, { beside, parts }), { t, rows } = shots(['gundeck'])
  assert.deepEqual([t.gun.laid, t.gun.did], [1, 4]); assert.deepEqual(four(t.gun), [0, 0, 0, 0]); assert.equal(t['part:gundeck'].gives, 3); assert.equal(t.hold, undefined); assert.deepEqual(rows.map((r) => r.self), [1, 1, 1, 1])
  assert.equal(shots([]).t.gun.did ?? 0, 0, 'without the part it waits for Fire'); assert.equal(shots(['gundeck'], false).t['part:gundeck']?.gives ?? 0, 0, 'nobody lies before it')
})
test('a torpedo that a loaded gun stops under Hold Fire is denied by Hold Fire, and the gun has done nothing', { skip: skip || (!parries && 'Hold Fire stops nothing in this build') }, () => {
  const fight = (holds) => match({ hers: ['gun', 'hold'], theirs: ['torpedo'], turns: 3, she: (i, give) => { if (i === 1) give(card('gun', 4)); if (holds) give(card('hold')) }, he: (i, give) => { if (i === 1) give(card('torpedo', 1)) } })
  const held = fight(true), ran = fight(false); assert.equal(held.told[0].hold.denies, 1); assert.equal(held.told[0].hold.did, 1); assert.deepEqual([held.told[0].gun.did ?? 0, held.told[0].gun.denies ?? 0, held.told[0].hold.free ?? 0], [0, 0, 0]); assert.equal(held.told[1].torpedo.lost, 1); assert.equal(ran.told[1].torpedo.did, 1)
})
test('a flight that a part brings is given when it is sent', { skip: skip || (!B?.PARTS.patrol && 'no part brings a flight in this build') }, () => {
  const out = by([], (i, press, uid, s) => { if (i === 2) press(R.legal(s()).map((k) => k.key).find((k) => /^send:s\d+:f/.test(k))) }, 3, { parts: ['patrol'] }).t['part:patrol']; assert.deepEqual([out.free, out.gives], [1, 1])
})
test('a torpedo that a part lays ready is not given if nobody lies in its way', { skip: skip || (!B?.PARTS.magazine.bays && 'no part lays a torpedo in this build') }, () => {
  const past = by([], () => {}, 3, { parts: ['magazine'] }).t['part:magazine']; assert.deepEqual([past.free, past.gives ?? 0], [2, 0])
})
test('a card that Scramble brings is given when it is laid', { skip }, () => {
  const fight = (lays) => match({ hers: ['scramble'], turns: 1, she: (i, give, s) => { s().deck.splice(0, 9, 'fighters', 'fighters', 'jammed', 'jammed'); give(card('scramble')); if (lays) for (const _ of [1, 2]) give(card('fighters')) } }).told[0]
  assert.equal(fight(true).scramble.gives, 2); assert.equal(fight(false).scramble.gives ?? 0, 0)
})
test('a torpedo that is shot down is one act denied, and whoever shot it has the credit', { skip }, () => {
  const lays = (i, give) => { if (i === 1) give(card('torpedo', 4)) }, clears = (i, give, s) => { if (i === 2) { give(card('fighters')); give((k, own) => k.startsWith('send:') && own.torps.some((t) => k.endsWith(`:s${t.id}`))) } }
  const shot = match({ hers: ['torpedo'], theirs: ['fighters'], she: lays, he: clears }), ran = match({ hers: ['torpedo'], theirs: ['fighters'], she: lays })
  assert.deepEqual(shot.rows.map((r) => r.him.foes.denied.dead), [0, 1, 0]); assert.equal(shot.told[1].fighters.denies, 1); assert.deepEqual([shot.told[0].torpedo.lost, shot.told[0].torpedo.did ?? 0], [1, 0]); assert.equal(ran.told[0].torpedo.did, 1); assert.deepEqual(ran.rows.map((r) => r.him.foes.denied.dead), [0, 0, 0])
})
test('a gun that fired and stays loaded is given by the order that kept it, when it hits again', { skip }, () => {
  const keeps = CARDS.hold2.stays ? 'hold2' : 'hold', shots = (hold) => match({ hers: ['gun', keeps], turns: 3, she: (i, give) => { if (i === 1) { give(card('gun', 4)); if (hold) give(card(keeps)) } else if (i === 2 || hold) give((k) => k === 'fire') } }).told[0]
  const kept = shots(true); assert.deepEqual([kept.gun.laid, kept.gun.did], [1, 2]); assert.deepEqual([kept[keeps].free, kept[keeps].gives], [1, 1]); assert.equal(shots(false).gun.did, 1)
})
test('a Repair Ship returns every deed of a flight beyond its own load', { skip }, () => {
  const works = (mends) => match({ hers: ['bombers', 'tender2'], turns: 4, she: (i, give) => { if (i === 1) { give(card('bombers', 4)); if (mends) give(card('tender2', 5)) } if (i === 2) { give(send('bombers', 'him:0')); if (mends) give(send('tender2', 'him:1')) } } }).told[0]
  const w = works(true); assert.equal(w.bombers.did, 3); assert.equal(w.tender2.returns, 2, 'the first bombs were its own'); assert.equal(works(false).bombers.did, 1)
})
test('an order that lets the torpedoes run twice gives one act for each that runs on', { skip }, () => {
  const plays = (rerun) => (i, press, uid) => { if (i === 1) press(`card:${uid('torpedo')}:1`); if (i === 2 && rerun) press(`card:${uid('rerun')}:me`) }; assert.equal(by(['torpedo', 'rerun'], plays(true), 3).t.rerun.gives, 1); assert.equal(by(['torpedo', 'rerun'], plays(false), 3).t.rerun, undefined)
})
test('how often a ship that is out acts is told beside what the dead are denied', { skip }, () => {
  const { rows } = by(['corvette'], beside); assert.deepEqual(rows.map((r) => r.foes.out['foe:chaser']), Array(5).fill([1, 0]))
  const two = match({ hers: ['corvette'], turns: 4, she: (i, give) => { if (i === 1) give(card('corvette', 4)); if (i === 3) give(send('corvette', 'c')) } }); assert.deepEqual(two.rows.map((r) => r.him.foes.out.corvette), [undefined, [1, 0], [1, 1], [1, 0]])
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
test('a match begun again from its door goes as it went in the run, and says the hull at the end of every turn', { skip }, () => {
  const r = run(B, 'strongest', 3, { acts: 1, book: false }), of = r.stops.find((q) => R.CAPTAIN_OF[q.case]), [d] = cut([r], of.case), f = door(B, d)
  assert.deepEqual({ how: f.how, before: f.before, left: f.left, turns: f.turns }, d.was); assert.equal(f.hull.length, f.turns); assert.equal(f.hull.at(-1), f.left)
})
test('what is told of the doors: how many were lost, and what he took before and after the turn he is to get heavy in', () => {
  const row = (how, hull) => ({ how, before: 12, left: hull.at(-1), turns: hull.length, hull }), said = tell([row('won', [12, 12, 11, 10, 8, 7]), row('lost', [12, 10, 10, 8, 3, 0]), row('won', [12, 12, 12]), row('away', [12, 12, 12, 12, 12])], 5)
  assert.match(said, /^4 matches: lost 1, 25 of 100 .*got away 1\n/); assert.match(said, /hull he took: 4\.3 a match, 1\.5 of it before turn 5; 5\.0 turns; 3 of 4 came to turn 5/); assert.match(said, /ended in turn 6$/)
})

/** Can these orders be given one after the other? */
const allowed = (s, keys) => { for (const k of keys) { assert.ok(R.legal(s).some((l) => l.key === k), `cannot ${k} after ${keys.join(' ')}`); s = R.step(s, k).state } return s }
test('never sending a ship home does not lay the card that only a ship sent home would have brought', { skip }, () => {
  const home = /^send:s\d+:b\d/, s = [1, 2].reduce((q, i) => R.step(i === 1 ? R.step({ ...q, hand: [{ uid: 'c', id: 'corvette' }] }, 'card:c:4').state : q, 'end').state, (stage(), R.start(1, 'test.one', 'hard', { deck: ['jammed'], lights: 12, of: 12 })))
  /** Sends it home and lays it again, if it is in the hand by then; with no ship to send, a swing. */
  let asked = 0; const base = (own) => { const at = R.legal(own).map((l) => l.key).find((k) => home.test(k)); if (asked++ || !at) return ['wheel:1']; const back = R.step(own, at).state.hand.find((c) => c.id === 'corvette'); return [at, `card:${back?.uid ?? 'gone'}:4`] }
  const keys = TURNS.nohome()({ R, base })(s); assert.ok(!keys.some((k) => home.test(k))); allowed(s, keys); assert.deepEqual(keys, ['wheel:1'], 'it thinks again from there')
})
test('sending home whoever is hurt, empty or at the end of its fuel sends those and no others', { skip }, () => {
  const s = R.step(lay(B, { hull: [12, 12], hand: [], beside: [['fighters', 0, 3, { fuel: 1 }], ['corvette', 1, 3], ['frigate', -1, 3, { hull: 1 }]] }, 0), 'his:').state, keys = TURNS.homes()({ R, CARDS, base: () => [] })(s); allowed(s, keys)
  assert.deepEqual(keys.map((k) => s.ships.find((p) => k.startsWith(`send:s${p.id}:b`))?.card), ['fighters', 'frigate'])
})
test('a full side that the rules do not allow is left out: no gun lies on the Launch Rail', { skip }, () => {
  const s = R.step(lay(B, { hull: [12, 9], hand: ['gun', 'gun'], bays: { 1: 'gun' } }, 0), 'his:').state; Object.assign(s, { parts: ['catapult'], ...(s.sits && { sits: ['catapult', null, null, null, null, null] }) }); assert.ok(!R.legal(s).some((l) => l.key === 'card:4.0:0')); assert.deepEqual(TURNS.full()({ R, CARDS, base: () => [] })(s), [])
})

/** The stops of a run, one after the other: at(state, keys) before each. */
function stopsOf(was, at) { const W = B.road(R); let s = W.start(was.seed, 'hard'), i = 0, j = 0; while (i < was.choices.length && !s.end) { if (s.place === 'fight') { let f = s.fight; for (const k of was.stops[j].keys) f = R.step(f, k).state; j++; s = W.stands(s, f, true); continue } const keys = [...was.choices[i++].did, 'sail']; at(W, s, keys); for (const k of keys) s = W.step(s, k).state } }
const go = (W, s, keys) => keys.reduce((q, k) => W.step(q, k).state, s)
test('the other answers between fights are answers the run takes: a part that is bought or left by a captain has its place and is hers afterwards', { skip }, () => {
  const seen = { buys: 0, part: 0, nothing: 0 }, more = { card: 0, full: 0 }, six = Object.keys(B.PARTS).slice(0, 7), sails = B.sailor(B.road(R), R, 'any'); for (let seed = 1; seed <= 10 && [...Object.values(seen), ...Object.values(more)].some((n) => !n); seed++) stopsOf(run(B, 'simple', seed, { acts: 1 }), (W, s, keys) => {
    const { part, nothing } = Object.fromEntries(['part', 'nothing'].map((k) => [k, STOPS[k](B)(W, s, keys)]))
    const [held] = leaves(s.here).parts; if (part) { assert.ok(go(W, s, part).parts.includes(held.id)); seen.part++ } if (nothing) { const q = go(W, s, nothing); assert.equal(q.parts.length, s.parts.length); assert.equal(q.deck.length, s.deck.length); seen.nothing++ }
    const rich = { ...s, steel: 400 }, none = keys.filter((k) => /^(next|after|sail)/.test(k)), buys = STOPS.buys(B)(W, rich, none); if (buys) { const q = go(W, rich, buys), did = buys.filter((k) => k.startsWith('buy:')); assert.ok(did.length && did.every((k) => q.parts.includes(k.slice(4)))); assert.equal(q.parts.length, s.parts.length + did.length); seen.buys++ }
    for (const id of new Set(leaves(s.here).cards.map((c) => c.id))) { const other = stop(B, `take:${id}`)(W, s, keys); if (!other) continue; const n = (q) => q.deck.filter((c) => c === id).length, q = go(W, s, other); assert.equal(n(q), n(s) + 1, `${id} is in the deck`); more.card++ }
    // With a part at each of her six places his goes where one is that is worth less.
    if (held && s.sits && !more.full) { const own = six.filter((p) => p !== held.id).slice(0, 6), f = { ...s, parts: own, sits: own }, k = sails.keys(f), other = stop(B, `take:part:${held.id}`)(W, f, k), q = go(W, f, other || k); assert.ok(q.parts.includes(held.id)); more.full++ }
  }); assert.ok([...Object.values(seen), ...Object.values(more)].every(Boolean), `one of each was met: ${JSON.stringify({ ...seen, ...more })}`)
})
