// What The Other One carries: the cards and parts she was offered in this run and left lying (`left` in the state of a run, ../../run/road.mjs, oldest first). So all she refused comes back once. (The lead, 23 December 2026.) When a run was lost he has the deck and the parts of that ship before all of it: he is the one villain of the game. (Letter 46 of the lead, 24 December 2026.)
// The newest first, for that is what she remembers. Most of what a good player leaves is what does nothing alone, and a ship full of that is no last captain: so a deck has a shape first and its age second.
import { CARDS, PARTS, plain } from './cards.mjs'

/** all: so many cards at most. least: fewer than that are filled up from the deck she began with. hurt: so many of them take hull from her by themselves. same, help: so many of one card that does, and of one that does not. parts: every one she left, and no fewer than this. */
export const CARRIES = { all: 14, least: 10, hurt: 9, same: 2, help: 1, parts: 2 }
const K = (id) => CARDS[id], hurts = (id) => !!(K(id).hits || K(id).boards || K(id).brings || K(id).sends) && !K(id).mine && !K(id).leads, flies = (id) => !!K(id).fly && hurts(id), torpedo = (id) => !!K(id).torp, gun = (id) => !!K(id).gun
/** What lives off other cards comes when he has three of those, and what is not here lives off nobody. */
const NEEDS = { again: flies, aboard: flies, scramble: flies, lead: flies, rerun: torpedo, hold: gun, roll: gun, tender: (id) => K(id).ship && !K(id).fly, hauler: (id) => torpedo(id) || !!K(id).mine }
/** What he does not carry, whoever left it, and why. */
export const NOT = {
  call: 'he gives his orders first and in the open: she would see it and swing the other way',
  loose: 'what his guns can do next turn (later.mjs) is reckoned with those that lie in his bays',
  ball: 'he has Bow Thrusters: it would sweep in the turn in which he orders the swing, and nobody could get out of its way',
  side: 'where he can lie next turn is drawn from his cards (duel.mjs, also), and a ship that goes sideways is not in it yet',
  wait: 'it would take a turn out of her hands',
  hitrun: 'he gives his orders first, and his ships would strike before she has given one',
}
/** left: what she left, oldest first. first: the deck she began with. its: he as he stands in captains.mjs; its.carries, { cards, parts }: what he has of his own whatever she left, for what a good player leaves is weak (he cost her 1.8 of 12 and ends the run; 23 December). lost: { deck, parts } of the ship she lost last: newer than all she left in this run, but for the cards every ship begins with, which come last as ever. Gives { deck, parts }. */
export function carried(left, first, its, lost = null) {
  const own = its.carries, deck = [], many = (f) => deck.filter(f).length, of = (id) => many((q) => plain(q) === plain(id)), works = (id) => !NEEDS[plain(id)] || many(NEEDS[plain(id)]) > 2, began = first.slice(), won = lost?.deck.filter((id) => { const i = began.indexOf(id); if (i >= 0) began.splice(i, 1); return i < 0 }), news = [...left, ...(lost ? [...lost.parts, ...won] : [])].toReversed(), cards = news.filter((id) => K(id) && !NOT[plain(id)])
  for (const id of cards) if (hurts(id) && many(hurts) < CARRIES.hurt && of(id) < CARRIES.same) deck.push(id)
  for (const id of first) if (hurts(id) && many(hurts) < CARRIES.hurt && of(id) < CARRIES.same) deck.push(id)
  for (const id of cards) if (!hurts(id) && deck.length < CARRIES.all && of(id) < CARRIES.help && works(id)) deck.push(id)
  for (const id of first) if (deck.length < CARRIES.least) deck.push(id)
  const parts = [...new Set([...own.parts, ...news.filter((id) => PARTS[id] && !its.later?.parts.includes(id) /* that one he gets when his sentence says it */)])]
  return { deck: [...own.cards, ...deck], parts: [...new Set([...parts, ...its.parts])].slice(0, Math.max(parts.length, CARRIES.parts + own.parts.length)) }
}
