// A pictured attack pose is held through the wind-up into the blow and the blow's window (stage/director.ts
// `pictureAttack`). Regression (ask T7-attack-hold, the third game's slice, 2026-12-11): the stage swapped
// to the Counting Man's pictured attack only round contact, about one frame in ten of its move, so the pose a game draws
// as its worst was hardly seen. A stand-in keeps its rest pose until contact, as before.

import { describe, expect, it } from "vitest";

import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

/** The share of a foe's move, from its attack's start until the replay ends, drawn in an attack pose; and its first frame in one. */
function attackShare(art: "duelist" | "blob", motion: "full" | "lively"): { readonly share: number; readonly first: number; readonly hit: number } {
  const m = mount([{ id: "e1", art, weight: "heavy" }], { motion });
  m.run(3000);
  const t0 = m.now();
  m.play(act("e1", "hero", { amount: 6 }));
  let frames = 0;
  let inPose = 0;
  let first = Number.NaN;
  for (let i = 0; i < 1000 && m.replayer.busy(); i++) {
    m.run(16);
    const t = m.now();
    const pose = m.driver.director.rigs.get("e1")!.pose.at(t);
    frames++;
    if (pose === "attack" || pose === "attack2") {
      inPose++;
      if (Number.isNaN(first)) first = t - t0;
    }
  }
  const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t;
  return { share: inPose / Math.max(1, frames), first, hit: hit - t0 };
}

describe("a pictured attack", () => {
  for (const motion of ["full", "lively"] as const)
    it(`is held through the wind-up into the blow, at ${motion === "full" ? "light" : motion}`, () => {
      const r = attackShare("duelist", motion);
      expect(r.first, "the pose shows before the blow lands").toBeLessThan(r.hit - 100);
      expect(r.share, "of the move drawn in the attack").toBeGreaterThan(0.35);
    });

  it("is never a stand-in's: a figure with no pictured attack keeps its rest pose until contact", () => {
    const r = attackShare("blob", "full");
    expect(Number.isNaN(r.first) || r.first >= r.hit - 20).toBe(true);
  });
});
