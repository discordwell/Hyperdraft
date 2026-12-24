// A figure's masks on the Pixi stage (stage/actors.ts): a killed figure drains into the floor from the top (§8.5), and a
// figure seen through an opening is clipped to it (ui-v2 D12; screen A4, 2026-12-05). Regression: Pixi 8's `mask`
// reads undefined, not null, when none is set, and both masks were put on only `if (mask === null)`, so neither ever
// was: a killed figure turned to ink and vanished without draining, and the picker waiting at Her Room's window stood
// whole down the wall under it.

import { describe, expect, it } from "vitest";
import { Texture } from "pixi.js";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView } from "../../src/stage/actors.ts";
import type { Rig } from "../../src/stage/director.ts";
import type { Sample } from "../../src/stage/rig.ts";

const ART: PoseArt = { texture: Texture.EMPTY, top: 0, bottom: 200, left: 0, right: 80, feetX: 40, headLeft: 20, headRight: 60, ends: { left: 100, right: 100 }, width: 80, height: 200, mask: null, placed: null, poseScale: 1, status: "real" };

/** An ActorView with its idle loaded (loading reads images, which Node has none of). */
function viewWithArt(): ActorView {
  const v = new ActorView();
  const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
  inner.arts.set("idle", ART);
  inner.idle = ART;
  return v;
}

const rig = (over: Partial<Rig>): Rig => ({ who: 1, kind: "fighter", height: 200, clip: null, ...over }) as Rig;
const at = (over: Partial<Sample>): Sample => ({ x: 500, y: 600, ground: 600, rotation: 0, skew: 0, body: null, sx: 1, sy: 1, pose: "idle", from: null, ink: false, flash: false, drain: 0, pool: 0, value: 1, rim: 0, alpha: 1, lie: 0, ...over });
const FILTERS = { flash: null, ink: null };

describe("a figure's masks", () => {
  it("drains a killed figure from the top, and stands it whole again with nothing to drain", () => {
    const v = viewWithArt();
    v.draw(rig({}), at({ drain: 0.4 }), FILTERS, 0);
    expect(v.draining()).toBe(true);
    v.draw(rig({}), at({ drain: 0 }), FILTERS, 0);
    expect(v.draining()).toBe(false);
  });

  it("clips a figure to the opening it is seen through (the driver in the cab's window), and only while it is", () => {
    const v = viewWithArt();
    const clip = [
      { x: 460, y: 400 },
      { x: 540, y: 400 },
      { x: 540, y: 480 },
      { x: 460, y: 480 },
    ];
    v.draw(rig({ kind: "person", clip }), at({}), FILTERS, 0);
    expect(v.clipped()).toBe(true);
    v.draw(rig({ kind: "person", clip: null }), at({}), FILTERS, 0);
    expect(v.clipped()).toBe(false);
  });
});
