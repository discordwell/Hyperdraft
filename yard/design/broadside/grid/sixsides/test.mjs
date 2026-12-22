// node --test sixsides/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import { future } from '../board/future.js'

const has = (s, k) => rules.legal(s).some((q) => q.key === k), press = (s, k) => (assert.ok(has(s, k), k), rules.step(s, k).state), foes = (s) => rules.see(s).foes.length
/** A fight played at random; `each` sees every state, the key pressed in it and what came of it. */
function play(seed, lineup, deck, each) {
  let s = rules.start(seed, lineup, 'hard', deck), n = seed
  for (let i = 0; i < 90 && !rules.over(s); i++) { const keys = rules.legal(s); n = (n * 48271) % 2147483647; const { key } = keys[n % 4 ? n % keys.length : 0], to = rules.step(s, key); each(s, key, to); s = to.state }
}
const everyFight = (f) => { for (const { id } of rules.LINEUPS) for (const deck of Object.keys(rules.DECKS)) for (let seed = 1; seed <= 3; seed++) play(seed, id, deck, f) }

test('a lesson is solved by its right move and by no other, and its words tell what it costs', () => {
  const solved = [(s) => s.hull === 12 && !foes(s), (s) => !foes(s), (s) => !foes(s), (s) => !foes(s), (s) => s.hull === 9]
  lessons.forEach((l, i) => {
    const keys = rules.legal(l.state).map((k) => k.key).filter(l.open); assert.equal(keys.filter(l.right).length, 1, l.over); assert.ok(keys.length > 1)
    for (const key of keys) {
      const s = l.then(key).reduce((q, k) => (rules.over(q) ? q : press(q, k)), press(l.state, key)), wrong = typeof l.wrong === 'function' ? l.wrong(key) : l.wrong
      assert.equal(solved[i](s), l.right(key), `${l.over} ${key}`)
      if (i === 0 && !l.right(key)) assert.ok(s.hull === 6 && wrong.includes('6 lights'), wrong)
    }
  })
})
test('every key of a moving picture can be pressed when its turn comes', () => {
  assert.equal(where.length, 8)
  for (const p of where) for (const { state, keys } of p.scenes) keys.filter((k) => !k.startsWith('see:')).reduce(press, state)
})
test('a row beside the wheel shows what comes when that is ordered and nothing else', () => {
  everyFight((s) => {
    const D = rules.deals(s); if (D.length < 4) return
    for (const { wheel, state } of D.slice(1)) {
      const k = wheel && rules.legal(s).find((q) => q.to?.wheel === wheel && !/^(safeSwing|returnFire)/.test(q.card))?.key; if (wheel && !k) continue // these show a future of their own, when they are held over the row
      const bodies = (q) => JSON.stringify([rules.see(q).me.at, rules.see(q).me.face, rules.see(q).foes, rules.see(q).me.hull]), first = k ? rules.step(s, k).state : s; if (!k && s.wheel) continue
      assert.equal(bodies(rules.step(rules.step(first, 'end').state, 'end').state), bodies(state))
    }
  })
})
test('Return Fire: in two turns, and in that turn only, each hit on her also hits the foe that fired it', () => {
  const back = [] // back[i]: whether the turn that ends next holds it, from the orders given
  let sent = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 12; seed++) { back.length = 0; play(seed, id, 'back', (s, key, to) => {
    if (key.startsWith('wheel:returnFire')) back[s.turn + 2] = true
    if (key !== 'end') return
    const shots = to.events.filter((e) => e.t === 'hit' && e.to === 'me' && !e.who && s.foes.some((f) => f.id === e.by)), given = to.events.filter((e) => e.by === 'returnFire')
    assert.deepEqual(given.map((e) => e.to), back[s.turn] ? shots.map((e) => e.by) : []); sent += given.length
  }) }
  assert.ok(sent > 10, `${sent} hits sent back`)
})
test('what End turn says it costs is what it costs, and looking changes nothing', () => {
  everyFight((s, key, to) => { const was = JSON.stringify(s), f = future(rules, s); rules.deals(s); assert.equal(JSON.stringify(s), was); if (key === 'end') assert.equal(f.cost, rules.see(s).me.hull - rules.see(to.state).me.hull) })
})
test('nobody stands on somebody, nobody fires on turn one, and everything has its word', () => {
  everyFight((s, key, to) => {
    const v = rules.see(s), at = [...v.me.cells, ...v.foes.flatMap((q) => q.cells), ...v.small.filter((q) => !q.mine && q.kind !== 'torpedo' && q.kind !== 'mine').flatMap((q) => q.cells)].map(String)
    assert.equal(new Set(at).size, at.length); if (s.turn === 1) assert.ok(!to.events.some((e) => e.t === 'shot'))
    for (const c of [...v.hand, ...v.fleet]) assert.ok(WORDS.cards[c.id]?.text, c.id); for (const q of [...v.foes, ...v.small]) assert.ok(WORDS.kinds[q.kind]?.text, q.kind)
  })
})
