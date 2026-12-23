// The short fights between the matches, act by act: ../../../foes.md. What a run takes from here: ../../run/README.md.
// foes: [the turn at whose end it comes, 0 for there from the start; kind; ahead of her; to her starboard; face against hers: 2 toward her bow and the usual, 0 her way]. She lies from -3 to 3 along her way and from -1 to 1 across it, and a large one stands on two spaces each way from the place that is told.
// rubble: the places no foe crosses. The seed turns port and starboard about. Who comes is told two turns before, and nobody fires on turn one.
// Each lasts five to eight turns. What they cost stands in foes.md; count it with `node grid/shadow/count.mjs fights`.
import { CAPTAINS } from './captains.mjs'

const row = (o, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [from + i, o])
const F = 'flight', L = 'torpedoBoat', G = 'gunboat', C = 'chaser', R = 'monitor', M = 'minelayer', S = 'screen', B = 'boarder', K = 'breaker'

const act1 = {
  // ------------------------------------------------ the first stop, one of each kind
  first: {
    picket: { name: 'Picket', foes: [[0, F, 9, -6], [0, G, 9, 4], [1, F, 9, -6], [2, G, 9, -5]] },
    vanguard: { name: 'Vanguard', foes: [[0, G, 10, 3], [1, C, -8, -3, 0], [2, G, 9, -5]] },
    launchers: { name: 'Launchers', foes: [[0, L, 5, -7], [0, G, 10, 4], [2, L, 5, 7], [3, G, 9, -5]] },
  },
  kinds: [{ // small craft
    swarm: { name: 'Swarm', foes: [[0, F, 9, -6], [0, F, 9, 6], [0, G, 9, 3], [1, F, 9, -6], [1, F, 9, 6], [2, G, 9, -5], [3, F, 9, 6]] },
    cover: { name: 'Fighter Cover', foes: [[0, F, 9, 5], [0, F, 9, -6], [0, G, 9, 4], [1, C, -8, -3, 0], [2, F, -9, 5], [2, G, 9, -5]] },
    gap: { name: 'The Gap', foes: [[0, F, 6, -8], [0, F, 6, 8], [0, G, 12, 0], [1, F, 8, -8], [2, G, 9, 2], [3, C, -8, 0, 0]], rubble: [...row(-6, 0, 20), ...row(6, 0, 20)] }, // the large ones have to come through it, the Flights do not
  }, { // escorts
    pursuit: { name: 'Pursuit', foes: [[0, C, -8, -3, 0], [0, C, -8, 3, 0], [0, G, 9, 4], [2, G, 9, -5]] },
    flanks: { name: 'Both Flanks', foes: [[0, G, 8, -6], [0, G, 8, 5], [2, C, -8, 3, 0], [3, G, 9, -5]] },
    escort: { name: 'Escort', foes: [[0, S, 9, -5], [0, R, 11, -8], [0, G, 9, 4], [2, C, -8, 3, 0]] },
  }, { // ordnance
    minefield: { name: 'Minefield', foes: [[0, M, 9, -2], [0, G, 9, 3], [0, C, -8, 3, 0], [1, M, 9, 2], [2, G, 9, -5], [2, L, 8, 5]], rubble: [...row(-8, 2, 24), ...row(8, 2, 24)] },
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
const act2 = {
  kinds: [{ // small craft
    raid: { name: 'Raid', foes: [[0, F, 9, -6], [0, B, 8, -5], [0, G, 9, 4], [1, F, 9, 6], [1, B, 8, 5], [2, G, 9, -5], [3, F, 9, 6], [3, G, 9, 4]] },
    pack: { name: 'Pack', foes: [[0, F, 9, -6], [0, F, 9, 6], [0, F, -9, -5], [0, G, 9, 4], [1, G, 9, -5], [2, F, -9, 5], [2, C, -8, 3, 0], [3, R, 9, -8], [3, G, 9, 4]] },
  }, { // escorts
    grip: { name: 'Grip', foes: [[0, K, 9, 4], [0, G, 9, -5], [1, C, -8, -3, 0], [2, G, 9, -5], [3, G, 9, 4]] },
    column: { name: 'Column', foes: [[0, S, 8, -5], [0, G, 10, -5], [0, G, 9, 4], [1, G, 12, 0], [2, C, -8, 3, 0], [3, G, 9, -5]] },
  }, { // ordnance
    barrage: { name: 'Barrage', foes: [[0, R, 9, -8], [0, L, 6, 7], [0, G, 9, 4], [1, G, 9, -5], [2, R, 9, 7], [3, L, 6, -7], [3, G, 9, 4]] },
    lane: { name: 'Mined Lane', foes: [[0, M, 9, -2], [0, M, 9, 2], [0, G, 10, 3], [1, K, 9, -5], [2, L, 8, 5], [3, G, 9, 4]], rubble: [...row(-8, 2, 24), ...row(8, 2, 24)] },
  }],
}
const act3 = {
  kinds: [{
    storm: { name: 'Storm', foes: [[0, F, 9, -6], [0, F, 9, 6], [0, B, 8, -5], [0, B, 8, 5], [0, G, 9, 4], [1, F, -9, 5], [1, G, 9, -5], [2, F, 9, -6], [2, K, 9, 4], [3, G, 9, -5]] },
  }, {
    vice: { name: 'Vice', foes: [[0, K, 9, 4], [0, G, 9, -5], [1, K, 9, -5], [1, C, -8, 3, 0], [2, G, 9, 4], [3, G, 9, -5], [3, C, -8, -3, 0]] },
  }, {
    curtain: { name: 'Curtain', foes: [[0, R, 9, -8], [0, S, 9, -5], [0, G, 9, 4], [0, L, 6, 7], [1, R, 9, 7], [1, G, 9, -5], [2, M, 9, 0], [3, G, 9, 4], [3, L, 6, -7]] },
  }],
}
const list = (o = {}) => Object.entries(o).map(([id, f]) => ({ id: `road.${id}`, rubble: [], ...f }))
/** The matches, act by act: a captain in the other chair, by the same rules (../../../duel.md). Whoever `stays` is the end of the act. part: the first of his own, and what the map shows. */
export const BY_ACT = CAPTAINS.map((l) => l.map(({ id, name, foes = [], rubble = [], ...captain }) => ({ id: `match.${id}`, name, part: captain.parts[0], foes, rubble, captain: { name, great: id, ...captain } })))
/** Two matches for the tests: a plain captain with a plain deck. at: ahead of her, to her starboard, face against hers. */
const d = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id))
const PLAIN = [
  { id: 'match.first', name: 'The First Match', about: 'A captain with the same ship and the same cards.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 3, bombers: 1, torpedo: 3, gun: 3 }), parts: [], temper: 'plain', at: [17, 5, 2] }, foes: [], rubble: [] },
  { id: 'match.crossing', name: 'Across the Bow', about: 'A captain crosses her way, and a Chaser is behind her.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 2, frigate: 1, bombers: 2, boat: 1, tug: 1, torpedo: 2, gun: 2 }), parts: ['magazine'], temper: 'plain', at: [15, -8, 1] }, foes: [[2, 'chaser', -7, 4, 0]], rubble: [] },
]
/** Every match by itself, for `start`. */
export const MATCHES = [...PLAIN, ...BY_ACT.flat()]
/** In every act the hard ones and the end are matches. */
export const ACTS = [act1, act2, act3].map((a, act) => ({ first: list(a.first), kinds: a.kinds.map(list), hard: BY_ACT[act].filter((m) => !m.captain.stays), end: BY_ACT[act].filter((m) => m.captain.stays) }))
/** The hard ones and the end of act 1 without a captain: for the counts. */
export const OTHERS = [...list(act1.hard), ...list(act1.end)]
export const FIGHTS = [...ACTS.flatMap((a) => [...a.first, ...a.kinds.flat()]), ...OTHERS]
