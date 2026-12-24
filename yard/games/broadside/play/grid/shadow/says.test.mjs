// What a ship says when it cannot go where it is dragged. (A stranger, 2026-12-23: dragged to a foe four times, refused four times, and told nothing.) node --test says.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { CARDS } from './cards.mjs'
import { cell } from './core.mjs'
import { them } from './duel.mjs'
import { board } from './lessons.mjs'
import { shipIn } from './ships.mjs'
import * as rules from './rules.mjs'
import { bodies, future } from '../board/future.js'
import { amount, boxOf, called, taken } from '../board/signs.js'
import { box, ICONS, word } from '../board/icons.js'
import { answered, turnsOf } from '../board/back.js'
const { refuses, see, start, step } = rules
import { WORDS } from './words.mjs'

const says = (s) => { const q = see(s), foe = q.foes[0]; return refuses(s, q.ships[0].id).find((r) => r.to.cell && String(r.to.cell) === String(foe.at))?.why }
test('out of reach, and how far it goes', () => { assert.equal(says(board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] })), `Out of reach: goes ${CARDS.tug.go}`) }) // the lead's words, 2026-12-23, letter 41
test('and how many spaces are missing, for the sign', () => { const s = board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] }), { is, n } = refuses(s, see(s).ships[0].id).find((r) => r.to.cell); assert.deepEqual([is, n], ['far', 10 + 9 - 1 - CARDS.tug.go]) }) // letter 53, 2026-12-24
test('no room beside it', () => { const at = [9, 9], round = [[8, 9], [10, 9], [9, 8], [9, 10]]; assert.equal(says(board([['chaser', ...at, 0], ...round.map(([x, y]) => ['chaser', x, y, 0])], { ships: [['corvette', 7, 9]] })), 'no room') })
test('one that can go there is refused nowhere near it', () => { assert.equal(says(board([['chaser', 9, 9, 0]], { ships: [['corvette', 7, 9]] })), undefined) })

// "too far" was said where a ship of hers lay on the one space from which it could be done. (A player who won five stops, 2026-12-23.)
test('the one space beside it is taken by a ship of hers: whose place it is, and not that it is far', () => { for (const [there, why] of [['corvette', 'A Corvette lies there'], ['fighters', 'Fighters lie there']]) assert.equal(says(board([['chaser', 9, 9, 0]], { ships: [['corvette', 5, 9], [there, 8, 9]] })), why) })

// "Bow −4: Torpedo. She is lost", and no torpedo of his was out: it was the Mine that he laid in that turn. (Act 1 by hand, 2026-12-23.)
test('what a mine will cost her is said of a mine, and not of a torpedo', () => {
  const s = step(start(3, 'match.headlong', 'hard'), 'his:').state, [x, y] = cell(s, 5, 0); Object.assign(s, { rubble: [], ships: [], hand: [], still: 1, torps: [{ id: s.next++, kind: 'mine', card: 'mine', mine: 0, x, y, face: s.face, n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }] })
  assert.deepEqual(rules.losses(s, 2).flatMap((q) => q.sides.flatMap((k) => k.by)), ['mine'])
})

// Fighters sent at his Guard Flight said "Takes out the torpedo", and his Corvette "2 to the bow". (A player who won act 1, 2026-12-23.)
test('what a ship does names whom it does it to, and whose that is', () => {
  const s = step(start(3, 'match.headlong', 'hard'), 'his:').state; Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], still: 1 }); [s.him.x, s.him.y] = cell(s, 0, 9); Object.assign(s.him, { ships: [], hand: [], still: 1 })
  shipIn(s, 'fighters', cell(s, 0, 3)); shipIn(s, 'corvette', cell(s, 4, 0)); for (const p of s.ships) p.on = 'here'
  them(s, () => { shipIn(s, 'guard', cell(s.him, 0, 5)); shipIn(s, 'corvette', cell(s.him, 5, 0)); for (const p of s.ships) p.on = 'here' })
  const [mine, , his, beside] = see(s).ships, sent = step(s, `send:${mine.id}:${his.id}`).state, does = (id, q = s) => see(q).ships.find((p) => p.id === id).does
  assert.equal(does(mine.id, sent), 'Takes out his Guard Flight'); assert.equal(does(beside.id), '2 to your Corvette')
})

