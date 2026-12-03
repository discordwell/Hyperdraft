// The `block` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: The player gains Block (rule 72).
// Text, for example: gain 5 Block

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const block: OpModule<"block"> = {
  execute(op, ctx, es) {
    notImplemented("block.execute");
  },
  text(op, tc) {
    return notImplemented("block.text");
  },
};
