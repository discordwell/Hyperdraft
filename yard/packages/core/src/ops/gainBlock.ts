// The `gainBlock` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy gains Block: itself, everybody on its side, the enemy on its left, or every enemy of a type (`named`).
// Text, for example: gains 10 Block; everybody with it gains 5 Block; the enemy on its left gains 12 Block; Mayor Hale gains 12 Block

import type { OpModule } from "../rules.ts";
import { addBlock } from "../engine/damage.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { namedPhrase, words } from "../text/grammar.ts";
import { blockWord, wordsOf } from "../text/words.ts";

export const gainBlock: OpModule<"gainBlock"> = {
  execute(op, ctx, es) {
    if (op.amount <= 0) return;
    for (const uid of selectEnemies(es, op.target, ctx)) addBlock(es, { unit: "enemy", uid }, op.amount);
  },
  text(op, tc) {
    const who = op.target.sel === "self" ? "gains" : op.target.sel === "allEnemies" ? "all enemies gain" : op.target.sel === "leftOfSelf" ? "the enemy on its left gains" : `${namedPhrase(tc, op.target, "each")} gains`;
    return words(who, `${op.amount} ${blockWord(wordsOf(tc.game))}`);
  },
};
