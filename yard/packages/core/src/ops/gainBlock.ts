// The `gainBlock` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy gains Block, itself or the enemy on its left.
// Text, for example: gains 10 Block

import type { OpModule } from "../rules.ts";
import { addBlock } from "../engine/damage.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { words } from "../text/grammar.ts";
import { blockWord, wordsOf } from "../text/words.ts";

export const gainBlock: OpModule<"gainBlock"> = {
  execute(op, ctx, es) {
    if (op.amount <= 0) return;
    for (const uid of selectEnemies(es, op.target, ctx)) addBlock(es, { unit: "enemy", uid }, op.amount);
  },
  text(op, tc) {
    return words(op.target.sel === "self" ? "gains" : "the enemy on its left gains", `${op.amount} ${blockWord(wordsOf(tc.game))}`);
  },
};
