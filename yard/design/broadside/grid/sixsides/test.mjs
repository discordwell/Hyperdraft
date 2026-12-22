// node --test sixsides/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import { future } from '../board/future.js'
import { makeSix } from '../board/six.js'
import { gridOf } from '../board/cells.js'
import { taken, worst } from '../board/worst.js'

const has = (s, k) => rules.legal(s).some((q) => q.key === k), press = (s, k) => (assert.ok(has(s, k), k), rules.step(s, k).state), foes = (s) => rules.see(s).foes.length
/** A fight played at random; `each` sees every state, the key pressed in it and what came of it. */
function play(seed, lineup, deck, each) {
  let s = rules.start(seed, lineup, 'hard', deck), n = seed
  for (let i = 0; i < 90 && !rules.over(s); i++) { const keys = rules.legal(s); n = (n * 48271) % 2147483647; const { key } = keys[n % 4 ? n % keys.length : 0], to = rules.step(s, key); each(s, key, to); s = to.state }
}
const everyFight = (f) => { for (const { id } of rules.LINEUPS) for (const deck of [...Object.keys(rules.DECKS), ...rules.VOYAGE.parts.map(({ id: part }) => ({ deck: rules.DECKS.first, parts: [part], lights: 9 }))]) for (let seed = 1; seed <= 3; seed++) play(seed, id, deck, f) }

