// The `if` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Runs `then` when the condition holds, else `else`, as a pushed frame so they keep rule 68 order.
// Text, for example: Draw 1 card. Paired: draw 2 cards instead. / Paired: gain 1 energy. / Paired: deal 7 damage again.

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const ifOp: OpModule<"if"> = {
  execute(op, ctx, es) {
    notImplemented("if.execute");
  },
  text(op, tc) {
    return notImplemented("if.text");
  },
};
