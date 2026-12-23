// node --test shadow/test.mjs: what the toy says and what it does are the same.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as rules from './rules.mjs'
import { board, lessons, where } from './lessons.mjs'
import { PARTS } from './core.mjs'
import { NOTES, WORDS } from './words.mjs'
import { future } from '../board/future.js'
import { beaten, sail, take } from '../board/voyage.js'

const has = (s, k) => rules.legal(s).some((q) => q.key === k)
/** A fight played at random; `each` sees every state and the key pressed in it. */
function play(seed, lineup, deck, each) {
  let s = rules.start(seed, lineup, 'hard', deck), n = seed
  for (let i = 0; i < 90 && !rules.over(s); i++) { const keys = rules.legal(s); n = (n * 48271) % 2147483647; const { key } = keys[n % 3 ? n % keys.length : 0], to = rules.step(s, key); each(s, key, to); s = to.state }
}
const everyFight = (f, seeds = 3) => { for (const { id } of rules.LINEUPS) for (const deck of [...Object.keys(rules.DECKS), ...rules.VOYAGE.parts.map(({ id: part }) => ({ deck: rules.DECKS.first, parts: [part], lights: 9 }))]) for (let seed = 1; seed <= seeds; seed++) play(seed, id, deck, f) }
const run = (s, keys) => keys.reduce((q, k) => { assert.ok(has(q, k), k); return rules.step(q, k).state }, s)

const brings = (turn) => turn.events.find((e) => e.t === 'brings'), guns = (turn) => turn.events.filter((e) => e.t === 'gun')

