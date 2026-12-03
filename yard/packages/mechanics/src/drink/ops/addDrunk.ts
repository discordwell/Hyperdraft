// The `addDrunk` operation (bible part 1 section 8). Unit: drink, scry and pairs (U4).
// Execute: Rule 143: enemy intents add Drunk, never above the cap; a negative n
// in a relic's passive drops it, never below 0 (Breath Mints, 2026-12-03).
// Text, for example: an intent's "adds 1 Drunk"; a passive's "your Drunk drops by 1"

import type { OpModule } from "@yard/core";
import { voiceOf } from "@yard/core";
import { addDrunk as addDrunkTo } from "../drunk.ts";

export const addDrunk: OpModule<"addDrunk"> = {
  execute(op, _ctx, es) {
    addDrunkTo(es, op.n);
  },
  text(op, tc) {
    if (voiceOf(tc) === "you") return op.n < 0 ? `your Drunk drops by ${-op.n}` : `your Drunk rises by ${op.n}`;
    return `adds ${op.n} Drunk`;
  },
};
