// Whoever holds the end of an act plays by her rules and has one of his own that nobody else has. Each such rule is one file here, named in `end` of captains.mjs, and
// hangs in at the places below and nowhere else: core.mjs, duel.mjs and ships.mjs know the places and not who stands there. (The bosses, 24 December 2026.)
import { coldstart } from './coldstart.mjs'
import { fall } from './fall.mjs'
import { halves } from './halves.mjs'
import { onecable } from './onecable.mjs'
import { rake } from './rake.mjs'
import { shuts } from './shuts.mjs'

/** A rule is an object with any of these. Each gets the state with her in the chair, `s.him` is he, and changes the state it gets; `them(s, fn)` of ../duel.mjs does something in his chair.
 *  begins(s)              the match begins: everybody lies there, nobody has ordered.
 *  turns(s)               a turn begins, `s.turn` is its number. Who looks ahead sees it too.
 *  swings(s)              the first step of a turn's end: whoever swings this turn has `helm.in` 0, and nobody has moved. A rule may make the other swing as well, by the same field.
 *  drags(s, his, n)       -1, 0 or 1: the swing that it makes a great ship do at the end of the nth turn from now (1 is this one) which orders none of its own. his: he or she, as in `pulls`. It changes nothing.
 *  went(s, was, by)       he has made one space (by 0) or a swing (by -1, 1) and lay on the cells `was` before. After every space, not once a turn.
 *  struck(s, side, n)     so much in all has reached that side of him this turn by now, armor counted in: 'port', 'starboard', 'bow', 'stern'. n is Infinity when her bow goes into it.
 *  moved(s)               both have gone, the bays have not opened yet.
 *  pulls(s, at, his, was) [dx, dy]: so far the rule moves a great ship that lies at `at` { x, y, face } when a turn ends. was: where it lay as that turn began, and `was.other` where the other one did, if that is known. his: true or false, he or she; null: a torpedo at `at` { x, y }. For what is told of the
 *                         turn after this one and for whoever thinks ahead, from either chair (`s.chair` 1: he is `s` itself). It changes nothing.
 *  climbs(s)              (x, y, a, b) => n: so many spaces more a flight of either side needs from x, y to a, b. From either chair.
 *  shuns(s)               (x, y) => true for a place at him where the rule takes whoever lies there: when the game itself chooses the place, it takes another one if there is one.
 *  falls(s)               his hull is gone. A rule that gives him another one here lets him fight on: then nobody has won.
 *  tells(s, ahead)        what the page is to know of it: plain JSON, `see().him.end`, with the id of the rule. ahead: this turn played to its end, { after, events, dx, dy }; dx, dy: from its cells to those of now.
 *  What a rule keeps lies in `bound` of a great ship, his or hers, plain JSON that is never written into, only put there anew: { go: no more spaces a turn than this, by: [the ways it can swing],
 *  armor: so much more on every side, firm: nobody pushes it, floor: no blow takes its hull below this, half: 'front' or 'back', all that is left of it (core.mjs, `her`), until: the turn in which it is free of all this, for whoever looks ahead
 *  (the rule itself takes `bound` away then), and whatever else the rule wants to remember }. All of these work by themselves, in what is done and in what is told.
 *  A bay sleeps while `shut[b]` is a number, set anew in `turns`: so many turns until it is awake. Nothing leaves it, nothing goes in, and a gun in it is silent. */
const all = () => ({ coldstart, fall, halves, onecable, rake, shuts })
const NONE = {}
export const rule = (s) => (s.captain?.end ? all()[s.captain.end] : null) ?? NONE
