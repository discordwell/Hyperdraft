// The meadow's first minute (LN27 (1); T5 r2): the starter holds cards that read where they stand, the first foes ask
// for an order, and fork fell-turn's two lines hold on a run's first fight. The Work's rules on a fake
// fight, the real port on the pack's fight 1 (Drive Home's count, round 5, promise 25; the snap, promise 24), the
// leaf's worth of a thing by where it stands, and the first fight's measure through the fork's own runner on dev seeds.
// The whole population's lines are in first-minute.soak.test.ts. Drive Home's every case, and its breaks, are in
// work.test.ts.

import { describe, expect, it } from "vitest";
import { fightId } from "../content/fights.ts";
import { work } from "../mechanics/course/work.ts";
import type { CourseState } from "../mechanics/types.ts";
import { fellRecords } from "./helpers/first-minute.ts";
import { callsOf, courseOf, fakeFight, hitsBy, lay, rulesOf } from "./helpers/fake-port.ts";

const plain = (over: Partial<CourseState> = {}): CourseState => courseOf("fell", { seam: { metal: 0, ore: 0, start: 0 }, ...over });

describe("a wolf struck in the open snaps back (the meadow's first foes)", () => {
  const r = rulesOf("fell");

  // Regression (T5 r3): Light the Room and Struck Lode, standing, struck every foe at every Work and drew a snap from
  // each, whatever the row; with the Tor snapping, their decks cleared 1 meadow act in 20. A snap answers the row laid.
  // A3 r1: the spike that strikes standing is Struck Lode (the pool's Light the Room strikes nothing, bold B3).
  it("a thing that stood before this Work strikes a foe that snaps with no snap; a card laid this Work draws it", () => {
    const c = plain();
    work(c, [lay(9, "lode", 0)], fakeFight([{ hp: 1000, snaps: 6 }]).port, r);
    const stood = fakeFight([{ hp: 1000, snaps: 6 }]);
    work(c, [], stood.port, r);
    expect(hitsBy(stood.calls, 9).length).toBeGreaterThan(0);
    expect(callsOf(stood.calls, "snap")).toEqual([]);
    const laid = fakeFight([{ hp: 1000, snaps: 6 }]);
    work(c, [lay(1, "pick", 1)], laid.port, r);
    expect(callsOf(laid.calls, "snap").map((x) => x.amount)).toEqual([6]);
  });
});

describe("a run's first fight asks for an order (fork fell-turn's lines, LN20 (1), LN23 (1))", () => {

  // Regression (LN32 (1)): the reference player won the first fight (then Wolves at the Fold) on turn 1 with the bare
  // starter on 2 of 20 seeds at Regular and 3 at Hard, so its row was laid once and the fight was over. A third wolf
  // now comes in on turn 2, or at once when the first two fall.
  it("the reference player never wins the first fight on turn 1 with the bare starter, at Regular or Hard", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const recs = fellRecords({ fights: [fightId(1)], decks: ["starter"], seeds: 20, difficulty });
      expect(recs).toHaveLength(20);
      expect(recs.filter((r) => r.won && r.turns.length === 1).map((r) => [difficulty, r.seed])).toEqual([]);
    }
  });
});
