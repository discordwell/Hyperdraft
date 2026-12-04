// The `call` operation (encounter v2, 2026-12-04). Unit: operations and text (U2).
// Execute: Rules 138, 176: the first wave still to come, in the case's order, comes in now (engine/waves.ts); nothing when none is left.
// Text: the next wave comes in

import type { OpModule } from "../rules.ts";
import { callWave } from "../engine/waves.ts";

export const call: OpModule<"call"> = {
  execute(_op, _ctx, es) {
    callWave(es);
  },
  text() {
    return "the next wave comes in";
  },
};
