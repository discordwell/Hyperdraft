// The words of the Doorman's look into the bag (types.ts `ThingData.bag`; bag.ts holds the rule): read by the content's
// traits, so this file imports no rule.

const TENS: Readonly<Record<number, string>> = { 25: "Twenty-five", 30: "Thirty", 35: "Thirty-five", 40: "Forty" };

/** The rule as his trait, in his own voice, which his hover and his wiki page say. */
export const bagTrait = (free: number): { readonly name: string; readonly says: string } => ({
  name: "Bag Check",
  says: `"${TENS[free] ?? free} cards, with my compliments. For each one over, every hit of mine lands 1 harder."`,
});
