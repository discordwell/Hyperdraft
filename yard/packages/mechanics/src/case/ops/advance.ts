// The `advance` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 60: rival.advanceMeter for the acting enemy.
// Text, for example: advance 1

import type { OpModule } from "@yard/core";
import { advanceMeter, advancingActor } from "../rival.ts";

export const advance: OpModule<"advance"> = {
  execute(op, ctx, es) {
    const enemy = advancingActor(es, ctx);
    if (enemy !== null) advanceMeter(es, enemy, op.n);
  },
  text(op) {
    return `advance ${op.n}`;
  },
};
