// The words a foe is spoken of with. Its own rule says which (foe.ts `says`): The King's speaks of a "he", the Den Mother's of
// a "she", a wolf has none and is an "it". Every other line about a foe is written once for all of them and takes its words
// from here, so nobody is a he in one sentence and an it in the next (a reader, 2026-12-26: The King's hover said "it heals 5"
// beside "Each turn he takes the card that hurt most").

import { saysOf } from "./index.ts";

export type Called = { readonly he: string; readonly him: string; readonly his: string; readonly himself: string; readonly He: string; readonly His: string };

const HE: Called = { he: "he", him: "him", his: "his", himself: "himself", He: "He", His: "His" };
const SHE: Called = { he: "she", him: "her", his: "her", himself: "herself", He: "She", His: "Her" };
/** A foe of no kind in particular too, and what is no person. */
export const IT: Called = { he: "it", him: "it", his: "its", himself: "itself", He: "It", His: "Its" };

/** Each of the three. */
export const CALLED: readonly Called[] = [IT, HE, SHE];

/** The words for a kind of foe, by its id. */
export function calledOf(enemy: string): Called {
  const own = `${saysOf(enemy, false) ?? ""} ${saysOf(enemy, true) ?? ""}`;
  return /\bhe\b/i.test(own) ? HE : /\bshe\b/i.test(own) ? SHE : IT;
}
