// The short fights between the matches, act by act: ../../../foes.md. What a run takes from here: ../../run/README.md.
// foes: [the turn at whose end it comes, 0 for there from the start; kind; ahead of her; to her starboard; face against hers: 2 toward her bow and the usual, 0 her way]. She lies from -3 to 3 along her way and from -1 to 1 across it, and a large one stands on two spaces each way from the place that is told.
// rubble: the places no foe crosses. The seed turns port and starboard about. Who comes is told two turns before, and nobody fires on turn one.
// Each lasts five to eight turns. What they cost stands in foes.md; count it with `node grid/shadow/count.mjs fights`.
import { CAPTAINS } from './captains.mjs'

const row = (o, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, o])
const F = 'flight', L = 'torpedoBoat', G = 'gunboat', C = 'chaser', R = 'monitor', M = 'minelayer', S = 'screen'

const act1 = {
  // ------------------------------------------------ the first stop, one of each kind
  first: {
    picket: { name: 'Picket', foes: [[0, F, 9, -6], [0, G, 9, 4], [1, F, 9, -6], [2, G, 9, -5]] },
    vanguard: { name: 'Vanguard', foes: [[0, G, 10, 3], [1, C, -8, -3, 0], [2, G, 9, -5]] },
    launchers: { name: 'Launchers', foes: [[0, L, 5, -7], [0, G, 10, 4], [2, L, 5, 7], [3, G, 9, -5]] },
  },
  kinds: [{ // small craft
    swarm: { name: 'Swarm', foes: [[0, F, 9, -6], [0, F, 9, 6], [0, G, 9, 3], [1, F, 9, -6], [1, F, 9, 6], [2, G, 9, -5], [3, F, 9, 6]] },
    cover: { name: 'Fighter Cover', foes: [[0, F, 9, 5], [0, F, -9, 5], [0, G, 9, 4], [0, R, 9, -8], [2, G, 9, 4], [3, F, 9, -5]] },
    gap: { name: 'The Gap', foes: [[0, F, 6, -8], [0, F, 6, 8], [0, G, 12, 0], [1, F, 8, -8], [2, G, 9, 2], [3, C, -8, 0, 0]], rubble: [...row(-6, 0, 20), ...row(6, 0, 20)] }, // the large ones have to come through it, the Flights do not
  }, { // escorts
    pursuit: { name: 'Pursuit', foes: [[0, C, -8, -3, 0], [0, C, -8, 3, 0], [0, G, 9, 4], [2, G, 9, -5]] },
    flanks: { name: 'Both Flanks', foes: [[0, G, 8, -6], [0, G, 8, 5], [2, C, -8, 3, 0], [3, G, 9, -5]] },
    escort: { name: 'Escort', foes: [[0, S, 9, -5], [0, R, 11, -8], [0, G, 9, 4], [2, C, -8, 3, 0]] },
  }, { // ordnance
    minefield: { name: 'Minefield', foes: [[0, M, 9, -2], [0, M, 9, 2], [0, G, 10, 3], [1, L, 6, -6], [2, G, 9, -5], [2, L, 8, 5]], rubble: [...row(-8, 2, 24), ...row(8, 2, 24)] },
    battery: { name: 'Battery', foes: [[0, R, 9, -8], [0, L, 6, 7], [0, G, 9, 4], [2, G, 9, -5], [3, L, 6, -7]] },
    crossfire: { name: 'Crossfire', foes: [[0, R, 9, -8], [0, G, 9, 4], [2, R, 9, 7], [2, G, 9, -5]] },
  }],
  hard: {
    squadron: { name: 'Squadron', part: 'ram', foes: [[0, G, 9, -5], [0, G, 9, 4], [0, F, -9, 4], [1, C, -8, -3, 0], [2, G, 10, 0], [3, G, 9, 4]] },
    gunline: { name: 'Gun Line', part: 'bunkers', foes: [[0, R, 9, -8], [0, S, 9, -5], [0, G, 9, 4], [1, G, 9, -4], [2, R, 9, 7], [3, G, 9, 4], [3, C, -8, 2, 0]] },
    blockade: { name: 'Blockade', part: 'catapult', foes: [[0, L, 6, -7], [0, L, 6, 7], [0, G, 9, 4], [1, G, 9, -5], [1, M, 9, 0], [3, G, 9, 4], [3, G, 9, -5]], rubble: [...row(-10, 2, 24), ...row(10, 2, 24)] },
  },
  end: {
    carrier: { name: 'The Carrier', foes: [[0, 'carrier', 11, -8], [0, S, 9, -6], [0, F, 8, -4], [0, G, 9, 4], [2, G, 9, -5], [4, R, 10, 7], [6, G, 9, 4]] },
  },
}
const list = (o) => Object.entries(o).map(([id, f]) => ({ id: `road.${id}`, rubble: [], ...f }))
export const ACTS = [act1].map((a) => ({ first: list(a.first), kinds: a.kinds.map(list), hard: list(a.hard), end: list(a.end) }))
export const FIGHTS = ACTS.flatMap((a) => Object.values(a).flat(9))
/** The captains' matches, act by act; whoever `stays` is the end of it. They come into ACTS when the rules play the second chair. */
export const BY_ACT = CAPTAINS.map((l) => l.map(({ id, name, foes = [], ...captain }) => ({ id: `match.${id}`, name, foes, rubble: [], captain: { name, ...captain } })))

/** The matches: a captain in the other chair, by the same rules (../../../duel.md). These two are for the tests: a plain captain with a plain deck. at: ahead of her, to her starboard, face against hers. */
const d = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id))
const PLAIN = [
  { id: 'match.first', name: 'The First Match', about: 'A captain with the same ship and the same cards.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 3, bombers: 1, torpedo: 3, gun: 3 }), parts: [], temper: 'plain', at: [17, 5, 2] }, foes: [] },
  { id: 'match.crossing', name: 'Across the Bow', about: 'A captain crosses her way, and a Chaser is behind her.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 2, frigate: 1, bombers: 2, boat: 1, tug: 1, torpedo: 2, gun: 2 }), parts: ['magazine'], temper: 'plain', at: [15, -8, 1] }, foes: [[2, 'chaser', -7, 4, 0]] },
]
/** Every match by itself, for `start`. */
export const MATCHES = [...PLAIN, ...BY_ACT.flat()]
