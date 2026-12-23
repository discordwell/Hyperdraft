// What a deck can become, one plan a line: which cards and parts it wants, in hull points of a whole run. Guesses of a good player, and none of them is a rule.
// A card that no plan names is worth OTHER; one that a second plan names is worth what stands there. `sailor.mjs` chooses at the stops by it.
export const PLANS = {
  swarm: { cards: { fighters: 1.2, bombers: 1.6, drones: 1.4, lead: 2, guard: 1.2, scramble: 1, aboard: 1, again: 1.6, tender: 1 }, parts: { second: 5, bunkers: 4, catapult: 4 } },
  escorts: { cards: { corvette: 1.2, frigate: 2.2, destroyer: 2.4, tender: 1.8, again: 1.8, grapple: 0.8, decoy: 1, boarding: 0.8, tug: 0.6 }, parts: { second: 5, repair: 3 } },
  torpedoes: { cards: { torpedo: 1.2, slow: 1.6, spread: 1.8, runs: 1.8, mine: 1, minelayer: 1, grapple: 1, tug: 0.8, frigate: 0.8 }, parts: { magazine: 5, catapult: 3 } },
  ram: { cards: { tug: 1.4, grapple: 1.8, ahead: 1.8, over: 1.8, frigate: 1.2, minelayer: 0.8, mine: 0.6 }, parts: { ram: 5, bowTugs: 5, telegraph: 5 } },
  side: { cards: { gun: 1.2, long: 1.8, close: 1.2, grapple: 1, tug: 1, corvette: 0.5 }, parts: { telegraph: 4, bowTugs: 3 } },
}
export const OTHER = -0.3
/** The names the rules give their cards, where they differ from the ones above: filled in once the cards stand. */
export const CALLED = {}
const of = (plan, id) => PLANS[plan].cards[CALLED[id] ?? id]
/** The plan this deck is furthest on the way to. */
export const suits = (deck) => Object.keys(PLANS).map((p) => ({ p, v: deck.reduce((n, id) => n + (of(p, id) ?? 0), 0) })).sort((a, b) => b.v - a.v)[0].p
/** What one more card is worth to a plan; what a part is. */
export const cardFor = (plan, id) => of(plan, id) ?? OTHER
export const partFor = (plan, id) => PLANS[plan].parts[CALLED[id] ?? id] ?? null
