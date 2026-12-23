// The pool's ops in signs (A3 r1, the contract seat, 2026-12-12): every pool op has its line, and no card the pack deals
// draws a stub. A card says what it does in words (2026-12-23); its line picks the sign it wears while it has no picture.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { OPS, isPoolOp } from "../../mechanics/course/ops/index.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import type { CourseCardData, CourseOp } from "../../mechanics/types.ts";
import { POOL_LINES, poolLine } from "../ops/index.tsx";
import { STUB_MARK } from "../ops/line.tsx";

/** Every op a card's data holds, its `onBuild`, `onFace` and a `then` list's among them. */
function opsOf(d: CourseCardData): CourseOp[] {
  const all: CourseOp[] = [];
  const walk = (ops: readonly CourseOp[]): void => {
    for (const op of ops) {
      all.push(op);
      if (op.op === "spendOre") walk(op.then);
    }
  };
  walk(d.ops);
  walk(d.onBuild ?? []);
  walk(d.onFace ?? []);
  return all;
}

describe("the pool's ops in signs", () => {
  it("every pool op has a line, the registry's", () => {
    for (const op of Object.keys(OPS)) expect([op, typeof POOL_LINES[op as keyof typeof POOL_LINES]]).toEqual([op, "function"]);
  });

  it("no pool op on a card the pack deals draws a stub", () => {
    const t = courseTuning(game);
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const d = cardData(game, def.id)!;
      for (const op of opsOf(d)) if (isPoolOp(op)) expect([def.id, op.op, poolLine(op, 1, t).startsWith(STUB_MARK)]).toEqual([def.id, op.op, false]);
    }
  });
});
