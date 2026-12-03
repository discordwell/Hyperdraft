// The `gainGrit` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: The player gains Grit (statuses.applyStatus on the player).
// Text, for example: gain 2 Grit; gain Grit equal to your Drunk
//
// Grit of 0 (Dutch Courage at Drunk 0) applies nothing, so nothing that
// watches for a status (rule 79) fires.

import type { OpModule } from "../rules.ts";
import { applyStatus } from "../engine/statuses.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";

export const gainGrit: OpModule<"gainGrit"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n > 0) applyStatus(es, { unit: "player" }, "grit", n, ctx);
  },
  text(op, tc) {
    return words("gain", quantity(tc, op.n, () => "Grit"));
  },
};
