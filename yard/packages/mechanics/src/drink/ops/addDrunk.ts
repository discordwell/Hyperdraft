// The `addDrunk` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Rule 143: enemy intents add Drunk, never above the cap.
// Text, for example: adds 1 Drunk

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const addDrunk: OpModule<"addDrunk"> = {
  execute(op, ctx, es) {
    notImplemented("addDrunk.execute");
  },
  text(op, tc) {
    return notImplemented("addDrunk.text");
  },
};
