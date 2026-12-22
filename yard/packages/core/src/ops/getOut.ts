// The `getOut` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: the fight is over, and its case is closed and pays nothing (run/rewards.ts closeCase).
// Text: the fight ends and pays nothing

import type { OpModule } from "../rules.ts";

export const getOut: OpModule<"getOut"> = {
  execute(_op, _ctx, es) {
    es.enc.unpaid = true;
    es.enc.outcome = "victory";
  },
  text() {
    return "the fight ends and pays nothing";
  },
};
