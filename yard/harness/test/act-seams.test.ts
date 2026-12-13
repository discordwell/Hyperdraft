// content.act-seams (BRIEF 5.14, "cutscenes in between acts"; ask delve T7-map-gate-zero): every seam between acts plays
// a scene, read from the content. It passes the first game's acts, asks nothing of one act, and fails its plant.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check, { seamsOf } from "../checks/content/act-seams.check.ts";
import bare from "../plants/content/seam-bare.plant.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };

describe("content.act-seams", () => {
  it("passes the first game's three acts: a closing or an opening at each seam", async () => {
    expect(seamsOf(noir as unknown as Game)).toEqual([{ from: 1, to: 2, shown: true }, { from: 2, to: 3, shown: true }]);
    const v = await check.run(noir as unknown as Game, ctx);
    expect(v).toMatchObject({ state: "pass", examined: 2 });
  });

  it("asks nothing of one act", async () => {
    expect(await check.run(scaffold as unknown as Game, ctx)).toMatchObject({ state: "pass", examined: 0, evidence: "one act: no seam between acts yet" });
  });

  it("fails acts that end with no scene", async () => {
    for (const g of [scaffold, noir] as unknown as Game[]) {
      const made = await bare.make(g, ctx);
      const v = await check.run(made.game, made.ctx);
      expect(v.state).toBe("fail");
      expect(v.faults![0]!.message).toMatch(/^act 1 ends and act 2 begins with no scene/);
    }
  });
});
