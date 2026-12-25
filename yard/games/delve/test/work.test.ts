// The Work's promises on a fake fight (docs/yard/delve/mechanic/synthesis.md 16.2; the T4 architect's unit "work"):
// 1, 3, 4, 5, 7, 12, 18 (the Work's part), 19, 22, 25, 28, 29 and 32; promise 33's example goes with its rewrite to the
// pool's Light the Room (bold B3, P-lamplight's). Each example is a function
// of the module it tests, so each deliberate break of 16.3 runs the same example on a planted copy of work.ts (a line or
// two changed) and is caught. T4 round 4 (2026-12-10) wrote the three roads' examples (T3 rounds 5 and 6, with LN92's
// five changes) and what stands beside the course. A3 r1 (P-roads, 2026-12-12) rewrote them to the pool's rules: Temper
// stands on its block and waits for nothing (bold B1, caps 3 and 4), Drive Home's hits are separate (B2), and every Fold
// counts (cap 5); a thing that stands and lifts in these examples is the Cairn, since the pool's Hone is a move.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { courseFaults } from "../mechanics/course/data.ts";
import { digAt, magnitudeAt } from "../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";

// ---- the examples ------------------------------------------------------------------------------------------------

// ---- the tests ---------------------------------------------------------------------------------------------------

describe("the ladder (2.7)", () => {

  // Regression (A1 r1 verifier finding 7; promise 4, stack.second-use): past roots-metal a tier added 10 M and 2 D, less
  // than the 12 and 3 of the jump into it, so a lake-iron card's second gained tier was worth less than its first.
  it("promise 4: a second gained tier adds at least what the first did, from every tier, on both ladders", () => {
    const t = COURSE_TUNING;
    for (const at of [magnitudeAt, digAt])
      for (let tier = 0; tier <= 6; tier++) {
        const first = at(t, tier + 1) - at(t, tier);
        const second = at(t, tier + 2) - at(t, tier + 1);
        expect([at.name, tier, second >= first]).toEqual([at.name, tier, true]);
      }
    const tuned = (k: "magnitudePast" | "digPast", n: number) => ({ ...game, content: { ...game.content, tuning: { ...game.content.tuning, mech: { ...(game.content.tuning as unknown as { mech: object }).mech, course: { ...COURSE_TUNING, [k]: n } } } } });
    const faults = (k: "magnitudePast" | "digPast", n: number) => courseFaults(tuned(k, n) as never).filter((f) => f.path.endsWith(k));
    expect([faults("magnitudePast", 10).length, faults("digPast", 2).length, faults("magnitudePast", 12).length]).toEqual([1, 1, 0]);
  });
});
