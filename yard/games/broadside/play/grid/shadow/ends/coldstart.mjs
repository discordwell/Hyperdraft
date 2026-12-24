// COLD START: he starts asleep, with armor all around. Every turn another of his bays wakes up, until all of him is awake. (The owner's side, 24 December 2026, in these words.)
// While one bay sleeps he lies still, does not swing, and every side of him has so much more armor. Out of a bay that sleeps nothing comes, nothing goes in, and a gun in it is silent (core.mjs, `sleeps`).
import { CARDS } from '../core.mjs'
import { rel } from '../ships.mjs'

/** armor: so much more on every side while he sleeps. bays: [bay, card], what lies in his bays from the start, in the order in which they wake: 0 to 2 are the side on which she lies when the match begins, 3 to 5 the other. */
export const RULE = { armor: 6, bays: [[4, 'corvette2'], [3, 'frigate'], [5, 'destroyer'], [1, 'gun2'], [0, 'gun2'], [2, 'gun2']] }
/** The number of a bay that sleeps is so many turns until it is awake. wakes: the turn in which each bay is. */
const lids = (h, turn) => { h.bound.wakes.forEach((t, b) => { if (t > turn && h.shut[b] !== 'taken') h.shut[b] = t - turn }) }
export const coldstart = {
  begins(s) {
    const h = s.him, near = rel(h, s.x, s.y)[1] < 0 ? 0 : 3, wakes = Array(6).fill(0)
    RULE.bays.forEach(([at, card], i) => { const K = CARDS[card], b = (at + near) % 6; wakes[b] = i + 2; h.bays[b] = { card, what: K.ship ? 'out' : K.gun ? 'gun' : 'torpedo', hull: K.ship ? K.hull : 1 } })
    h.bound = { go: 0, by: [], armor: RULE.armor, wakes, until: Math.max(...wakes) }; lids(h, s.turn)
  },
  turns(s) { const h = s.him; if (h.bound) { lids(h, s.turn); if (s.turn >= h.bound.until) h.bound = null } },
  tells: (s) => ({ wakes: Math.max(0, (s.him.bound?.until ?? 0) - s.turn) }),
}
