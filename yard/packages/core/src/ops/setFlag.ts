// The `setFlag` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 103: run.flags gets the flag once (run/flags.ts setFlag).
// Text, for example: set letter_burned

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const setFlag: OpModule<"setFlag"> = {
  execute(op, ctx, es) {
    notImplemented("setFlag.execute");
  },
  text(op, tc) {
    return notImplemented("setFlag.text");
  },
};
