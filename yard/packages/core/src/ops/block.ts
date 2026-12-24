// The `block` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: The player gains Block (rule 72).
// Text, for example: gain 5 Block

import type { OpModule } from "../rules.ts";
import { addBlock } from "../engine/damage.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";
import { blockWord, wordsOf } from "../text/words.ts";

export const block: OpModule<"block"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.amount, ctx);
    if (n > 0) addBlock(es, { unit: "player" }, n, ctx.source);
  },
  text(op, tc) {
    return words("gain", quantity(tc, op.amount, () => blockWord(wordsOf(tc.game))));
  },
};
