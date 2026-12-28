// Old shells: she builds a wall out of them, and it is hers to push over. The pile is what stands in front of her (mechanics/moult.ts `goesOn`).

import type { DealFile } from "../../../packages/core/src/index.ts";
import { KINDS } from "../mechanics/shells.ts";

export const DOR: DealFile = {
  name: "The Dor's Shell",
  face: `You walk into each fight Soft. The shells you shed pile up in front of you and take the hits. The one you wear holds ${KINDS.dor.holds}.`,
  sets: {},
  leaves: [
    // They do what every moult does here, or wait for a shell that lies behind her.
    "stand", "inside", "broom", "kettle",
    // The whole pile for one bite, or for what fits on her.
    "worry", "climb",
  ],
};
