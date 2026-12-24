// The `takeSymbols` operation (The Murder Weapon). Unit: case track.
// Execute: pauses for any number of symbols off the open steps, one at a time (tear.ts); the `torn` count reads how many. A
// card that will miss takes none, and with nothing on the open steps nothing is asked.
// Text: take any number of symbols off the open steps

import type { OpModule } from "@yard/core";
import { beginStepChoice } from "@yard/core";
import { TEAR, torable } from "../tear.ts";

export const takeSymbols: OpModule<"takeSymbols"> = {
  execute(_op, ctx, es) {
    if (ctx.misses !== true) beginStepChoice(es, { id: "case", ev: TEAR }, torable(es));
  },
  text() {
    return "take any number of symbols off the open steps";
  },
};
