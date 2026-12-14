// The stage contract's readings (gfx/stage-contract.ts), each on a recording made wrong on purpose: a stage that draws
// a replay differently the second time, one that moves a figure no cue named or moves one at rest, and a page whose 2D
// stage drew nothing where the game's own stage could not draw. Each is caught; the recording made right passes.

import { describe, expect, it } from "vitest";
import type { StageFallbackRead, StageFrame, StageTrack } from "../stage-contract.ts";
import { fallbackFaults, replayDiffers, unbeatenMoves } from "../stage-contract.ts";

const fig = (id: string, x: number, pose = "idle") => ({ id, pose, x, y: 500, alpha: 1, box: { x: x - 50, y: 300, w: 100, h: 200 } });

/** The hero steps out to the foe and back while its attack's cue plays, then the page rests. */
function good(): StageTrack {
  const xs = [200, 200, 260, 320, 320, 260, 200, 200, 200, 200, 200, 200];
  const first: StageFrame[] = xs.map((x, i) => ({ figures: [fig("player", x, i >= 2 && i <= 5 ? "attack" : "idle"), fig("e1", 900)], cues: i === 0 ? 0 : 2, busy: i < 8 }));
  return {
    drawn: "2d",
    query: "",
    from: "fight",
    key: "play:1",
    stepMs: 20,
    first,
    second: first,
    cues: [
      { beats: [{ beat: "pose", who: "player", pose: "strike", as: "play" }, { beat: "attack", who: "player", at: ["e1"] }], at: 0, dur: 300, snap: false, replay: 1 },
      { beats: [{ beat: "hit", who: "e1" }], at: 300, dur: 200, snap: false, replay: 1 },
    ],
  };
}

describe("the stage contract's readings", () => {
  it("passes a replay drawn the same twice whose every move a cue names", () => {
    const t = good();
    expect(replayDiffers(t)).toBeNull();
    expect(unbeatenMoves(t)).toEqual([]);
  });

  it("names the frame where the second replay drew a figure elsewhere", () => {
    const t = good();
    const second = t.first.map((f, i) => (i === 4 ? { ...f, figures: [fig("player", 330, "attack"), fig("e1", 900)] } : f));
    expect(replayDiffers({ ...t, second })).toMatch(/^frame 4 \(80 ms\): player drawn at 320,500/);
  });

  it("names a second replay that ran a different number of frames", () => {
    const t = good();
    expect(replayDiffers({ ...t, second: t.first.slice(0, -2) })).toMatch(/fewer/);
  });

  it("catches a figure moved though no cue named it (a stage that walks a foe from the game's state)", () => {
    const t = good();
    const first = t.first.map((f, i) => ({ ...f, figures: [f.figures[0]!, fig("e1", i === 3 ? 880 : 900)] }));
    const faults = unbeatenMoves({ ...t, first, cues: [t.cues[0]!].map((c) => ({ ...c, beats: [{ beat: "pose", who: "player", pose: "strike" }] })) });
    expect(faults.map((f) => f.code)).toContain("screen.stage-unbeaten-move");
    expect(faults[0]!.text).toMatch(/e1 moved .* though no cue of the replay named it/);
  });

  it("catches a figure that moves after the page came to rest", () => {
    const t = good();
    const first = t.first.map((f, i) => (i === 11 ? { ...f, figures: [fig("player", 214), f.figures[1]!] } : f));
    expect(unbeatenMoves({ ...t, first }).map((f) => f.code)).toEqual(["screen.stage-moves-at-rest"]);
  });

  it("lets a figure take a new place after a fall re-lays the scene", () => {
    const t = good();
    const first = t.first.map((f, i) => ({ ...f, figures: [f.figures[0]!, fig("e2", i >= 6 ? 760 : 1000)] }));
    const cues = [...t.cues, { beats: [{ beat: "defeat", who: "e1" }], at: 500, dur: 100, snap: false, replay: 1 }];
    expect(unbeatenMoves({ ...t, first: first.map((f, i) => ({ ...f, cues: i >= 5 ? 3 : f.cues })), cues })).toEqual([]);
  });

  it("catches a page whose 2D stage drew nothing, or which drew the 3D stage, where the game's own may not draw", () => {
    const ok: StageFallbackRead = { how: "nowebgl", scene: ["player", "e1"], drawn: ["player", "e1"], theatre: false };
    expect(fallbackFaults(ok)).toBeNull();
    expect(fallbackFaults({ ...ok, drawn: ["player"] })?.text).toMatch(/drew no e1/);
    expect(fallbackFaults({ ...ok, how: "nowebgl2", theatre: true })?.text).toMatch(/with no WebGL2, the page drew the game's 3D stage/);
    expect(fallbackFaults({ ...ok, scene: [], drawn: [] })?.code).toBe("screen.stage-no-fallback");
  });
});
