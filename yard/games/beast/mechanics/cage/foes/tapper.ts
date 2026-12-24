// SCP-650 (2026-12-22): nobody sees it move, so after a turn without a sound it stands in the cage.

import type { Foe } from "./foe.ts";

export const tapper: Foe = {
  says: () => "End a turn without one sound, and it's standing in the cage.",
  more: [
    "It is in there before your bars are counted, with the Fright it has and no extra push, and its push counts at the door.",
    "A Loud card made a sound even if it frightened nobody. One whose noise something took away made none.",
    "A turn you play no cards in is silent too.",
  ],
  walks: (x) => {
    if (x.s.sound === undefined && x.kit.goIn(x.uid)) x.sign("walksIn", { thing: x.uid });
  },
};
