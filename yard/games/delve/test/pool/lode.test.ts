// Part P-lode's tests (A3 r1): the seam's new ops S25 to S31 on a fake fight (test/pool/kit.ts), the ore beyond the seam's
// own (LN167 R5), and the lode road's cards written. The contract seat wrote the first nine failing (2026-12-12), but the
// one on loose ore, which the contract's work.ts already counts; P-lode built them in mechanics/course/ops/dig.ts and
// content/pool/lode.ts and added the rest (2026-12-12): the ore's books, each op's edges, the pack's lode cards fired,
// their words and leaf.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import type { CourseView } from "../../mechanics/course/words.ts";
import { COURSE } from "../../mechanics/types.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { oreBeyondOf } from "../../mechanics/course/ops/dig.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { work } from "../../mechanics/course/work.ts";
import { courseOf, eventsOf, fakeFight, lay, rulesOf } from "../helpers/fake-port.ts";

/** The meadow's course is four blocks: block 4 (index 3) is the face; its seam is bluesilver (2), which stone digs. */
const FACE = 3;
const t = COURSE_TUNING;
/** D at stone: what the digger above digs on the face. */
const D = t.dig[1]!;

/** The ore beyond the seam's own this fight (the count `oreBeyond`). */
const beyond = oreBeyondOf;

describe("P-lode: the keepsakes the dig reads (keepsakes.ts points `dig` and `digs`)", () => {
  /** The Work's rules on the meadow with the run holding `held` (keepsakes.ts `KeepsakeCtx.held`). */
  const holding = (...held: string[]) => Object.assign(rulesOf("fell"), { held });

  // As asked, 2026-12-24: it paid for every dig, so a won fight was worth staying in.
  it("Pick Strap: a fight's first dig shakes two ore loose beside it, ore beyond the seam's own, heard as one ring; no later dig does", () => {
    const c = courseOf("fell");
    const f = fakeFight();
    work(c, [lay(1, "pick", FACE)], f.port, holding("delve_strap"));
    expect([c.dug, c.loose, beyond(c), eventsOf(f.calls, "loosed"), eventsOf(f.calls, "rang")]).toEqual([D, 2, 2, [2], [1]]);
    const g = fakeFight();
    work(c, [lay(1, "pick", FACE)], g.port, holding("delve_strap"));
    expect([c.dug, c.loose, eventsOf(g.calls, "loosed")]).toEqual([2 * D, 2, []]);
  });
});

// Regression (the integrator, 2026-12-12; P-lode's join 5): the course's view read a digger's reach by its tier alone,
// so the hand's Deep Drill, which digs a seam of any metal, was never offered on the face of a seam harder than stone reaches.
describe("the course's view reads a digger as the Work digs", () => {
  it("in the caves a stone Deep Drill is offered on the face, and a stone Pick is not", () => {
    const s = encounterState(game, { caseId: fightId(9), difficulty: "regular", soured: false, deck: (["auger", "pick", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 70 }, 1);
    const v = observe(game, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const reach = (v.mech![COURSE] as unknown as CourseView).reach.map((r) => r.name);
    expect(reach).toEqual(["Deep Drill"]);
  });
});

