// The `changeIntent` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 56: the chosen enemy's shown intent becomes Hesitate; its pattern cursor is untouched.
// Text, for example: change an enemy's intent to Hesitate

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const changeIntent: OpModule<"changeIntent"> = {
  execute(op, ctx, es) {
    notImplemented("changeIntent.execute");
  },
  text(op, tc) {
    return notImplemented("changeIntent.text");
  },
};
