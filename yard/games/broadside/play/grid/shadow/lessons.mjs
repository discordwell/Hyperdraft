// The refresher: six positions with one move each, as states of our own rules. What is right is read from the rules playing it, never written down beside it.
// A lesson: ../board/refresher.js. lessons.test.mjs plays every move of every one.
import { CARDS } from './cards.mjs'
import { W, newFight, settle } from './core.mjs'
import { hullOf, rel } from './ships.mjs'
import { legal, step } from './rules.mjs'

/** foes: [kind, x, y, face, { held, aims, count, to: [x, y, face] }]. ships: [card, x, y, { on: which foe, hull, fuel, sent }]. bays: { 0: 'gun' }, 0 to 2 port from the bow, 3 to 5 starboard. All in places of the board, port up; in the lessons nothing lies low at the right, where the words stand on a phone; she lies with her middle at `at`. */
export function board(foes, { at = [6, 6], face = 0, bays = {}, ships = [], hand = [], deck = [], orders = 3, steam = 0, helm = null, torps = [], wake = [], late = [] } = {}) {
  const s = newFight(1, foes.map(([kind, x, y, f]) => [0, kind, x, y, f]), { deck: [] }), [ox, oy] = [s.ox, s.oy]
  Object.assign(s, { many: 0, x: at[0] - ox, y: at[1] - oy, face, orders, steam, helm, late, wake: wake.map(([x, y]) => (y - oy) * W + x - ox), hand: hand.map((id, i) => ({ uid: `1.${i}`, id })), deck })
  for (const [b, card] of Object.entries(bays)) s.bays[b] = { card, what: 'gun', hull: 1 }
  s.torps = torps.map(([x, y, f]) => ({ id: s.next++, kind: 'torpedo', x: x - ox, y: y - oy, face: f, n: 3, run: 3 }))
  s.ships = ships.map(([id, x, y, { on = null, ...more } = {}]) => { const K = CARDS[id], a = [x - ox, y - oy], of = hullOf(s, id)
    return { id: s.next++, kind: K.of ?? id, card: id, x: a[0], y: a[1], face, hull: of, of, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: on === null ? null : s.foes[on].id, keep: on === null ? rel(s, ...a) : null, bay: null, prey: null, boarded: 0, age: 1, struck: 0, ...more } })
  s.foes.forEach((f, i) => { const [, x, y, way, more = {}] = foes[i]; Object.assign(f, { x: x - ox, y: y - oy, face: way, aims: more.aims ?? 0, held: more.held ?? 0, count: more.count ?? 0 }) })
  settle(s); s.foes.forEach((f, i) => { const to = foes[i][4]?.to; if (to) f.to = { ...f.to, x: to[0] - ox, y: to[1] - oy, face: to[2] } })
  return s
}

const ENDS = (n) => () => Array(n).fill('end')
/** One lesson. ends: how many turns are played after the move. good(state, before): what has come of it. moves: the keys that are offered; End turn is not among them. */
const lesson = ({ ends = 1, good, moves, ...l }) => {
  const came = new Map(), play = (key) => { if (!came.has(key)) came.set(key, good([key, ...ENDS(ends)()].reduce((s, k) => (legal(s).some((q) => q.key === k) ? step(s, k).state : s), l.state), l.state)); return came.get(key) }
  return { ...l, open: (k) => moves.test(k), right: play, then: ENDS(ends) }
}

export const lessons = [
  lesson({ // the side nobody aims at
    over: 'Launch', asks: 'The Freighter fires at a bay. Lay the Corvette on another one.', answer: 'The Corvette is out. An empty bay costs hull.', wrong: 'A shot at a bay hits what lies in it. The Corvette is lost.',
    state: board([['freighter', 6, 9, 3, { aims: 1 }]], { hand: ['corvette'] }), good: (s) => s.ships.length === 1, moves: /^card/,
  }),
  lesson({ // in the way
    over: 'Stand in the way', asks: 'The Chaser fires at her stern. Send the Frigate.', answer: 'The Frigate took the shot. She lost nothing.', wrong: 'Nothing stood in the line. She lost 3.',
    state: board([['chaser', 0, 6, 0, { aims: 1 }]], { ships: [['frigate', 2, 8]] }), good: (s, was) => s.lights === was.lights && s.ships.length === 1 && s.foes.length === 1, moves: /^send/,
  }),
  lesson({ // together
    over: 'Two at once', asks: 'What reaches a foe in one turn is added up. Send the second Corvette.', answer: '2 and 2 are 4. The Freighter breaks.', wrong: 'Less than its size does nothing.',
    state: board([['freighter', 7, 2, 1, { held: 1 }], ['chaser', 12, 2, 2, { held: 1 }]], { ships: [['corvette', 6, 3, { on: 0 }], ['corvette', 10, 3]] }), good: (s) => !s.foes.some((f) => f.kind === 'freighter'), moves: /^send:s4/,
  }),
  lesson({ // where somebody will be
    over: 'Torpedo', asks: 'It goes out this turn and runs the next. Which bay?', answer: 'It met the Freighter where it went.', wrong: 'The Freighter was somewhere else by then.', ends: 2,
    state: board([['freighter', 3, 10, 0]], { hand: ['torpedo'] }), good: (s) => !s.foes.length, moves: /^card/,
  }),
  lesson({ // the turn after next
    over: 'Swing', asks: 'She swings one turn late. The Freighter cannot move for three turns.', answer: 'What cannot get out of her way is crushed, whatever its size.', wrong: 'She went past it.', ends: 2, also: ['Straight on', 'end'],
    state: board([['freighter', 10, 2, 3, { held: 3, count: 1 }]]), good: (s) => !s.foes.length, moves: /^(wheel|end)/,
  }),
  lesson({ // home in time
    over: 'Fuel', asks: 'The Fighters have fuel for this turn and no more.', answer: 'Aboard they are whole again, with full fuel, and in your hand next turn.', wrong: 'Not aboard when the fuel is gone, they are lost.',
    state: board([['chaser', 9, 1, 1, { held: 1 }]], { ships: [['fighters', 9, 2, { on: 0, fuel: 1 }]] }), good: (s) => s.hand.some((c) => c.id === 'fighters'), moves: /^send/,
  }),
]
