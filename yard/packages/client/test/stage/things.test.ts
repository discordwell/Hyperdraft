// What Augie strikes with where it is not his fist (shared/theme/poses.ts `THING_OF`, stage/things.ts): the thing whose
// sound the card has is the thing in his hand, a gun is fired from where he stands, and any other meets the man.

import { describe, expect, it } from "vitest";
import type { ThingId } from "../../src/shared/theme/poses.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";

const scene = (x: number): StageScene => ({
  width: 1440, height: 900, act: 1, caseId: "c", plateKey: "bg/case/c", raining: false, picture: { x: 0, y: 0, w: 1440, h: 810 }, unit: 810, bandTop: 654, mirror: false, floor: 590,
  augie: { feet: { x: 300, y: 590 }, height: 340, pose: "idle" },
  enemies: [{ uid: 1, id: "goon", role: "minion", feet: { x, y: 590 }, height: 340, slotWidth: 160 }],
  people: [], waiting: [], look: NO_LOOK, reducedMotion: false,
});

/** Augie at 300 and one man at `x`, 340 px high both; he plays an Attack with `thing` in his hand, whose blow is at 500. */
function plays(thing: ThingId, o: { readonly x?: number; readonly blow?: boolean; readonly reduced?: boolean } = {}) {
  const d = new Director({ playPose: () => "boot", attackOf: () => null, playTarget: () => 1, hasArt: () => true, painted: (who) => who === "augie", strikesWith: () => thing });
  d.place(scene(o.x ?? 1000), 0);
  d.reduced = o.reduced === true;
  if (o.blow !== false) d.blowAt = 500;
  d.playCard(7, 100);
  if (o.blow !== false) d.hit(1, 9, 0, "augie", 500, 300);
  d.playEnd(1000);
  const at = (t: number) => sample(d.rigs.get("augie")!, t, { now: 0, reduced: o.reduced === true, drunk: 0, idles: false, level: d.level, scale: 1 });
  return { d, at, kinds: d.fx.map((f) => f.kind) };
}

describe("what he strikes with", () => {

  // Regression (2026-12-24): the Smoking Gun sounded like a gun and was a run and a punch.
  it("a gun is fired from where he stands: level and still before it speaks, and the marks of a shot", () => {
    const { at, kinds } = plays("gun");
    for (let t = 100; t <= 500; t += 20) expect(Math.abs(at(t).x - 300), `at ${t}`).toBeLessThan(30);
    expect(at(420).pose).toBe("boot");
    expect(at(499).x).toBeCloseTo(at(440).x, 0);
    expect(kinds).toEqual(expect.arrayContaining(["muzzle", "tracer", "smoke", "glare"]));
  });
});
