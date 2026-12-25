// The defects the lookers found in T5 round 10 (the run's results/T5/r10/p0/looker-rules.md R4, looker-first-timer.md F2
// to F5, looker-screen.md S2), one example each, kept as their regression tests: each fails on the lane before the
// round's fix. R3's first hand is in course.test.ts (promise 20); LN111's silent second Fold is promise 28's, in
// work.test.ts, with its two planted breaks.

import { describe, expect, it } from "vitest";
import { payloadsOf } from "../../../packages/core/src/index.ts";
import { deckOf, edit as editCourse, fightOf, fixture as courseFixture, inHand, raise, read as readCourse } from "./helpers/course-fixture.ts";

// ---- F2: one who waits is coming, so the last of them are not in -------------------------------------------------------

// ---- R4, F3, F4, F5: the roads' words ---------------------------------------------------------------------------------

// ---- S2: a refusal is one sentence ------------------------------------------------------------------------------------

// ---- ask T7-refusal-fit: a refused lay sends a card only where it fits -------------------------------------------------

describe("ask T7-refusal-fit: a refused lay names only the places the card fits, or says it fits nowhere now", () => {
  /** The first blocks (from 0) a refusal's "so lay X on ..." names: "block 1, 3 or 4", "blocks 2 and 3 or blocks 3 and 4". */
  const advised = (why: string): number[] | null => {
    const m = / so lay .+? on (.+)$/.exec(why);
    if (m === null) return null;
    return m[1]!.split(/, | or /).map((part) => Number(/\d+/.exec(part)![0]) - 1);
  };

  // Every advice a refusal gives is a lay the course takes, beside the rest of the row as laid.
  it("on courses with a thing standing, every place a refusal sends a card is taken there, with the rest of the row", () => {
    let advice = 0;
    for (const at of [0, 1, 2, 3])
      for (const others of [false, true]) {
        const s0 = fightOf("pack", ["wall", "mattock", "pick", "pick"], { seed: 1 });
        const s = editCourse(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, at));
        const problem = (row: string) => payloadsOf(courseFixture).problem(readCourse(s), row);
        const [m] = inHand(s, "mattock");
        const [p] = inHand(s, "pick");
        // With `others`, a Pick already laid on the first block the wall leaves free.
        const firstFree = [0, 1, 2, 3].find((b) => b !== at)!;
        const before = others ? [`${p}@${firstFree}`] : [];
        for (let b = 0; b < 4; b++) {
          const row = [...before, `${m}@${b}`].sort((x, y) => Number(x.split("@")[1]) - Number(y.split("@")[1]));
          const why = problem(row.join(","));
          const places = why === null ? null : advised(why);
          if (places === null) continue;
          for (const to of places) {
            advice++;
            const taken = [...before, `${m}@${to}`].sort((x, y) => Number(x.split("@")[1]) - Number(y.split("@")[1]));
            expect([at, others, b, why, to, problem(taken.join(","))]).toEqual([at, others, b, why, to, null]);
          }
        }
      }
    expect(advice).toBeGreaterThan(0);
  });
});
