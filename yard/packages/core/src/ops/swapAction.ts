// The `swapAction` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 139: adds an ActiveSwap; shown intents of the old action change at once (intents.refreshSwappedIntents).
// Text, for example: the Butler's Feeds the Fire becomes Douse the Lamps

import type { OpModule, TextCtx } from "../rules.ts";
import type { ActionId } from "../ids.ts";
import type { ActorRef } from "../ops.ts";
import type { PatternDef } from "../content.ts";
import { refreshSwappedIntents } from "../engine/intents.ts";
import { caseDef, enemyDef } from "../engine/lookup.ts";
import { midSentence } from "../text/grammar.ts";

export const swapAction: OpModule<"swapAction"> = {
  execute(op, _ctx, es) {
    es.enc.swaps.push({ actor: op.actor, from: op.from, to: op.to });
    refreshSwappedIntents(es);
  },
  text(op, tc) {
    const pattern = patternFor(tc, op.actor);
    const owner = op.actor.actor === "scene" ? "the Scene" : midSentence(enemyDef(tc.game.content, op.actor.enemy).name);
    return `${owner}'s ${actionName(pattern, op.from)} becomes ${actionName(pattern, op.to)}`;
  },
};

/** The actor's pattern; the Scene's is known only in combat, from the encounter's case. */
function patternFor(tc: TextCtx, actor: ActorRef): PatternDef | null {
  if (actor.actor === "enemy") return enemyDef(tc.game.content, actor.enemy).pattern;
  const combat = tc.combat;
  return combat === null ? null : caseDef(tc.game.content, combat.es.enc.caseId).scene.pattern;
}

/** The action's printed name; without the pattern, its id with spaces. */
function actionName(pattern: PatternDef | null, id: ActionId): string {
  const def = pattern?.actions.find((a) => a.id === id);
  return def !== undefined ? def.name : id.split("_").join(" ");
}
