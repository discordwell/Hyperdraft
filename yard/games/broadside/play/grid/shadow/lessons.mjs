// The tutorial: seven positions with one order each, as states of our own rules. What is right is read from the rules playing it, never written down beside it.
// A lesson: ../board/refresher.js. lessons.test.mjs plays every order of every one.
import { CARDS } from './cards.mjs'
import { W, follow, newFight, settle } from './core.mjs'
import { seat } from './duel.mjs'
import { hullOf, rel } from './ships.mjs'
import { legal, step } from './rules.mjs'

/** foes: [kind, x, y, face, { held, aims, count, to: [x, y, face] }]. ships: [card, x, y, { on: which foe, hull, fuel, sent }]. bays: { 0: 'gun' }, 0 to 2 port from the bow, 3 to 5 starboard. All in places of the board, port up; in the lessons nothing lies low at the right, where the words stand on a phone; she lies with her middle at `at`. */
export function board(foes, { at = [6, 6], face = 0, bays = {}, ships = [], hand = [], deck = [], orders = 3, helm = null, torps = [], wake = [], late = [] } = {}) {
  const s = newFight(1, foes.map(([kind, x, y, f]) => [0, kind, x, y, f]), { deck: [] }), [ox, oy] = [s.ox, s.oy]
  Object.assign(s, { many: 0, x: at[0] - ox, y: at[1] - oy, face, orders, helm, late, wake: wake.map(([x, y]) => (y - oy) * W + x - ox), hand: hand.map((id, i) => ({ uid: `1.${i}`, id })), deck })
  for (const [b, card] of Object.entries(bays)) s.bays[b] = { card, what: 'gun', hull: 1 }
  s.torps = torps.map(([x, y, f]) => ({ id: s.next++, kind: 'torpedo', x: x - ox, y: y - oy, face: f, n: 3, run: 3 }))
  s.ships = ships.map(([id, x, y, { on = null, ...more } = {}]) => { const K = CARDS[id], a = [x - ox, y - oy], of = hullOf(id)
    return { id: s.next++, kind: K.of ?? id, card: id, x: a[0], y: a[1], face, hull: of, of, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: on === null ? null : s.foes[on].id, keep: on === null ? rel(s, ...a) : null, prey: null, boarded: 0, age: 1, struck: 0, ...more } })
  s.foes.forEach((f, i) => { const [, x, y, way, more = {}] = foes[i]; Object.assign(f, { x: x - ox, y: y - oy, face: way, aims: more.aims ?? 0, held: more.held ?? 0, count: more.count ?? 0 }) })
  settle(s); s.foes.forEach((f, i) => { const to = foes[i][4]?.to; if (to) f.to = { ...f.to, x: to[0] - ox, y: to[1] - oy, face: to[2] } })
  return s
}

/** The same with another great ship on the board (duel.mjs: seat). his: { at: [ahead of her, to her starboard, face against hers], hull }. He gives no orders in a lesson. */
export function meeting(his, more) {
  const s = board([], more); seat(s, [1, 0], { deck: Array(5).fill('corvette'), name: 'Captain', ...his }); follow(s); settle(s)
  return step(s, 'his:').state
}

/** One lesson. asks: the order it wants, a sentence or asks(state). shields: whose armor stands there unasked. moves: the keys that are offered, until it is done(state): one order, if nothing else stands there. Then End turn is open. then: what is said after the order and after every End turn but the last; so many End turns it has, and he presses each himself.
 *  good(state, before): what came of it; answer or wrong says so. (The lead, 2026-12-23, after a fresh player whose turn ended by itself and cost 4 hull: "One move each, End turn pressed by the player.") */
