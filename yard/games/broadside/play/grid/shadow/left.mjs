// What The Other One carries: the cards and parts she was offered in this run and left lying (`left` in the state of a run, ../../run/road.mjs, oldest first). So all she refused comes back once. (The lead, 23 December 2026.)
// The newest first, for that is what she remembers. Most of what a good player leaves is what does nothing alone, and a ship full of that is no last captain: so a deck has a shape first and its age second.
import { CARDS, PARTS, plain } from './cards.mjs'
import { TEMPERS } from '../players/tempers.mjs'

/** all: so many cards at most. least: fewer than that are filled up from the deck she began with. hurt: so many of them take hull from her by themselves. same: so many of one card, and of one that hurts nobody. parts: so many. */
export const CARRIES = { all: 14, least: 10, hurt: 9, same: 2, help: 1, parts: 2 }
const K = (id) => CARDS[id], hurts = (id) => !!(K(id).hits || K(id).boards || K(id).brings || K(id).sends) && !K(id).mine && !K(id).leads, flies = (id) => !!K(id).fly && hurts(id), torpedo = (id) => !!K(id).torp, gun = (id) => !!K(id).gun
/** What lives off other cards comes when he has three of those, and what is not here lives off nobody. */
const NEEDS = { again: flies, aboard: flies, scramble: flies, lead: flies, rerun: torpedo, hold: gun, tender: (id) => K(id).ship && !K(id).fly, deck2: flies, catapult: flies, magazine: torpedo }
/** left: what she left, oldest first. first: the deck she began with. its: what he has when there is nothing. Gives { deck, parts, temper }. */
export function carried(left, first, its) {
  const deck = [], many = (f) => deck.filter(f).length, of = (id) => many((q) => plain(q) === plain(id)), works = (id) => !NEEDS[plain(id)] || many(NEEDS[plain(id)]) > 2, news = left.toReversed(), cards = news.filter(K)
  for (const id of cards) if (hurts(id) && many(hurts) < CARRIES.hurt && of(id) < CARRIES.same) deck.push(id)
  for (const id of first) if (hurts(id) && many(hurts) < CARRIES.hurt && of(id) < CARRIES.same) deck.push(id)
  for (const id of cards) if (!hurts(id) && deck.length < CARRIES.all && of(id) < CARRIES.help && works(id)) deck.push(id)
  for (const id of first) if (deck.length < CARRIES.least) deck.push(id)
  const parts = [...new Set([...news.filter((id) => PARTS[id] && works(id)), ...its.parts])].slice(0, CARRIES.parts)
  return { deck, parts, temper: like(deck, parts, its.temper) }
}
/** He fights as what he has wants it: whoever has a ram rams, whoever has torpedoes sends them together. */
function like(deck, parts, its) {
  const n = (f) => deck.filter(f).length, kind = parts.includes('ram') ? 'ram' : n(gun) > 3 ? 'wall' : n(torpedo) > 3 ? 'salvo' : n(flies) > 4 ? 'hangar' : 'ram'
  return kind === 'ram' ? its : { ...TEMPERS[kind], care: 10, near: Math.min(8, TEMPERS[kind].near) }
}
