// The `fill` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 38: spend.fillWilds with the evaluated amount.
// Text, for example: fill 1

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const fill: OpModule<"fill"> = {
  execute(op, ctx, es) {
    notImplemented("fill.execute");
  },
  text(op, tc) {
    return notImplemented("fill.text");
  },
};
