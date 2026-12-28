// A ship that begins with bays asleep (starters.mjs, `coldstart`). The captain who has this hull wakes a bay a turn by the clock; in hers nothing wakes by itself.
// In each bay that sleeps lies a gun out of her deck, loaded. Asleep it is an armor more on its side, and nothing goes in or out. A bay is woken for the rest of the fight and for no order, and its gun goes off in that turn, without Fire. In the turn in which the last of them wakes she has so many orders more, once, for nothing goes to sleep again.
// So each turn asks: this gun now, or its armor. And one bay is left asleep on purpose, until the turn is there that wants all of it. (The lead, 28 December 2026: "The waking has to be a choice every turn, not a countdown", and "make each single waking worth its order". Before the guns lay there nobody woke a bay, and nobody was the worse for it. What a player who looks ahead makes of it so far: all four in turn 1 or 2.)
import { CARDS, say } from './core.mjs'

/** costs: orders, to wake a bay. gives: orders, in the turn in which the last one wakes. */
export const WAKE = { costs: 0, gives: 3 }
/** The guns that bring most, those of the bays that sleep first amidships, go out of this deck into them. What is left of the deck is what she draws. */
export function beds(s, deck) {
  const rest = deck.slice(), force = (id) => CARDS[id].brings + (CARDS[id].alone ?? 0) / 2, guns = rest.filter((id) => CARDS[id]?.gun && CARDS[id].brings).sort((a, b) => force(b) - force(a))
  for (const b of [1, 4, 2, 5, 0, 3]) if (s.bound.asleep[b] && guns.length) { const card = guns.shift(); rest.splice(rest.indexOf(card), 1); s.bays[b] = { card, what: 'gun', hull: 1 } }
  return rest
}
export const canWake = (s, b) => !!s.bound?.asleep?.[b] && !s.over && s.orders >= WAKE.costs
export function wakes(s, b) {
  if (!canWake(s, b)) return false
  const { asleep: was, ...rest } = s.bound, asleep = was.map((q, i) => (i === b ? 0 : q)), last = !asleep.some(Boolean)
  s.bound = !last ? { ...rest, asleep } : Object.keys(rest).length ? rest : null; s.orders += (last ? WAKE.gives : 0) - WAKE.costs; s.took = { ...s.took, [`woke${b}`]: 1 }
  say({ t: 'order', is: 'given', what: 'wake', bay: b, in: 1, ...(last && { last }) }); return true
}
