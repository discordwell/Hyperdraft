// Whoever holds the end of an act plays by her rules and has one of his own that nobody else has. Each such rule is one file here, named in `end` of captains.mjs, and
// hangs in at the places below and nowhere else: core.mjs, duel.mjs and ships.mjs know the places and not who stands there. (The bosses, 24 December 2026.)
import { fall } from './fall.mjs'

/** A rule is an object with any of these. Each gets the state with her in the chair, `s.him` is he, and changes the state it gets; `them(s, fn)` of ../duel.mjs does something in his chair.
 *  begins(s)              the match begins: everybody lies there, nobody has ordered.
 *  turns(s)               a turn begins, `s.turn` is its number. Who looks ahead sees it too.
 *  went(s, was, by)       he has made one space (by 0) or a swing (by -1, 1) and lay on the cells `was` before. After every space, not once a turn.
 *  struck(s, side, n)     so much in all has reached that side of him this turn by now, armor counted in: 'port', 'starboard', 'bow', 'stern'.
 *  moved(s)               both have gone, the bays have not opened yet.
 *  pulls(s, at, his)      [dx, dy]: so far the rule moves a great ship that lies at `at` { x, y, face } when a turn ends. his: true or false, he or she; null: a torpedo at `at` { x, y }. For what is told of the
 *                         turn after this one and for whoever thinks ahead, from either chair (`s.chair` 1: he is `s` itself). It changes nothing.
 *  climbs(s)              (x, y, a, b) => n: so many spaces more a flight of either side needs from x, y to a, b. From either chair.
 *  tells(s)               what the page is to know of it: plain JSON, `see().him.end`, with the id of the rule.
 *  What a rule keeps lies in `bound` of a great ship, his or hers, plain JSON that is never written into, only put there anew: { go: no more spaces a turn than this, by: [the ways it can swing],
 *  armor: so much more on every side, firm: nobody pushes it, and whatever else the rule wants to remember }. The first four work by themselves, in what is done and in what is told. */
const all = () => ({ fall })
const NONE = {}
export const rule = (s) => (s.captain?.end ? all()[s.captain.end] : null) ?? NONE
