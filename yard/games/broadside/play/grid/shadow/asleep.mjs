// A ship that begins with bays asleep (starters.mjs, `coldstart`). The captain who has this hull wakes a bay a turn by the clock; in hers nothing wakes by itself.
// In each bay that sleeps lies a gun out of her deck, loaded. Asleep it is an armor more on its side, at her bow and at her stern, and nothing goes in or out. A bay is woken for the rest of the fight and for no order, and its gun goes off in that turn, without Fire. With the last of them every loaded gun of hers goes off, on both sides and twice as far, once, for nothing goes to sleep again. (As far as ever it reached nobody: by hand he passed a space beyond her guns three times in two matches.)
// So each turn asks: this gun now, or its armor. And one bay is left asleep on purpose, until he lies beside her and the others are loaded. (The lead, 28 December 2026: "The waking has to be a choice every turn, not a countdown", and "a broadside one builds up to and has to bring him beside". At first the last one gave three orders: a hand is five cards, two or more orders were left over in 53 of 69 of those turns, and it won as often without them. And sleep covered only the sides, and what beat her came at bow and stern.)
import { CARDS, say } from './core.mjs'

/** The guns that bring most, those of the bays that sleep first amidships, go out of this deck into them. What is left of the deck is what she draws. */
export function beds(s, deck) {
  const rest = deck.slice(), force = (id) => CARDS[id].brings + (CARDS[id].alone ?? 0) / 2, guns = rest.filter((id) => CARDS[id]?.gun && CARDS[id].brings).sort((a, b) => force(b) - force(a))
  for (const b of [1, 4, 2, 5, 0, 3]) if (s.bound.asleep[b] && guns.length) { const card = guns.shift(); rest.splice(rest.indexOf(card), 1); s.bays[b] = { card, what: 'gun', hull: 1 } }
  return rest
}
export const canWake = (s, b) => !!s.bound?.asleep?.[b] && !s.over
export function wakes(s, b) {
  if (!canWake(s, b)) return false
  const { asleep: was, ...rest } = s.bound, asleep = was.map((q, i) => (i === b ? 0 : q)), last = !asleep.some(Boolean)
  s.bound = !last ? { ...rest, asleep } : Object.keys(rest).length ? rest : null; s.took = { ...s.took, [`woke${b}`]: 1, ...(last && { broadside: 1 }) }; if (last) { if (s.fire) s.orders++ /* Fire had been given for an order: that one comes back */; s.fire = 1 }
  say({ t: 'order', is: 'given', what: 'wake', bay: b, in: 1, ...(last && { last }) }); return true
}
