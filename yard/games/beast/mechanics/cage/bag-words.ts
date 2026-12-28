// The words of the Doorman's look into the bag (types.ts `ThingData.bag`; bag.ts holds the rule): read by the content's
// traits, so this file imports no rule.

/**
 * The cards the Doorman lets in free: the rule's one number, which his data, his sentence, the pages and the wiki read. His
 * hits are 3 lower than they were, so a deck of 28, the median the strongest player brings on Hard (60 boards, 26 to 33),
 * meets the hits it met before.
 */
export const FREE_CARDS = 25;

/** The deck as he counts it: its cards, the ones he lets in free, and what the rest put on every hit of his. */
export type Bag = { readonly cards: number; readonly free: number; readonly over: number };

/** Where the deck stands with him. */
export const bagTitle = (b: Bag): string => (b.over === 0 ? `Your deck: ${b.cards} of ${b.free} free` : `Your deck: ${b.cards} cards, ${b.free} free`);

/** The rule in a sentence, with where the deck stands: every bag figure's hover, and the text game's map. */
export function bagTip(b: Bag): { readonly title: string; readonly line: string } {
  const now = b.over === 0 ? `Each one over makes every hit of his 1 harder.` : `You are ${b.over} over, so every hit of his is ${b.over} harder.`;
  return { title: bagTitle(b), line: `The Doorman, your last fight, lets ${b.free} cards in free. ${now}` };
}

const TENS: Readonly<Record<number, string>> = { 25: "Twenty-five", 30: "Thirty", 35: "Thirty-five", 40: "Forty" };

/** The rule as his trait, in his own voice, which his hover and his wiki page say (the coordinator's wording, 2026-12-22). */
export const bagTrait = (free: number): { readonly name: string; readonly says: string } => ({
  name: "Bag Check",
  says: `"${TENS[free] ?? free} cards, with my compliments. For each one over, every hit of mine lands 1 harder."`,
});

/** The rule as the rules page says it, which leaves the last act's boss unnamed, as the wiki does. */
export const bagRule = (free: number): string =>
  `The last boss checks your bag: it counts the cards in your deck each time it comes in, and ${free} are free. For each card over that, each of its hits lands 1 harder until it is shut in. No card takes that off it.`;
