// node --test grid/shadow/lessons.test.mjs, from play/
import assert from 'node:assert/strict'
import test from 'node:test'
import { opens } from '../board/refresher.js'
import { lessons } from './lessons.mjs'
import * as rules from './rules.mjs'

/** Every way through a lesson: [orders, the state at its end]. */
function* ways(l, s = l.state, keys = []) {
  if (rules.see(s).waits) s = rules.step(s, 'his:').state
  const open = rules.legal(s).map((k) => k.key).filter((k) => opens(l, s, k)); if (!open.length) return yield [keys, s]
  for (const k of open) yield* ways(l, rules.step(s, k).state, [...keys, k])
}
test('every lesson can be got right with the orders it opens and costs nothing then, and it says what went wrong when something can', () => {
  for (const l of lessons) {
    const all = [...ways(l)], [good, bad] = [true, false].map((is) => all.filter(([, s]) => !!l.good(s, l.state) === is)); assert.ok(good.length, l.over); assert.equal(bad.length > 0, !!l.wrong, `${l.over}: ${bad.map(([k]) => k)}`)
    for (const [keys, s] of good) assert.equal(rules.see(s).me.hull, rules.see(l.state).me.hull, `${l.over}: ${keys} is right and costs hull`)
  }
})
