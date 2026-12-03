// The `scry` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: scry.beginScry with the evaluated amount (Pocket Loupe's bonus is added inside beginScry).
// Text, for example: scry 3

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const scry: OpModule<"scry"> = {
  execute(op, ctx, es) {
    notImplemented("scry.execute");
  },
  text(op, tc) {
    return notImplemented("scry.text");
  },
};
