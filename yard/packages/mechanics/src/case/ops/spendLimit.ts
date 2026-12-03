// The `spendLimit` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 24: turnState.spendDelta or encounterSpendDelta.
// Text, for example: your spend limit is 1 higher this turn

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const spendLimit: OpModule<"spendLimit"> = {
  execute(op, ctx, es) {
    notImplemented("spendLimit.execute");
  },
  text(op, tc) {
    return notImplemented("spendLimit.text");
  },
};
