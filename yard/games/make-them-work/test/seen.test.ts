// A turn is seen for as long as it plays. Regression (2026-12-27): the numbers a step ends with had no beat of their own, so they were laid as
// the turn began and took it off the page before a frame of it was drawn: no turn, no night of overtime and no win was ever seen.

import { expect, test } from "vitest";
import { layoutReplay } from "../../../packages/shell/src/stage/timeline.ts";
import { cues } from "../client/cues.ts";
import { type Shape, engine } from "../client/engine.ts";

test("what comes after a turn waits until the turn has played", () => {
  let s = engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh), turns = 0;
  for (let i = 0; i < 400 && turns < 6; i++) {
    const obs = engine.observe(s), keys = engine.legal(obs).map((l) => l.key), key = keys.find((k) => k === "f:ot") ?? keys[0]!, r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown: r.log, panels: [] }, { engine, cues, obs, before: obs, timing: { level: "lively", reach: () => 0 } }, "normal");
    for (const [j, c] of laid.entries()) if (c.cue.t === "event" && c.cue.event.e === "moment") {
      turns++;
      expect(c.cue.event.shown.ms).toBeGreaterThan(100);
      expect(laid[j + 1]!.at - c.at).toBe(c.cue.event.shown.ms);
    }
    s = r.state;
  }
  expect(turns).toBeGreaterThan(3);
});
