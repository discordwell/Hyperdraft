// The `setDrunk` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Gin Mill: Drunk becomes n.
// Text, for example: your Drunk becomes 3

import type { OpModule } from "@yard/core";
import { setDrunkTo } from "../drunk.ts";

export const setDrunk: OpModule<"setDrunk"> = {
  execute(op, _ctx, es) {
    setDrunkTo(es, op.n);
  },
  text(op) {
    return `your Drunk becomes ${op.n}`;
  },
};
