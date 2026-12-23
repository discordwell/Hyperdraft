// grapple.js: a Grapple that is at a great ship, as a thing of its own that can be hit: a frame round its space, its one point of hull, and a bar before the bow of the ship that does not go because of it.
// (The lead, 2026-12-23, letters 46 and 47: held, she lost 5 to a ram; a stranger sent a torpedo and two ships in the way, which cannot help, and nothing said what could.)
import { bodies } from './future.js'
import { icon } from './icons.js'
import { HARM, HERS } from './tones.js'

/** The Grapple that is at her (or at him), or null. */
export const clawAt = (seen, mine = true) => (seen.ships ?? []).find((q) => q.kind === 'claw' && (q.mine === false) === mine) ?? null

/** What stands at the Grapple that is at her, and what its box says of it: its one point of hull, and that she is held, now or from the next turn on. */
export const gripping = (q, soon) => [{ id: 'hull', n: q.hull, his: true, says: 'One hit breaks it, and she is free.' }, { id: 'held', turns: soon ? 2 : null, says: soon ? 'She still goes this turn. From the next one on she does not go and does not swing.' : 'She does not go and does not swing.' }]

/** f: the turn as it will go. closes: { me, him }, whether it only closes on that one this turn. breaks: whether whoever is in the hand, or anybody at all while nothing is, can break the one that is at her. Its frame has the color of hers then, and else it is red: that is why the number beside it stays as it is.
 *  Dashed is the turn after this one, here as everywhere: in the turn in which it closes she still goes, and from the next one on she is held. */
export function grapples(t, f, breaks, closes) {
  const { low, high, flat, UP } = t.scene, [turn] = f.turns; if (!turn) return
  for (const [who, tone] of [['me', HARM], ['him', HERS]]) {
    const g = f.seen[who], q = g && clawAt(f.seen, who === 'me'); if (!q || turn.gone.some((e) => e.id === q.id && e.why !== 'spent')) continue // its cross says it
    const soon = closes[who], lies = soon ? clawAt(turn.after, who === 'me') && turn.after[who] : g
    if (who === 'me') { t.outline(low, [q.cell], breaks ? HERS : HARM, 1, { w: 4, y: 1.7, dash: soon ? 8 : 0 }); t.tag(flat(q.cell), 0, gripping(q, soon).map(({ id, ...how }) => icon(id, how.n, { ...how, on: true })).join(''), `grips${breaks ? '' : ' fast'}`).dataset.of = q.id }
    if (!lies) continue; const [a, b] = lies.facing, on = (u, o) => [lies.at[0] + a * u - b * o, lies.at[1] + b * u + a * o], at = (u, o) => flat(on(u, o))
    if (bodies(soon ? turn.after : f.seen).some((p) => p.id !== who && p.cells.some((c) => [-1, 0, 1].some((o) => String(on(4, o)) === String(c))))) continue // somebody lies before her bow: there she would not go in any case, and the bar would lie on them
    const bar = [at(3.62, -1.75), at(3.92, -1.75), at(3.92, 1.75), at(3.62, 1.75)]
    for (const [w, c, k, y] of [[11, '#0b1020', 0.85, 0], [6, tone, 1, 0.2]]) high.line(bar, w, c, k, { y: UP + 0.5 + y, dash: soon && c === tone ? 10 : 0 })
  }
}
