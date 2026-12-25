// Part P-mason's tests (A3 r1): the walls' ops on a fake fight (test/pool/kit.ts), and the mason road's cards written:
// what each op does at the edges of its words (a Fold standing, a Rampart), and each card's words. The cards of the round
// of 2026-12-22 (Bounce Back, Gatepost, Rebuild, Wall on Wall) are played whole in test/pool/walls-stones.test.ts.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { MASON_KINDS } from "../../content/pool/mason.ts";
import { course } from "../../mechanics/course/index.ts";
import { KEEP, KEEPSAKE_WORDS } from "../../mechanics/course/keepsakes.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { callsOf, hitsBy } from "../helpers/fake-port.ts";
import { foldGives } from "../../mechanics/course/standing.ts";
import { M, built, inline, laid, rulesWith, size, stands, workOnce } from "./kit.ts";

const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });
/** A Fold as the pack's: it reads the walls standing from the second, and is a wall itself. */
const fold = inline("fold", { kind: "spike", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" } });
const rampart = inline("rampart", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(3), mend: size(1), guards: true } });

describe("P-mason: the walls' ops at the edges of their words", () => {

  // Regression (2026-12-22, a fresh player on Hard): laid beside Ring Wall it hit for 13 and for 53, and gave no Guard
  // until its second turn. 2026-12-23: it gains health from a card to its left alone, and Guard with it.
  it("under a Fold a Rampart gives Guard for what a card to its left mends it by, and hits for one to its right, which gives none", () => {
    const beside = (at: number) => workOnce([laid(9, stands("post", { op: "unbatter", at: "right" }), at)], { cards: [rampart, wall, fold], course: { len: 5, built: [built(2, fold, 0, { health: 10 }), built(3, wall, 1, { health: 10 }), built(1, rampart, 3, { health: 10 })] } }).f;
    const read = (at: number) => [hitsBy(beside(at).calls, 1), callsOf(beside(at).calls, "guard").map((g) => g.amount)];
    // Its own M each Work besides.
    expect([read(2), read(4)]).toEqual([[[], [3 * M(), M()]], [[3 * M()], [M()]]]);
  });
});

// A4 r2 integrator (2026-12-19; LN443, LN448, the A3 r2 true-text C6): Ring Wall wears "Wall 10", and Pen Them In,
// "Every foe gains 1 Blinded for each wall standing on the course", left it out of its count. The pack's own cards.
describe("A4 r2: a wall is a wall to every card that counts walls (LN443)", () => {
  const real = (key: "fold" | "penin") => inline(key, MASON_KINDS[key].course as never);
  const theFold = real("fold");

  // Regression (2026-12-21): the rules' page said "the walls standing, counted from the second", straight after "each
  // wall, the Fold among them", so a player with the Fold and one wall waited for a step the Work never gives.
  it("the rules' page says the count as the Work reads it: the other walls and no Fold, with the size once for one, 3, 6 and 10 times for two, three and four", () => {
    const op = MASON_KINDS.fold.course.ops[0] as Parameters<typeof foldGives>[0];
    const data = rulesWith("fell", [wall, theFold]).data;
    const gives = (others: number, from = op.from) => {
      const c = { built: [built(10, theFold, 0, { health: 10 }), ...Array.from({ length: others }, (_, i) => built(20 + i, wall, 1 + i, { health: 10 }))] } as never;
      return foldGives({ ...op, from }, c, data, courseTuning(game));
    };
    const text = (id: string) => course.rules.find((r) => r.id === id)!.text;
    expect([gives(0), gives(1)]).toEqual([1, 1]);
    expect(text("course.fold-strike")).toContain(`It gives the number on its card, ${gives(2)} times that with two other walls standing, ${gives(3)} times with three, ${gives(4)} times with four, and more after. It never counts itself or a second Ring Wall.`);
    expect(text("course.count")).toContain("Ring Wall your other walls,");
    // Under Mason's Ladder it pays from the first of them, and a Fold alone gives no more.
    expect([gives(0, KEEP.masonplumb.from), gives(1, KEEP.masonplumb.from)]).toEqual([1, 3]);
    expect(KEEPSAKE_WORDS.masonplumb).toContain("Ring Wall grows one wall sooner");
  });
});
