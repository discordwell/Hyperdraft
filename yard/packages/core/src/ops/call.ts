// The `call` operation (encounter v2, 2026-12-04). Unit: operations and text (U2).
// Execute: Rules 138, 176: the first wave still to come, in the case's order, comes in now (engine/waves.ts); nothing when none is left.
//   With `upTo`, one after another until that many enemies stand.
// Text: the next wave comes in / the next one waiting comes in, until there are 3 of them

import type { OpModule } from "../rules.ts";
import { callUpTo, callWave } from "../engine/waves.ts";

export const call: OpModule<"call"> = {
  execute(op, _ctx, es) {
    if (op.upTo === undefined) callWave(es);
    else callUpTo(es, op.upTo);
  },
  text(op) {
    return op.upTo === undefined ? "the next wave comes in" : `the next one waiting comes in, until there are ${op.upTo} of them`;
  },
};
