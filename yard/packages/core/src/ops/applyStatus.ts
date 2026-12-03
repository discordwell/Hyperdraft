// The `applyStatus` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: statuses.applyStatus per target, one frame per target so rule 79 triggers run between them.
// Text, for example: apply 2 Shaken; apply 2 Shaken and 2 Exposed to all enemies (two ops, one sentence)

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const applyStatus: OpModule<"applyStatus"> = {
  execute(op, ctx, es) {
    notImplemented("applyStatus.execute");
  },
  text(op, tc) {
    return notImplemented("applyStatus.text");
  },
};
