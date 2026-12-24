// The Den Mother (2026-12-22): her snap (content `snaps`) goes past any wall, so only Guard laid before the hit meets it.

import type { Foe } from "./foe.ts";

export const dam: Foe = {
  says: () => "She snaps back for 4 at every hit, past any wall. Only Guard meets it.",
  brief: () => "She snaps back for 4 at every hit, past any wall; only Guard meets it.",
  more: [
    "Every hit of a card you lay draws one. A hit that fells her or stops her still draws none.",
    "What stands on the blocks and what activates from your hand draw none, and nor do Cracks. Her Rise does not add to a snap.",
  ],
  snapsPast: true,
};
