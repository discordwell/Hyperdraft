// The ships one can set out in besides her own: that of a captain who has held the end of an act, once he is beaten, as weak as hers is when a run begins. What makes him terrible is earned on the way.
// (The owner, 27 December 2026: "if you beat the boss (actboss, maybe miniboss), you get to start in the starter version". Another ship is another way of playing, and none is better than hers: they are counted against her, ../../../duel.md.)
import { ARM } from './arms.mjs'

const n = (many, ...ids) => ids.flatMap((id) => Array(many).fill(id))
/** By the id of the captain without `match.`. deck: her first twelve cards. bound: what holds the ship from the first turn on (core.mjs, ends/index.mjs). own: parts that only this ship can have, and what each does to `bound`.
 *  says: what it is, for the page on which one chooses; `has`: what the captain has and she has not yet. */
export const STARTERS = {
  // The captain has an arm on each side, and with one broken off he turns only to the side where it was. She sets out with one, to starboard, and turns to either side: how she lies is how one aims the arm. (At first she turned to port only. In the first fight I played on the page with a captain, his ships went by two spaces beyond the arm, and nothing could be done about it: 28 December 2026.)
  // He wakes a bay a turn and lies still until all of him is awake; she goes, and wakes them when it suits her (asleep.mjs). The bow bay on each side is awake: with those and her tube she begins. Counted on 28 December on Hard, sixty runs each: the strongest player wins 29 with her and 26 with hers, the plain one 20 and 12. (Thirty are too few: with hers he won 18 of the first thirty and 8 of the next.)
  coldstart: {
    great: 'coldstart', deck: [...n(4, 'gun'), ...n(3, 'torpedo'), ...n(2, 'corvette'), ...n(1, 'fighters', 'tug', 'boat')], // her guns lie in the bays that sleep, and what she draws are the others
    bound: { asleep: [0, 1, 1, 0, 1, 1] },
    own: { slept: (bound) => ({ ...bound, rested: 1 }) }, // Long Sleep: what waits is worth more
  },
  rake: {
    great: 'rake', deck: [...n(2, 'torpedo', 'corvette', 'grapple', 'tug'), ...n(1, 'hauler', 'fighters', 'ahead', 'boat')], // what holds, pushes and brings: the arm wants everything together at its side before it goes round
    bound: { arms: [0, 1], hits: ARM.hits },
    own: { arm: (bound) => ({ ...bound, arms: [1, 1] }) },
  },
}
/** What holds a ship that sets out as this one, with these parts; null for hers. */
export const boundOf = (ship, parts = []) => { const K = STARTERS[ship]; return K?.bound ? Object.entries(K.own ?? {}).reduce((bound, [id, does]) => (parts.includes(id) ? does(bound) : bound), K.bound) : null }
