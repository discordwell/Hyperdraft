// The captain through the door of the rules: what he orders can always be done.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as rules from '../shadow/rules.mjs'
import { M } from './chairs.mjs'

test('he counts on the flights that Scramble will bring, and on no others', () => { // they came by the order of his deck, he had guessed at another, and gave no orders at all: "cannot card:1.s2:1" (the lead, 2026-12-23)
  const holds = (s, turn, ...ids) => { s.him.hand = ids.map((id, i) => ({ uid: `${turn}.${i}`, id })) }; let brought = 0
  for (let seed = 1; seed <= 6; seed++) {
    let s = rules.start(seed, 'match.twice'); holds(s, 1, 'bombers2', 'lead2', 'bombers2')
    s = rules.step(rules.step(s, 'his:card:1.0:0;card:1.1:1;card:1.2:2').state, 'end').state
    // Three are out, two more are in his hand and seven is the most: there is room for two flights, but drones are two ships each.
    holds(s, 2, 'again', 'bombers2', 'scramble2', 'fighters2'); s.him.deck = ['guard2', 'lead2', 'bombers2', 'fighters2', 'tender2', 'corvette2', 'drones2', 'guard2']; s.him.pile = []
    const keys = rules.minds.captain(rules.veiled(rules.turned(s))); rules.step(s, `his:${keys.join(';')}`)
    if (keys.some((k) => k.startsWith('card:2.s'))) brought++
  }
  assert.ok(brought, 'he never laid a card that Scramble brought')
})

test('with Sealed and a Hauler in one hand he gives his orders', () => { // sealed, the Hauler stays in its bay: he asked what the ship that had not gone out could take along, and a count of 34 minutes died of it (2026-12-24)
  const s = rules.step(rules.step(rules.start(1, 'match.twice'), 'his').state, 'end').state; s.him.ships = []; s.him.hand = ['seal', 'hauler'].map((id, i) => ({ uid: `2.${i}`, id }))
  const keys = rules.minds.captain(rules.veiled(rules.turned(s))); rules.step(s, `his:${keys.join(';')}`)
})

test('whoever comes for her does not leave over the edge of the match', () => { // 24 spaces off on turn seven and nearly whole, Mine Belt swung away and was gone on turn ten: a match that was over cost him nothing, and every space she was off did (played by hand, 2026-12-23)
  for (const seed of [1, 2, 3]) {
    let s = rules.start(seed, 'match.belt'); s.captain.temper = s.captain.then.temper; s.turn = 6; s.rubble = []; Object.assign(s, { x: 10, y: 20, face: 1 }); Object.assign(s.him, { x: 34, y: 17, face: 1 })
    while (!rules.over(s) && s.turn < 12) s = rules.step(rules.step(s, 'his').state, 'end').state
    assert.equal(rules.over(s), null, `seed ${seed}: ${rules.over(s)} on turn ${s.turn}`)
  }
})

test('with five out he does not fill his bays with ships that wait', () => { // "waits" stood in all six of his bays at once, with five of his out (a fresh player; the lead, 2026-12-23: "keep at most one or two ships waiting"). The Carrier, who sends the most: without `waits` it is six; four, once in sixteen turns, with it
  let most = 0
  for (const seed of [1, 2]) for (let s = rules.start(seed, 'match.carrier'); !rules.over(s) && s.turn < 9; s = rules.step(s, 'end').state) {
    s = rules.step(s, 'his').state; const waits = s.him.bays.filter((c) => c?.what === 'out').length - Math.max(0, 5 - s.him.ships.length); most = Math.max(most, waits)
  }
  assert.ok(most > 0 && most <= 4, `${most} wait`)
})

test('he does not order a swing that the dark mass is sure to stop', () => { // bow to bow with her and the mass before him to starboard, Closing In ordered the same swing three turns running: it comes at once there, the mass stops it, and he neither turned nor went on
  for (let seed = 1; seed <= 5; seed++) {
    const s = rules.start(seed, 'match.deadstop'); s.mass = [21, 15]; s.rubble = []; Object.assign(s, { x: 22, y: 21, face: 3, turn: 7 }); Object.assign(s.him, { x: 25, y: 13, face: 1, helm: null, speed: 2 })
    assert.ok(rules.step(s, 'his').state.him.helm?.by !== 1, `seed ${seed}: he swings to starboard, where the mass is`)
  }
})

