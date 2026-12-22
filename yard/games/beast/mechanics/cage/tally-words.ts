// The words of a thing that counts his cards (types.ts `Tally`; rules.ts `tallied` holds the rule): read by the content's
// traits, so this file imports no rule.

import type { Tally, TallyOf } from "../types.ts";

/** The trait's name, by what it counts. */
export const TALLY_NAME: Readonly<Record<TallyOf, string>> = { drawn: "Counts your draws", played: "Counts your cards", loud: "Counts your noise" };

const EACH: Readonly<Record<TallyOf, string>> = { drawn: "extra card you draw", played: "card you play", loud: "loud card you play" };
const ORDINAL = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"] as const;

/** What it does, as the thing's trait says it (`he`, `she` or `it`: who has to be in the cage to end it). */
export function tallySays(t: Tally, who: "he" | "she" | "it" = "it"): string {
  const free = t.free === 0 ? "" : ` after the ${ORDINAL[t.free] ?? `${t.free}th`} in a turn`;
  return `While ${who}'s loose, every ${EACH[t.of]}${free} gives the cage panic: 1, then 2, then 3.`;
}

/** The rule as the thing's trait, which its hover, its wiki page and the book of things say. */
export const tallyTrait = (t: Tally, who?: "he" | "she" | "it"): { readonly name: string; readonly says: string } => ({ name: TALLY_NAME[t.of], says: tallySays(t, who) });