// How a match ends was told nowhere on the page. (A player on the phone, 2026-12-23: one captain gave up at 3 of 6, the next fought on at 2 of 6, "so I do not know the giving-up rule at all".)
const match = (turn, left, out = true) => { const s = start(5, 'match.headlong', 'hard'), h = s.him; Object.assign(s, { turn, waits: 0, helm: null, rubble: [], ships: [], hand: [], bays: Array(6).fill(null) }); Object.assign(h, { helm: null, ships: [], hand: [], bays: Array(6).fill(null), lights: left(h.lightsMax) }); if (out) them(s, () => shipIn(s, 'corvette', cell(s, -9, 0))); return s }
test('the wall in his hull is the rule: with that much left when he breaks off he is beaten, with one more he gets away', () => {
  const { half, of, here } = WORDS.lasts(see(match(1, (all) => all))); assert.match(here, new RegExp(`turn ${of} `))
  for (const [more, ends] of [[0, 'won'], [1, 'away']]) { const s = match(of, () => half + more); assert.equal(see(s).left, 1); assert.equal(step(s, 'end').state.over, ends) }
  assert.equal(step(match(of - 1, () => half), 'end').state.over, null, 'one turn sooner nobody breaks off')
})
test('with none of his ships out he breaks at that wall whatever the turn, and it is told: a sign with the hull at which he breaks, the wall that says so, and what End turn does', () => { // 2026-12-24: whoever felled every small ship of his first had three turns with him alone at the end, in which hardly anything happened
  const half = WORDS.half(match(6, (all) => all).him.lightsMax), sign = (s) => see(s).him.signs.filter((q) => q.id === 'alone')
  for (const [more, over] of [[0, 'won'], [1, null]]) {
    const s = match(6, () => half + more, false), v = see(s), { state, events } = step(s, 'end'); assert.equal(state.over, over); assert.equal(future(rules, s).over, over, 'the preview says it'); assert.deepEqual(sign(s), [{ id: 'alone', n: half }]); assert.match(WORDS.lasts(v).here, /he breaks/)
    assert.deepEqual(events.filter((e) => ['breaks', 'gone'].includes(e.t) && e.id === 'him').map((e) => e.t), over ? ['breaks', 'gone'] : []); assert.equal(see(state).him.hull, over ? 0 : half + more)
  }
  const s = match(6, () => half); assert.equal(step(s, 'end').state.over, null, 'one that is out holds him together'); assert.deepEqual(sign(s), []); assert.match(WORDS.lasts(see(s)).here, /turn 12 /)
  const last = match(6, () => half + 1); last.him.ships[0].fuel = 1; assert.deepEqual(sign(last), [{ id: 'alone', n: half, turns: 1 }], 'his last one is gone when this turn is over'); assert.deepEqual(sign(step(last, 'end').state), [{ id: 'alone', n: half }])
  const stays = start(5, 'match.carrier', 'hard'); Object.assign(stays, { waits: 0 }); Object.assign(stays.him, { ships: [], hand: [], lights: 1, bays: Array(6).fill(null) }); stays.foes = []; assert.deepEqual(sign(stays), []); assert.equal(step(stays, 'end').state.over, null, 'who holds the end of an act has no wall')
})
test('End turn says in the last turns how he would leave as this one leaves him, and nothing says it before, nor of one who stays; a short fight says its last turn from the first', () => {
  const { of, half } = WORDS.lasts(see(match(1, (all) => all))), says = (turn, n) => WORDS.lasts(see(match(turn, () => n))).soon(n)
  assert.equal(says(of - 3, half), null); assert.deepEqual(says(of - 2, half), { id: 'beaten', in: 3 }); assert.deepEqual(says(of - 1, half + 1), { id: 'leaves', in: 2 }); assert.equal(says(of, half), null, 'on the last turn End turn says it itself')
  assert.equal(WORDS.lasts(see(start(5, 'match.carrier', 'hard'))), null)
  let s = start(5, 'road.picket', 'hard'); const { of: last } = WORDS.lasts(see(s)); s.lights = 400; let n = 0; while (!s.over) { s = step(s, 'end').state; n++ } assert.equal(n, last)
})

