// The HX check's own plants for the 3D stage's contract (gfx/stage-contract.ts): a stage that shoves the second foe
// whenever the first is hit (a move no cue of its own names, as a stage that read the game's state would), and one
// whose figure settles a step after the page came to rest.

import { describe, expect, it } from "vitest";
import type { StageFrame, StageTrack } from "../stage-contract.ts";
import { unbeatenMoves } from "../stage-contract.ts";

const fig = (id: string, x: number) => ({ id, pose: "idle", x, y: 480, alpha: 1, box: { x: x - 40, y: 300, w: 80, h: 180 } });
const track = (frames: StageFrame[]): StageTrack => ({
  drawn: "theatre",
  query: "?theatre=hxck",
  from: "fight",
  key: "play:1",
  stepMs: 50,
  first: frames,
  second: frames,
  cues: [{ beats: [{ beat: "pose", who: "player", pose: "jab", as: "play" }, { beat: "attack", who: "player", at: ["e1"] }, { beat: "hit", who: "e1" }], at: 0, dur: 400, snap: false, replay: 1 }],
});

describe("the HX check: a 3D stage's moves", () => {
  it("names a foe moved when another was hit, which no cue named", () => {
    const frames = Array.from({ length: 12 }, (_, i): StageFrame => ({ figures: [fig("player", 200), fig("e1", 800), fig("e2", i >= 4 ? 1010 : 1000)], cues: i === 0 ? 0 : 1, busy: i < 9 }));
    const f = unbeatenMoves(track(frames));
    expect(f.map((x) => x.code)).toEqual(["screen.stage-unbeaten-move"]);
    expect(f[0]!.text).toMatch(/^e2 moved from 1000,480 to 1010,480 though no cue of the replay named it$/);
  });

  it("names a figure that settles after the page came to rest", () => {
    const frames = Array.from({ length: 14 }, (_, i): StageFrame => ({ figures: [fig("player", i >= 12 ? 204 : 200), fig("e1", 800)], cues: i === 0 ? 0 : 1, busy: i < 6 }));
    expect(unbeatenMoves(track(frames)).map((x) => x.code)).toEqual(["screen.stage-moves-at-rest"]);
  });
});
