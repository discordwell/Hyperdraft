// The `setDrunk` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Gin Mill: Drunk becomes n.
// Text, for example: your Drunk becomes 3

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const setDrunk: OpModule<"setDrunk"> = {
  execute(op, ctx, es) {
    notImplemented("setDrunk.execute");
  },
  text(op, tc) {
    return notImplemented("setDrunk.text");
  },
};
