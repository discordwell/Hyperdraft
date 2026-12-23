// The Thing in the Wall (2026-12-22): it wants a cell and some peace, so a turn without a sound brings it in by itself.

import type { Foe } from "./foe.ts";

export const tapper: Foe = {
  says: () => "End a turn without one sound, and it walks into the cage by itself.",
  more: [
    "It walks in before your bars are counted, with the Fright it has and no extra push, and its push counts at the door.",
    "A Loud card made a sound even if it frightened nobody. One whose noise something took away made none.",
    "A turn you play no cards in is silent too.",
  ],
  walks: (x) => {
    if (x.s.sound === undefined && x.kit.goIn(x.uid)) x.sign("walksIn", { thing: x.uid });
  },
};