test('a lesson is solved by its right move and by no other', () => {
  const unhurt = (s) => s.lights === 12, solved = [(s) => unhurt(s) && !s.foes.length, unhurt, (s) => !s.foes.length, unhurt, unhurt]
  lessons.forEach((l, i) => {
    const keys = rules.legal(l.state).map((k) => k.key).filter(l.open); assert.ok(keys.some(l.right) && keys.some((k) => !l.right(k)), l.over)
    for (const key of keys) assert.equal(solved[i](run(l.state, [key, ...l.then(key)])), l.right(key), `${l.over} ${key}`)
  })
})
test('every key of a moving picture can be pressed when its turn comes', () => { for (const p of where) for (const { state, keys } of p.scenes) run(state, keys) })
test('an order changes the state it gives back and never the one it was given', () => {
  everyFight((s, key) => { const was = JSON.stringify(s); future(rules, s); rules.guess(s, 3); rules.step(s, key); assert.equal(JSON.stringify(s), was, key) }, 1)
})
test('what End turn says is what comes: the lights, the crushed and the wrecked', () => {
  everyFight((s, key, to) => {
    if (key !== 'end') return
    const f = future(rules, s), lost = (list) => list.filter((e) => e.why === 'crushed' || e.why === 'destroyed').map((e) => `${e.id} ${e.why}`).sort()
    assert.equal(f.cost, rules.see(s).me.hull - rules.see(to.state).me.hull)
    assert.deepEqual(lost(f.turns[0].gone), lost(to.events.filter((e) => e.t === 'gone')))
  })
})
test('she ends the turn in the shadow she showed, and nobody is left in it', () => {
  everyFight((s, key, to) => {
    if (key !== 'end' || rules.over(to.state) === 'lost') return
    const dark = new Set(rules.see(s).me.shadow.map(String)); assert.ok(rules.see(to.state).me.cells.every((c) => dark.has(String(c))))
  })
})
test('nobody stands on somebody, nobody leaves the board, and everything has its word', () => {
  everyFight((s) => {
    const v = rules.see(s), at = [...v.me.cells, ...v.foes.flatMap((q) => q.cells), ...v.small.filter((q) => !q.rides).flatMap((q) => q.cells)].map(String)
    assert.equal(new Set(at).size, at.length)
    for (const c of v.hand) assert.ok(WORDS.cards[c.id]?.text, c.id); for (const q of [...v.foes, ...v.small]) assert.ok(WORDS.kinds[q.kind]?.text, q.kind)
  })
})
test('Fire counts what is left when the foes have fired: a card shot out first breaks a full side', () => { // 22 December: a judge laid three, lost one to a shot first, and got no full side
  const s = board([['freighter', 5, 3, 1, { aims: 1, to: [7, 3, 1] }]], { bays: { 0: 'charge', 1: 'charge', 2: 'charge' }, orders: 2 }), f = future(rules, rules.step(s, 'fire').state).turns[0]
  const lost = f.shots.flatMap((q) => q.hits).filter((h) => h.lost).map((h) => h.bay), left = brings(f)
  assert.deepEqual(lost, [1]); assert.equal(left.full.port, false); assert.deepEqual(left.n, [1, 0, 1, 0, 0, 0])
  for (const g of f.events.filter((e) => e.t === 'gun')) { assert.equal(g.full, false); assert.equal(g.shot, left.n[g.bay]) }
})
test('what needs no gun and no place goes out once a fight: Bombers that have struck, Fighters and an Anchor do not come back', () => { // 22 December: a judge won with four Bombers, three Fighters and no gun, looking no further than the next shot
  let s = board([['freighter', 9, 1, 2], ['toll', 12, 9, 2]], { orders: 3, hand: ['fighters', 'bombers', 'anchor'], deck: ['winch', 'winch', 'winch', 'winch'] }); const all = (q) => [...q.hand.map((c) => c.id), ...q.deck, ...q.pile]
  for (const id of ['fighters', 'bombers', 'anchor']) s = rules.step(s, rules.legal(s).find((a) => a.card === s.hand.find((c) => c.id === id).uid).key).state
  for (let i = 0; i < 4 && !s.over; i++) s = rules.step(s, 'end').state
  assert.equal(s.boats.length, 0); assert.deepEqual([...new Set(all(s))], ['winch'])
})
test('the board has no edge: she goes on for ever, and on the board nobody jumps when the window follows her', () => {
  everyFight((s, key, to) => {
    if (key !== 'end') return
    const a = rules.see(s), b = rules.see(to.state), far = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), moved = new Set(to.events.filter((e) => ['go', 'shove', 'turn'].includes(e.t)).map((e) => e.id))
    assert.ok(far(a.me.at, b.me.at) <= rules.OPEN[0]); const open = new Set(b.me.wake.map(String)); assert.ok(a.me.cells.every((c) => open.has(String(c)) || b.me.cells.some((q) => String(q) === String(c))), 'her wake begins where she lay')
    for (const f of b.foes) { const was = a.foes.find((q) => q.id === f.id); if (was && !moved.has(f.id) && far(f.at, b.me.at) < 9) assert.deepEqual(f.at, was.at) }
  })
  let s = board([['depot', 9, 0, 1], ['depot', 14, 0, 1]]); const x = rules.see(s).me.at[0]; s.lights = 99; for (const f of s.foes) f.wait = 99 // two that throw nothing, so they stay
  for (let i = 0; i < 12; i++) s = rules.step(s, 'end').state
  assert.equal(rules.see(s).me.at[0] - x, 24)
})
test('a lifted card is taken by a bay or refused with a reason', () => { // 22 December: a fresh player laid a Tug on a bay that had one, and nothing was said
  everyFight((s) => {
    const keys = rules.legal(s), at = (c) => String(c)
    for (const c of s.hand) { const taken = new Set(keys.filter((k) => k.card === c.uid && k.to.own).flatMap((k) => k.to.own.map(at))), no = new Map(rules.refuses(s, c.uid).map((r) => [at(r.to.own), r.why])); for (const b of rules.see(s).me.bays) for (const q of b.cells) assert.ok(taken.has(at(q)) !== no.has(at(q)), `${c.id} on bay ${b.bay}`) }
  }, 1)
})
test('what the next turns cost is told before, and it is what they cost', () => { // 22 December: "The turn after: nothing" stood there, that turn brought two hits of 4, and she was lost
  const s = { ...board([['laden', 6, 9, 3, { count: 0 }], ['laden', 6, 2, 1, { count: 0 }]], { orders: 2 }), lights: 7 }, two = rules.losses(s)[1]
  assert.deepEqual(two.sides.map((q) => [q.side, q.n]).sort(), [['port', 4], ['starboard', 4]]); assert.equal(two.lost, true); assert.equal(rules.over(run(s, ['end', 'end'])), 'lost')
  everyFight((q) => { let at = q; for (const turn of rules.losses(q)) { const r = rules.step(at, 'end'), hit = r.events.reduce((n, e) => n + (e.t === 'hit' && e.to === 'me' ? e.dmg : 0), 0); if (rules.over(r.state) === 'lost') { assert.ok(turn.lost); return } assert.equal(turn.n, hit); at = r.state; if (rules.over(at)) return } }, 1)
})
test('a card for a foe says of every other foe why it cannot go there', () => { // 22 December: a ferry that did not light up took the press and said nothing
  everyFight((s) => { for (const id of ['winch', 'fighters']) { if (s.steam) return; const q = { ...s, hand: [{ uid: 'x', id }], orders: 2 }, to = new Set(rules.legal(q).filter((k) => k.card).map((k) => k.to.id)), no = new Map(rules.refuses(q, 'x').filter((r) => r.to.cell).map((r) => [String(r.to.cell), r.why])); for (const f of rules.see(q).foes) for (const c of f.cells) assert.ok(to.has(f.id) !== no.has(String(c)), `${id} on ${f.kind}`) } }, 1)
})
test('no voyage offers the same three cards twice', () => { // 22 December: a fresh player got the same three in another order
  for (let seed = 1; seed < 60; seed++) { const v = sail(rules, seed), end = { ...rules.start(1, 'morning'), lights: 9 }, one = beaten(rules, v, end), two = beaten(rules, take(one, one.offer.cards[0], null), end); assert.ok(two.offer.cards.length === 3 && !two.offer.cards.some((c) => one.offer.cards.includes(c)), `${one.offer.cards} then ${two.offer.cards}`) }
})
test('whom she comes down on is told even on the turn she is lost', () => { // 22 December: a fresh player took it that small ships cannot be crushed
  const s = { ...board([['toll', 11, 6, 2, { held: 2, aims: 1 }], ['freighter', 1, 8, 2]]), lights: 1 }, crushed = (q) => rules.step(q, 'end').events.filter((e) => e.why === 'crushed').length
  assert.equal(rules.over(rules.step(s, 'end').state), 'lost'); assert.equal(crushed(s), 0); assert.equal(crushed(rules.afloat(s)), 1)
})

