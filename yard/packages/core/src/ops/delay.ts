// The `delay` operation (V11). Unit: operations and text.
// Execute: stores the effect in enc.delayed for the next turn; it happens at the very end of that turn's start (rule 13), in the order stored, and is lost if the encounter ends first.
// Text, for example: next turn, gain 5 Block; next turn, gain 1 energy and draw 1 card
//
// The stored effect keeps its source, so a delayed Fill or Block is still the
// card's or the relic's. The observation lists what is stored ("Next turn:
// draw 1 card") until it happens.

import type { OpModule, TextCtx } from "../rules.ts";
import { setForLater, sweptLater } from "../engine/later.ts";
import { clauses } from "../text/render.ts";
import type { Effect } from "../ops.ts";
import { cloneState } from "../engine/clone.ts";
import { createLog } from "../engine/log.ts";
import { encSim } from "../engine/lookup.ts";
import { decayStatuses } from "../engine/statuses.ts";

/**
 * The same text as it reads for an effect that happens next turn: its counts as their rule, and a blow's number on what
 * is on you and on them by then, as things stand (one less of what drops in between). A blow set for later never misses:
 * it lands on the one it is for, or where a miss hits the whole room on everybody (`sweptLater`).
 */
export function later(tc: TextCtx, effect: Effect): TextCtx {
  if (tc.combat === null) return tc;
  const { misses: _, sweeps: _sweeps, ...ctx } = tc.combat.ctx;
  const combat = { ...tc.combat, ctx, countsUnknown: true };
  if (!effect.some((op) => op.op === "damage")) return { ...tc, combat };
  const es = encSim({ game: tc.game, state: cloneState(combat.es.state, tc.game), log: quiet });
  decayStatuses(es, "player");
  decayStatuses(es, "enemies");
  return { ...tc, combat: { ...combat, es } };
}

const quiet = createLog(false);

const NAMED_TWICE = new RegExp("(spend limit is \\d+ (?:higher|lower)) this turn");

export const delay: OpModule<"delay"> = {
  execute(op, ctx, es) {
    setForLater(es, op, ctx);
  },
  text(op, tc) {
    // It happens next turn, so a count in it is read then: it prints as its rule.
    // "Next turn, your spend limit is 1 higher": the turn is named once.
    return `${(op.turns ?? 1) > 1 ? `each of your next ${op.turns} turns` : "next turn"}, ${clauses(later(tc, op.effect), tc.combat === null ? op.effect : sweptLater(op.effect, tc.combat.ctx)).replace(NAMED_TWICE, "$1")}`;
  },
};
