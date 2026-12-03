// The `addDrunk` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Rule 143: enemy intents add Drunk, never above the cap.
// Text, for example: adds 1 Drunk

import type { OpModule } from "@yard/core";
import { addDrunk as addDrunkTo } from "../drunk.ts";

export const addDrunk: OpModule<"addDrunk"> = {
  execute(op, _ctx, es) {
    addDrunkTo(es, op.n);
  },
  text(op) {
    return `adds ${op.n} Drunk`;
  },
};
