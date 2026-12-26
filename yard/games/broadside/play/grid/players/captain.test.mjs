// node --test grid/players/captain.test.mjs, from play/. The captain through the door of the rules: his orders can be done, and he does something with what he has.
import test from 'node:test'
import assert from 'node:assert/strict'
import { cell } from '../shadow/core.mjs'
import { CARDS } from '../shadow/cards.mjs'
import * as rules from '../shadow/rules.mjs'
import { rel } from '../shadow/ships.mjs'

const press = (s, ...keys) => keys.reduce((q, key) => rules.step(q, key).state, s), turn = (s) => press(s, 'his', 'end'), holds = (...ids) => ids.map((id, i) => ({ uid: `t.${i}`, id }))
const orders = (s) => { const keys = rules.minds.captain(rules.veiled(rules.turned(s)), s.captain.temper).filter((k) => k !== 'end'); rules.step(s, `his:${keys.join(';')}`); return keys }

test('what he orders can be done: with a card that Scramble brings, with Sealed and a Hauler in one hand, and with his bow out of the board', () => { // each time he gave no orders at all, 23 and 24 December 2026
  const three = (seed) => { const s = rules.start(seed, 'match.twice'); s.him.hand = holds('bombers2', 'lead2', 'bombers2'); return press(s, 'his:card:t.0:0;card:t.1:1;card:t.2:2', 'end') } // three are out, two more are in his hand and seven is the most: there is room for two flights, but Drones are two ships each
  for (const seed of [3, 4]) { const s = three(seed); Object.assign(s.him, { hand: holds('again', 'bombers2', 'scramble2', 'fighters2'), deck: ['guard2', 'fighters2', 'drones2', 'bombers2', 'lead2'], pile: [] }); assert.ok(orders(s).some((k) => /^card:\d+\.s/.test(k)), `seed ${seed}: he lays no card that Scramble brought`) }
  const next = turn(rules.start(1, 'match.twice')); Object.assign(next.him, { ships: [], hand: holds('seal', 'hauler') }); orders(next)
  const out = rules.start(21, 'match.salvo'); Object.assign(out, { rubble: [], turn: 10, x: 10, y: 8, face: 3 }); Object.assign(out.him, { x: 10, y: 36, face: 1, speed: 4, helm: null }); assert.ok(orders(out).length)
})

/** How far apart they are, and whether he looks at her. */
const apart = (s) => Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)), ahead = (s) => rel(s.him, s.x, s.y)[0]
test('whoever comes for her comes, wherever she is', () => {
  const comes = (id, ...how) => { const s = rules.start(1, id, ...how); if (s.captain.then) s.captain.temper = s.captain.then.temper; return s } // as he is once he has begun to come
  const round = [2, 3, 5].filter((seed) => { // he has gone past her, hurt and with a worn bow
    let s = rules.start(seed, 'match.headlong'); while (s.turn < 5) s = turn(s); Object.assign(s, { rubble: [], ships: [], torps: [], helm: null, lights: 40, lightsMax: 40 }); [s.him.x, s.him.y] = cell(s, 7, 0); Object.assign(s.him, { face: s.face, helm: null, speed: 2, lights: 3, lightsMax: 5, worn: 3, ships: [] })
    while (!rules.over(s) && ahead(s) <= 0) s = turn(s); return ahead(s) > 0
  }); assert.ok(round.length > 1, `Headlong came round in ${round.length} of 3`) // a stranger, 23 December 2026: "he turned aside on the third and ran until the end"

  let s = comes('match.carrier', 'regular', { deck: ['gun'] }); Object.assign(s, { rubble: [], turn: 13, lights: 400, lightsMax: 400, waits: 1 }); [s.him.x, s.him.y] = cell(s, -14, 0); s.him.face = s.face
  let near = 99; for (; !rules.over(s) && s.turn < 28 && near > 8; s = turn(s)) near = Math.min(near, apart(s)); assert.ok(near <= 8, `The Carrier: ${near} apart at the nearest`) // who holds an end stood 40 turns behind her (23 December 2026)

  const { then } = rules.CAPTAIN_OF['match.ambush'], lurks = rules.start(3, 'match.ambush'); s = { ...lurks, him: { ...lurks.him, x: lurks.x, y: lurks.y + (lurks.y < 22 ? 18 : -18) } }; while (s.turn < then.from) s = turn(s); assert.deepEqual(rules.see(s).him.temper, then.temper, 'Ambush: by his turn he comes') // he went along behind his rubble and got away (23 December 2026)
  assert.deepEqual(rules.see(turn({ ...lurks, him: { ...lurks.him, x: lurks.x + then.near, y: lurks.y } })).him.temper, then.temper, 'Ambush: near by he comes')

  s = comes('match.fullside'); const { chase } = rules.CAPTAIN_OF['match.fullside']; while (s.turn < chase) s = press(s, 'his:', 'end'); assert.ok(s.him.speed > s.speed, 'Full Side: of two that are as fast the one who runs is never met') // the clock ended a third of the matches of act 1 (counted, 23 December 2026)

  s = comes('match.belt'); Object.assign(s, { turn: 6, rubble: [], x: 10, y: 20, face: 1 }); Object.assign(s.him, { x: 34, y: 17, face: 1 }); while (!rules.over(s) && s.turn < 11) s = turn(s); assert.equal(rules.over(s), null, 'Mine Belt is gone over the edge, nearly whole') // found by hand, 23 December 2026

  s = rules.start(1, 'match.fullside'); const o = rel(s.him, s.x, s.y)[1] < 0 ? 2 : -2, [x, y] = cell(s.him, 0, o); s.rubble = []; Object.assign(s.him, { hand: [], deck: [], pile: [], bays: Array(6).fill({ card: 'gun', what: 'gun', hull: 1 }), ships: [{ ...s.him.ships[0], kind: 'corvette', card: 'corvette', x, y, hull: 2, of: 2, go: 3, keep: [0, o] }] })
  s = turn(turn(s)); const [along, off] = rel(s.him, s.him.ships[0].x, s.him.ships[0].y); assert.ok(Math.abs(along) > 3 || off * rel(s.him, s.x, s.y)[1] > 0, 'his Corvette stays on the far side of his own hull') // 24 December 2026
})

