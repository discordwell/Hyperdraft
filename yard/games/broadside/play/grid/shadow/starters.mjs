// The ships one can set out in besides her own: that of a captain who has held the end of an act, once he is beaten, as weak as hers is when a run begins. What makes him terrible is earned on the way.
// (The owner, 27 December 2026: "if you beat the boss (actboss, maybe miniboss), you get to start in the starter version". Another ship is another way of playing, and none is better than hers: they are counted against her, ../../../duel.md.)
import { ARM } from './arms.mjs'

const n = (many, ...ids) => ids.flatMap((id) => Array(many).fill(id))
/** By the id of the captain without `match.`. deck: her first twelve cards. bound: what holds the ship from the first turn on (core.mjs, ends/index.mjs). own: parts that only this ship can have, and what each does to `bound`.
 *  says: what it is, for the page on which one chooses; `has`: what the captain has and she has not yet. */
export const STARTERS = {
  // The captain has an arm on each side, and with one broken off he turns only to the side where it was. She sets out with one, to starboard: so she turns to port only, until she has the other.
  rake: {
    great: 'rake', deck: [...n(2, 'torpedo', 'corvette', 'grapple', 'tug'), ...n(1, 'hauler', 'fighters', 'ahead', 'boat')], // what holds, pushes and brings: the arm wants everything together at its side before it goes round
    bound: { arms: [0, 1], by: [-1], hits: ARM.hits },
    own: { arm: ({ by, ...bound }) => ({ ...bound, arms: [1, 1] }) },
  },
}
/** What holds a ship that sets out as this one, with these parts; null for hers. */
export const boundOf = (ship, parts = []) => { const K = STARTERS[ship]; return K?.bound ? Object.entries(K.own ?? {}).reduce((bound, [id, does]) => (parts.includes(id) ? does(bound) : bound), K.bound) : null }
