// The `gainBlock` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy gains Block, itself or the enemy on its left.
// Text, for example: gains 10 Block

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const gainBlock: OpModule<"gainBlock"> = {
  execute(op, ctx, es) {
    notImplemented("gainBlock.execute");
  },
  text(op, tc) {
    return notImplemented("gainBlock.text");
  },
};
