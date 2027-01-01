// Who each god sends for a debt, and what he does in its coin (synthesis 2.8), in one place: his trait says it in the fight
// (content/gods.ts), and the offer before she takes his god's blessing (price.ts), since it is part of what the blessing
// costs. In a sentence about all four they are daemons; of one god they go by their name.

import type { Kind } from "../types.ts";

/** One who comes for a debt: his name, that of more than one, and how he is spoken of. */
export type Daemon = { readonly one: string; readonly many: string; readonly he: "he" | "she"; readonly his: "his" | "her" };
/** The owner, 31 December 2026, of the collector in a long coat who came before them: "it should look like one of the daemons of their god". */
export const DAEMON: Readonly<Record<Kind, Daemon>> = {
  spin: { one: "Skinner", many: "Skinners", he: "he", his: "his" },
  grind: { one: "Weeper", many: "Weepers", he: "he", his: "his" },
  flip: { one: "Heel", many: "Heels", he: "she", his: "her" },
  hands: { one: "Two-for-One", many: "Two-for-Ones", he: "he", his: "his" },
};

export const MANNER: Readonly<Record<Kind, string>> = {
  spin: "He hits half again as hard as the other gods' daemons.",
  grind: "Before he hits, half your Block rots away.",
  flip: "If her hit gets through, your flips save nothing this turn.",
  hands: "If his hit gets through, you lose 1 Grip.",
};
