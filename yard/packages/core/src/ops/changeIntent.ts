// The `changeIntent` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 56: each named enemy's shown intent becomes Hesitate; its pattern cursor is untouched. The Scene's never (rule 49).
// Text, for example: change an enemy's intent to Hesitate; change every enemy's intent to Hesitate (V17)

import type { OpModule } from "../rules.ts";
import { selectEnemies } from "../engine/interpreter.ts";

export const changeIntent: OpModule<"changeIntent"> = {
  execute(op, ctx, es) {
    for (const uid of selectEnemies(es, op.target, ctx)) {
      const enemy = es.enc.enemies.find((e) => e.uid === uid);
      const intent = enemy?.intent;
      if (intent === null || intent === undefined || intent.hesitate) continue;
      intent.hesitate = true;
      es.log.emit({ e: "intent", actor: uid, action: intent.action, hesitate: true });
    }
  },
  text(op) {
    return op.target.sel === "allEnemies" ? "change every enemy's intent to Hesitate" : "change an enemy's intent to Hesitate";
  },
};
