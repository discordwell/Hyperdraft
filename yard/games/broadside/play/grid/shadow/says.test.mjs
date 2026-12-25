// node --test grid/shadow/says.test.mjs, from play/. What stands on the page says who, how much and why. Everything here somebody read and could not make out, or it was wrong (23 and 24 December 2026).
import assert from 'node:assert/strict'
import test from 'node:test'
import { CARDS } from './cards.mjs'
import { cell } from './core.mjs'
import { board } from './lessons.mjs'
import { bare, gun, press, put, torpedo } from './bare.mjs'
import * as rules from './rules.mjs'
import { future } from '../board/future.js'
import { amount, boxOf, called, taken } from '../board/signs.js'
import { box, ICONS } from '../board/icons.js'
import { answered, turnsOf } from '../board/back.js'
import { WORDS } from './words.mjs'

const { see, start, step } = rules

test('a ship that is dragged to a foe and cannot go there says why', () => { // a stranger was refused four times and told nothing; a player read "too far" where a ship of hers lay
  const why = (foes, ...ships) => { const s = board(foes, { ships }), { ships: [{ id }], foes: [{ at }] } = see(s); return rules.refuses(s, id).find((r) => String(r.to.cell) === String(at))?.why }, foe = ['chaser', 9, 9, 0], round = [[8, 9], [10, 9], [9, 8], [9, 10]].map(([x, y]) => ['chaser', x, y, 0])
  assert.match(why([foe], ['tug', 1, 1]), new RegExp(`${CARDS.tug.go}`)); assert.equal(why([foe, ...round], ['corvette', 7, 9]), 'no room'); assert.equal(why([foe], ['corvette', 7, 9]), undefined)
  for (const [there, words] of [['corvette', 'A Corvette lies there'], ['fighters', 'Fighters lie there']]) assert.equal(why([foe], ['corvette', 5, 9], [there, 8, 9]), words)
})

test('nothing blocks a flight: where it does not get to a place that is near enough, it is told how many spaces are missing, and one that is held is not told that this keeps it from coming home', () => { // a careful reader, 25 December 2026: "way blocked" and "it is held"
  for (const fight of [undefined, 'match.fall']) {
    const s = bare([14, 0, 2], {}, {}, fight), id = put(s, 'fighters', cell(s, 0, 5)), p = s.ships.at(-1), { go } = p; if (!fight) s.rubble = [cell(s, 0, 9), cell(s, 2, 9)].map(([x, y]) => y * 44 + x)
    const reach = (more) => { const ship = { ...p, go: go + more }; return new Set(rules.legal({ ...s, ships: s.ships.map((q) => (q === p ? ship : q)) }).filter((k) => k.key.startsWith(`send:${id}:c`)).map((k) => k.key.split(':c')[1])) }, now = reach(0); let met = 0
    for (let i = -go; i <= go; i++) for (let j = Math.abs(i) - go; j <= go - Math.abs(i); j++) { const at = [p.x + i + s.ox, p.y + j + s.oy], no = rules.dear(s, id, at); if (!no) continue; met++; assert.equal(no.is, 'far'); assert.ok(!now.has(String(at)) && !reach(no.n - 1).has(String(at)) && reach(no.n).has(String(at)), `${fight} ${at}: ${no.why}, ${no.n}`) }
    assert.ok(met)
  }
  const s = bare([14, 0, 2]), id = put(s, 'bombers', cell(s, 0, 9), { held: 2 }), free = structuredClone(s); free.ships[0].held = 0; const bays = (q) => rules.refuses(q, id).filter((r) => r.to.own).map((r) => r.why); assert.ok(bays(s).length); assert.deepEqual(bays(s), bays(free))
})

