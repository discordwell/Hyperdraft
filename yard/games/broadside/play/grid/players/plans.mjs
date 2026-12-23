// What a deck can become, one plan a line: which cards and parts it wants, in hull points of a whole run. Guesses of a good player, and none of them is a rule.
// That is what the plan adds to what the card is worth by itself (VALUES below); a card that no plan names is worth OTHER more. (At -1.5 they turned nearly every card down and never built anything: 13 cards at the end, and 13 of 80 runs won.) `sailor.mjs` chooses at the stops by it.
export const PLANS = {
  swarm: { cards: { fighters: 1.2, bombers: 1.8, drones: 1.4, lead: 2, guard: 1, scramble: 1.2, aboard: 1.2, again: 1.6, tender: 1.2 }, parts: { deck2: 5, patrol: 4, rail: 4, catapult: 3, bunkers: 2 } },
  escorts: { cards: { corvette: 1.4, frigate: 2.2, destroyer: 2.4, tender: 1.6, again: 1.8, boat: 0.8, tug: 0.4 }, parts: { deck2: 5, escort: 4, rail: 4, catapult: 3 } },
  torpedoes: { cards: { torpedo: 1.6, slow: 2.2, spread: 1.8, rerun: 1.8, mine: 0.8, layer: 0.8, grapple: 0.6 }, parts: { magazine: 5, bowTugs: 2, rack: 2 } },
  ram: { cards: { tug: 1.6, grapple: 1.8, ahead: 2, over: 2, seal: 1, mine: 0.6, layer: 0.6 }, parts: { ram: 6, telegraph: 5, bowTugs: 5, plates: 2 } },
  side: { cards: { gun: 1.6, long: 2, close: 1.8, hold: 1.8, seal: 1, grapple: 0.8, tug: 0.6 }, parts: { gundeck: 5, telegraph: 4, plates: 3, bowTugs: 2 } },
}
export const OTHER = 0
const of = (plan, id) => PLANS[plan].cards[id]
/** What one plan is made of the others leave lying, however good it is: so it is seen what each plan does by itself. (The lead, 2026-12-23: every run that was won had a Destroyer.) */
const HEART = 1.8, LEAVES = -4, hearts = (id) => Object.values(PLANS).some((p) => p.cards[id] >= HEART)
/** The plan this deck is furthest on the way to. */
export const suits = (deck) => Object.keys(PLANS).map((p) => ({ p, v: deck.reduce((n, id) => n + (of(p, id) ?? 0), 0) })).sort((a, b) => b.v - a.v)[0].p
/** What one more card is worth to a plan; what a part is. */
export const cardFor = (plan, id) => of(plan, id) ?? (hearts(id) ? LEAVES : OTHER)
export const partFor = (plan, id) => PLANS[plan].parts[id] ?? null
/** What one more of a card was worth to her in a match, in sections of hull, beside no card at all: `node grid/shadow/count.mjs values lean=1` (the parts are in IN below, what cards of one plan give each other in WITH). Measured and not guessed:
 *  3000 matches against all twenty-one captains on 23 December, all under the rules of 14:27, most decks on the way to one plan, all weighed at once, 0.1 to 0.2 either way. */
