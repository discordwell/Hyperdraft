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
    // Grit equal to your Grit (Dutch Courage, 2026-12-06): "double your Grit", which is what it does.
    const n = op.n;
    if (typeof n !== "number" && n.base === 0 && n.per === 1 && n.of.count === "statusStacks" && n.of.status === "grit" && n.of.target.sel === "player") return "double your Grit";
    return words("gain", quantity(tc, op.n, () => "Grit"));
  },
};
