// Act one (A4 r1, the act-one author, 2026-12-19): content/act1 holds every encounter of the Deep Cells, staged. This
// reads the act alone and in the pack, which joins the three acts (content/index.ts, the stage's integrator): its
// cases deal only things the pack has, each room's words name what it deals and claim nothing a fight may not show
// (asks T7-room-lines, T7-close-true), a Hard room's stop and
// its flag name the same thing (ask T5-walked-hard), every optional step pays and is not free (ask A1-optional-steps,
// LN325), and whole runs on the joined pack end.

import { describe, expect, it } from "vitest";
import type { Foe, Piece } from "../content/act1/index.ts";
import { ACT_ONE_PIECES } from "../content/act1/index.ts";
import { ACT_ONE_STEPS } from "../content/act1/steps.ts";

const all = (p: Piece): readonly Foe[] => [...p.things, ...(p.then?.things ?? [])];

// The rooms' words, each kind named by its own word and every close true however the fight is won, are
// test/story.test.ts's ("a room's lines", "a way out"), which read these pieces.

describe("act one's optional steps", () => {

  // LN325: a step that is mostly upside is not handed over as take-or-leave.
  it("each ask a harder fight or a choice of two, and can be met", () => {
    for (const step of ACT_ONE_STEPS) {
      const p = ACT_ONE_PIECES.find((x) => x.key === step.piece)!;
      const j = step.judge;
      if (j.judge === "first" || j.judge === "last") expect([step.piece, all(p).includes(j.thing) && all(p).length > 1]).toEqual([step.piece, true]);
      // Behind one door: the second wave comes in only once the first is shut in, so a room with one has two doors at least.
      if (j.judge === "one-cell") expect([step.piece, p.then === undefined && p.things.length > 1]).toEqual([step.piece, true]);
    }
  });
});
