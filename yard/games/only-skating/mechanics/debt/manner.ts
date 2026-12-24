// What each god's Bailiff does in its coin (synthesis 2.8), in one place: his trait says it in the fight (content/gods.ts),
// and the offer before she takes his god's blessing (price.ts), since it is part of what the blessing costs.

import type { Kind } from "../types.ts";

export const MANNER: Readonly<Record<Kind, string>> = {
  spin: "His hook lands half again as hard.",
  grind: "Before his hook lands, half your Block rots away.",
  flip: "If his hook gets through, your flips save nothing this turn.",
  hands: "If his hook gets through, you lose 1 Grip.",
};
