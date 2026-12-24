// The `flee` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 58: encounter.defeatEnemy(how: fled), then encounter.settle.
// Text, for example: flees
//
// Several enemies flee one at a time, left to right, each settled before the
// next (rule 40: victory is checked after every enemy that is defeated).

import type { OpModule } from "../rules.ts";
import { defeatEnemy, settle } from "../engine/encounter.ts";
import { lying, takeAway } from "../engine/down.ts";
import { yourDoing } from "../engine/pins.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { namedPhrase, voiceOf } from "../text/grammar.ts";

export const flee: OpModule<"flee"> = {
  execute(op, ctx, es) {
    // Those lying beaten who would get up again (engine/down.ts) go with the rest of their kind.
    const { target } = op;
    const gone = target.sel === "self" || target.sel === "chosen" ? [] : lying(es).flatMap(({ enemy: e }) => (target.sel === "allEnemies" || (target.cast === undefined ? e.enemy === target.enemy : e.cast === target.cast) ? [e.uid] : []));
    for (const uid of gone) takeAway(es, uid, "fled");
    if (gone.length > 0) settle(es);
    for (const uid of selectEnemies(es, op.target, ctx)) {
      if (es.enc.outcome !== null) return;
      if (!es.enc.enemies.some((e) => e.uid === uid)) continue;
      defeatEnemy(es, uid, "fled", yourDoing(ctx.source));
      settle(es, [uid]);
    }
  },
  text(op, tc) {
    switch (op.target.sel) {
      case "self":
        return voiceOf(tc) === "it" ? "flees" : "it flees";
      case "named":
        return `${namedPhrase(tc, op.target, "every")} flees`;
      case "allEnemies":
        return "every enemy flees";
      case "chosen":
        return "make it flee";
    }
  },
};
