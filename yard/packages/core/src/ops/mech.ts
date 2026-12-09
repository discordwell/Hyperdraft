// The `mech` operation (X4b): an enemy's word to a game's module (mechanic.ts Mechanic.enemyOp), which does it and words
// it. Delve's rime, a foe's move that freezes the course's blocks with no hit, is one.
// Execute: the module the op names does `ev` with `n`; a risk module's under the L62 comparison.
// Text: the module's words for it ("rimes 1 block").

import type { OpModule } from "../rules.ts";
import { mechEnemyOp, mechEnemyOpText } from "../mechanic.ts";

export const mech: OpModule<"mech"> = {
  execute(op, ctx, es) {
    mechEnemyOp(es, op, ctx.source.src === "enemy" ? ctx.source.enemy : null);
  },
  text(op, tc) {
    return mechEnemyOpText(tc.game, op);
  },
};
