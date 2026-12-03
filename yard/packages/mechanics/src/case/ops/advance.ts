// The `advance` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 60: rival.advanceMeter for the acting enemy or Scene.
// Text, for example: advance 1

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const advance: OpModule<"advance"> = {
  execute(op, ctx, es) {
    notImplemented("advance.execute");
  },
  text(op, tc) {
    return notImplemented("advance.text");
  },
};
