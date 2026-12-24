// What a card, a sign or the wiki says is what the fight does, and what the page shows before End turn is the same. Each of these was seen to be otherwise, by two people who played what players ask (24 December 2026). node --test grid/shadow/words.test.mjs, from play/
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { CARDS, PARTS } from './cards.mjs'
import { FOES, cell } from './core.mjs'
import { board } from './lessons.mjs'

const { see, step } = rules
const press = (s, ...keys) => keys.reduce((q, key) => step(q, key).state, s)
/** End turn: { state, events, tells: what the page showed before it was pressed }. */
const end = (s) => ({ ...step(s, 'end'), tells: see(s) })

test('the Ram: a Breaker straight ahead takes 7 once a turn, however many spaces she shoves it on, and 7 again the turn after', () => {
  const s = { ...board([['breaker', 10, 6, 2, { held: 9 }]]), parts: ['ram'] }, [f] = s.foes, { state, events, tells } = end(s), blows = events.filter((e) => e.t === 'hit' && e.by === 'ram')
  assert.equal(events.filter((e) => e.t === 'shove' && e.by === 'me').length, 2, 'shoved twice'); assert.deepEqual(blows.map((e) => e.n), [PARTS.ram.hits]); assert.equal(tells.foes[0].reached, PARTS.ram.hits); assert.equal(tells.foes[0].ends, null)
  assert.ok(state.foes.some((q) => q.id === f.id)); assert.equal(end({ ...state, foes: state.foes.map((q) => ({ ...q, held: 9 })) }).events.filter((e) => e.t === 'hit' && e.by === 'ram').length, 1)
})