test('two orders that go together go in either order, and an order that stands there and cannot be given says why', () => { // (a player on the phone, 2026-12-23: "After Full Burn, Faster is grey, and the other way round it is allowed")
  for (const burn of ['ahead', 'ahead2']) {
  const s = step(start(3, 'match.first', 'hard'), 'his').state; Object.assign(s, { parts: ['telegraph', 'bowTugs'], helm: null, hand: [burn, 'over', 'hold', 'seal', 'gun'].map((id, i) => ({ uid: `t${i}`, id })), ships: [], torps: [] }); s.bays[1] = { what: 'gun', card: 'gun' }; s.bays[4] = null
  const own = (q) => rules.legal(q).filter((k) => /^(wheel|tugs|ring|fire|card)/.test(k.key)).map((k) => k.key), can = (q, k) => own(q).includes(k), all = own(s); assert.ok(all.length > 10); assert.ok(can(rules.step(s, 'card:t0:me').state, 'wheel:1'), 'a swing for the next turn beside it')
  for (const a of all) for (const b of all) if (a !== b && !(a.startsWith('card') && b.startsWith(a.slice(0, 8)))) {
    const [x, y] = [[a, b], [b, a]].map(([p, q]) => can(rules.step(s, p).state, q)); assert.equal(x, y, `${b} after ${a}: ${x}, ${a} after ${b}: ${y}`)
    if (!x && !b.startsWith('card')) assert.ok(rules.closed(rules.step(s, a).state, b), `${b} after ${a} says why`)
  }
  }
})

// "On Fire: 3 to the first foe that passes" was read as "is my ship burning?", at both sizes. The lead's words: "When you fire: 3 to the first foe that passes." (2026-12-23, letter 38)
test('no sentence of a card begins with "On Fire"', () => { const all = Object.values(WORDS.cards).flatMap((c) => [c.text, c.brief, c.drilled, c.drilledBrief]).filter(Boolean); assert.ok(all.includes('When you fire: 3 to the first foe that passes, 5 if it is alone on its side.')); assert.deepEqual(all.filter((l) => /^On Fire/.test(l)), []) })

// "I sent four ships at his side, nothing said how much would get through, and nothing did." (A stranger, 2026-12-23, letter 46.)
test('a side of his says how much of its armor is reached as long as nothing goes through, then what goes through, and it is what End turn takes from him', () => {
  const s = step(start(3, 'match.sealed', 'hard'), 'his:').state, side = []; Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], still: 1 }); [s.him.x, s.him.y] = cell(s, 0, 9); Object.assign(s.him, { ships: [], hand: [], still: 1, seal: 0, bays: Array(6).fill(null) })
  for (const [card, ahead] of [['fighters', -2], ['fighters', -1], ['fighters', 0], ['corvette', 1]]) {
    shipIn(s, card, cell(s, ahead, 7)); s.ships.at(-1).on = 'here'; const f = future(rules, s, 1), [m, ...more] = taken(f).marks.filter((q) => q.to === 'him'); assert.equal(more.length, 0)
    assert.equal(see(s).him.hull - see(step(s, 'end').state).him.hull, m.n); side.push(amount(m))
  }
  assert.deepEqual(side, ['1 of 3', '2 of 3', '3 of 3', '−2'])
})

