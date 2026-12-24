// COLD START, who holds the end of act 1: "He starts asleep, with armor all around. Every turn another of his bays wakes up, until all of him is awake." (The owner's side, 24 December 2026, in these words.)
// In `shut` of a great ship (../core.mjs) a number is a bay that sleeps, and the turns until it wakes. Nothing goes in and nothing comes out, and a gun in it is silent. As long as one bay sleeps the ship lies still, does not swing, and every side of it has so much more armor.
// What sleeps in a bay lies there from the start and is seen: captains.mjs, `sleeps`, [bay, card] in the order in which they wake.
import { CARDS } from '../cards.mjs'

export const RULE = { armor: 2 }
export const sleeps = (q, b) => typeof q.shut[b] === 'number'
export const asleep = (q) => q.shut.some((n) => typeof n === 'number')
/** So much more armor on every side of this ship. */
export const cover = (q) => (asleep(q) ? RULE.armor : 0)
/** He takes his place with his bays asleep. q: his side of the match. m: -1 where the seed has turned port and starboard about: what sleeps on the side he shows her lies on that side all the same. */
export function rests(q, list, m = 1) { q.speed = 0; list.forEach(([bay, card], i) => { const b = m < 0 ? (bay + 3) % 6 : bay; q.shut[b] = i + 1; if (card) { const K = CARDS[card]; q.bays[b] = { card, what: K.ship ? 'out' : K.gun ? 'gun' : 'torpedo', hull: K.ship ? K.hull : 1, part: 1 } } }) }
/** The doors of the turn that begins: what is shut for one turn opens, and who sleeps is a turn nearer to waking. Whether he has woken with this turn, all of him. */
export function wakes(q) { const slept = q.shut, was = asleep(q); q.shut = q.shuts.map((why, b) => (typeof slept[b] === 'number' && why !== 'taken' ? slept[b] - 1 || why : why)); q.shuts = q.shut.map((why) => (why === 'taken' ? why : null)); return was && !asleep(q) }
/** All of him is awake next turn: then he goes. */
export const soon = (q) => asleep(q) && q.shut.every((n) => typeof n !== 'number' || n === 1)