test('a lesson is solved by its right move and by no other, and its words tell what it costs', () => {
  const solved = [(s) => s.hull === 12 && !foes(s), (s) => !foes(s), (s) => !foes(s), (s) => !foes(s), (s) => s.hull === 9]
  lessons.forEach((l, i) => {
    const keys = rules.legal(l.state).map((k) => k.key).filter(l.open); assert.equal(keys.filter(l.right).length, 1, l.over); assert.ok(keys.length > 1)
    for (const key of keys) {
      const s = l.then(key).reduce((q, k) => (rules.over(q) ? q : press(q, k)), press(l.state, key)), wrong = typeof l.wrong === 'function' ? l.wrong(key) : l.wrong
      assert.equal(solved[i](s), l.right(key), `${l.over} ${key}`)
      if (i === 0 && !l.right(key)) assert.ok(s.hull === 8 && wrong.includes('4 lights'), wrong)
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
test('Return Fire: in two turns, and in that turn only, a hit on a side with three cards also hits the foe that fired it', () => {
  let sent = 0, kept = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 12; seed++) {
    const due = []; let s = rules.start(seed, id, 'hard', 'back')
    while (!rules.over(s)) {
      const k = rules.legal(s).find((q) => q.key.startsWith('wheel:returnFire'))?.key; if (k) { due[s.turn + 2] = true; s = press(s, k) }
      s.side = s.side.map((_, i) => Array.from({ length: (s.turn + i) % 2 ? 3 : 2 }, () => ({ id: 'charge', fresh: false }))) // every other side is full
      const held = Object.fromEntries(rules.SIDES.map((n, i) => [n, s.side[i].length])), { state, events } = rules.step(s, 'end')
      const shots = events.filter((e) => e.t === 'hit' && e.to === 'me' && !e.who && s.foes.some((f) => f.id === e.by)), full = shots.filter((e) => { const was = held[e.side]; held[e.side] -= e.out; return was >= 3 })
      const back = events.filter((e) => e.by === 'returnFire').map((e) => e.to); assert.deepEqual(back, due[s.turn] ? full.map((e) => e.by) : []); sent += back.length; if (due[s.turn]) kept += shots.length - full.length; s = state
    }
  }
  assert.ok(sent > 10 && kept > 10, `${sent} sent back, ${kept} not`)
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

// Both were asked for by a player who was told nothing (2026-12-22): a row said "Hit 5" and it cost 2; the Tug was moved there and the row still said 6; three cards were wasted on the side an Icebreaker points at.
test('a row says what it costs in lights, the Tug at once, and which side cannot hurt an Icebreaker', () => {
  const six = makeSix({ sc: { g: gridOf('hex') }, words: WORDS, cards: WORDS.cards, phone: false })
  const row = (s) => { const [d] = rules.deals(s), q = { ...d, over: rules.over(d.state), V: rules.see(d.state), before: rules.before(d.state), shut: rules.shut(d.state), F: future(rules, d.state, 1), crash: [] }; return { text: six.says(q), cost: q.F.cost, lost: q.F.over === 'lost', shut: Object.values(q.shut).flat(), hits: q.F.turns[0].shots.flatMap((x) => x.hits).filter((h) => h.to === 'me') } }
  let lights = 0, tug = 0, shut = 0
  everyFight((s, key) => {
    if (key !== 'end' || rules.deals(s).length < 4) return
    const a = row(s); if (rules.over(rules.deals(s)[0].state)) return
    if (a.hits.length && !a.lost && !/Runs over/.test(a.text) && a.cost === a.hits.reduce((n, h) => n + h.dmg, 0)) { if (a.cost) { assert.ok(a.text.includes(`<em>−${a.cost}</em>`), `cost ${a.cost}: ${a.text}`); lights++ } else assert.ok(!a.text.includes('<em>'), `cost 0: ${a.text} ${JSON.stringify(a.hits)}`) }
    if (a.shut.length) { if (/cannot be hurt there/.test(a.text)) shut++ }
    const at = new Set(a.hits.map((h) => h.side)); if (at.size === 1 && a.hits.length === 1 && s.guard >= 0 && !rules.step(s, 'end').events.some((e) => e.to === 'me' && e.side === a.hits[0].side) && has(s, `guard:${rules.SIDES.indexOf(a.hits[0].side)}`)) { assert.ok(row(press(s, `guard:${rules.SIDES.indexOf(a.hits[0].side)}`)).text.includes('The Tug takes it')); tug++ }
  })
  assert.ok(lights > 10 && tug > 5 && shut > 5, `${lights} ${tug} ${shut}`)
})
test('every foe in the lane of a Scattershot is hit for the number that stood on the side, also the one behind a wreck', () => {
  let more = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 25; seed++) {
    let s = rules.start(seed, id, 'hard', 'crowd')
    while (!rules.over(s)) {
      s.side = s.side.map((_, i) => (i % 3 ? [{ id: 'scattershot', fresh: false }] : [])); for (const n of [1, 2, 4, 5]) s = press(s, `fire:${n}`)
      const before = rules.see(s), n = Object.fromEntries(before.me.sides.map((q) => [q.side, q.brings])), { state, events } = rules.step(s, 'end'), had = {}
      if (!events.some((e) => e.t === 'hit' && e.to === 'me' && e.out)) for (const e of events.filter((q) => q.t === 'hit' && q.side && q.to !== 'me')) {
        const got = (had[e.to] ?? 0) + n[e.side]; if (e.gate) { assert.equal(e.stopped, n[e.side]); continue }
        assert.equal(e.dmg ? e.dmg <= got : e.stopped === got, true, `${e.side} ${n[e.side]}: ${JSON.stringify(e)}`); had[e.to] = got; if (n[e.side] > 1) more++
      }
      s = state
    }
  }
  assert.ok(more > 20, `${more}`)
})
test('the last page names the shot that took most, and it did take that', () => {
  const said = {}; let fight = null, all = []
  everyFight((s, key, to) => {
    if (s.turn === 1) { if (fight !== s.lineup + s.dice) all = []; fight = s.lineup + s.dice }
    if (key !== 'end') return
    const before = [...rules.see(s).foes, ...rules.see(s).small]; all.push(...taken(to.events, before, s.turn))
    if (rules.over(to.state) !== 'lost' || rules.see(to.state).me.hull > 0) return
    const line = worst(all, WORDS.kinds, (n) => `${n} lights`), most = Math.max(...all.map((w) => w.dmg)); assert.match(line, /^The worst was in turn \d+: (an?|she ran over an?) [A-Z]/, line); assert.ok(line.includes(`cost ${most} lights`), line); said[line.includes('ran over')] = line
  })
  assert.ok(said.true && said.false, JSON.stringify(said))
})