const marks = (s) => { const f = future(rules, s, 1); return taken(f).marks.map((m) => ({ ...m, box: boxOf(f, m, WORDS, rules.gripped) })) }
test('whoever does something is named as a player knows it, and whose it is', () => {
  const s = bare([0, 9], { still: 1 }, { still: 1 }), hers = put(s, 'fighters', cell(s, 0, 3), { on: 'here' }), guard = put(s, 'guard', cell(s, 0, 5), { on: 'here' }, true); put(s, 'corvette', cell(s, 4, 0), { on: 'here' }); const his = put(s, 'corvette', cell(s, 5, 0), { on: 'here' }, true), does = (q, id) => see(q).ships.find((p) => p.id === id).does
  assert.equal(does(press(s, `send:${hers}:${guard}`), hers), 'Takes out his Guard Flight'); assert.equal(does(s, his), `${CARDS.corvette.hits} to your Corvette`) // it said "Takes out the torpedo"
  const mined = bare([0, 14], { still: 1 }); torpedo(mined, cell(mined, 5, 0), mined.face, { kind: 'mine', card: 'mine', run: 0 }); assert.deepEqual(rules.losses(mined, 2).flatMap((q) => q.sides.flatMap((k) => k.by)), ['mine']) // "−4: Torpedo", and no torpedo of his was out
  const boarded = board([['boarder', 8, 4, 1]]); boarded.parts = ['rail']; assert.match(marks(boarded)[0].box.lines.join(), /^Deck Guard: \d+$/); for (const id of ['rubble', ...Object.keys(WORDS.parts)]) assert.match(called(id, WORDS), /^[A-Z]/) // "rail: 1"
})

test('the number at a side is what End turn takes there, or how much more it needs, and who brought it and who stopped it add up to it', () => {
  const sum = (m) => [...m.values()].flat().reduce((a, b) => a + b, 0), him = (s) => marks(s).filter((m) => m.to === 'him'), side = [], loaded = () => [0, 1, 2, 3, 4, 5].map((b) => (b === 4 ? { ...gun(), hull: 2 } : null))
  const s = bare([0, 9], { still: 1 }, { still: 1 }); for (const [card, ahead] of [['fighters', -2], ['fighters', -1], ['fighters', 0], ['corvette', 1]]) { const q = { ...s, ships: s.ships.slice() }; put(s, card, cell(s, ahead, 7), { on: 'here' }); q.ships = s.ships.slice(); const [m, ...more] = him(q); assert.equal(more.length, 0); const n = s.him.lights - press(q, 'end').him.lights; assert.equal(m.n, n); assert.match(amount(m), n ? /^−/ : / short$/); side.push(n) }
  assert.ok(side.includes(0) && side.at(-1) > 0) // a stranger sent four ships at his side, nothing got through, and nothing said so
  const three = bare([0, 9], { still: 1, bays: loaded() }, { still: 1, bays: loaded() }); for (const chair of [false, true]) for (const o of [-1, 0, 1]) put(three, 'bombers', cell(chair ? three : three.him, o, 2), { on: 'him' }, chair); assert.equal(marks(three).length, 2); for (const m of marks(three)) assert.equal(sum(m.brought) - Object.values(Object.fromEntries(m.stops)).reduce((a, b) => a + b), m.n) // −8 stood beside "8, armor stops 2"
  const guns = bare([0, 5], { still: 1, bays: [null, null, null, gun(), gun(), null] }, { still: 1 }); assert.deepEqual([...him(press(guns, 'fire'))[0].brought.values()], [[CARDS.gun.brings, CARDS.gun.brings]]) // "Gun: 6", and there were two
  const taken = bare([0, 9], { still: 1 }, { still: 1, bays: Array.from({ length: 6 }, () => ({ ...gun(), hull: 2 })) }); put(taken, 'bombers', cell(taken, 0, 7), { on: 'him' }); assert.equal(amount(him(taken)[0]), '0') // "8 of 8", as if his armor took it, and two of his bays were gone
  for (const [x, face, place] of [[1, 0, 'stern'], [12, 2, 'bow']]) assert.deepEqual(marks(board([], { torps: [[x, 6, face]] })).map((m) => m.place), [place]) // a hit from behind stood at her bow
})

