// The `applyStatus` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: statuses.applyStatus per target, one frame per target so rule 79 triggers run between them.
// Text, for example: apply 2 Shaken; apply 2 Shaken and 2 Exposed to all enemies (two ops, one sentence)
//
// Zero stacks apply nothing, so nothing that watches for a status fires.

import type { OpModule, TextCtx } from "../rules.ts";
import type { ApplyStatusOp } from "../ops.ts";
import { applyStatus as applyStatusTo } from "../engine/statuses.ts";
import { aimedAt, evalAmount, pushInOrder, selectUnits } from "../engine/interpreter.ts";
import { andList, enemyName, quantity, statusName, voiceOf, words } from "../text/grammar.ts";

export const applyStatus: OpModule<"applyStatus"> = {
  execute(op, ctx, es) {
    const targets = selectUnits(es, op.target, ctx);
    const only = targets[0];
    if (only !== undefined && targets.length === 1) {
      const n = evalAmount(es, op.stacks, ctx);
      if (n > 0) applyStatusTo(es, only, op.status, n, ctx);
      return;
    }
    pushInOrder(
      es,
      targets.map((unit) => {
        const aim = aimedAt(ctx, unit);
        return { op: { ...op, target: aim.sel }, ctx: aim.ctx };
      }),
    );
  },
  text(op, tc) {
    return statusGroupText(tc, [op]);
  },
};

/**
 * Consecutive applyStatus operations on one target, as one clause: "apply 2
 * Shaken and 2 Exposed to all enemies"; in an intent, "gains 1 Grit" or
 * "2 Exposed on you". The card renderer groups them; a lone one is a group of
 * one. `at` reads the k-th operation's number with its own TextCtx (a card in
 * hand reads each part from the state it starts in).
 */
export function statusGroupText(tc: TextCtx, ops: readonly ApplyStatusOp[], at: (k: number) => TextCtx = () => tc): string {
  const first = ops[0];
  if (first === undefined) return "";
  const parts = andList(ops.map((op, k) => quantity(at(k), op.stacks, () => statusName(op.status))));
  const target = first.target;
  if (voiceOf(tc) === "it") {
    switch (target.sel) {
      case "self":
        return words("gains", parts);
      case "player":
        return words(parts, "on you");
      case "allEnemies":
        return words("every enemy gains", parts);
      case "named":
        return words(target.cast === undefined ? `every ${enemyName(tc, target.enemy)} gains` : `${target.cast} gains`, parts);
      case "subject":
        return words("it gains", parts);
      case "chosen":
        return words("the target gains", parts);
    }
  }
  switch (target.sel) {
    case "chosen":
      return words("apply", parts);
    case "self":
    case "player":
      return words("gain", parts);
    case "allEnemies":
      return words("apply", parts, "to all enemies");
    case "subject":
      return words("apply", parts, "to it");
    case "named":
      return words("apply", parts, target.cast === undefined ? `to each ${enemyName(tc, target.enemy)}` : `to ${target.cast}`);
  }
}
