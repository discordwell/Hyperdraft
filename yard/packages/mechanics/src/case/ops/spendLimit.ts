// The `spendLimit` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rule 24: turnState.spendDelta or encounterSpendDelta.
// Text, for example: your spend limit is 1 higher this turn

import type { OpModule } from "@yard/core";
import { encounterWord, wordsOf } from "@yard/core";

export const spendLimit: OpModule<"spendLimit"> = {
  execute(op, _ctx, es) {
    if (op.lasts === "turn") es.enc.turnState.spendDelta += op.delta;
    else es.enc.encounterSpendDelta += op.delta;
    es.log.emit({ e: "spendLimit", delta: op.delta, lasts: op.lasts });
  },
  text(op, tc) {
    const way = op.delta >= 0 ? "higher" : "lower";
    return `your spend limit is ${Math.abs(op.delta)} ${way} this ${op.lasts === "turn" ? "turn" : encounterWord(wordsOf(tc.game))}`;
  },
};
