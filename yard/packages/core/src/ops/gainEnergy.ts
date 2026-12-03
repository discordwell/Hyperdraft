// The `gainEnergy` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Adds energy this turn (rule 17: unused energy is lost).
// Text, for example: gain 1 energy

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const gainEnergy: OpModule<"gainEnergy"> = {
  execute(op, ctx, es) {
    notImplemented("gainEnergy.execute");
  },
  text(op, tc) {
    return notImplemented("gainEnergy.text");
  },
};
