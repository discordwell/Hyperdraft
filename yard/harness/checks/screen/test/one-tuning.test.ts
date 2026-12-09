// One tuning on screen (`screen.one-tuning`; the maintainer's ruling, 2026-12-08, BRIEF 5.19): a shell page's new-run
// page offers no choice of tuning unless the game's manifest says it is in tuning.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import oneTuning, { isTuningControl } from "../one-tuning.check.ts";
import tuningSelector from "../../../plants/screen/tuning-selector.plant.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

describe("screen.one-tuning", () => {
  it("names a tuning control by the shell's mark, and nothing else", () => {
    expect(isTuningControl({ setting: "variant-bold-1" })).toBe(true);
    expect(isTuningControl({ setting: "difficulty-hard" })).toBe(false);
    expect(isTuningControl({ control: "start" })).toBe(false);
  });

  it("fails its plant on a game not in tuning, at every size of the grid", async () => {
    const v = await onPlant(oneTuning, tuningSelector, t.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(faultsOf(v).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.one-tuning"]));
    expect(v.faults).toHaveLength(5);
    expect(v.faults![0]!.message).toMatch(/offers a choice of tuning \(base, bold-1\)/);
  });

  it("passes pages with no new-run page offering a tuning, and says how many it read", async () => {
    const v = await onFrames(oneTuning, t.ctx, [baseFrameV2("fight"), baseFrameV2("between")]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(0);
  });

  it("is blind with no facts", async () => {
    expect((await oneTuning.run(NO_GAME, t.ctx)).state).toBe("blind");
  });
});
