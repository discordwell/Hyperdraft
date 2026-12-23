// The captain through the door of the rules: what he orders can always be done.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as rules from '../shadow/rules.mjs'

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

test('whoever comes for her does not leave over the edge of the match', () => { // 24 spaces off on turn seven and nearly whole, Mine Belt swung away and was gone on turn ten: a match that was over cost him nothing, and every space she was off did (played by hand, 2026-12-23)
  for (const seed of [1, 2, 3]) {
    let s = rules.start(seed, 'match.belt'); s.captain.temper = s.captain.then.temper; s.turn = 6; s.rubble = []; Object.assign(s, { x: 10, y: 20, face: 1 }); Object.assign(s.him, { x: 34, y: 17, face: 1 })
    while (!rules.over(s) && s.turn < 12) s = rules.step(rules.step(s, 'his').state, 'end').state
    assert.equal(rules.over(s), null, `seed ${seed}: ${rules.over(s)} on turn ${s.turn}`)
  }
})
