// The short fights between the matches, act by act: ../../../foes.md. What a run takes from here: ../../run/README.md.
// foes: [the turn at whose end it comes, 0 for there from the start; kind; ahead of her; to her starboard; face against hers: 2 toward her bow and the usual, 0 her way; 1 if it has a shell (`shell` below)]. She lies from -3 to 3 along her way and from -1 to 1 across it, and a large one stands on two spaces each way from the place that is told.
// rubble, drift, mass: the ground, ground.mjs. The seed turns port and starboard about. Who comes is told two turns before, and nobody fires on turn one.
// Each lasts five to eight turns. What they cost stands in foes.md; count it with `node grid/shadow/count.mjs fights`.
import { AGAIN as GROWN, CAPTAINS, HARDER as SHARPER } from './captains.mjs'
import { groundOf, rock } from './ground.mjs'

const F = 'flight', L = 'torpedoBoat', G = 'gunboat', C = 'chaser', R = 'monitor', M = 'minelayer', S = 'screen', B = 'boarder', K = 'breaker'

/** A foe with a shell: until the turn in which it strikes, twice its size breaks it (foes.mjs, `sizeOf`). On Hard the short fights of Acts 2 and 3 are made with it, 24 December: whoever broke everything in the turn it came lost nothing in nine of ten, and now what breaks them has to be there in the turn they strike. */
const shell = (turn, kind, ahead, starboard, face = 2) => [turn, kind, ahead, starboard, face, 1]
const act1 = {
  // ------------------------------------------------ the first stop, one of each kind
  first: {
    picket: { foes: [[0, F, 9, -6], [0, G, 9, 4], [1, F, 9, -6], [2, G, 9, -5]], rubble: rock(5, 4) }, // the first Gunship cannot shoot over it
    vanguard: { foes: [[0, G, 10, 3], [1, C, -8, -3, 0], [2, G, 9, -5]], rubble: [...rock(3, -6), ...rock(7, -5)] }, // the second one comes on that side
    launchers: { foes: [[0, L, 5, -7], [0, G, 10, 4], [2, L, 5, 7], [3, G, 9, -5]], rubble: [...rock(2, -5), ...rock(8, -6)] }, // the first torpedo ends at it, if she stays beside it
  },
  kinds: [{ // small craft
    swarm: { foes: [[0, F, 9, -6], [0, F, 9, 6], [0, G, 9, 3], [1, F, 9, -6], [1, F, 9, 6], [2, G, 9, -5], [3, F, 9, 6]], rubble: [...rock(6, -5), ...rock(6, 4)] }, // her small ships lie safe in it
    cover: { foes: [[0, F, 9, 5], [0, F, 9, -6], [0, G, 9, 4], [1, C, -8, -3, 0], [2, F, -9, 5], [2, G, 9, -5]], rubble: rock(7, 3) }, // in the way of the Gunship
    gap: { foes: [[0, F, 6, -8], [0, F, 6, 8], [0, G, 12, 0], [1, F, 8, -8], [2, G, 9, 2], [3, C, -8, 0, 0]], rubble: [...rock(5, -6), ...rock(8, 4), ...rock(11, -5)] }, // rocks on both sides with room between them: the large ones have to come through it, the Flights do not
  }, { // escorts
    pursuit: { foes: [[0, C, -8, -3, 0], [0, C, -8, 3, 0], [0, G, 9, 4], [2, G, 9, -5]], rubble: rock(8, -5) }, // shuts the way to port, and the Chasers sit behind her
    flanks: { foes: [[0, G, 8, -6], [0, G, 8, 5], [2, C, -8, 3, 0], [3, G, 9, -5]], rubble: rock(2, 4) }, // one of the two sides is covered, and only as long as she goes slowly
    escort: { foes: [[0, S, 9, -5], [0, R, 11, -8], [0, G, 9, 4], [2, C, -8, 3, 0]], rubble: [...rock(2, -6), ...rock(10, 4)] }, // the Railgun has no line until she is past it
  }, { // ordnance
    minefield: { foes: [[0, M, 9, -2], [0, G, 9, 3], [0, C, -8, 3, 0], [1, M, 9, 2], [2, G, 9, -5], [2, L, 8, 5]], rubble: [...rock(4, 6), ...rock(8, 5)] }, // shuts the way to starboard: through the mines, or to port where the second Gunship comes
    battery: { foes: [[0, R, 9, -8], [0, L, 6, 7], [0, G, 9, 4], [2, G, 9, -5], [3, L, 6, -7]], rubble: [...rock(1, -6), ...rock(5, -5)] }, // the same against a Railgun and nothing against the torpedoes from the other side
    crossfire: { foes: [[0, R, 9, -8], [0, G, 9, 4], [2, R, 9, 7], [2, G, 9, -5]], rubble: [...rock(3, -6), ...rock(7, 5)] }, // cover on one side now, on the other later
  }],
  hard: {
    squadron: { name: 'Squadron', part: 'ram', foes: [[0, G, 9, -5], [0, G, 9, 4], [0, F, -9, 4], [1, C, -8, -3, 0], [2, G, 10, 0], [3, G, 9, 4]], rubble: [...rock(6, -5), ...rock(6, 4)] }, // two of the three Gunships have to come round it
    gunline: { name: 'Gun Line', part: 'bunkers', foes: [[0, R, 9, -8], [0, S, 9, -5], [0, G, 9, 4], [1, G, 9, -4], [2, R, 9, 7], [3, G, 9, 4], [3, C, -8, 2, 0]], rubble: [...rock(3, -6), ...rock(9, 3)] }, // cover from the first Railgun
    blockade: { name: 'Blockade', part: 'catapult', foes: [[0, L, 6, -7], [0, L, 6, 7], [0, G, 9, 4], [1, G, 9, -5], [1, M, 9, 0], [3, G, 9, 4], [3, G, 9, -5]], rubble: [...rock(9, -6), ...rock(3, 5), ...rock(10, 5)] }, // both ways are shut for a while, and the Launchers sit behind it
  },
  end: {
    carrier: { name: 'The Carrier', foes: [[0, 'carrier', 11, -8], [0, S, 9, -6], [0, F, 8, -4], [0, G, 9, 4], [2, G, 9, -5], [4, R, 10, 7], [6, G, 9, 4]], rubble: [...rock(6, -5), ...rock(12, 2)] }, // cover on the way to it
  },
}
// Acts 2 and 3, 23 December: each asks one thing that no captain asks, and its ground is part of the answer. There were nine, all of them Gunships to be shot as they came: six cost nothing. What each costs with one of her answers taken away stands in foes.md.
const act2 = {
  kinds: [{ // small craft
    raid: { foes: [[0, B, 6, 5], [0, B, -5, 5], [0, B, 8, -5], [1, B, -5, -6], [2, B, 6, 6], [2, G, 9, -4], [3, B, 6, -6], [3, B, -5, 6]], rubble: [...rock(5, 5), ...rock(-2, 6)], drift: 'port', // how many ships can she send at once? A Boarder at every bay; the rubble holds up two of them for a turn
      hard: { foes: [[0, F, 9, -6], shell(0, C, -8, 2, 0), ...[7, 4, 1].flatMap((ahead) => [[2, B, ahead, -2], [2, B, ahead, 2]]), shell(2, C, -6, -2, 0), [5, B, 7, -2], [5, B, 1, 2], shell(5, C, -3, 0, 0)] } }, // a Boarder for each bay at once, and Chasers that are open only in the turn they fire: which bays does she give up for those?
  }, { // escorts
    grip: { foes: [[0, K, 10, 2], [1, C, -8, 2, 0], [3, C, -8, -2, 0]], rubble: [...rock(5, -5), ...rock(9, -6)], drift: 'starboard', // eight at once, while Chasers sit behind her: the Breaker cannot be crushed. The rubble comes across between them
      hard: { foes: [shell(0, K, 10, 2), shell(0, C, -8, -3, 0), shell(2, C, -8, 2, 0), shell(4, C, -4, 0, 0)] } }, // eight has to lie beside her in the turn the Breaker strikes, and the Chasers behind her ask for the same ships
    column: { foes: [[0, F, 9, -6], [0, F, 9, 6], [3, G, 6, -5], [3, G, 6, 4], [3, G, 1, -6], [3, G, 1, 5], [3, G, 9, 0]], rubble: [...rock(6, -7), ...rock(10, 4)], drift: 'starboard', // they all come in turn 3, and the places are told in turn 1: what does she lay before anybody is there?
      hard: { foes: [[0, S, 9, 0], shell(1, G, 8, 4), shell(1, G, 4, 5), shell(1, G, 0, 5), shell(2, G, 8, -5), shell(2, G, 4, -6), shell(2, G, 0, -6)] } }, // three of one side open together, a turn later three of the other: which, and does she still lie where the others aim?
  }, { // ordnance
    barrage: { foes: [[0, R, 9, -8], [0, F, 9, 6], [1, R, 9, 7], [3, G, 9, 4]], rubble: [...rock(2, -6), ...rock(6, -5), ...rock(9, 5)], drift: 'along', // a line is told in turn 1 and another in turn 2: where is she when they fire? The rubble goes the way she goes, at half her pace, and stops them
      hard: { foes: [shell(0, R, 9, -8), [0, S, 7, -5], shell(1, G, 8, 5), shell(1, G, 2, 5), shell(2, R, 9, -7), shell(3, C, -4, 0, 0)] } }, // the Gunships on the far side open while a line falls: out of the line and into their guns, or stay and break them?
  }],
}
const act3 = {
  kinds: [{
    storm: { foes: [[0, B, 6, -5], [0, B, 6, 5], [0, B, -5, -5], [0, B, -5, 5], [1, K, 10, 4], [3, B, 6, 6], [3, B, 6, -6]], mass: [6, -6], // both at once: a Boarder at four bays, and the Breaker comes behind them
      hard: { foes: [shell(0, K, 8, 4), shell(0, K, 8, -5), ...[7, 4, 1].flatMap((ahead) => [[2, B, ahead, -2], [2, B, ahead, 2]])] } }, // what is out before the Boarders hold the bays is all there is when the Breakers open, one on each side
  }, {
    vice: { foes: [[0, K, 10, 4], [2, K, 10, 4]], mass: [6, -6], // a second Breaker comes behind the first: round the mass she swings at once and is away from both
      hard: { foes: [shell(0, K, 6, 6), shell(0, K, 6, -7), shell(3, K, 9, 4), shell(3, K, 9, -5)], mass: [9, 0] } }, // one on each side strikes in the same turn, twice, and the mass shuts the way ahead: one can be broken, and she turns from the other
  }, {
    curtain: { foes: [[0, R, 9, -8], [1, R, 9, 7], [2, S, 9, 5]], mass: [8, 1], // her way ahead is shut and two lines are told across it: which way round?
      hard: { foes: [shell(0, R, 9, -8), [0, S, 7, -5], shell(1, R, 9, 7), shell(2, K, 9, 4), shell(4, C, -4, 0, 0)] } }, // and a Breaker, then a Chaser, wait on the way round
  }],
}
/** The three kinds of short fight. A short fight has no other name: what the map calls it is what the last page calls it (the lead, 23 December: it was Escorts here and Vanguard there). */
export const TRADES = ['Small Craft', 'Escorts', 'Ordnance']
const short = (id, name, { hard, ...f }) => ({ id: `road.${id}`, name, ...f, ground: groundOf(f) }), list = (o = {}, name = null) => Object.entries(o).map(([id, f], i) => short(id, name ?? TRADES[i], f))
/** The matches, act by act: a captain in the other chair, by the same rules (../../../duel.md). Whoever `stays` is the end of the act. part: the first of his own, and what the map shows. */
const match = ({ id, name, foes = [], rubble, drift, mass, again, hard, first, ...captain }) => ({ id: `match.${id}`, name, part: captain.parts[0], foes, ground: groundOf({ rubble, drift, mass }), captain: { name, who: first ?? id, great: first ?? id, form: first ? 2 : 1, ...captain } })
export const BY_ACT = CAPTAINS.map((l) => l.map(match))
/** Those of them who are met an act later than their own, as they are then: { the id of the first form: the match }. */
export const AGAIN = Object.fromEntries(GROWN.map((c) => [`match.${c.first}`, match(c)]))
/** Two matches for the tests: a plain captain with a plain deck. at: ahead of her, to her starboard, face against hers. */
const d = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id))
const PLAIN = [
  { id: 'match.first', name: 'The First Match', about: 'A captain with the same ship and the same cards.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 3, bombers: 1, torpedo: 3, gun: 3 }), parts: [], temper: 'plain', at: [17, 5, 2] }, foes: [], ground: groundOf({}) },
  { id: 'match.crossing', name: 'Across the Bow', about: 'A captain crosses her way, and a Chaser is behind her.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 2, frigate: 1, bombers: 2, boat: 1, tug: 1, torpedo: 2, gun: 2 }), parts: ['magazine'], temper: 'plain', at: [8, -6, 1] }, foes: [[2, 'chaser', -7, 4, 0]], ground: groundOf({}) },
]
/** Whoever comes in another form on Hard, from act 2 on: { the id of the one it stands in for: the match or the short fight }. A captain has it as `hard` in captains.mjs, a short fight beside its `foes`: `hard: { foes }`, and the ground too if it is another. Its id is the same and a 2. */
export const HARDER = Object.fromEntries([...SHARPER.map((c) => [`match.${c.was}`, match(c)]), ...[act2, act3].flatMap((a) => a.kinds.flatMap((k, i) => Object.entries(k).filter(([, f]) => f.hard).map(([id, f]) => [`road.${id}`, short(`${id}2`, TRADES[i], { ...f, ...f.hard })])))])
/** Every match by itself, for `start`. */
export const MATCHES = [...PLAIN, ...BY_ACT.flat(), ...Object.values(AGAIN), ...Object.values(HARDER).filter((m) => m.captain)]
/** In every act the hard ones and the end are matches. */
export const ACTS = [act1, act2, act3].map((a, act) => ({ first: list(a.first), kinds: a.kinds.map((k, i) => list(k, TRADES[i])), hard: BY_ACT[act].filter((m) => !m.captain.stays), end: BY_ACT[act].filter((m) => m.captain.stays) }))
/** The hard ones and the end of act 1 without a captain: for the counts. */
export const OTHERS = [...list(act1.hard), ...list(act1.end)]
export const FIGHTS = [...ACTS.flatMap((a) => [...a.first, ...a.kinds.flat()]), ...Object.values(HARDER).filter((f) => !f.captain), ...OTHERS]
