// The `fill` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 38: spend.fillWilds with the evaluated amount.
// Text, for example: fill 1

import type { OpModule } from "@yard/core";
import { evalAmount } from "@yard/core";
import { fillWilds } from "../spend.ts";

export const fill: OpModule<"fill"> = {
  execute(op, ctx, es) {
    fillWilds(es, evalAmount(es, op.n, ctx));
  },
  text(op, tc) {
    if (typeof op.n === "number") return `fill ${op.n}`;
    if (tc.combat !== null) return `fill ${evalAmount(tc.combat.es, op.n, tc.combat.ctx)}`;
    // No card scales a Fill yet; the core has no shared amount phrase to borrow.
    return `fill ${op.n.base} plus ${op.n.per} for each ${op.n.of.count}`;
  },
};