test('a Chain Ferry that runs beside her lays its chain anew and comes to hit her', () => { // 22 December: it could never hit her from there, and such fights went on for ever
  for (const [x, y] of [[6, 0], [6, 12]]) {
    let s = board([['ferry', x, y, 0]], { orders: 2 }); const lights = s.lights
    for (let i = 0; i < 12 && s.lights === lights; i++) s = rules.step(s, 'end').state
    assert.ok(s.lights < lights, `a ferry at ${x},${y} never hits her`)
  }
})
test('no more bays fire than are said to be loaded, and each brings what is said', () => { // 22 December: 'Fire 2 of 1 bays', for the Tug that kept the second one from firing was shot away first
  let s = board([['toll', 3, 10, 3, { aims: 1, to: [3, 10, 3] }]], { bays: { 5: 'double' }, tugs: [5], orders: 2 }); s.bays[3] = { card: 'charge', takes: 1, waited: 0 }
  const f = future(rules, rules.step(s, 'fire').state).turns[0]; assert.deepEqual(brings(f).n, [0, 0, 0, 1, 0, 2]); assert.ok(guns(f).some((g) => g.bay === 5))
  let fired = 0
  everyFight((q) => { if (!has(q, 'fire')) return; const t = future(rules, rules.step(q, 'fire').state).turns[0], b = brings(t); for (const g of guns(t)) { fired++; assert.ok(b.n[g.bay] > 0); assert.equal(g.shot, b.n[g.bay]) } })
  assert.ok(fired > 100, `${fired} bays fired`)
})
test('a small ship that cannot go out says who lies in the way, and where', () => { // 22 December: a fresh player dragged a Torpedo to a bay whose first one still lay there
  const s = board([['freighter', 20, 9, 3]], { hand: ['torpedo', 'torpedo'], orders: 2 }), one = rules.step(s, 'card:1.0:4').state, lies = rules.see(one).small.find((q) => q.kind === 'torpedo').at
  const no = rules.refuses(one, '1.1'); assert.ok(no.length); for (const r of no) { assert.equal(r.why, 'Your Torpedo lies there'); assert.deepEqual(r.cell, lies) }
})
test('a foe that is hit for too little stands there whole, and that is told once', () => { // 22 December: a fresh player hit a Freighter for 3 of 4 and nothing said that it is 4 again
  let s = board([['freighter', 6, 9, 0, { held: 9 }]], { bays: { 4: 'double' }, orders: 1 }), told = []; s = rules.step(s, 'fire').state
  for (let i = 0; i < 4 && !rules.over(s); i++) { s = rules.step(s, 'end').state; told.push(rules.see(s).foes[0]?.again) }
  assert.deepEqual(told.slice(0, 2), [2, 0])
})