// "−8 · Bombers ×2: 8 · Armor stops 2" stood at her side: 8 less 2, and it was 8. Three of them had brought 12. (Act 1 by hand, 2026-12-23.)
test('what a blow brought less what stopped it is the number that stands there, on her and on him, and whoever stopped it is named', () => {
  const s = step(start(3, 'match.first', 'hard'), 'his:').state, gun = () => Array.from({ length: 6 }, (_, i) => (i === 4 ? { card: 'gun', what: 'gun', hull: 2 } : null)); Object.assign(s, { rubble: [], torps: [], foes: [], hand: [], ships: [], still: 1, bays: gun() }); [s.him.x, s.him.y] = cell(s, 0, 9); Object.assign(s.him, { ships: [], hand: [], still: 1, seal: 0, parts: [], bays: gun() })
  const three = (g, on) => { for (const o of [-1, 0, 1]) { shipIn(s, 'bombers', cell(g, o, 2)); Object.assign(s.ships.at(-1), { on }) } return s.ships.splice(0) }, his = three(s, 'him'); s.ships = three(s.him, 'him'); s.him.ships = his
  const sum = (m) => [...m.values()].flat().reduce((a, b) => a + b, 0), all = taken(future(rules, s, 1)).marks.map((m) => [m.to, m.n, sum(m.brought), Object.fromEntries(m.stops)]); assert.deepEqual(all, [['him', 8, 12, { armor: 2, gun: 2 }], ['me', 8, 12, { armor: 2, gun: 2 }]])
})

// Held by a Grapple she lost 5 to a ram, and nothing said what could have freed her. (A stranger, 2026-12-23, letters 46 and 47.)
const gripped = (hull, fuel) => { const s = step(start(1, 'match.headlong', 'hard', { deck: ['gun'] }), 'his:').state; Object.assign(s, { rubble: [], ships: [], torps: [], hand: [], grip: 2, still: 0, lights: hull, helm: null }); [s.him.x, s.him.y] = cell(s, 10, 0); Object.assign(s.him, { ships: [], hand: [], still: 0, dash: 0, helm: null, face: (s.face + 2) % 4 }); shipIn(s, 'claw', cell(s, 4, 0)); s.him.ships = [Object.assign(s.ships.pop(), { on: 'him', keep: [4, 0] })]; shipIn(s, 'fighters', cell(s, 1, -3)); Object.assign(s.ships[0], { fuel, on: 'here' }); return s }
test('a match that was lost to a ram in the hold of a Grapple is looked back over from the last turn in which that could be broken, and it says by whom', () => {
  for (const [fuel, turn] of [[1, 0], [9, 1]]) { // without fuel they are gone after the first of the two turns
    let s = gripped(4, fuel); const tape = [{ key: null, state: s }], who = `s${s.ships[0].id}`, claw = `s${s.him.ships[0].id}`; for (const key of ['end', 'his:', 'end']) { s = step(s, key).state; tape.push({ key, state: s }) }
    assert.equal(rules.over(s), 'lost'); const turns = turnsOf(rules, WORDS, tape), { n, ways } = answered(rules, turns); assert.equal(n, turn); assert.ok(ways.some((d) => d.ship === who && d.keys[0] === `send:${who}:${claw}`), `${who} could have broken it`)
  }
})

// "Gun: 6" stood in the box, and the card says 3: there were two of them. (Act 2 by hand, 2026-12-24.)
test('two guns that hit one side are told as two', () => {
  const s = step(start(3, 'match.first', 'hard'), 'his:').state, gun = () => ({ card: 'gun', what: 'gun', hull: 1 }); Object.assign(s, { rubble: [], torps: [], foes: [], hand: [], ships: [], still: 1, bays: [null, null, null, gun(), gun(), null] }); [s.him.x, s.him.y] = cell(s, 0, 5); Object.assign(s.him, { ships: [], hand: [], still: 1, seal: 0, parts: [], bays: Array(6).fill(null) })
  const [m] = taken(future(rules, step(s, 'fire').state, 1)).marks.filter((q) => q.to === 'him'); assert.deepEqual([...m.brought.values()], [[3, 3]])
})

// "8 of 8" stood at his side, as if his armor took it all. It takes 2, and what lay in two of his bays took the rest and was gone. (Act 2 by hand, 2026-12-24.)
test('where his armor is passed and what lies in his bay takes the rest, his side says 0', () => {
  const s = step(start(3, 'match.first', 'hard'), 'his:').state; Object.assign(s, { rubble: [], torps: [], foes: [], hand: [], ships: [], still: 1 }); [s.him.x, s.him.y] = cell(s, 0, 9); Object.assign(s.him, { ships: [], hand: [], still: 1, seal: 0, parts: [], bays: Array.from({ length: 6 }, () => ({ card: 'gun', what: 'gun', hull: 2 })) }); shipIn(s, 'bombers', cell(s, 0, 7)); s.ships.at(-1).on = 'him'
  const [m] = taken(future(rules, s, 1)).marks.filter((q) => q.to === 'him'); assert.deepEqual([m.all, m.n, amount(m)], [4, 0, '0'])
})

