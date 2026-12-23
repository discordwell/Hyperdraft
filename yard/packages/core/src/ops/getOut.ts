// The `getOut` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: the fight is over and its case is closed, for nothing, or with `paid` for what it pays (run/rewards.ts closeCase).
// Text: the fight ends and pays nothing; the fight ends, and you are paid

import type { OpModule } from "../rules.ts";
import { progressSteps } from "../query.ts";

export const getOut: OpModule<"getOut"> = {
  execute(op, _ctx, es) {
    if (op.paid !== true) es.enc.unpaid = true;
    // Walked out of with its pay, it was not fought through (engine/waves.ts wayOf): what was open is over, not done.
    else for (const s of progressSteps(es.enc.progress)) if (!s.filled) s.filled = s.over = true;
    es.enc.outcome = "victory";
  },
  text(op) {
    return op.paid === true ? "the fight ends, and you are paid" : "the fight ends and pays nothing";
  },
};
