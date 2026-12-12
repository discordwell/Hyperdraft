// The pool's lines on a card's face (A3 r1, the contract seat, 2026-12-12): every pool op has its line, and no card the
// pack deals draws a stub (LN107: a face with no line went blank, and the page with it). The contract's; no part writes it.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { OPS, isPoolOp } from "../../mechanics/course/ops/index.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import type { CourseCardData, CourseOp } from "../../mechanics/types.ts";
import { POOL_LINES, poolLine } from "../ops/index.tsx";
import { STUB_MARK } from "../ops/line.tsx";
import { faceLine } from "../table.tsx";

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

describe("the pool's lines on a card's face", () => {
  it("every pool op has a line, the registry's", () => {
    for (const op of Object.keys(OPS)) expect([op, typeof POOL_LINES[op as keyof typeof POOL_LINES]]).toEqual([op, "function"]);
  });

  it("every card the pack deals draws its face at every tier, and no pool op on it draws a stub", () => {
    const t = courseTuning(game);
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const d = cardData(game, def.id)!;
      for (let tier = 0; tier <= 5; tier++) expect([def.id, tier, faceLine(d, tier, def.base.cost, t).length > 0]).toEqual([def.id, tier, true]);
      for (const op of opsOf(d)) if (isPoolOp(op)) expect([def.id, op.op, poolLine(op, 1, t).startsWith(STUB_MARK)]).toEqual([def.id, op.op, false]);
    }
  });

  // Regression (the integrator, 2026-12-12; P-cairn's report section 5 item 4): Set the Foot's face drew its width and
  // tier alone, and the Cairns that are not called Cairn drew no mark of the count they feed.
  it("a card that counts as a Cairn wears the Cairn's mark on its face, Heaped Cairn's twice and Set the Foot's to its right", () => {
    const t = courseTuning(game);
    const face = (key: string): string => faceLine(cardData(game, `delve_${key}`)!, 1, 1, t);
    const cairnMark = faceLine({ kind: "stands", feeds: "cairn", ops: [] }, 1, 1, t).split(" ").at(-1)!;
    expect(face("foot")).toContain(cairnMark);
    expect(face("waymark")).toContain(cairnMark);
    expect(face("heaped")).toContain(`${cairnMark}×2`);
  });
});
