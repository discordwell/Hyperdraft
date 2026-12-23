// Every lesson can be got right and can be got wrong, and what it says came of it did: node grid/shadow/lessons.test.mjs. A second.
import assert from 'node:assert/strict'
import test from 'node:test'
import { lessons } from './lessons.mjs'
import * as rules from './rules.mjs'

const after = (l, key) => [key, ...l.then(key)].reduce((s, k) => (rules.legal(s).some((q) => q.key === k) ? rules.step(s, k).state : s), l.state)
for (const l of lessons) test(l.over, () => {
  const keys = rules.legal(l.state).map((k) => k.key).filter(l.open), good = keys.filter(l.right), bad = keys.filter((k) => !l.right(k)); assert.ok(good.length && bad.length, 'one can be right and one can be wrong')
  const loses = /She lost (\d)/.exec(l.wrong); if (loses) for (const k of bad) assert.equal(rules.see(l.state).me.hull - rules.see(after(l, k)).me.hull, Number(loses[1]), k)
  if (/lost nothing/.test(l.answer)) for (const k of good) assert.equal(rules.see(after(l, k)).me.hull, rules.see(l.state).me.hull, k)
})
