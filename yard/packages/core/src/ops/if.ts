// The `if` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Runs `then` when the condition holds, else `else`, as a pushed frame so they keep rule 68 order.
// Text, for example: Draw 1 card. Paired: draw 2 cards instead. / Paired: gain 1 energy. / Paired: deal 7 damage again.
//
// The condition is read when the `if` is reached, not when the effect started.
// The text function renders the operation alone ("Paired: gain 1 energy." as
// a clause); the card renderer (text/render.ts) prints the forms above, which
// need the operation before the `if`.

import type { OpModule, TextCtx } from "../rules.ts";
import type { Op } from "../ops.ts";
import { isThroughBlock } from "../ops.ts";
import { cardDef } from "../engine/lookup.ts";
import { evalCondition, evalCount, pushEffect } from "../engine/interpreter.ts";
import { allLess, clauses, conditionText, opLess } from "../text/render.ts";

export const ifOp: OpModule<"if"> = {
  execute(op, ctx, es) {
    const holds = evalCondition(es, op.cond, ctx);
    const branch = holds ? op.then : op.else;
    if (!holds && isThroughBlock(op.cond) && ctx.source.src === "enemy") {
      const junk = op.then.find((x) => x.op === "addJunk");
      es.log.emit({ e: "keptOut", enemy: ctx.source.enemy, card: junk === undefined ? null : cardDef(es.game.content, junk.card).name });
    }
    if (branch.length > 0) pushEffect(es, branch, ctx, null);
  },
  text(op, tc) {
    const then = clauses(tc, op.then);
    const otherwise = clauses(tc, op.else);
    if (op.cond.cond === "paired") {
      return otherwise === "" ? `Paired: ${then}` : `${otherwise}. Paired: ${then} instead`;
    }
    const cond = conditionText(tc, op.cond);
    // In brackets after what it holds back, so that what the move does next is not read as part of the condition.
    if (isThroughBlock(op.cond) && otherwise === "") return `${then} (${cond})`;
    // Nothing when it holds: the effect, then the condition turned round ("19 damage twice, unless the kit holds warmth").
    // It read "if X, ; otherwise, 19 damage twice" (T5 r1, ask T5-if-text: delve writes each kit piece so).
    if (then === "") return otherwise === "" ? "" : `${otherwise}, ${turned(cond)}`;
    const lead = `${cond}, ${then}`;
    return otherwise === "" ? lead : `${lead}; otherwise, ${otherwise}`;
  },
  less: (op, tc) => allLess([notMet(op, tc), ...[...op.then, ...op.else].map((o) => opLess(tc, o))]),
};

/**
 * Why a card in hand does without what it does "if", where one cannot see it on the page. Regressions (a newcomer,
 * 2026-12-28): Two Fingers lay beside a card with its symbol and was not Paired, for they had come with another between
 * them; and where every card shows wilds, The Whole Story filled nothing, its hand full of all five symbols.
 */
function notMet(op: Extract<Op, { op: "if" }>, tc: TextCtx): string | null {
  const now = tc.inHand === true ? tc.combat : null;
  if (now == null || op.then.length === 0 || evalCondition(now.es, op.cond, now.ctx)) return null;
  if (op.cond.cond === "paired") return "Not Paired: it shares no symbol with the cards that came just before and after it.";
  if (op.cond.cond !== "compare" || op.cond.of.count !== "differentSymbols" || op.cond.of.in !== "otherCards") return null;
  return `Your other cards show ${evalCount(now.es, op.cond.of, now.ctx)} different symbols now. A wild is none.`;
}

/** A condition's words for its other side: "if X" reads "unless X", and "unless X" reads "if X". */
function turned(cond: string): string {
  if (cond.startsWith("if ")) return `unless ${cond.slice(3)}`;
  if (cond.startsWith("unless ")) return `if ${cond.slice(7)}`;
  return `unless ${cond}`;
}
