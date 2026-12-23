// What a deck can become, one plan a line: which cards and parts it wants, in hull points of a whole run. Guesses of a good player, and none of them is a rule.
// That is what the plan adds to what the card is worth by itself (VALUES below); a card that no plan names is worth OTHER more. (At -1.5 they turned nearly every card down and never built anything: 13 cards at the end, and 13 of 80 runs won.) `sailor.mjs` chooses at the stops by it.
export const PLANS = {
  swarm: { cards: { fighters: 1.2, bombers: 1.6, drones: 1.4, lead: 2, guard: 1.2, scramble: 1, aboard: 1, again: 1.6, tender: 1 }, parts: { deck2: 5, bunkers: 4, catapult: 4 } },
  escorts: { cards: { corvette: 1.2, frigate: 2.2, destroyer: 2.4, tender: 1.8, again: 1.8, grapple: 0.8, decoy: 1, boat: 0.8, tug: 0.6 }, parts: { deck2: 5, crew: 3 } },
  torpedoes: { cards: { torpedo: 1.2, slow: 1.6, spread: 1.8, rerun: 1.8, mine: 1, layer: 1, grapple: 1, tug: 0.8, frigate: 0.8 }, parts: { magazine: 5, catapult: 3 } },
  ram: { cards: { tug: 1.4, grapple: 1.8, ahead: 1.8, over: 1.8, frigate: 1.2, layer: 0.8, mine: 0.6 }, parts: { ram: 5, bowTugs: 5, telegraph: 5 } },
  side: { cards: { gun: 1.2, long: 1.8, close: 1.2, grapple: 1, tug: 1, corvette: 0.5 }, parts: { telegraph: 4, bowTugs: 3 } },
}
export const OTHER = 0
const of = (plan, id) => PLANS[plan].cards[id]
/** The plan this deck is furthest on the way to. */
export const suits = (deck) => Object.keys(PLANS).map((p) => ({ p, v: deck.reduce((n, id) => n + (of(p, id) ?? 0), 0) })).sort((a, b) => b.v - a.v)[0].p
/** What one more card is worth to a plan; what a part is. */
export const cardFor = (plan, id) => of(plan, id) ?? OTHER
export const partFor = (plan, id) => PLANS[plan].parts[id] ?? null
/** What one more of a card, or a part, was worth to her in a match, in sections of hull: `node grid/shadow/count.mjs values`. Measured and not guessed:
 *  some 3100 matches against all twenty-one captains on 23 December, decks and parts by lot, all weighed at once, 0.1 to 0.3 either way. What got another job that day (Ram, Gun Deck, Launch Rail, Repair Ship, Slow, Spread, Hold Fire, Close) is weighed by the last 658 alone. */
export const VALUES = {
  destroyer2: 1.1, slow2: 1, rail: 0.9, deck2: 0.9, bombers2: 0.9, seal2: 0.9, again2: 0.9, slow: 0.8, destroyer: 0.8, corvette2: 0.8, frigate2: 0.7, frigate: 0.6,
  lead2: 0.6, lead: 0.6, again: 0.5, drones2: 0.5, corvette: 0.5, fighters2: 0.5, tender2: 0.4, bombers: 0.4, long2: 0.3, seal: 0.3, ahead: 0.3, patrol: 0.3,
  aboard2: 0.3, drones: 0.3, over2: 0.3, ahead2: 0.2, catapult: 0.2, grapple2: 0.2, magazine: 0.2, hold: 0.2, gun2: 0.2, fighters: 0.2, aboard: 0.1, crew: 0.1,
  tender: 0.1, bunkers: 0.1, escort: 0.1, mine2: 0.1, ram: 0.1, rerun: 0.1, scramble: 0.1, guard2: 0.1, boat2: 0, plates: 0, over: 0, torpedo2: 0,
  scramble2: 0, long: 0, rack: 0, torpedo: 0, grapple: 0, gun: 0, tug2: -0.1, guard: -0.1, decoy: -0.1, decoy2: -0.1, hold2: -0.2, mine: -0.2,
  close: -0.2, boat: -0.2, gundeck: -0.3, rerun2: -0.3, close2: -0.3, spread2: -0.3, layer: -0.3, tug: -0.3, layer2: -0.5, spread: -1,
}
