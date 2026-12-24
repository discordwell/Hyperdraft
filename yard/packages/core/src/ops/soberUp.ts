// The `soberUp` operation (Coffee Royale). Unit: operations and text.
// Execute: every miss and dead symbol in your hand is cleared (rules 167, 168), as the turn's end would clear them.
// Text: no card in your hand misses or has dead symbols

import type { OpModule } from "../rules.ts";
import { endDrunkMarks } from "../engine/drunk.ts";

export const soberUp: OpModule<"soberUp"> = {
  execute(_op, _ctx, es) {
    endDrunkMarks(es);
  },
  text() {
    return "no card in your hand misses or has dead symbols";
  },
};
