// The `spread` operation (Rumor Mill). Unit: operations and text.
// Execute: every other enemy gets each harmful status the chosen one has, as many of it (one applyStatus each, so what
// watches for a status on an enemy fires for each). Nothing once the chosen enemy is gone (rule 70).
// Text: put the target's Exposed, Shaken and Bleeding on every other enemy too

import type { OpModule } from "../rules.ts";
import type { EffectCtx } from "../state.ts";
import type { Op } from "../ops.ts";
import type { StatusId } from "../statuses.ts";
import { aimedAt, pushInOrder, selectEnemies } from "../engine/interpreter.ts";
import { statusesOf } from "../engine/statuses.ts";
import { hitBonusStatus, statusTableOf } from "../statuses.ts";
import { andList } from "../text/grammar.ts";
import type { Game } from "../rules.ts";

/** The statuses that do a unit harm: every one but the hit bonus. */
export const harmful = (game: Game) => statusTableOf(game).filter((d) => d.id !== hitBonusStatus(statusTableOf(game)));

export const spread: OpModule<"spread"> = {
  execute(_op, ctx, es) {
    const from = selectEnemies(es, { sel: "chosen" }, ctx)[0];
    if (from === undefined) return;
    const has = statusesOf(es, { unit: "enemy", uid: from });
    const parts: { op: Op; ctx: EffectCtx }[] = [];
    for (const uid of selectEnemies(es, { sel: "allEnemies" }, ctx)) {
      if (uid === from) continue;
      const aim = aimedAt(ctx, { unit: "enemy", uid });
      for (const d of harmful(es.game)) {
        const stacks = has[d.id as StatusId] ?? 0;
        if (stacks > 0) parts.push({ op: { op: "applyStatus", status: d.id as StatusId, stacks, target: { sel: "chosen" } }, ctx: aim.ctx });
      }
    }
    pushInOrder(es, parts);
  },
  text(_op, tc) {
    return `put the target's ${andList(harmful(tc.game).map((d) => d.name))} on every other enemy too`;
  },
};