test('with no small ship left he still turns on her what he has, also when he is lost as things stand', () => { // every plan in which he was lost was worth the same to him, and the shortest was the best: with cards in his hand and guns loaded he gave no order (by hand, 2026-12-24)
  let turns = 0
  for (const id of ['fuse', 'fullside', 'heldfire', 'sealed']) for (const seed of [1, 2, 3]) {
    const s = rules.start(seed, `match.${id}`), h = s.him, none = (l) => l.filter((c) => !M.isShip(c)); Object.assign(h, { ships: [], lights: 1, bays: Array(6).fill(null), deck: none(h.deck), pile: [], hand: [{ uid: 'a', id: 'gun' }, { uid: 'b', id: 'torpedo' }, { uid: 'c', id: 'seal' }] })
    Object.assign(s, { rubble: [], torps: [0, 1, 2, 3, 4, 5].map((i) => ({ id: 900 + i, kind: 'torpedo', card: 'torpedo', mine: 1, x: h.x, y: h.y, face: i % 4, n: 9, run: 3, turns: 0, hull: 1 })) }) // whatever he does, he does not live through this turn
    const t = rules.step(s, 'his').state; if (rules.step(t, 'end').state.over !== 'won') continue
    turns++; assert.ok(t.him.orders < t.him.crew, `${id}, seed ${seed}: no order`); assert.ok(!t.him.seal, 'and does not hide')
  }
  assert.ok(turns > 6, `lost in ${turns} of 12`)
})

test('a small ship on the far side of his own hull comes round it to her', () => { // the only place he thought of was the one nearest to her, and that is right where it lay, against his own side: his Corvettes and Pushers stayed there turn after turn (counted 2026-12-24)
  for (const seed of [1, 2, 3, 4]) {
    let s = rules.start(seed, 'match.fullside'); const h = s.him, [, hers] = M.rel(h, s.x, s.y), o = hers < 0 ? 2 : -2, [x, y] = M.cell(h, 0, o), lies = () => M.rel(s.him, s.him.ships[0].x, s.him.ships[0].y), turn = () => { s = rules.step(rules.step(s, 'his').state, 'end').state }
    s.rubble = []; Object.assign(h, { hand: [], deck: [], pile: [], bays: Array(6).fill(0).map(() => ({ card: 'gun', what: 'gun', hull: 1 })), ships: [{ ...h.ships[0], kind: 'corvette', card: 'corvette', x, y, hull: 2, of: 2, go: 3, keep: [0, o] }] }) // no bay is free, or he takes it aboard and lays it on the other side
    turn(); assert.ok(Math.abs(lies()[0]) >= 3, `seed ${seed}: it does not go to an end of him`)
    turn(); assert.ok(Math.abs(lies()[0]) > 3 || lies()[1] * M.rel(s.him, s.x, s.y)[1] > 0, `seed ${seed}: it still lies behind him`)
  }
})

test('Full Side brings his guns to bear: he turns in beside whoever goes straight on and stays there, his ships come at the side he looks at, and his guns go off', () => { // he went along eight beside her, his guns reach six, and coming nearer took him four turns: in forty whole runs they did nothing at all (counted 2026-12-24)
  let shot = 0; const RUNS = 8
  for (let seed = 1; seed <= RUNS; seed++) {
    let s = rules.start(seed, 'match.fullside'), guns = 0; const side = M.rel(s, s.him.x, s.him.y)[1] < 0 ? 'port' : 'starboard', had = s.lights
    for (let turn = 1; turn <= 5 && !rules.over(s); turn++) {
      if (turn > 2) assert.deepEqual([Math.abs(M.rel(s, s.him.x, s.him.y)[1]), s.him.face], [6, s.face], `seed ${seed}, turn ${turn}: he does not lie beside her as far off as his guns reach`)
      const { state, events } = rules.step(rules.step(s, 'his').state, 'end'); s = state
      for (const e of events) if (e.t === 'hit' && e.to === 'me' && e.by !== 'torpedo') { if (turn > 2) assert.equal(e.side, side, `seed ${seed}, turn ${turn}: ${e.by} at her ${e.side}`); if (['gun', 'close'].includes(e.by)) guns += e.dmg }
      if (turn === 1) assert.equal(s.lights, had, `seed ${seed}: hull lost before she could do anything`)
    }
    if (guns >= 4) shot++
  }
  assert.ok(shot >= RUNS - 1, `his guns took 4 or more in ${shot} of ${RUNS}`)
})