/** Headlong in that turn with so much hull, and one of his ships out or none. */
const late = (turn, left, out = true) => { const s = bare([0, 16], { turn }, {}); s.him.lights = left; if (out) put(s, 'corvette', cell(s, -9, 0), {}, true); return s }
test('how a match ends is told before it ends so', () => { // a player on the phone: "so I do not know the giving-up rule at all"
  const full = bare([0, 16]).him.lightsMax, { half, of, here } = WORDS.lasts(see(late(1, full))), ends = (s) => { const { state } = step(s, 'end'); assert.equal(future(rules, s).over, state.over, 'the page says it before'); return state.over }, sign = (s) => see(s).him.signs.filter((q) => q.id === 'alone')
  assert.match(here, new RegExp(`turn ${of} `)); assert.deepEqual([late(of, half), late(of, half + 1), late(of - 1, half)].map(ends), ['won', 'away', null], 'when he breaks off he is beaten with so much left, and with one more he gets away')
  const alone = late(6, half, false); assert.deepEqual([alone, late(6, half + 1, false), late(6, half)].map(ends), ['won', null, null], 'with no small ship of his left he breaks there and then'); assert.deepEqual(sign(alone), [{ id: 'alone', n: half }]); assert.match(WORDS.lasts(see(alone)).here, /he breaks/); assert.deepEqual(sign(late(6, half)), [])
  const soon = (turn, n) => WORDS.lasts(see(late(turn, n))).soon(n)?.id ?? null; assert.deepEqual([soon(of - 3, half), soon(of - 2, half), soon(of - 1, half + 1)], [null, 'beaten', 'leaves'])
  assert.equal(WORDS.lasts(see(start(5, 'match.carrier', 'hard'))), null, 'who holds the end of an act stays')
  let s = start(5, 'road.picket', 'hard'), n = 0; const last = WORDS.lasts(see(s)).of; s.lights = 400; while (!s.over) { s = press(s, 'end'); n++ } assert.equal(n, last, 'a short fight says its last turn from the first')
})

test('two orders that go together go in either order, and one that cannot be given says why', () => { // a player on the phone: after Full Burn the Throttle was shut, and the other way round it was not
  const s = bare([14, 0], { delay: 2, parts: ['telegraph', 'bowTugs'], hand: ['ahead', 'over', 'hold', 'seal', 'gun'].map((id, i) => ({ uid: `t${i}`, id })) }); s.bays[1] = gun()
  const all = (q) => rules.legal(q).filter((k) => /^(wheel|tugs|ring|fire|card)/.test(k.key)).map((k) => k.key), can = (a, b) => all(press(s, a)).includes(b), keys = all(s), same = (a, b) => a.startsWith('card') && b.startsWith(a.slice(0, 8)); assert.ok(keys.some((k) => k.startsWith('ring')))
  for (const a of keys) for (const b of keys) if (a !== b && !same(a, b)) { assert.equal(can(a, b), can(b, a), `${a} and ${b}`); if (!can(a, b) && !b.startsWith('card')) assert.ok(rules.closed(press(s, a), b), `${b} after ${a} says why`) }
})

test('a match that was lost in the hold of a Grapple is looked back over from the last turn in which that could be broken, and it says by whom', () => { // a stranger lost to a ram, and nothing said what could have freed her
  for (const [fuel, turn] of [[1, 0], [9, 1]]) { // without fuel they are gone after the first of the two turns
    let s = bare([10, 0, 2], { grip: 2, lights: 4 }); const claw = put(s, 'claw', cell(s, 4, 0), { on: 'him', keep: [4, 0], hull: 1 }, true), who = put(s, 'fighters', cell(s, 1, -3), { fuel, on: 'here' }), tape = [{ key: null, state: s }]; for (const key of ['end', 'his:', 'end']) { s = press(s, key); tape.push({ key, state: s }) }
    assert.equal(rules.over(s), 'lost'); const { n, ways } = answered(rules, turnsOf(rules, WORDS, tape)); assert.equal(n, turn); assert.ok(ways.some((d) => d.keys[0] === `send:${who}:${claw}`), `${who} could have broken it`)
  }
})

test('the box of a sign explains only a word that stands in it', () => { // "Load. A gun that has fired is loaded again" stood under every sign
  assert.doesNotMatch(box([{ id: 'hull', n: 3 }]), /class="also"/); assert.match(box([{ id: 'part' }]), /class="also"><b>Bay\./); assert.ok(ICONS.load, 'an empty gun has its line behind "?"')
})
