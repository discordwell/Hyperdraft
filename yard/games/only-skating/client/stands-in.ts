// Whose pictures one of the gods' daemons has until he is painted himself (art/painted/lay.py): who collected for his god before. A row goes
// with its daemon's first sheet; he keeps his own name, his moves and how he stands all the while.

const BY_GOD: Readonly<Record<string, readonly string[]>> = {
  bailiff_spin: ["skinner", "hill_bomb", "butchers_bill"],
  bailiff_grind: ["weeper", "good_boy", "old_bellyful"],
  bailiff_flip: ["heel", "seen_it", "too_much"],
  bailiff_hands: ["two_for_one", "two_for_one_half", "fine_print", "told_you_so"],
};
const WHOSE: ReadonlyMap<string, string> = new Map(Object.entries(BY_GOD).flatMap(([was, all]) => all.map((k) => [k, was] as const)));
/** Who stands in for a foe, or he himself. */
export const standsIn = (foe: string): string => WHOSE.get(foe) ?? foe;
