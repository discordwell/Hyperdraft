// thief.js: what a Burglar would bring home, on the board: a line out of the bay to the ship that takes it, and on it the thing itself, small. No number: it takes nothing from a hull.
import { small } from './icons.js'
import { HERS } from './tones.js'

/** The thing itself, as its card shows it. his: it is his */
export const loot = (card, his = true) => `<span class="ic loot">${small(card, his)}</span>`
/** w: that work of ship q. to: the middle of whom it lies at, on the ground, for one who has no bays. It lies close to what it takes, so the line goes on past it and the thing stands there, on the side it leaves to */
export function robs(t, q, w, to, arrow) {
  const { flat, S } = t.scene, theirs = q.mine === false, g = theirs ? t.seen.me : t.seen.him, a = w.bay === undefined ? to : flat(g.bays[w.bay].at), b = flat(q.cell), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, on = (k) => [b[0] + (b[0] - a[0]) / d * S * k, b[1] + (b[1] - a[1]) / d * S * k]
  if (!theirs) arrow(a, on(0.95), HERS) /* what one of his takes from her is a blow like any other: signs.js */; t.tag(on(1.5), 4, loot(w.card, !theirs), `work${theirs ? ' theirs' : ''}`)
}