export const lessons = [
  {
    over: 'Launch', asks: 'This is your ship. Drag the Corvette onto one of her six bays, the open holds in her sides.', then: ['That took one of her three orders, the dots beside the cards. The Corvette leaves the bay when you press End turn.'], answer: 'It is out. In a fight you can send it on once every turn, and that takes no order.',
    state: board([['chaser', 12, 3, 2, { held: 4 }]], { hand: ['corvette'] }), good: (s) => s.ships.length === 1, moves: /^card/,
  },
  { // a ship that is out, and the number on End turn (the owner's order for the title, by the lead, 2026-12-24)
    over: 'What it costs', asks: 'A torpedo strikes her with this End turn: it is red, and −3 stands on her side. Drag the Fighters onto the torpedo.', then: [(phone) => `Nothing is red any more. ${phone ? 'Hold' : 'Rest the pointer on'} End turn: the turn plays once and goes back. Then press it.`], answer: 'Solid red strikes with this End turn. A red rim comes later, and its number says when: next turn, or in 2 turns.',
    state: board([['chaser', 13, 3, 2, { held: 2 }]], { ships: [['fighters', 11, 4]], torps: [[8, 3, 1]] }), good: (s, was) => s.lights === was.lights, moves: /^send:s\d+:s/,
  },
  { // together, in one turn (the lead, 2026-12-23: "The lesson with the guns shows it"). A Gun alone on its side brings 5, so it is somebody whom 5 do not break
    over: 'Fire', asks: (s) => (s.hand.length ? 'It takes 6 damage in one turn to break the Railgun. One Gun on a side does 5, two do 3 each. Lay the second Gun beside the first.' : 'Now press Fire, the button at the top.'),
    then: ['Fire took an order too. She shoots when the turn ends: press End turn.'], answer: 'Guns wait for Fire, and each fires out of its own side.', wrong: 'That was less than 6. What does not break in one turn is whole again.',
    state: board([['monitor', 8, 9, 3, { held: 3 }]], { bays: { 3: 'gun' }, hand: ['gun'] }), done: (s) => !!s.fire, good: (s) => !s.foes.length, moves: /^(card|fire)/,
  },
  { // where somebody will be
    over: 'Torpedo', asks: 'A Torpedo runs a turn later, and by then the Chaser lies where its arrow ends. Hold the Torpedo over her bays and lay it where its line runs into the Chaser there.', then: ['Press End turn: it leaves the bay.', 'It runs three spaces a turn. Press End turn.'], answer: 'It went to where the Chaser would be.', wrong: 'The Chaser lay where its arrow ended, and the line of the Torpedo did not run there.',
    state: board([['chaser', 8, 11, 0]], { hand: ['torpedo'] }), good: (s) => !s.foes.length, moves: /^card/,
  },
  { // the turn after next
    over: 'Swing', asks: (s, phone) => `${phone ? 'Hold a finger on' : 'Point at'} a swing: the outline is where she lies next turn. What lies in her way as she comes round is crushed. The Gunship is held and cannot leave: swing toward it.`, then: ['She swings one turn late: now she still goes straight on. Press End turn.', 'Now she swings. Press End turn.'], answer: 'Order a swing one turn before you need it.', wrong: 'She went past it.',
    state: board([['gunboat', 10, 2, 3, { held: 3, count: 1 }]]), good: (s) => !s.foes.length, moves: /^wheel/,
  },
  { // what cannot get out of it
    over: 'In her way', asks: 'The pale ship ahead is she herself when this turn is over. Whoever lies there steps aside, unless something holds it. Lay the Grapple on the Gunship ahead of her.', then: ['It is held from the next turn. Press End turn.', 'It cannot leave now. Press End turn.'], answer: 'What cannot get out of her way is crushed, whatever its size. When only small ones are left, they leave, and you have won.', wrong: 'It was held, but not in her way.',
    state: board([['gunboat', 10, 6, 0, { count: 1, to: [12, 6, 0] }], ['chaser', 6, 9, 0, { count: 1 }]], { hand: ['grapple'] }) /* it goes on before her while the Grapple closes (letter 40 of the lead, 23 December), and next turn it would step aside */, good: (s) => !s.foes.some((f) => f.kind === 'gunboat'), moves: /^card/,
  },
  { // armor
    over: 'The other great ship', shields: 'him', asks: 'The shields at his sides are armor: 2 on each side, 4 at his bow. Drag the Bombers onto his engines, where he has none.', then: ['Press End turn.'], answer: 'All 4 went into his hull. Armor takes its number off what hits that side in one turn, and the bow loses one in every turn it stops something.', wrong: 'The armor of that side took 2 of the 4.',
    state: meeting({ at: [7, -5, 0] }, { ships: [['bombers', 8, 3]] }), good: (s, was) => was.him.lights - s.him.lights === 4, moves: (key, s) => /^send:s\d+:him/.test(key) || legal(s).some((k) => k.key === key && k.to?.with === 'him'), // the spaces beside him as well, those behind his engines too
  },
]
