// The `swapAction` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 139: adds an ActiveSwap; shown intents of the old action change at once (intents.refreshSwappedIntents).
// Text, for example: the Butler's Feeds the Fire becomes Douse the Lamps; in combat, the Scene does nothing instead of “1 Jungle Buzzard arrives”

import type { OpModule, TextCtx } from "../rules.ts";
import type { ActionId } from "../ids.ts";
import type { ActorRef } from "../ops.ts";
import type { PatternDef } from "../content.ts";
import { actionDef, refreshSwappedIntents } from "../engine/intents.ts";
import { caseDef, enemyDef } from "../engine/lookup.ts";
import { midSentence } from "../text/grammar.ts";
import { actionText } from "../text/render.ts";

export const swapAction: OpModule<"swapAction"> = {
  execute(op, _ctx, es) {
    es.enc.swaps.push({ actor: op.actor, from: op.from, to: op.to });
    refreshSwappedIntents(es);
  },
  text(op, tc) {
    if (op.says !== undefined) return op.says;
    const pattern = patternFor(tc, op.actor);
    const scene = op.actor.actor === "scene" && tc.combat !== null ? caseDef(tc.game.content, tc.combat.es.enc.caseId).scene : null;
    const owner = scene !== null ? midSentence(scene.name) : op.actor.actor === "scene" ? "the Scene" : midSentence(enemyDef(tc.game.content, op.actor.enemy).name);
    // Rule 155: a Scene's intent never shows its action's name, so a Scene's swap names what each action shows (a player
    // read "the Scene's Another Buzzard becomes Quiet" beside an intent of "1 Jungle Buzzard arrives", tier 2 pilot 1), as
    // hard as the run is. Regression (a player's report, 2026-12-23): it said 5 damage on Hard, where the page showed 7.
    if (scene !== null && pattern !== null) {
      const shown = (id: ActionId): string | null => {
        const def = actionDef(pattern, id, tc.combat!.es.run.difficulty);
        return def.effect.length === 0 ? null : `“${actionText(tc, def, "scene")}”`;
      };
      const from = shown(op.from);
      if (from !== null) return `${owner} does ${shown(op.to) ?? "nothing"} instead of ${from}`;
    }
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
