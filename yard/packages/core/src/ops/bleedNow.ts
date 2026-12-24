// The `bleedNow` operation (Twist the Knife). Unit: operations and text.
// Execute: what ticks on the target at its turn's start ticks now, and once more then (rule 77).
// Text: it bleeds at once

import type { OpModule } from "../rules.ts";
import { bleed } from "../engine/statuses.ts";
import { selectUnits } from "../engine/interpreter.ts";

export const bleedNow: OpModule<"bleedNow"> = {
  execute(op, ctx, es) {
    for (const unit of selectUnits(es, op.target, ctx)) bleed(es, unit);
  },
  text() {
    return "the target bleeds at once";
  },
};