export const VALUES = {
  guard2: 1.4, destroyer: 1.2, destroyer2: 1.2, guard: 1.1, fighters2: 0.9, drones: 0.9, seal: 0.8, seal2: 0.8, drones2: 0.7, hold: 0.7, again2: 0.7, lead: 0.6,
  grapple2: 0.6, spread: 0.5, frigate: 0.5, hold2: 0.5, bombers2: 0.5, slow2: 0.4, grapple: 0.4, spread2: 0.4, gun2: 0.4, lead2: 0.4, aboard2: 0.4, fighters: 0.4,
  corvette: 0.4, aboard: 0.4, bombers: 0.4, over: 0.3, tender2: 0.3, long2: 0.3, torpedo2: 0.3, corvette2: 0.3, frigate2: 0.2, again: 0.2, scramble: 0.2, rerun2: 0.1,
  boat2: 0.1, long: 0.1, tender: 0, slow: 0, tug: 0, scramble2: 0, gun: 0, torpedo: 0, over2: -0.1, tug2: -0.1, close: -0.1, ahead: -0.2,
  mine2: -0.2, ahead2: -0.2, close2: -0.3, layer2: -0.3, layer: -0.3, mine: -0.3, boat: -0.3, rerun: -0.4,
}
/** What a part is for: the plans whose cards it works with. One that is not here is worth the same in every deck. */
export const FOR = { deck2: ['swarm', 'escorts'], bunkers: ['swarm', 'escorts'], catapult: ['side'], patrol: ['swarm'], escort: ['swarm', 'escorts'], magazine: ['torpedoes'], rack: ['torpedoes'], gundeck: ['side'], plates: ['side'], telegraph: ['side', 'ram'], ram: ['ram'], bowTugs: ['ram'] }
/** What each part saved her in a match, by `count.mjs wear` against the same deck without any part: [cards for it in the deck, hull], the fewest cards first. 52 to 104 matches a deck on 23 December 2026 (COUNTS.md), pooled where the decks hold about as many, and drawn toward the mean of all by how far off each may be (0.2 to 0.7). One number: the same in every deck. */
export const IN = {
  bulkheads: [[0, 1.4]], crew: [[0, 0]], rail: [[0, -0.2]], magazine: [[5, 0.9], [14, 1.3]], deck2: [[6, -0.1], [14, 0.7]], bunkers: [[6, 0], [14, 0.3]], escort: [[6, 0.7], [14, -0.2]], patrol: [[7, 0.2], [12, 0]],
  telegraph: [[5, 0.3], [15, 0.8]], gundeck: [[5, 0.2], [16, 0.6]], plates: [[6, 0.1], [16, 0.6]], catapult: [[3, 0], [16, 0.7]], rack: [[5, -0.1], [14, 0.4]], ram: [[2, 0.1], [12, 0.4]], bowTugs: [[1, 0], [12, 0.5]],
}
/** How many cards of these plans lie in the deck. */
export const kin = (plans, deck) => deck.filter((c) => plans.some((p) => of(p, c.replace(/2$/, '')) !== undefined)).length
/** What a part is worth in this deck: between those that were counted by how many cards for it the deck holds, and never past the first or the last. (The lead, 2026-12-23: "the sailor chooses a part by what the deck holds and not by one list".) */
export function partIn(id, deck) {
  const l = IN[id]; if (!l) return 0
  const n = FOR[id] ? kin(FOR[id], deck) : 0, i = l.findIndex(([at]) => n <= at); if (i <= 0) return (i ? l.at(-1) : l[0])[1]
  const [[few, less], [many, more]] = l.slice(i - 1, i + 1); return less + ((more - less) * (n - few)) / (many - few)
}
/** What a card gains for every other card of its plan in the deck, beside what it is worth alone: `count.mjs values lean=1` tells both. Less than nothing: the eighth flight does less than the first. Only what was clear of nothing by two errors stands here (0.015 either way); small ships -0.03, torpedoes -0.01 and the ram +0.01 were not. */
export const WITH = { swarm: -0.05, side: -0.03 }
/** What the cards of a deck are worth to her in a match, all of them together; so one more is worth what the deck is worth with it and not without it. */
export const deckIs = (deck) => deck.reduce((n, id) => n + (VALUES[id] ?? VALUES[id.replace(/2$/, '')] ?? 0), 0) + Object.entries(WITH).reduce((v, [plan, each]) => { const n = kin([plan], deck); return v + (each * n * (n - 1)) / 2 }, 0)
/** A deck of each plan as it would be when all of it had come together by the end of act 2: twenty-two cards, half of them refitted, and four parts. What the plan itself is worth, whatever a run offers: `count.mjs wear '[{"plan":"side"},{"plan":"ram"}]'`. */
const mostly = (without, more) => { const l = ['fighters', 'fighters', 'corvette', 'corvette', 'tug', 'boat', 'torpedo', 'torpedo', 'torpedo', 'gun', 'gun', 'gun']; for (const id of without) l.splice(l.indexOf(id), 1); return [...l, ...more] }
export const FINISHED = {
  escorts: { deck: mostly(['tug', 'boat', 'torpedo'], ['frigate2', 'frigate2', 'frigate', 'destroyer2', 'destroyer', 'corvette2', 'corvette2', 'tender2', 'again', 'guard2']), parts: ['deck2', 'escort', 'rail', 'catapult'] },
  swarm: { deck: mostly(['tug', 'boat', 'torpedo'], ['bombers2', 'bombers2', 'bombers', 'drones2', 'drones', 'lead2', 'lead', 'fighters2', 'again', 'aboard2']), parts: ['deck2', 'patrol', 'rail', 'catapult'] },
  torpedoes: { deck: mostly(['tug', 'boat', 'gun'], ['slow2', 'slow2', 'slow', 'spread2', 'spread', 'torpedo2', 'torpedo2', 'rerun2', 'rerun', 'mine2']), parts: ['magazine', 'bowTugs', 'rack', 'telegraph'] },
  side: { deck: mostly(['tug', 'boat', 'torpedo'], ['long2', 'long2', 'long', 'close2', 'close2', 'hold2', 'hold', 'gun2', 'gun2', 'seal2']), parts: ['gundeck', 'telegraph', 'plates', 'bowTugs'] },
  ram: { deck: mostly(['boat', 'torpedo', 'gun'], ['ahead2', 'ahead', 'ahead', 'over2', 'over', 'grapple2', 'grapple', 'seal2', 'tug2', 'mine2']), parts: ['ram', 'telegraph', 'bowTugs', 'plates'] },
}
