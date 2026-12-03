// The `gainGrit` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: The player gains Grit (statuses.applyStatus on the player).
// Text, for example: gain 2 Grit; gain Grit equal to your Drunk

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const gainGrit: OpModule<"gainGrit"> = {
  execute(op, ctx, es) {
    notImplemented("gainGrit.execute");
  },
  text(op, tc) {
    return notImplemented("gainGrit.text");
  },
};
