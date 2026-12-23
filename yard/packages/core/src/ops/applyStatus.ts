// The `applyStatus` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: statuses.applyStatus per target, one frame per target so rule 79 triggers run between them.
// Text, for example: apply 2 Shaken; apply 2 Shaken and 2 Exposed to all enemies (two ops, one sentence)
//
// Zero stacks apply nothing, so nothing that watches for a status fires.

import type { OpModule, TextCtx } from "../rules.ts";
import type { ApplyStatusOp } from "../ops.ts";
import { applyStatus as applyStatusTo } from "../engine/statuses.ts";
import { aimedAt, evalAmount, pushInOrder, selectUnits } from "../engine/interpreter.ts";
import { wordsOf } from "../text/words.ts";
import { EACH_ENEMY, andList, namedPhrase, quantity, gameStatusName, saysEqual, voiceOf, words } from "../text/grammar.ts";

export const applyStatus: OpModule<"applyStatus"> = {
  execute(op, ctx, es) {
    const targets = selectUnits(es, op.target, ctx);
    const only = targets[0];
    if (only !== undefined && targets.length === 1) {
      // Read the amount aimed at the one target, as the many-target path does (rule 68): "each enemy's Bleeding" with one
      // enemy on the board is that enemy's, not the card's own target's (tune-cards 2026-12-06: Rub Salt In upgraded).
      const n = evalAmount(es, op.stacks, aimedAt(ctx, only).ctx);
      if (n > 0) applyStatusTo(es, only, op.status, n, ctx);
      return;
    }
    // How many they are is read once, as the card says it: the first one's going makes the others no fewer (Loose Lips+ said
    // 8 Shaken to all and gave the last ones 7, 2026-12-23).
    const stacks = typeof op.stacks !== "number" && op.stacks.of.count === "enemies" ? evalAmount(es, op.stacks, ctx) : op.stacks;
    pushInOrder(
      es,
      targets.map((unit) => {
        const aim = aimedAt(ctx, unit);
        return { op: { ...op, stacks, target: aim.sel }, ctx: aim.ctx };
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
  if (ops.length === 1 && doubles(first) && voiceOf(tc) === "you") {
    const name = gameStatusName(tc.game, first.status);
    if (first.target.sel === "chosen") return `double the target's ${name}`;
    if (first.target.sel === "allEnemies") return `double each enemy's ${name}`;
  }
  // "Apply 1 Exposed to all enemies, plus 1 for each filled step": who it falls on comes before what it counts.
  // "Apply Exposed and Bleeding equal to your Grit": two of the same count are said once.
  if (typeof first.stacks !== "number" && voiceOf(tc) === "you" && (ops.length > 1 || countedOnAll(first))) {
    const names = ops.map((op) => gameStatusName(tc.game, op.status));
    const all = countedOnAll(first);
    const said = quantity(at(0), first.stacks, (n) => (saysEqual(at(0), first.stacks) ? andList(names) : names.join(` and ${n} `)), { after: all ? "to all enemies" : "" });
    return `apply ${all ? said.replace(EACH_ENEMY, "for each of them") : said}`;
  }
  const parts = andList(ops.map((op, k) => (ramps(op) && at(k).combat === null ? `${(op.stacks as { readonly base: number }).base} or more ${gameStatusName(tc.game, op.status)}` : quantity(at(k), op.stacks, () => gameStatusName(tc.game, op.status)))));
  const target = first.target;
  if (voiceOf(tc) === "it") {
    switch (target.sel) {
      case "self":
        return words("gains", parts);
      case "player":
        return words(parts, "on you");
      case "allEnemies":
        return words(`every ${wordsOf(tc.game).foe ?? "enemy"} gains`, parts);
      case "named":
        return words(`${namedPhrase(tc, target, "every")} gains`, parts);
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
      return words("apply", parts, `to ${namedPhrase(tc, target, "each")}`);
  }
}

/**
 * Stacks equal to the stacks of the same status already on the target ("double the target's Bleeding", Rub Salt In).
 * Aimed at all enemies, each enemy reads its own (rule 68), so the text says "each enemy's". It is a clause of its own.
 */
export function doubles(op: ApplyStatusOp): boolean {
  const n = op.stacks;
  return typeof n !== "number" && n.base === 0 && n.per === 1 && n.of.count === "statusStacks" && n.of.every === undefined && n.of.status === op.status && n.of.target.sel === "chosen" && (op.target.sel === "chosen" || op.target.sel === "allEnemies");
}

/**
 * A foe's stacks on itself that grow with the stacks it has: a page says "gains 1 or more Strength" of each such move, not
 * the whole count each time, which made a foe's page the same clause four times over. In a fight the number stands there.
 */
function ramps(op: ApplyStatusOp): boolean {
  const n = op.stacks;
  return typeof n !== "number" && n.base > 0 && n.per > 0 && n.of.count === "statusStacks" && n.of.status === op.status && n.of.target.sel === "self" && op.target.sel === "self";
}

/** Whether a status goes on every enemy by a count: its clause says who before how many, so it stands alone. */
export function countedOnAll(op: ApplyStatusOp): boolean {
  return op.target.sel === "allEnemies" && typeof op.stacks !== "number";
}