// "rail: 1" stood in the box of a Boarder beside her: the word the program has for her Deck Guard. (Act 2 by hand, 2026-12-24.)
const boxes = (s) => { const f = future(rules, s, 1); return taken(f).marks.map((m) => [m.place, boxOf(f, m, WORDS, rules.gripped)]) }
test('whoever brings something to a number is named as a player knows it, a part of hers and the rubble too', () => {
  const s = board([['boarder', 8, 4, 1]]); s.parts = ['rail']; assert.deepEqual(boxes(s), [['', { title: 'Boarder', lines: ['Deck Guard: 1'], stops: '' }]])
  for (const id of ['rubble', ...Object.keys(WORDS.parts)]) assert.match(called(id, WORDS), /^[A-Z]/)
})

// The number of a torpedo that came from behind stood at her bow, and pointed at it said nothing. (Act 2 by hand, 2026-12-24.)
test('what hits her stern has its number at her stern, what hits her bow at her bow, and its box says what it is', () => {
  assert.deepEqual(boxes(board([], { torps: [[1, 6, 0]] })), [['stern', { title: 'Stern', lines: ['Torpedo: 3'], stops: '' }]])
  assert.deepEqual(boxes(board([], { torps: [[12, 6, 2]] })).map(([place]) => place), ['bow'])
})

// "Load. A gun that has fired is loaded again" stood under nearly every box, whatever was said in it: that entry has no word to look for, and was found at the beginning of every text. (2026-12-24.)
test('a box explains a word that stands in it, and nothing where none does', () => { assert.deepEqual([word('Nothing here.'), word('It comes to an open bay.')], [null, 'bay']) })
// Under every sign stood "Load. A gun that has fired is loaded again": a sign without a word of its own was in the list of the words that are explained. (Seen in the box of a ram, 2026-12-24.)
test('the box of a sign explains only a word that stands in it', () => {
  assert.doesNotMatch(box([{ id: 'hull', n: 3 }]), /class="also"/); assert.match(box([{ id: 'part' }]), /class="also"><b>Bay\./); assert.ok(ICONS.load, 'an empty gun has its line behind "?"')
})

// The turn after this one was told wrong in 2 of 29: a ship of hers that goes back to its work by itself had not gone, and a ram that never came stood on End turn. (Found on the turns of real matches, 2026-12-24.)
test('what the turn after this one costs her is what it takes when it comes, also where a ship of hers goes back to its work in it', () => {
  for (const far of [10, 11]) { // her Corvette rests beside the Grapple that holds her, without an order, and goes back to his bow: the Grapple holds on. At 10 he rams her in it, at 11 he does not come so far
    const s = step(start(1, 'match.headlong', 'hard', { deck: ['gun'] }), 'his:').state, bare = Array(6).fill(null); Object.assign(s, { rubble: [], foes: [], torps: [], hand: [], ships: [], still: 0, helm: null, grip: 2, bays: bare.slice() }); [s.him.x, s.him.y] = cell(s, far, 0); Object.assign(s.him, { still: 0, ships: [], hand: [], bays: bare.slice(), face: (s.face + 2) % 4, helm: null })
    shipIn(s, 'claw', cell(s, 3, -2)); const claw = s.ships.pop(); s.him.ships = [Object.assign(claw, { on: 'him', keep: [3, -2] })]; shipIn(s, 'corvette', cell(s, 4, -2)); Object.assign(s.ships[0], { on: claw.id, rests: 1, last: { id: 'him', at: 'bow' } })
    const after = step(s, 'end').state, then = step(step(after, 'his:').state, 'end').state; assert.equal(rules.losses(s, 2)[1].n, after.lights - then.lights, `at ${far}`); assert.equal(!!rules.ramNext(s), far === 10, `a ram at ${far}`)
  }
})
