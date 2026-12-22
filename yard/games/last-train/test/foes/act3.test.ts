// The foes and fights of Act 3, Over the Moon: every foe's numbers written out for each difficulty (Hard's are the
// design's, Regular's 15% less health and 1 less on each hit), so a number that drifts in content/foes/act3.ts fails here
// by name, how each fight with two of a kind opens, and the Drovers' smoke.

import { describe, expect, it } from "vitest";
import { ACT3_FOES } from "../../content/foes/act3.ts";
import { foeData, opened, opens, shown, theFoes } from "../helpers/pack.ts";

describe("Act 3's foes", () => {
  theFoes(ACT3_FOES, {
    tie_burner: { at: "ahead", hard: ["200", "drag 1, hit 11, +1", "hit 19, +1"], regular: ["170", "drag 1, hit 10, +1", "hit 18, +1"] },
    outrider: { at: "alongside", hard: ["65", "hit 11, +1", "car:rear 11, +1"], regular: ["55", "hit 10, +1", "car:rear 10, +1"] },
    coyote: { at: "aboard", hard: ["105", "board:rear, +1", "again", "car:mine 13, +1", "hit 13, +1"], regular: ["89", "board:rear, +1", "again", "car:mine 12, +1", "hit 12, +1"] },
    drover: { at: "alongside", hard: ["300", "hit 21, +1", "drag 1, hit 14, +1", "car:front 25, +1"], regular: ["255", "hit 20, +1", "drag 1, hit 13, +1", "car:front 24, +1"] },
    devil: { at: "alongside", hard: ["380", "hit 18, +1", "drag 1, hit 12, +1", "pull, hit 14, +1", "hit 12x2, +1"], regular: ["323", "hit 17, +1", "drag 1, hit 11, +1", "pull, hit 13, +1", "hit 11x2, +1"] },
  });

  it("starts the two Outriders a move apart, and the Coyotes together", () => {
    expect(opens("a3_outriders")).toEqual(["Ride Down", "Shoot the Coupling"]);
    expect(opens("a3_coyotes")).toEqual(["Leap Aboard", "Leap Aboard"]);
  });

  it("hides the Drovers' next move until something hits them that turn, and puts nothing on top of their own health on Hard", () => {
    expect(foeData("drover").smoke).toBe(true);
    expect([shown(opened("a3_drovers", "hard"))[0]![0], shown(opened("a3_drovers", "regular"))[0]![0]]).toEqual([300, 255]);
  });
});
