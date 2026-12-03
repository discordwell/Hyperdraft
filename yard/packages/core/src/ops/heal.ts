// The `heal` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Heal the player, capped at max HP (rule 98).
// Text, for example: heal 5 HP

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const heal: OpModule<"heal"> = {
  execute(op, ctx, es) {
    notImplemented("heal.execute");
  },
  text(op, tc) {
    return notImplemented("heal.text");
  },
};