test('What falls on her keeps its name from the turn it is told until it is there', () => { // the picture follows it by that name
  let struck = 0
  for (const lineup of ['ferries', 'depot']) { let s = { ...rules.start(1, lineup), lights: 99 }, told = new Map(); for (let i = 0; i < 9 && !rules.over(s); i++) {
    const now = new Map(rules.see(s).falls.map((c) => [c.id, c])); for (const [id, c] of now) if (told.has(id)) assert.equal(c.in, told.get(id).in - 1); else assert.equal(c.in, 3)
    const { state, events } = rules.step(s, 'end'); for (const e of events.filter((q) => q.falls)) { struck++; assert.equal(now.get(e.falls)?.in, 1); assert.equal(now.get(e.falls).by, e.id) } told = now; s = state
  } }
  assert.ok(struck >= 3)
})

test('a full side with a Long Roll that is told to fire breaks loose ice that comes down on her, and no other side does', () => { // the lead, 2026-12-23: a moment for whoever lays a full side that nobody else has
  let s = rules.start(4, 'road.reach', 'hard', { deck: rules.DECKS.first }); while (!rules.see(s).falls.some((c) => c.in === 1 && c.cells.some((q) => rules.see(s).me.cells.some((w) => w[0] === q[0] && w[1] === q[1])))) { s = rules.step(s, 'end').state; assert.ok(!rules.over(s)) }
  const with3 = (...ids) => ({ ...s, lights: 12, foes: s.foes.map((f) => ({ ...f, aims: 0 })), steam: 0, orders: 2, bays: [...ids.map((card, i) => ({ ...s.bays.find(Boolean), uid: `t${i}`, card, waited: 0, takes: 1 })), null, null, null] })
  const falls = (q) => rules.step(q, 'end').events.filter((e) => e.t === 'hit' && e.past === 'falls'), told = (q) => rules.step(q, 'fire').state
  assert.deepEqual(falls(told(with3('charge', 'charge', 'roll'))).map((e) => [e.dmg, e.broke]), [[0, 'port']]); assert.equal(rules.step(told(with3('charge', 'charge', 'roll')), 'end').state.steam, 1)
  for (const q of [told(with3('charge', 'charge', 'charge')), with3('charge', 'charge', 'roll')]) assert.ok(falls(q)[0].dmg > 0 && !falls(q)[0].broke)
})
test('a fight ends: the last lone Freighter breaks off, and so does an empty Laden one', () => { // 23 December: a fresh player waited three turns for steam, twice, with one Freighter left and no danger
  const last = (foe, more, thrown = 0) => { const s = { ...board([foe]), many: 1, ...more }; s.foes[0].thrown = thrown; return rules.over(rules.step(s, 'end').state) }
  assert.equal(last(['freighter', 12, 3, 2]), 'won'); assert.equal(last(['laden', 12, 3, 2], {}, 3), 'won')
  assert.equal(last(['laden', 12, 3, 2]), null, 'its ice is still aboard'); assert.equal(last(['freighter', 12, 3, 2], { late: [{ t: 9, kind: 'toll', from: [6, 0, 2] }] }), null, 'somebody is still due')
  assert.equal(last(['freighter', 12, 3, 2], { lights: 1 }), null, 'one hit of it can still sink her')
})

