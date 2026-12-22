// The foes and fights of Act 3, Over the Moon: every foe's numbers written out for each difficulty (Hard's are the
// design's, Regular's 15% less health and 1 less on each hit), so a number that drifts in content/foes/act3.ts fails here
// by name, how each fight with two of a kind opens, and the Drovers' smoke.

import { describe, expect, it } from "vitest";
import { ACT3_FOES } from "../../content/foes/act3.ts";
import { foeData, opened, opens, shown, theFoes } from "../helpers/pack.ts";

describe("Act 3's foes", () => {
  theFoes(ACT3_FOES, {
    tie_burner: { at: "ahead", hard: ["140", "drag 1, hit 7, +1", "hit 10, +1"], regular: ["119", "drag 1, hit 6, +1", "hit 9, +1"] },
    outrider: { at: "alongside", hard: ["54", "hit 7, +1", "car:rear 7, +1"], regular: ["46", "hit 6, +1", "car:rear 6, +1"] },
    coyote: { at: "aboard", hard: ["80", "board:rear, +1", "again", "car:mine 8, +1", "hit 8, +1"], regular: ["68", "board:rear, +1", "again", "car:mine 7, +1", "hit 7, +1"] },
    drover: { at: "alongside", hard: ["250", "hit 16, +1", "drag 1, hit 11, +1", "car:front 19, +1"], regular: ["213", "hit 15, +1", "drag 1, hit 10, +1", "car:front 18, +1"] },
    devil: { at: "alongside", hard: ["300", "hit 15, +1", "drag 1, hit 10, +1", "pull, hit 12, +1", "hit 10x2, +1"], regular: ["255", "hit 14, +1", "drag 1, hit 9, +1", "pull, hit 11, +1", "hit 9x2, +1"] },
  });

  it("starts the two Outriders a move apart, and the Coyotes together", () => {
    expect(opens("a3_outriders")).toEqual(["Ride Down", "Shoot the Coupling"]);
    expect(opens("a3_coyotes")).toEqual(["Leap Aboard", "Leap Aboard"]);
  });

  it("hides the Drovers' next move until something hits them that turn, and puts nothing on top of their own health on Hard", () => {
    expect(foeData("drover").smoke).toBe(true);
    expect([shown(opened("a3_drovers", "hard"))[0]![0], shown(opened("a3_drovers", "regular"))[0]![0]]).toEqual([250, 213]);
  });
});
