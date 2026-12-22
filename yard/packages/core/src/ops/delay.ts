// The `delay` operation (V11). Unit: operations and text.
// Execute: stores the effect in enc.delayed for the next turn; it happens at the very end of that turn's start (rule 13), in the order stored, and is lost if the encounter ends first.
// Text, for example: next turn, gain 5 Block; next turn, gain 1 energy and draw 1 card
//
// The stored effect keeps its source, so a delayed Fill or Block is still the
// card's or the relic's. The observation lists what is stored ("Next turn:
// draw 1 card") until it happens.

import type { OpModule, TextCtx } from "../rules.ts";
import { setForLater } from "../engine/later.ts";
import { clauses } from "../text/render.ts";

/** The same text as it reads for an effect that happens later than now. */
function later(tc: TextCtx): TextCtx {
  return tc.combat === null ? tc : { ...tc, combat: { ...tc.combat, countsUnknown: true } };
}

const NAMED_TWICE = new RegExp("(spend limit is \\d+ (?:higher|lower)) this turn");

export const delay: OpModule<"delay"> = {
  execute(op, ctx, es) {
    setForLater(es, op, ctx);
  },
  text(op, tc) {
    // It happens next turn, so a count in it is read then: it prints as its rule.
    // "Next turn, your spend limit is 1 higher": the turn is named once.
    return `${(op.turns ?? 1) > 1 ? `each of your next ${op.turns} turns` : "next turn"}, ${clauses(later(tc), op.effect).replace(NAMED_TWICE, "$1")}`;
  },
};
