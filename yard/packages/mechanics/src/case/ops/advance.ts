// The `advance` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 60: rival.advanceMeter for the acting enemy or Scene.
// Text, for example: advance 1

import type { OpModule } from "@yard/core";
import { advanceMeter, advancingActor } from "../rival.ts";

export const advance: OpModule<"advance"> = {
  execute(op, ctx, es) {
    const actor = advancingActor(es, ctx);
    if (actor !== null) advanceMeter(es, actor, op.n);
  },
  text(op) {
    return `advance ${op.n}`;
  },
};
