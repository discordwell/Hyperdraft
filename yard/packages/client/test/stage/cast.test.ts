// Every person of the 3D cast (src/stage/cast/) stands where their painting does and can be drawn six at a time.

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PEOPLE } from "../../src/stage/cast/index.ts";
import { Body } from "../../src/stage/cast/kit.ts";

type Placed = { readonly canvas: readonly [number, number]; readonly baseline: number; readonly anchor: number; readonly poses: readonly string[] };
const finals = new URL("../../../../../art-runs/yard-noir/final/B-frozen-story3/manifest.json", import.meta.url);
const placed = existsSync(finals) ? (JSON.parse(readFileSync(finals, "utf8")) as { readonly characters: Readonly<Record<string, Placed>> }).characters : null;

describe.each(Object.entries(PEOPLE))("%s", (id, who) => {
  const body = new Body(who.frame);
  who.build(body);
  const { geometry, paintings } = body.cast(who.frame.canvas);

  it("is light enough to stand among six", () => {
    expect(geometry.index!.count / 3).toBeLessThan(24_000);
  });

  it("has no point that is not a place", () => {
    for (const name of ["position", "normal", "lit", "stood", "stood1", "stood2", "stood3"]) expect(geometry.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
  });

  it("strikes the painting the stage names, whole, however far the lunge is", () => {
    const rig = body.rig();
    paintings.forEach((pose, k) => {
      rig.animate(0, pose === "idle" ? 0 : 0.3, pose === "hit" ? 1 : 0, pose);
      expect(rig.held.getComponent(k), pose).toBeCloseTo(1);
    });
  });

  it.runIf(placed !== null)("is framed as the painting is, and names only paintings there are", () => {
    const art = placed![id]!;
    expect([who.frame.anchor, who.frame.baseline, ...who.frame.canvas]).toEqual([art.anchor, art.baseline, ...art.canvas]);
    for (const pose of paintings) expect(art.poses).toContain(pose);
  });
});
