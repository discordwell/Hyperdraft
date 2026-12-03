// The `damage` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Deal N damage (to all enemies) (N times). Rule 64: an attack only from an Attack card (ctx.source.attack); Habit, relic and Scene damage is not. Each hit separately (rule 67); several targets left to right per hit (rule 68); each hit through damage.dealHit.
// Text, for example: deal 6 damage; deal 3 damage 3 times; deal 4 damage to all enemies twice; deal 3 damage for each card in your window;
// deal 4 damage once for each card you played this turn (V10; in combat, "deal 4 damage 3 times")
//
// Several hits or several targets become one frame per (hit, target): hits are
// the outer loop and targets the inner one (DESIGN.md section 5.1), and the
// targets are the ones on the board when the operation starts. A frame aimed
// at an enemy that has died does nothing (rule 70). A counted number of hits
// (V10) is read once, as the operation starts; 0 hits deal nothing.

import type { OpModule, TextCtx } from "../rules.ts";
import type { Sel } from "../ops.ts";
import { noStatuses } from "../statuses.ts";
import { statusesOf } from "../engine/statuses.ts";
import { computeHit, dealHit, isAttack } from "../engine/damage.ts";
import { actorOf, aimedAt, evalAmount, pushInOrder, selectUnits } from "../engine/interpreter.ts";
import { hitsPhrase, quantity, unitPhrase, voiceOf, words } from "../text/grammar.ts";

export const damage: OpModule<"damage"> = {
  execute(op, ctx, es) {
    const hits = evalAmount(es, op.times, ctx);
    const targets = selectUnits(es, op.target, ctx);
    const only = targets[0];
    if (only !== undefined && targets.length === 1 && hits === 1) {
      dealHit(es, ctx.source, actorOf(ctx), only, evalAmount(es, op.amount, ctx), isAttack(ctx.source, "damage"));
      return;
    }
    const parts = [];
    for (let hit = 0; hit < hits; hit++) {
      for (const unit of targets) {
        const aim = aimedAt(ctx, unit);
        parts.push({ op: { ...op, times: 1, target: aim.sel }, ctx: aim.ctx });
      }
    }
    pushInOrder(es, parts);
  },
  text(op, tc) {
    const hits = hitsPhrase(tc, op.times);
    const fix = (n: number) => shownHit(tc, op.target, n);
    if (voiceOf(tc) === "it") {
      const to = op.target.sel === "player" ? "to you" : `to ${unitPhrase(tc, op.target)}`;
      return words(quantity(tc, op.amount, () => "damage", { fix, after: to }), hits);
    }
    const to = op.target.sel === "chosen" ? "" : `to ${unitPhrase(tc, op.target)}`;
    return words("deal", quantity(tc, op.amount, () => "damage", { fix, after: to }), hits);
  },
};

/** Rule 47: in combat, the number a hit would deal now, before Block. */
function shownHit(tc: TextCtx, target: Sel, n: number): number {
  const combat = tc.combat;
  if (combat === null) return n;
  const { es, ctx } = combat;
  const attacker = actorOf(ctx);
  const targets = selectUnits(es, target, ctx);
  const only = targets[0];
  const targetStatuses = only !== undefined && targets.length === 1 ? statusesOf(es, only) : noStatuses();
  return computeHit(n, attacker === null ? null : statusesOf(es, attacker), targetStatuses, isAttack(ctx.source, "damage"));
}
