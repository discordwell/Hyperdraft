// screen.scene-shown (BRIEF 5.14; HP's "Not built", 2026-12-10): a scene the run plays as it comes to a row of its map is
// drawn over the page it lands on. It fails its two plants (a scene stated and drawn nowhere; a game that declares
// scenes and never records a page that plays one), passes the scene drawn as the client template draws it, reads no page
// under the run's introduction, and asks nothing of a game with no scenes.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import shown from "../scene-shown.check.ts";
import undrawn from "../../../plants/screen/scene-undrawn.plant.ts";
import unrecorded from "../../../plants/screen/scene-unrecorded.plant.ts";
import type { Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import { sceneFrame, withScenes } from "../../../plants/screen/scene-base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

describe("screen.scene-shown", () => {
  it("fails a scene the run plays that no page draws", async () => {
    const v = await onPlant(shown, undrawn, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["screen.scene-undrawn"]);
  });

  it("fails a game that declares scenes by row and records no page that plays one", async () => {
    const v = await onPlant(shown, unrecorded, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["screen.scene-unrecorded"]);
  });

  it("passes a scene drawn over the page, its lines in its window", async () => {
    const v = await shown.run(withScenes(NO_GAME), plantRoot(t.ctx, "drawn", [sceneFrame("scene-call", true), baseFrameV2("fight")]));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
  });

  it("fails a scene's panel drawn with none of its lines whole", async () => {
    const f = sceneFrame("scene-call", true);
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) p.text = p.text.filter((x) => !x.regions.includes("scene"));
    const v = await shown.run(withScenes(NO_GAME), plantRoot(t.ctx, "no-lines", [f]));
    expect(codes(v)).toEqual(["screen.scene-undrawn"]);
  });

  it("reads no page under the run's introduction, where the scene of the first row waits", async () => {
    const f = sceneFrame("intro", false);
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) p.page = { ...p.page, over: "intro" };
    const v = await shown.run(withScenes(NO_GAME), plantRoot(t.ctx, "intro", [f, sceneFrame("scene-call", true)]));
    expect(faultsOf(v)).toEqual([]);
  });

  it("asks nothing of a game with no scenes", async () => {
    const v = await onFrames(shown, t.ctx, [baseFrameV2("fight")]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/declares no scene by row/);
  });
});
