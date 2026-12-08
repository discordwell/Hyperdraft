// Augie faces the subject of the step he works (ui-v2 D14; screen-core-asks item 7; core StepView.faces). Every pose
// is painted facing right and nothing is mirrored (the maintainer's ruling, 2026-12-03: B's light comes from the upper
// left), so the stage turns him only where the finals' manifest lists the pose painted facing left and its file is
// on disk; until then it draws the pose facing right, as it always has. The owner, 2026-12-04: "it should still make
// sense".

import { afterAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { ArtStatus } from "../../src/shared/assets/catalog.ts";
import { drawnPose, initAssets, leftFacing } from "../../src/shared/assets/resolve.ts";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { posesOf } from "../../src/stage/actors.ts";
import { mount, sceneNow } from "./stage-harness.ts";

const AUGIE = { height: 0.42, canvas: [737, 815], baseline: 811, anchor: 360, facing: "right" };
const manifest = (poses: readonly string[]) => ({ style: "B", stage: { spritePxPerUnit: 1882 }, characters: { augie: { ...AUGIE, poses } }, people: {}, backgrounds: {} });
const status = (real: Record<string, string>): ArtStatus => ({ style: "B", source: null, real, standins: {} });

async function art(poses: readonly string[], real: Record<string, string>): Promise<void> {
  await initAssets(noir.content, async () => status(real), async () => manifest(poses));
}

afterAll(async () => {
  await initAssets(noir.content, async () => null, async () => null);
});

describe("Augie's facing", () => {
  it("draws a left-facing pose only where the manifest lists it and its file is on disk", async () => {
    await art(["idle", "lips"], { "char.augie.lips": "char.augie.lips.webp" });
    expect([leftFacing("lips"), drawnPose("lips", "left"), drawnPose("lips", "right")]).toEqual([null, "lips", "lips"]);
    // Listed, but not on disk: still facing right.
    await art(["idle", "lips", "lips.left"], { "char.augie.lips": "char.augie.lips.webp" });
    expect(drawnPose("lips", "left")).toBe("lips");
    // Listed and on disk: the step that faces left turns him; one that faces right does not, nor does another pose.
    await art(["idle", "lips", "lips.left"], { "char.augie.lips": "char.augie.lips.webp", "char.augie.lips.left": "char.augie.lips.left.webp" });
    expect(leftFacing("lips")).toMatch(/char\.augie\.lips\.left\.webp$/);
    expect([drawnPose("lips", "left"), drawnPose("lips", "right"), drawnPose("boot", "left")]).toEqual(["lips.left", "lips", "boot"]);
    expect(posesOf("augie", "augie")).toContain("lips.left");
    expect(posesOf("augie", "augie")).not.toContain("boot.left");
  });

  it("stands him at the wine cellar's Calm her facing right today, and turned to Bridget once the art paints it", async () => {
    await art(["idle", "lips"], {});
    const m = mount({ prune: false });
    m.store.load(referenceSession("v2-cellar-open"));
    m.settle();
    const o = m.store.getSnapshot().obs;
    if (o?.screen.view !== "encounter") throw new Error("not in the cellar");
    expect([o.screen.stage.augie.pose, o.screen.stage.augie.faces]).toEqual(["lips", "left"]);
    expect(sceneNow(m.store)!.augie.pose).toBe("lips");
    await art(["idle", "lips", "lips.left"], { "char.augie.lips.left": "char.augie.lips.left.webp" });
    expect(sceneNow(m.store)!.augie.pose).toBe("lips.left");
  });
});

// Screen A4 (2026-12-05): art top-ups 2 and 3 painted six poses facing left. A step that faces left in a pose the art
// does not paint facing left would draw Augie with his back to what he works, so content may face left only in those.
describe("the steps that face left", () => {
  it("each stands in a pose the art paints facing left", async () => {
    const { EXTRA_AUGIE_POSES } = await import("../../../../games/four-dollars/art/rows.ts");
    const painted = new Set(Object.entries(EXTRA_AUGIE_POSES).flatMap(([p, f]) => (f === "left" ? [p.replace(/\.left$/, "")] : [])));
    expect([...painted].sort()).toEqual(["book", "boot", "force", "lens", "lips", "look"]);
    const left = Object.values(noir.content.cases).flatMap((c) => c.beats.flatMap((b) => b.steps.filter((s) => s.faces === "left").map((s) => `${c.id} ${s.key} ${s.pose}`)));
    expect(left.length).toBeGreaterThan(8);
    for (const s of left) expect(painted.has(s.split(" ")[2]!), s).toBe(true);
  });
});
