// The `swapAction` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 139: adds an ActiveSwap; shown intents of the old action change at once (intents.refreshSwappedIntents).
// Text, for example: the Butler's Feeds the Fire becomes Douse the Lamps; in combat, the Scene does nothing instead of “1 Jungle Buzzard arrives”

import type { OpModule, TextCtx } from "../rules.ts";
import type { ActionId } from "../ids.ts";
import type { ActorRef } from "../ops.ts";
import type { ActionDef, PatternDef } from "../content.ts";
import { actionDef, refreshSwappedIntents } from "../engine/intents.ts";
import { caseDef, enemyDef } from "../engine/lookup.ts";
import { andList, midSentence, withVoice } from "../text/grammar.ts";
import { actionText, clauses } from "../text/render.ts";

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
    // So is a foe's, whose intent shows no name either. Regression (a stranger on a phone, 2026-12-28): "Walks Over to Him
    // becomes You're in the Way" was two blows of 25 nobody had looked for.
    if (tc.combat !== null && pattern !== null && op.actor.actor === "enemy") {
      const [was, does] = [op.from, op.to].map((id) => moveSaid(tc, actionDef(pattern, id, tc.combat!.es.run.difficulty)));
      return `${owner} does ${does} instead of ${was}`;
    }
    return `${owner}'s ${actionName(pattern, op.from)} becomes ${actionName(pattern, op.to)}`;
  },
};

/** A foe's move by its name and what it does; a blow and a call without their numbers, which his intent shows. */
function moveSaid(tc: TextCtx, action: ActionDef): string {
  if (action.effect.length === 0) return "nothing";
  const some = (op: "attack" | "summon"): boolean => action.effect.some((o) => o.op === op);
  const rest = action.effect.filter((o) => o.op !== "attack" && o.op !== "summon");
  const does = [some("attack") ? "hits you" : "", some("summon") ? "calls more" : "", rest.length === 0 ? "" : clauses(withVoice(tc, "it"), rest)].filter((said) => said !== "");
  return `“${action.name}${does.length === 0 ? "" : `: ${andList(does)}`}”`;
}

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
