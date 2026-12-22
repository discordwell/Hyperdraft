// node --test sixsides/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { lessons, where } from './lessons.mjs'
import { WORDS } from './words.mjs'
import { future, rowsOf } from '../board/future.js'
import { makeSix, robbed, taken as out } from '../board/six.js'
import { gridOf } from '../board/cells.js'
import { acts } from '../board/acts.js'
import { escaped, taken, worst } from '../board/worst.js'
import { beaten, fight, many, sail, take } from '../board/voyage.js'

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
      if (i === 0 && !l.right(key)) assert.ok(s.hull === 8 && wrong.includes('4 districts'), wrong)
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
      const k = wheel && rules.legal(s).find((q) => q.to?.wheel === wheel && !/^(longSwing|safeSwing|returnFire)/.test(q.card))?.key; if (wheel && !k) continue // these show a future of their own, when they are held over the row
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
test('Return Fire answers a torpedo too: it goes back to the boat that sent it', () => {
  // A torpedo struck a full side under Return Fire, nothing went back, and the page did not say why (a player who was told nothing, 2026-12-22).
  const s = rules.start(1, 'rush'), charges = () => Array.from({ length: 3 }, () => ({ id: 'charge', fresh: false })); let struck = 0
  for (let q = -9; q <= 9; q++) for (let r = -9; r <= 9; r++) for (let h = 0; h < 6; h++) {
    const { state, events } = rules.step({ ...s, reply: 4, fighter: 0, due: [], side: s.side.map(charges), foes: [{ id: 'f1', kind: 'torpedoBoat', q: 12, r: -20, h: 0, wait: 2, aim: false }], torps: [{ id: 't1', by: 'f1', q, r, h }] }, 'end')
    if (events.some((e) => e.t === 'hit' && e.to === 'me' && e.by === 't1')) { struck++; assert.ok(!state.foes.some((f) => f.id === 'f1'), `a torpedo from ${q} ${r}`) }
  }
  assert.ok(struck > 20)
})
test('when less than one Freighter is left they shoot once more and run, and nobody else does', () => {
  // Turns 5 to 9 of a fight were a chase of one Torpedo Boat and one Toll Boat, and in another of an Icebreaker and a Toll Boat (two players who were told nothing, 2026-12-22).
  const s = rules.start(1, 'close'), at = (kinds, due = []) => ({ ...s, due, foes: kinds.map((kind, i) => ({ id: `f${i}`, kind, q: -4 - i, r: 6, h: 1, wait: 1, aim: false })) }), end = (q) => rules.step(q, 'end').state
  for (const kinds of [['chaser'], ['chaser', 'torpedoBoat'], ['icebreaker', 'tollBoat'], ['tollBoat', 'tollBoat', 'tollBoat']]) {
    const next = end(at(kinds)); assert.equal(rules.over(next), null); assert.ok(rules.see(next).last)
    const shot = rules.step(next, 'end'); assert.equal(rules.over(shot.state), 'won'); assert.ok(shot.events.some((e) => e.t === 'shot') === next.foes.some((f) => f.aim))
  }
  for (const [kinds, due] of [[['chaser', 'chaser', 'minelayer']], [['chaser', 'icebreaker']], [['chaser'], [{ kind: 'chaser', turn: 5, way: 0, off: 0, far: 7 }]]]) { const next = end(at(kinds, due)); assert.ok(!rules.see(next).last); assert.equal(rules.over(end(next)), null) }
})
test('on Hard the heavy ships come from the sides the fight names, so the wheel is needed, and no two fights name the same; Regular is left alone', () => {
  // A player who was told nothing won the first hard fight with every light and never touched the wheel (2026-12-22).
  for (const l of rules.LINEUPS) for (let seed = 1; seed <= 6; seed++) {
    const came = new Set(); let s = rules.start(seed, l.id, 'hard'), n = 0; s.hull = 99
    const look = (was, q) => { for (const f of q.foes) if (!was.includes(f.id) && ['icebreaker', 'freighter'].includes(f.kind)) for (const from of [0, 1, 2, 3, 4, 5]) if ((f.h + 3 - q.h + 12) % 6 === from) { const [a, b] = [f.q - q.q, f.r - q.r]; if (!a || !b || a === -b) came.add(from) } }
    look([], s); while (!rules.over(s) && n++ < 5) { const was = s.foes.map((f) => f.id), { state } = rules.step(s, 'end'); look(was, state); s = state; s.hull = 99 }
    assert.deepEqual([...came].sort(), [...new Set(l.hard.foes.map(([, , from]) => from).filter((from) => from !== undefined))].sort(), `${l.id} ${seed}`)
    assert.equal(rules.start(seed, l.id, 'regular').due.length + rules.see(rules.start(seed, l.id, 'regular')).foes.length, l.foes.length)
  }
  assert.equal(new Set(rules.LINEUPS.map((l) => String(l.hard.foes.map(([kind, , from]) => from === undefined ? '' : kind + from)))).size, rules.LINEUPS.length)
})
test('what is new waits: a Shutter takes one hit in the turn it is laid and three from the next, and the Fighters wreck nobody by themselves', () => {
  let fresh = 0, set = 0, sent = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 10; seed++) {
    let s = rules.start(seed, id, 'hard')
    while (!rules.over(s)) {
      const is = s.turn % 2 === 0; s.guard = -1; s.fighter = 1; s.side = s.side.map(() => [{ id: 'shutter', fresh: is, left: 3 }])
      const { state, events } = rules.step(s, 'end'), first = new Map(); for (const e of events) if (e.t === 'hit' && e.to === 'me' && s.foes.some((f) => f.id === e.by && f.aim) && !e.who && !first.has(e.side)) first.set(e.side, e)
      for (const e of first.values()) { assert.equal(e.stopped, Math.min(e.full, is ? 1 : 3)); is ? fresh++ : set++ }
      for (const { key, to } of rules.legal(s).filter((k) => k.kind === 'send')) { assert.ok(rules.before(s)[to.id].length); const q = rules.step(rules.step(s, key).state, 'end'); assert.ok(!q.events.some((e) => e.t === 'hit' && e.by === 'fighter' && e.to === to.id && e.dmg)); sent++ }
      s = state
    }
  }
  assert.ok(fresh > 10 && set > 10, `${fresh} ${set}`); assert.equal(sent, 0, 'a Shutter does not fire, so there is nobody to help')
  let n = 0
  for (let seed = 1; seed <= 6; seed++) for (let q = rules.start(seed, 'rush', 'hard'); !rules.over(q) && n < 30; q = rules.step(q, 'end').state) for (const { key, to } of rules.legal(q).filter((k) => k.kind === 'send')) { assert.ok(rules.see(q).foes.find((f) => f.id === to.id).hull > 1); const { foes: left } = rules.step(q, key).state; assert.ok(left.some((f) => f.id === to.id)); n++ }
  assert.ok(n)
})
// One foe before her port bow with its shot ready, and what lies on that side: [id, fresh].
const side1 = (kind, cards, parts = []) => {
  const s = { ...rules.start(1, 'first'), due: [], parts, guard: -1 }, side = s.side.map(() => []); side[1] = cards.map(([id, fresh = false]) => ({ id, fresh }))
  for (let q = -9; q <= 9; q++) for (let r = -9; r <= 9; r++) for (let h = 0; h < 6; h++) {
    const at = { ...s, side, foes: [{ id: 'f1', kind, q, r, h, wait: 0, aim: true }, { id: 'f2', kind: 'freighter', q: 20, r: -9, h: 0, wait: 9, aim: false }] }
    if (rules.before(at).f1.join() === 'port bow' && rules.step(at, 'end').events.some((e) => e.t === 'hit' && e.to === 'me' && e.by === 'f1' && e.side === 'port bow')) return at
  }
}
const wrecked = (events, id = 'f1') => events.some((e) => e.t === 'gone' && e.id === id && e.why === 'destroyed')
test('Gun Drill: this turn, and no other, a full side fires before they do; one that is not full fires after them', () => {
  const s = { ...side1('chaser', [['charge'], ['charge'], ['charge']]), hand: ['drill'] }, ready = press(press(s, 'fire:1'), 'play:drill#1:go'), { state, events } = rules.step(ready, 'end')
  assert.equal(ready.left, s.left - 1); assert.equal(rules.see(ready).me.now, 'drill'); assert.ok(wrecked(events)); assert.ok(!events.some((e) => e.t === 'shot')); assert.ok(!rules.see(state).me.now)
  const { events: late } = rules.step(press(s, 'fire:1'), 'end'); assert.ok(late.some((e) => e.t === 'shot')); assert.ok(!wrecked(late))
  // a side of two is no full side: with nothing else loaded the Drill cannot be played, and with another side full this one still fires after them
  const two = { ...side1('chaser', [['charge'], ['charge']]), hand: ['drill'] }, full = Array.from({ length: 3 }, () => ({ id: 'charge', fresh: false })); assert.ok(!has(two, 'play:drill#1:go')); assert.equal(rules.refuses(two, 'drill#1').length, 19); assert.equal(rules.refuses(s, 'drill#1').length, 0)
  const said = rules.step(press(press({ ...two, side: two.side.map((c, i) => (i === 4 ? full : c)) }, 'fire:1'), 'play:drill#1:go'), 'end').events; assert.ok(said.some((e) => e.t === 'shot'))
})
test('Duet counts 3 beside another card that fires, and alone nothing', () => {
  const brings = (...cards) => rules.see(side1('chaser', cards)).me.sides[1].brings
  assert.equal(brings(['duet']), 0); assert.equal(brings(['duet'], ['shutter']), 0); assert.equal(brings(['duet'], ['charge', true]), 0); assert.equal(brings(['duet'], ['charge']), 4); assert.equal(brings(['duet'], ['charge'], ['charge']), 10)
})
test('Alarm Bell: knocked out, what is ready on its side fires at once, and it counts 1 more', () => {
  for (const fresh of [true, false]) { const { state, events } = rules.step(side1('tollBoat', [['charge'], ['alarmBell', fresh]]), 'end'); assert.ok(wrecked(events)); assert.equal(events.find((e) => e.t === 'hit' && e.to === 'f1').stopped, 0); assert.equal(state.side[1].length, 0) }
  assert.ok(wrecked(rules.step(side1('tollBoat', [['alarmBell']]), 'end').events)); assert.ok(!wrecked(rules.step(side1('freighter', [['charge'], ['charge'], ['alarmBell']]), 'end').events))
})
test('Volunteers: knocked out, they are back on their side next turn, and they never fire', () => {
  const s = side1('tollBoat', [['volunteers']]), { state } = rules.step(s, 'end'); assert.equal(state.hull, s.hull); assert.deepEqual(state.side[1].map((c) => [c.id, c.fresh]), [['volunteers', false]]); assert.ok(!rules.legal(state).some((k) => k.key === 'fire:1'))
})
test('Second Crew: the oldest card of a side that fires stays, and is ready again next turn', () => {
  const s = side1('tollBoat', [['scattershot'], ['charge'], ['charge'], ['charge']], ['crew']), { state } = rules.step(press(s, 'fire:1'), 'end')
  assert.deepEqual(state.side[1].map((c) => [c.id, c.fresh]), [['scattershot', false]]); assert.equal(rules.step(press({ ...s, parts: [] }, 'fire:1'), 'end').state.side[1].length, 0)
})
test('Long Swing: she turns two sides where the wheel turns her one, and that once', () => {
  const s = { ...rules.start(1, 'first'), foes: [], due: [], hand: ['longSwing', 'charge'] }, calm = { ...s, foes: [{ id: 'f1', kind: 'freighter', q: 40, r: 0, h: 0, wait: 99, aim: false }] }
  for (const w of [-1, 1]) for (const [card, by] of [['longSwing', 2], ['charge', 1]]) {
    const ordered = press(calm, `wheel:${card}#1:${w}`), one = rules.step(ordered, 'end').state, { state, events } = rules.step(one, 'end'); assert.equal(one.h, calm.h)
    assert.equal(state.h, (calm.h - w * by + 6) % 6); assert.equal(rules.step(state, 'end').state.h, state.h); assert.equal(acts(events, [{ id: 'me', at: [0, 0] }]).filter((a) => a.do === 'turn' && a.id === 'me').length, 1)
  }
})
test('Decoy: this turn, and no other, foes of size 1 to 3 do not shoot, and they go to it; a Freighter takes no notice', () => {
  for (const kind of ['tollBoat', 'chaser', 'icebreaker']) {
    const s = { ...side1(kind, [['charge']]), hand: ['beacon'] }, places = rules.legal(s).filter((k) => k.key.startsWith('play:beacon')); assert.ok(places.length)
    for (const { key, to } of places) {
      const lit = press(s, key), { state, events } = rules.step(lit, 'end'), far = (f) => (Math.abs(f.q - to.cell[0]) + Math.abs(f.r - to.cell[1]) + Math.abs(f.q + f.r - to.cell[0] - to.cell[1])) / 2, f = (q) => q.foes.find((x) => x.id === 'f1')
      assert.ok(!f(lit).aim); assert.ok(!events.some((e) => e.t === 'shot')); assert.equal(state.hull, s.hull); assert.equal(state.lure, null); if (f(state) && kind !== 'icebreaker' /* straight on first, and then one side round */) assert.ok(far(f(state)) <= far(f(s)), key)
    }
  }
  const s = { ...side1('freighter', [['charge']]), hand: ['beacon'] }; assert.ok(rules.step(press(s, rules.legal(s).find((k) => k.key.startsWith('play:beacon')).key), 'end').events.some((e) => e.t === 'shot'))
})
test('Slipway: two turns after the Tug is lost another one lies at the stern, and only with that part', () => {
  const guarded = { ...side1('tollBoat', []), guard: 1 }
  for (const parts of [['slipway'], []]) {
    let s = { ...guarded, parts }; s = rules.step(s, 'end').state; assert.equal(s.guard, -1); s = { ...s, foes: s.foes.filter((f) => f.id !== 'f1') }
    s = rules.step(s, 'end').state; assert.equal(s.guard, parts.length ? 3 : -1); assert.equal(rules.see(s).small.some((p) => p.id === 'guard'), !!parts.length)
  }
})
test('an offer on a voyage holds one card of each plan and none that lay in an offer before, taken or left; what is taken is in the next first hand, as often as the offer says', () => {
  const count = (list, id) => list.filter((c) => c === id).length
  for (let seed = 1; seed <= 30; seed++) {
    let v = sail(rules, seed); const lay = []
    for (const leg of [0, 1]) {
      const b = beaten(rules, { ...v, leg }, rules.start(1)), { cards } = b.offer, card = cards[seed % 3], n = many(rules.VOYAGE.copies, card); assert.ok(!cards.some((c) => lay.includes(c))); lay.push(...cards); assert.equal(cards.length, 3); for (const plan of rules.VOYAGE.cards) assert.equal(cards.filter((c) => plan.includes(c)).length, 1)
      const next = take(b, card, null); assert.deepEqual(next.deck, [...v.deck, ...Array(n).fill(card)])
      const s = fight(rules, next); assert.ok(count(s.hand, card) >= n); assert.equal(s.hand.length, 4); assert.deepEqual([...s.hand, ...s.draw].sort(), [...next.deck].sort())
      assert.deepEqual(take(b, null, null).deck, v.deck); v = next
    }
  }
})
test('what End turn says it costs is what it costs, and looking changes nothing', () => {
  everyFight((s, key, to) => { const was = JSON.stringify(s), f = future(rules, s); rules.deals(s); assert.equal(JSON.stringify(s), was); if (key === 'end') assert.equal(f.cost, rules.see(s).me.hull - rules.see(to.state).me.hull) })
})
// Half the lights of a voyage went to Hulks: "I saw them announced, but every other course looked worse" (a player, 2026-12-22).
test('one of the three courses is always free of Hulks', () => {
  let shut = 0, n = 7
  for (let seed = 1; seed <= 100; seed++) {
    let s = { ...rules.start(seed), hull: 99, due: [{ kind: 'freighter', turn: 99, way: 0, off: 0, far: 7 }] }; s.foes = s.foes.filter((f) => f.kind === 'hulk')
    while (!rules.over(s)) {
      const D = rowsOf(rules, s), told = new Set(D[0].F?.turns[0].bumps.map((h) => h.by)); if (D.length < 4 || !D[1].F) break
      const on = D.slice(1).map((d) => d.crash.some((h) => !told.has(h.by)) || d.F.turns[0].bumps.length > 0); assert.ok(!on.every(Boolean), `seed ${seed}, turn ${s.turn}`); if (on.filter(Boolean).length === 2) shut++
      const w = rules.legal(s).filter((k) => /^wheel/.test(k.key)); n = n * 48271 % 2147483647; if (n % 3) s = press(s, w[n % w.length].key); s = rules.step(s, 'end').state
    }
  }
  assert.ok(shut > 20, `${shut}`)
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
  const row = (s) => { const q = { ...rowsOf(rules, s)[0], crash: [] }; return { text: six.says(q), cost: q.F.cost, lost: q.F.over === 'lost', shut: Object.values(q.shut).flat(), hits: (q.F.turns[0]?.shots ?? []).flatMap((x) => x.hits).filter((h) => h.to === 'me') } }
  let lights = 0, tug = 0, shut = 0
  everyFight((s, key) => {
    if (key !== 'end' || rules.deals(s).length < 4) return
    if (rules.over(rules.deals(s)[0].state)) return; const a = row(s)
    if (a.hits.length && !a.lost && !/Runs over/.test(a.text) && a.cost === a.hits.reduce((n, h) => n + h.dmg, 0)) { if (a.cost) { assert.ok(a.text.includes(`<em>−${a.cost}</em>`), `cost ${a.cost}: ${a.text}`); lights++ } else assert.ok(!a.text.includes('<em>'), `cost 0: ${a.text} ${JSON.stringify(a.hits)}`) }
    if (a.shut.length) { if (/safe: it points there/.test(a.text)) shut++ }
    const at = new Set(a.hits.map((h) => h.side)); if (at.size === 1 && a.hits.length === 1 && s.guard >= 0 && !rules.step(s, 'end').events.some((e) => e.to === 'me' && e.side === a.hits[0].side) && has(s, `guard:${rules.SIDES.indexOf(a.hits[0].side)}`)) { const moved = press(s, `guard:${rules.SIDES.indexOf(a.hits[0].side)}`); if (rules.over(rules.step(moved, 'end').state)) return; assert.ok(row(moved).text.match(/[Tt]he Tug takes (it|\d)/)); tug++ }
  })
  assert.ok(lights > 10 && tug > 5 && shut > 5, `${lights} ${tug} ${shut}`)
})
// A player read "Starboard" as free on a turn that was lethal; it was -4 as soon as she lived (2026-12-22).
test('the rows tell the same hits when she is about to be lost, and the first of them says so once', () => {
  const six = makeSix({ sc: { g: gridOf('hex') }, words: WORDS, cards: WORDS.cards, phone: false }), END = /<li class="end">[^<]*lost[^<]*<\/li>/g
  let now = 0, next = 0, one = 0
  everyFight((s) => {
    const rich = rowsOf(rules, { ...s, hull: 99 }), poor = rowsOf(rules, { ...s, hull: 1 }), said = poor.map((d) => six.says(d, 99, poor)); assert.equal(poor.length, rich.length)
    const bare = (t) => t.replace(/<li class="end">[^<]*<\/li>/g, '').replace('<li class="none">If she lives:</li>', ''); said.forEach((t, i) => assert.equal(bare(t), bare(six.says(rich[i], 99, rich))))
    const lost = poor.map((d) => d.over === 'lost' && d.V.me.hull === 0), told = said.map((t) => t.match(END)?.length ?? 0)
    if (lost[0]) { assert.match(said[0], /She is lost this turn/); now++ } else if (lost.length > 1 && lost.slice(1).every(Boolean)) { assert.match(said[0], /she is lost next turn/); next++ } else if (lost.some(Boolean)) one++
    assert.deepEqual(told, lost[0] || lost.length > 1 && lost.slice(1).every(Boolean) ? told.map((_, i) => +!i) : lost.map(Number))
  })
  assert.ok(now > 20 && next > 20 && one > 5, `${now} ${next} ${one}`)
})
// "The fight is won" with a Toll Boat in sight and no order given; and a Hulk that cost 1 in one row and 4 in another (a player, 2026-12-22).
test('a row that wins because the last ones run says so, and what she runs over says why it costs what it costs', () => {
  const six = makeSix({ sc: { g: gridOf('hex') }, words: WORDS, cards: WORDS.cards, phone: false }), told = (s) => six.says(rowsOf(rules, s)[0]); let twice = 0, out = 0
  const boat = side1('tollBoat', [['charge'], ['charge']]), one = { ...boat, foes: boat.foes.slice(0, 1) }; assert.match(told({ ...one, last: true }), /The last ones run: the fight is won/); assert.match(told(press(one, 'fire:1')), />The fight is won</)
  everyFight((s) => {
    const D = rowsOf(rules, s); for (const d of D) {
      const said = six.says(d, 99, D), run = [...d.crash, ...(d.F?.turns[0].bumps ?? [])].filter((h) => h.to === 'me' && h.who && h.who !== 'torpedo'); if (run.length !== 1 || !/Runs over an? [^<]*<(em|i)>/.test(said)) continue
      if (/^(bow|stern)$/.test(run[0].side)) { assert.ok(said.includes(`double at the ${run[0].side}`), said); twice++ } if (run[0].out) { assert.ok(said.includes(`${run[0].out} card`), said); out++ }
    }
  })
  assert.ok(twice > 20 && out > 20, `${twice} ${out}`)
})
test('every foe the Fighters cannot go to says why, and no other', () => {
  const why = new Set(); let to = 0
  everyFight((s) => {
    if (!s.fighter) return assert.equal(rules.refuses(s, 'fighter').length, 0)
    const no = rules.refuses(s, 'fighter'), yes = rules.legal(s).filter((k) => k.kind === 'send').map((k) => String(rules.see(s).foes.find((f) => f.id === k.to.id).at)); assert.equal(no.length + yes.length, foes(s)); to += yes.length
    for (const r of no) { assert.ok(r.why && !yes.includes(String(r.to.cell))); why.add(r.why) }
  })
  assert.ok(to > 20 && why.size >= 2, `${to} ${[...why]}`)
})
test('every foe in the lane of a Scattershot is hit for the number that stood on the side, also the one behind a wreck', () => {
  let more = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 40; seed++) {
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
/** The table without a picture: what is written on her sides. */
function written(s, V = rules.see(s), F = future(rules, s)) {
  const said = [], p = { clear() {}, poly() {}, line() {}, done() {} }, sc = { g: gridOf('hex'), deck: p, S: 10, UP: 5, poly: () => Array(6).fill([0, 0]), flat: (c) => c, px: (c) => c }
  makeSix({ sc, tag: (at, h, html, cls) => { said.push({ html, cls }); return { style: {} } }, outline() {}, words: WORDS, cards: WORDS.cards, phone: false }).slots(V.me, V.me.sides, { lost: out(F.turns[0]), still: rules.shoots(F.state) }); return said
}
const full = (n = 3) => Array.from({ length: n }, () => ({ id: 'charge', fresh: false }))
// "A full side was shot away before it could fire. The page had said "3 hit first", and that sign replaces the number the side would shoot" (a player, 2026-12-22).
test('a side that is shot at before it fires says what it still shoots, on the slot and on End turn, and shoots that', () => {
  let none = 0, some = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 12; seed++) for (let i = 0, s = { ...rules.start(seed, id, 'hard'), hull: 99 }; !rules.over(s); s = { ...rules.step(s, 'end').state, hull: 99 }, i++) for (const k of [1, 2, 4, 5]) {
    const a = { ...s, fires: 1 << k, side: s.side.map((c, j) => (j === k ? full() : c)) }, side = rules.SIDES[k], n = rules.shoots(a)[side], F = future(rules, a), l = robbed(rules.see(a).me.sides, F.turns[0], rules.shoots(a)), said = written(a).filter((q) => /brings/.test(q.cls) && /fires/.test(q.cls)).map((q) => q.html)
    if (n === undefined) { assert.deepEqual(l, []); assert.deepEqual(said, ['6<i>full, double</i>']); continue }
    assert.ok(n < 6); assert.deepEqual(said, [`${n}<i>left of 6</i>`]); assert.deepEqual(l.map((q) => [q.side, q.n, q.of]), [[side, n, 6]]); assert.ok(WORDS.robbed(l).endsWith(`${l[0].out} hit before firing, ${n} left of 6`))
    const shots = rules.step(a, 'end').events.filter((e) => e.t === 'hit' && e.side === side && e.to !== 'me' && !e.gate), first = shots.filter((e, j) => shots.findIndex((q) => q.to === e.to) === j)
    if (!n) { assert.equal(shots.length, 0); none++ } else for (const e of first) { assert.ok(e.dmg ? e.dmg <= n : e.stopped === n, JSON.stringify(e)); some++ }
  }
  assert.ok(none > 10 && some > 10, `${none} ${some}`)
})
test('two Charges and a Shutter say on the slot why they are no full side', () => {
  const s = { ...rules.start(1), foes: [] }, on = (...side) => written({ ...s, side: s.side.map((c, i) => (i === 1 ? side : [])) }).filter((q) => /brings/.test(q.cls)).map((q) => q.html)
  assert.deepEqual(on(...full(2), { id: 'shutter', fresh: false, left: 3 }), [`2<i class="part">${WORDS.part}</i>`]); assert.deepEqual(on(...full(2)), ['2']); assert.deepEqual(on(...full()), ['6<i>full, double</i>'])
})
// On the last turn End turn said "she is lost" with 3 lights left, and the last page only "The watch is over" with 4 of 5 on the last Freighter (a player, 2026-12-22).
test('when the time is up, End turn and the last page say who gets away and how near it was, and do not say that she is lost', () => {
  let near = 0, dark = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 20; seed++) {
    let s = { ...rules.start(seed, id, 'hard'), hull: 99 }; while (s.turn < 10 && !rules.over(s)) s = { ...rules.step(s, 'end').state, hull: 99 }
    const f = s.foes.find((q) => q.kind === 'freighter'); if (!f || rules.over(s)) continue
    for (let k = 1; k < 6; k++) {
      const a = { ...s, foes: [f], guard: k, fires: 1 << k, side: s.side.map((c, i) => (i === k ? full(2) : [])) }, F = future(rules, a), { state, events } = rules.step(a, 'end'); assert.deepEqual([F.over, F.why, rules.why(state)], ['lost', 'late', 'late'])
      assert.equal(WORDS.away(F.turns[0].after.foes.map((b) => WORDS.kinds[b.kind].name)), 'the last turn: one Freighter gets away')
      const [q] = escaped(rules.see(state).foes, events), hit = events.some((e) => e.to === f.id && e.side === rules.SIDES[k]); assert.equal(q.got, hit ? 2 : 0); if (hit) { assert.equal(WORDS.left([{ ...q, name: 'Freighter' }]), 'One Freighter got away: the last turn hit it for 2 of 5, and 3 were missing.'); near++ }
    }
    const poor = future(rules, { ...s, hull: 1, guard: -1, side: s.side.map(() => []) }); if (poor.turns[0].after.me.hull <= 0) { assert.equal(poor.why, 'dark'); dark++ }
  }
  assert.ok(near > 5 && dark > 2, `${near} ${dark}`)
})
// "What she runs over on that swing costs nothing", and beside "Runs over a Chaser, free" stood "Runs over a Hulk -4": the Hulk lay two spaces on, in the turn after the swing (a player, 2026-12-22).
test('what she runs over on a Safe Swing costs nothing, and a row tells it apart from what she comes to in the turn after', () => {
  const six = makeSix({ sc: { g: gridOf('hex') }, words: WORDS, cards: WORDS.cards, phone: false }); let free = 0, then = 0
  for (const { id } of rules.LINEUPS) for (let seed = 1; seed <= 30; seed++) for (let s = rules.start(seed, id, 'hard', 'crowd'); !rules.over(s); s = rules.step(s, 'end').state) for (const k of rules.legal(s).filter((q) => q.key.startsWith('wheel:safeSwing'))) {
    const a = press(s, k.key), D = rowsOf(rules, a), d = D.find((q) => q.wheel === k.to.wheel), ends = [a]; for (let i = 0; i < 2 && !rules.over(ends[i]); i++) ends.push(rules.step(ends[i], 'end').state); if (!d?.F || ends.length < 3 || rules.over(ends[2])) continue
    const ran = (q) => rules.step(q, 'end').events.filter((e) => e.t === 'hit' && e.to === 'me' && e.who && e.who !== 'torpedo'), said = six.says(d, 99, D); assert.equal(ran(ends[1]).length, 0); assert.doesNotMatch(said, /Swings over[^/]*<em>/); if (/Swings over [^<]*, free/.test(said)) free++
    const next = ran(ends[2]).filter((e) => e.full); assert.equal(/Then over/.test(said), next.length > 0, said); assert.doesNotMatch(said, /Runs over/); if (next.length) then++
  }
  assert.ok(free > 10 && then > 10, `${free} ${then}`)
})