test('a fight ends: a Depot Ship left alone breaks off once its ice is thrown', () => { // 22 December: it sent Toll Boats for ever, and 2 fights of 100 did not end
  let s = { ...board([['depot', 4, -8, 1]]), lights: 99 }, n = 0
  while (!rules.over(s) && n++ < 30) s = rules.step(s, 'end').state
  assert.equal(rules.over(s), 'won')
})

test('a fight ends: the last big ship breaks off after eight turns alone, and that is said', () => { // 22 December: bays full of Deep Notes and one Icebreaker, and neither could hurt the other
  let s = { ...board([['icebreaker', 12, 9, 2]], { bays: { 0: 'deep', 1: 'deep', 2: 'deep', 3: 'deep', 4: 'deep', 5: 'deep' } }), lights: 99 }, n = 0, said = 0
  while (!rules.over(s) && n++ < 30) { said ||= rules.see(s).note === NOTES.leaveLast; s = rules.step(s, 'end').state }
  assert.deepEqual([rules.over(s), said], ['won', true]); assert.ok(n < 12)
})
test('a fight ends: ships with nothing left to throw break off after eight turns too, and that is said', () => { // 22 December: an Icebreaker and an empty Laden Freighter at her side, and 6 of 40 fights never ended
  let s = { ...board([['icebreaker', 12, 9, 2], ['laden', 12, 3, 2, { thrown: 3 }]], { bays: { 0: 'deep', 1: 'deep', 2: 'deep', 3: 'deep', 4: 'deep', 5: 'deep' } }), lights: 99 }, n = 0, said = 0
  while (!rules.over(s) && n++ < 30) { said ||= rules.see(s).note === NOTES.leaveSpent; s = rules.step(s, 'end').state }
  assert.deepEqual([rules.over(s), said], ['won', true])
})
test('An Icebreaker under her is shoved aside whole, and what it fires goes past a card but not past a Tug', () => { // the lead, 22 December: a foe that cannot be crushed and has to be shot
  const s = board([['icebreaker', 11, 6, 2, { held: 2 }], ['freighter', 1, 20, 0]]), next = rules.step(s, 'end').state, lies = new Set(rules.see(next).me.cells.map(String)), ship = rules.see(next).foes.find((f) => f.kind === 'icebreaker')
  assert.ok(ship && !ship.cells.some((c) => lies.has(String(c))))
  const loses = (more) => { const q = board([['icebreaker', 6, 9, 3, { aims: 1, to: [6, 9, 3] }]], { bays: { 4: 'double' }, wake: [[6, 9], [7, 9], [6, 10], [7, 10]], ...more }); return q.lights - rules.step(q, 'end').state.lights }
  assert.deepEqual([loses({}), loses({ tugs: [4] })], [4, 0])
})
test('In the dark the wheel answers at once, whether it was ordered before the lights went out or after', () => { // 22 December: ordered first, it still came a turn late
  const s = { ...board([['freighter', 1, 8, 2]], { orders: 2 }), lights: 3 }, press = (q, key) => rules.step(q, key).state, wheel = rules.legal(s).find((k) => k.key.startsWith('wheel')).key
  for (const both of [[wheel, 'dark'], ['dark', wheel]]) { const q = both.reduce(press, s); assert.equal(q.helm.in, 1); assert.notEqual(press(q, 'end').face, s.face) }
})
test('Twin Breech says what it does', () => { // 22 December: the words said 2 more and the middle bays counted 1 more
  assert.match(WORDS.parts.breech.text, new RegExp(`counts ${PARTS.breech.full} more`)); const of = (parts, bays) => rules.see({ ...board([['freighter', 6, 1, 1]], { bays }), parts }).me.bays[1].n, full = { 0: 'charge', 1: 'double', 2: 'charge' }
  assert.deepEqual([of(['breech'], full) - of([], full), of(['breech'], { 1: 'double' }) - of([], { 1: 'double' })], [PARTS.breech.full, 0])
})
test('Ice goes past a Tug, the page says so, and her wake does not name a Tug as the answer to it', () => { // 22 December: a Laden Freighter in her wake, "Only a Tug beside that bay stops it", the Tug went there and she lost 4
  const at = { hand: ['tug'], orders: 2, wake: [[6, 10], [7, 10], [6, 11], [7, 11]] }, s = board([['laden', 6, 10, 3, { aims: 1, to: [6, 10, 3] }]], at), bay = 4
  const loses = (q) => future(rules, q, 1).turns[0].shots.flatMap((x) => x.hits).reduce((n, h) => n + h.dmg, 0); assert.equal(loses(s), 4)
  const key = rules.legal(s).find((k) => k.key === `card:1.0:${bay}`).key; assert.equal(loses(rules.step(s, key).state), 4); assert.match(WORDS.kinds.laden.text, /past every card and Tug/)
  everyFight((q) => { if (rules.see(q).note === NOTES.wake) assert.ok(!rules.see(q).foes.some((f) => f.throws)) })
})
test('When they break off the reason is said, and nothing they threw is left to fear', () => { // 22 December: "they have had enough" before anybody had touched the Depot Ship, and its ice still red on the turn that won
  const s = { ...board([['depot', 3, 0, 1, { to: [3, 0, 1] }]]), lights: 99, leave: 1 }; s.foes[0].thrown = 3; s.chains = [{ by: s.foes[0].id, kind: 'depot', in: 3, n: 6, cells: [[s.x, s.y]], mid: [s.x, s.y] }]
  assert.match(rules.see(s).note, /thrown all its ice/); const then = rules.step(s, 'end').state; assert.equal(rules.over(then), 'won'); assert.deepEqual(rules.see(then).falls, [])
})
test('A Tug lets its bay fire, Bombers keep theirs from it, and that is not said to have nobody before it', () => { // 22 December: "nobody comes past", with the Depot Ship beside a small ship of hers
  const at = board([['freighter', 6, 9, 3, { held: 9 }], ['depot', -8, 8, 0]], { bays: { 3: 'double', 4: 'double' }, tugs: [4], orders: 2 }), goes = (q) => guns(future(rules, rules.step(q, 'fire').state, 1).turns[0]).map((g) => g.bay)
  const s = { ...at, boats: [{ id: 90, kind: 'bombers', x: 11 - at.ox, y: 8 - at.oy, face: 2, mine: 1 }] }
  assert.deepEqual([at, s, rules.cleared(s)].map((q) => goes(q).includes(4)), [true, false, true])
})
test('A Chaser shoots at her stern, and a wheel put over on the turn it fires has its next shot land at her side', () => { // 22 December: it took 3 in every fight, "and I never held an answer. That was a tax"
  const s = run({ ...board([['chaser', -2, 6, 0, { count: 2 }], ['freighter', 14, 1, 2, { count: 9 }]], { hand: [], orders: 2 }), turn: 2 }, ['end']), chaser = (q) => q.foes.find((f) => f.kind === 'chaser')
  const next = (keys) => { const q = run(s, keys); return future(rules, q).turns.at(-1).shots.filter((x) => x.by === `f${chaser(q).id}`).flatMap((x) => x.hits).map((h) => h.bay >= 0) }
  assert.deepEqual([chaser(s).aims, next(['end']), next(['wheel:1', 'end'])], [1, [false], [true]])
})
