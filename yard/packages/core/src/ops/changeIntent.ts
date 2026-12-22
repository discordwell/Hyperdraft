// The `changeIntent` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 56: each named enemy's shown intent becomes Hesitate; its pattern cursor is untouched. The Scene's never (rule 49).
// Text, for example: change an enemy's intent to Hesitate; change every enemy's intent to Hesitate (V17)

import type { EnemyUid } from "../ids.ts";
import type { EncSim, OpModule } from "../rules.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { namedPhrase } from "../text/grammar.ts";

/**
 * Rule 56: the enemy's shown intent becomes Hesitate, its pattern cursor untouched: it loses its next move. A verb a
 * module calls too (X4b; delve's night thing shying from a light). False when it had no intent or hesitates already.
 */
export function hesitate(es: EncSim, uid: EnemyUid): boolean {
  const intent = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (intent === null || intent === undefined || intent.hesitate) return false;
  intent.hesitate = true;
  es.log.emit({ e: "intent", actor: uid, action: intent.action, hesitate: true });
  return true;
}

export const changeIntent: OpModule<"changeIntent"> = {
  execute(op, ctx, es) {
    for (const uid of selectEnemies(es, op.target, ctx)) hesitate(es, uid);
  },
  text(op, tc) {
    const whose = op.target.sel === "allEnemies" ? "every enemy" : op.target.sel === "named" ? namedPhrase(tc, op.target, "every") : "an enemy";
    return `change ${whose}'s intent to Hesitate`;
  },
};
