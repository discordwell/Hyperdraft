// Every lesson can be got right by its orders and End turn alone, what can go wrong in it does, and what it says came of it did: node grid/shadow/lessons.test.mjs. A second.
import assert from 'node:assert/strict'
import test from 'node:test'
import { given, opens } from '../board/refresher.js'
import { lessons } from './lessons.mjs'
import * as rules from './rules.mjs'

/** Every way through a lesson: [orders, the state at its end]. */
function* ways(l, s = l.state, keys = []) {
  if (rules.see(s).waits) s = rules.step(s, 'his:').state
  const open = rules.legal(s).map((k) => k.key).filter((k) => opens(l, s, k)); if (!open.length) return yield [keys, s]
  for (const k of open) yield* ways(l, rules.step(s, k).state, [...keys, k])
}
for (const l of lessons) test(l.over, () => {
  const all = [...ways(l)], good = all.filter(([, s]) => l.good(s, l.state)), bad = all.filter(([, s]) => !l.good(s, l.state)), lost = ([, s]) => rules.see(l.state).me.hull - rules.see(s).me.hull
  assert.ok(good.length, 'it can be got right'); assert.equal(bad.length > 0, !!l.wrong, `it says what went wrong when something can: ${bad.map(([k]) => k)}`)
  for (const q of all) assert.equal(q[0].filter((k) => k === 'end').length, rules.over(q[1]) ? q[0].filter((k) => k === 'end').length : l.then.length, 'every turn is ended by hand')
  for (const q of good) assert.equal(lost(q), 0, `${q[0]}: right, and it costs nothing`)
  assert.ok(!given(l, l.state)); if (l.over === 'Fire') assert.ok(bad.every(([, s]) => rules.see(s).foes[0].again >= 3), 'the Railgun was hit and stands there whole')
  if (l.over === 'What it costs') assert.equal(lost([[], rules.step(l.state, 'end').state]), 3, 'End turn says 3 until the torpedo is met')
})
