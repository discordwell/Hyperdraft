// The `gainEnergy` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Adds energy this turn (rule 17: unused energy is lost).
// Text, for example: gain 1 energy

import type { OpModule } from "../rules.ts";
import { changeEnergy } from "../engine/energy.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";

export const gainEnergy: OpModule<"gainEnergy"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n > 0) changeEnergy(es, n);
  },
  text(op, tc) {
    return words("gain", quantity(tc, op.n, () => "energy"));
  },
};
