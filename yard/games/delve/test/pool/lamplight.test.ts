// Part P-lamplight's tests (A3 r1): the lamplight road's new ops S35 and S39's reveal on a fake fight
// (test/pool/kit.ts), and its cards written, each played once on the Work. The contract seat wrote the first three failing
// (2026-12-12); P-lamplight built them in mechanics/course/ops/lights.ts and content/pool/lamplight.ts.
//
// The cards' tests read ops other families build: Light the Room's `tierPer`, the `light` count and Mirror Stone's
// `countDouble` (P-counts), Moonstone's and Bright as Day's statuses (P-quarry), Glowworm Jar's draw (P-neutral). Each
// says which, so a red one names the family it waits on until the integrator joins the pool. Their numbers are the
// decided pool's (synthesis 8.4, 10.1), and Light the Room's rise(L - 2) tiers, L the lights lit (from the third,
// 2026-12-22); Mirror Stone doubles every light, and a second doubles again (R3: copies add). The A3 r1 fixer made Light
// the Room no light (2026-12-12; bold.spike-proved); the owner made it a light again (A4 r2, 2026-12-18, LN442: "it
// should, itself, count as a light source"), so it counts itself and its copies in the lights lit.

import { describe, expect, it } from "vitest";
import { course } from "../../mechanics/course/index.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { Built, CourseState } from "../../mechanics/types.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { courseOf, dataOf, eventsOf, hitsBy, lay } from "../helpers/fake-port.ts";
import { workOnce } from "./kit.ts";

/** M at any tier, past roots-metal too (the ladder: wood 3, stone 5, bluesilver 8, lake-iron 12, roots-metal 24, then +12). */
const at = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);

/** A course of the Old Country (six blocks) with no seam, so no card on the last block digs in place of its ops. */
const hall = (built: Built[] = []): Partial<CourseState> => ({ ...courseOf("hall"), seam: { metal: 3, ore: 0, start: 0 }, built });

describe("P-lamplight: the lamplight road's cards", () => {

  // Regression (a count of first fights on Hard, 2026-12-24): it gave nothing before the third light, so a run that began with it lost twice
  // what the same deck lost with two plain cards in its place.
  it("Light the Room gives the next card a level from its first Work on, with no other light, and only the next", () => {
    const { f } = workOnce([lay(1, "lightroom", 0), lay(2, "pick", 2), lay(3, "pick", 3)], { place: "hall", course: hall(), foes: [{ hp: 9999 }] });
    expect([hitsBy(f.calls, 2), hitsBy(f.calls, 3)]).toEqual([[at(2)], [at(1)]]);
  });

  it("Lamp Niche between two walls laid in one Work lights both, for as long as they stand: two lights lit", () => {
    const { f, c } = workOnce([lay(1, "wall", 0), lay(2, "niche", 1), lay(3, "wall", 2)], { place: "hall", course: hall(), foes: [{ hp: 999 }] });
    expect([c.built.map((b) => [b.uid, b.at, b.lamp === true]), lightsLit(c, dataOf)]).toEqual([[[1, 0, true], [3, 2, true]], 2]);
    // The left wall takes it as the niche fires, the right one as the Work builds it.
    expect(eventsOf(f.calls, "lamped")).toEqual([1, 1]);
    // The next Work, with no niche laid, the walls still light every foe.
    const next = workOnce([], { place: "hall", course: { ...c, built: c.built.map((b) => ({ ...b })) }, foes: [{ hp: 999 }] });
    expect(lightsLit(next.c, dataOf)).toBe(2);
  });
});