test('he uses what he has', () => { // 24 December 2026, each found by hand or by a count
  for (const [x, y, face, speed, hx, hy, hf] of [[22, 12, 2, 2, 22, 24, 3], [25, 15, 3, 2, 15, 19, 1], [23, 12, 0, 1, 18, 22, 2], [25, 17, 3, 2, 9, 14, 1]]) { // the dark mass lies beside him
    const s = rules.start(1, 'match.deadstop'); Object.assign(s, { mass: [21, 15], rubble: [], x: hx, y: hy, face: hf, turn: 7 }); Object.assign(s.him, { x, y, face, speed, helm: null }); const t = press(s, 'his'), his = (e) => e.id === 'him', { events } = rules.step(t, 'end')
    assert.ok(t.him.helm?.in !== 1 || events.some((e) => his(e) && e.t === 'turn') || !events.some((e) => his(e) && e.t === 'held' && e.by === 'mass'), `${[x, y]}: he orders a swing that the mass stops`)
  }
  let lost = 0; for (const id of ['fuse', 'fullside', 'heldfire']) { // no small ship is left, and whatever he does he does not live through this turn
    const s = rules.start(1, `match.${id}`), h = s.him; Object.assign(h, { ships: [], lights: 1, bays: Array(6).fill(null), deck: h.deck.filter((c) => !CARDS[c].hull), pile: [], hand: holds('gun', 'torpedo', 'seal') }); Object.assign(s, { rubble: [], torps: [0, 1, 2, 3, 4, 5].map((i) => ({ id: 900 + i, kind: 'torpedo', card: 'torpedo', mine: 1, x: h.x, y: h.y, face: i % 4, n: 9, run: 3, turns: 0, hull: 1 })) })
    const t = press(s, 'his'); if (press(t, 'end').over !== 'won') continue; lost++; assert.ok(t.him.orders < t.him.crew, `${id}: cards in his hand, and no order`); assert.ok(!t.him.seal, `${id}: he hides`)
  } assert.ok(lost)
  for (const id of ['rake', 'fuse', 'fall']) { // his Corvette lies behind her and sinks her this turn, if she gives no order (The Rake looked on for twenty turns while she always gave one, 25 December 2026)
    const s = rules.start(1, `match.${id}`), [x, y] = cell(s, -4, 0); Object.assign(s, { lights: 2, rubble: [], turn: 6 }); s.him.ships = [{ id: 900, kind: 'corvette', card: 'corvette', x, y, face: s.face, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, rests: 0, on: 'him', at: 'stern', keep: [-4, 0] }]
    assert.equal(press(s, 'his:', 'end').over, 'lost'); assert.ok(orders(s).length, `${id}: he thinks he has won, and gives no order`)
  }
  let most = 0; for (let s = rules.start(1, 'match.carrier'); !rules.over(s) && s.turn < 9; s = turn(s)) { const { him } = press(s, 'his'); most = Math.max(most, him.bays.filter((c) => c?.what === 'out').length - Math.max(0, 5 - him.ships.length)) } assert.ok(most > 0 && most < 5, `The Carrier: ${most} of his bays full of ships that wait`) // a fresh player, 23 December 2026: all six
  for (const seed of [1, 2]) { // in forty whole runs Full Side's guns had done nothing at all
    let s = rules.start(seed, 'match.fullside'), guns = 0; while (s.turn < 6 && !rules.over(s)) { const { state, events } = rules.step(press(s, 'his'), 'end'); s = state; for (const e of events) if (e.t === 'hit' && e.to === 'me' && CARDS[e.by]?.gun) guns += e.n } assert.ok(guns, `Full Side, seed ${seed}: none of his guns reached her`)
  }
})
