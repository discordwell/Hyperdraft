// What a deck can become, one plan a line: which cards and parts it wants, in hull points of a whole run. Guesses of a good player, and none of them is a rule.
// That is what the plan adds to what the card is worth by itself (VALUES below); a card that no plan names is worth OTHER more. (At -1.5 they turned nearly every card down and never built anything: 13 cards at the end, and 13 of 80 runs won.) `sailor.mjs` chooses at the stops by it.
export const PLANS = {
  swarm: { cards: { fighters: 1.2, bombers: 1.8, drones: 1.4, lead: 2, guard: 1, scramble: 1.2, aboard: 1.2, hitrun: 1.4, again: 1.6, wait: 0.8, seam: 1.2, tender: 1.2 }, parts: { deck2: 5, patrol: 4, rail: 4, catapult: 3, bunkers: 2 } },
  escorts: { cards: { corvette: 1.4, frigate: 2.2, destroyer: 2.4, tender: 1.6, burglar: 1.2, hitrun: 1.2, hauler: 0.8, again: 1.8, seam: 1.2, boat: 0.8, tug: 0.4 }, parts: { deck2: 5, escort: 4, rail: 4, catapult: 3 } },
  torpedoes: { cards: { torpedo: 1.6, slow: 2.2, spread: 1.8, mine: 0.8, hauler: 1, seam: 0.8, grapple: 0.6, jettison: 0.6 }, parts: { magazine: 5, bowTugs: 2, rack: 2 } },
  ram: { cards: { tug: 1.6, grapple: 1.8, ball: 1.6, ahead: 2, side: 2, call: 1.2, wait: 1, seal: 1, mine: 0.6, jettison: 1 }, parts: { ram: 6, telegraph: 5, bowTugs: 5, plates: 2 } },
  side: { cards: { gun: 1.6, side: 1.4, long: 2, loose: 2, close: 1.8, hold: 1.8, roll: 1.8, seal: 1, grapple: 0.8, tug: 0.6, jettison: 1 }, parts: { gundeck: 5, telegraph: 4, plates: 3, bowTugs: 2 } },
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
/** What one more of a card was worth to her in a match (the parts are in IN below), in sections of hull: `node grid/shadow/count.mjs values`. Measured and not guessed:
 *  some 3100 matches against all twenty-one captains on 23 December, decks and parts by lot, all weighed at once, 0.1 to 0.3 either way. What got another job that day (Ram, Gun Deck, Launch Rail, Repair Ship, Slow, Spread, Hold Fire, Close) is weighed by the last 658 alone. */
export const VALUES = {
  scuttle: 0.4, scuttle2: 0.6, // guesses, until they are counted
  destroyer2: 1.1, slow2: 1, bombers2: 0.5, seal2: 0.9, again2: 0.9, slow: 0.8, destroyer: 0.8, corvette2: 0.8, frigate2: 0.7, frigate: 0.6,
  lead2: 0.6, lead: 0.6, again: 0.5, drones2: 0.5, corvette: 0.5, fighters2: 0.5, tender2: 0.4, bombers: 0.4, long2: 0.3, seal: 0.3, ahead: 0.3,
  aboard2: 0.3, drones: 0.3, over2: 0.3, ahead2: 0.2, grapple2: 0.2, hold: 0.2, gun2: 0.2, fighters: 0.2, aboard: 0.1,
  tender: 0.1, mine2: 0.1, rerun: 0.1, scramble: 0.1, boat2: 0, over: 0,
  scramble2: 0, long: 0, torpedo: 0, grapple: 0, gun: 0, tug2: -0.1, hold2: -0.2, mine: -0.2,
  close: -0.2, boat: -0.2, rerun2: -0.3, close2: -0.3, tug: -0.3,
  // guesses, until the players hand has counted what got another job on 23 December
  torpedo2: 0.5, guard: 0.5, guard2: 0.7,
  spread: 0.8, spread2: 0.9,
  roll: 0.3, roll2: 0.5, jettison: 0.5 /* two of them, 48 matches an act: 1.6, -0.1 and 1.8 */, jettison2: 0.6 /* 1.8, 0.2 and 0.8 */, seam: 0.3, seam2: 0.5,
  loose: 0.3, loose2: 0.5, burglar: 0.4, burglar2: 0.6, hauler: 0.3 /* two of them, 48 matches an act: 0.1, 0.7 and 0.4 */, hauler2: 0.6 /* 1.2, 1.7 and 0.0 */, hitrun: 0.4, hitrun2: 0.6, call: 0.3, call2: 0.5,
  ball: 0.3 /* two of them, 48 matches an act, and the second never finds the bow free: 0.8, 0.2 and 0.6 */, ball2: 0.5 /* 0.8, 0.9 and 1.6 */,
  side: 0.8 /* 3.0, 1.3 and 2.0 */, side2: 0.9 /* 2.3, 1.7 and 2.3 */,
  wait: 0.5 /* two of them, 48 matches an act and 144 in act 3: 0.7, 2.8 and 0.4 */, wait2: 0.5 /* 1.1, 2.5 and -0.5 */,
}
/** What a part is for: the plans whose cards it works with. One that is not here is worth the same in every deck. */
export const FOR = { deck2: ['swarm', 'escorts'], bunkers: ['swarm', 'escorts'], catapult: ['side'], patrol: ['swarm'], escort: ['swarm', 'escorts'], magazine: ['torpedoes'], rack: ['torpedoes'], gundeck: ['side'], plates: ['side'], telegraph: ['side', 'ram'], ram: ['ram'], bowTugs: ['ram'] }
/** What each part saved her in a match, by `count.mjs wear` against the same deck without any part: [cards for it in the deck, hull], the fewest cards first. 52 to 104 matches a deck on 23 December 2026 (COUNTS.md), pooled where the decks hold about as many, and drawn toward the mean of all by how far off each may be (0.2 to 0.7). One number: the same in every deck.
 *  The first number of Repair Crew, Deck Guard, Long Tanks, Patrol, Throttle, Launch Rail, Mine Rack and Bow Thrusters is of the night of 23 December: decks as real runs had them in act 1 and early in act 2 (15 to 21 cards), with the part and without, 96 to 120 matches each, 0.4 either way. The lead put them in (letter 44): decks of acts 2 and 3 alone had said 0 or less, and one part was bought in 54 foundries. */
export const IN = {
  watch: [[0, 0.8]], spotter: [[0, 0.8]] /* guesses, until they are counted */, arm: [[0, 1.4]] /* a guess: only a ship that has set out with one arm is ever offered it */, slept: [[0, 0.8]] /* the same, for one that begins with bays asleep */, bulkheads: [[0, 1.4]], crew: [[0, 0.85]], rail: [[0, 0.6]], magazine: [[5, 0.9], [14, 1.3]], deck2: [[6, -0.1], [14, 0.7]], bunkers: [[9, 0.7], [14, 0.3]], escort: [[6, 0.7], [14, -0.2]], patrol: [[4, 0.85], [12, 0]],
  telegraph: [[4, 0], [15, 0.8]], gundeck: [[5, 0.2], [16, 0.6]], plates: [[6, 0.1], [16, 0.6]], catapult: [[4, 0.6], [16, 0.7]], rack: [[4, 0.5], [14, 0.4]], ram: [[2, 0.1], [12, 0.4]], bowTugs: [[1, 0.5], [12, 0.5]],
}
/** How many cards of these plans lie in the deck. */
export const kin = (plans, deck) => deck.filter((c) => plans.some((p) => of(p, c.replace(/2$/, '')) !== undefined)).length
/** What a part is worth in this deck: between those that were counted by how many cards for it the deck holds, and never past the first or the last. (The lead, 2026-12-23: "the sailor chooses a part by what the deck holds and not by one list".) */
export function partIn(id, deck) {
  const l = IN[id]; if (!l) return 0
  const n = FOR[id] ? kin(FOR[id], deck) : 0, i = l.findIndex(([at]) => n <= at); if (i <= 0) return (i ? l.at(-1) : l[0])[1]
  const [[few, less], [many, more]] = l.slice(i - 1, i + 1); return less + ((more - less) * (n - few)) / (many - few)
}
/** What a card gains for every other card of its plan in the deck, beside what it is worth alone: `count.mjs values lean=1` tells both. */
export const WITH = {}
/** What the cards of a deck are worth to her in a match, all of them together; so one more is worth what the deck is worth with it and not without it. */
export const deckIs = (deck) => deck.reduce((n, id) => n + (VALUES[id] ?? VALUES[id.replace(/2$/, '')] ?? 0), 0) + Object.entries(WITH).reduce((v, [plan, each]) => { const n = kin([plan], deck); return v + (each * n * (n - 1)) / 2 }, 0)
/** A deck of each plan as it would be when all of it had come together by the end of act 2: twenty-two cards, half of them refitted, and four parts. What the plan itself is worth, whatever a run offers: `count.mjs wear '[{"plan":"side"},{"plan":"ram"}]'`. */
const mostly = (without, more) => { const l = ['fighters', 'fighters', 'corvette', 'corvette', 'tug', 'boat', 'torpedo', 'torpedo', 'torpedo', 'gun', 'gun', 'gun']; for (const id of without) l.splice(l.indexOf(id), 1); return [...l, ...more] }
export const FINISHED = {
  escorts: { deck: mostly(['tug', 'boat', 'torpedo'], ['frigate2', 'frigate2', 'frigate', 'destroyer2', 'destroyer', 'corvette2', 'corvette2', 'tender2', 'again', 'seam2']), parts: ['deck2', 'escort', 'rail', 'catapult'] },
  swarm: { deck: mostly(['tug', 'boat', 'torpedo'], ['bombers2', 'bombers2', 'bombers', 'drones2', 'drones', 'lead2', 'lead', 'fighters2', 'again', 'aboard2']), parts: ['deck2', 'patrol', 'rail', 'catapult'] },
  torpedoes: { deck: mostly(['tug', 'boat', 'gun'], ['slow2', 'slow2', 'slow', 'spread2', 'spread', 'torpedo2', 'torpedo2', 'torpedo2', 'jettison2', 'mine2']), parts: ['magazine', 'bowTugs', 'rack', 'telegraph'] },
  side: { deck: mostly(['tug', 'boat', 'torpedo'], ['loose2', 'roll2', 'roll2', 'close2', 'close2', 'roll2', 'hold', 'gun2', 'gun2', 'seal2']), parts: ['gundeck', 'telegraph', 'plates', 'bowTugs'] },
  ram: { deck: mostly(['boat', 'torpedo', 'gun'], ['ahead2', 'ahead', 'ahead', 'side2', 'side', 'grapple2', 'grapple', 'seal2', 'tug2', 'mine2']), parts: ['ram', 'telegraph', 'bowTugs', 'plates'] },
}
