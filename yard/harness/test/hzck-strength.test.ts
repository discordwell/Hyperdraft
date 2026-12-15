// The checker's plants for LN380 (brief 5.46: "No one card should be run-winning by itself", and a card far stronger
// than the rest is allowed; harness unit HZ check), on a map game and plants of its own:
// - a card that wins every Hard run with nothing taken after it and whose later fights cost a tenth of its first act's
//   fails `balance.no-cruise`, named; a card as strong by runs won whose later fights cost what rising foes cost does not;
// - a starter card far stronger than the rest is listed by `bold.far-stronger` for tuning and fails nothing, and the
//   check is an advisory, so no gate opens a round for it.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import farStronger from "../checks/bold/far-stronger.check.ts";
import noCruise from "../checks/balance/no-cruise.check.ts";
import { costedCensus } from "../plants/balance/pick-carries-run.plant.ts";
import starter from "../plants/bold/far-stronger-starter.plant.ts";
import { plantLab } from "../plants/content/census-base.ts";
import { centre } from "../../packages/discover/test/fixtures/strength.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

describe("one card that wins a run by itself, one far stronger card (LN380)", () => {
  it("fails no-cruise on the card that cruises, named, and not on an as strong card whose fights keep costing", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-hzck-"));
    try {
      const ctx: Ctx = { gameId: "stub-map", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const game = await loadGame("stub-map");
      const { rewardPool } = await import("../../packages/discover/src/index.ts");
      const pool = rewardPool(game);
      // The pool's last two cards, so the plant is not the shipped one's first two.
      const [strong, cruise] = pool.slice(-2) as [string, string];
      const r = await costedCensus(game, ctx, (c) => (c === cruise ? { pay: 3, early: 0.25, late: 0.02 } : c === strong ? { pay: 3, early: 0.2, late: 0.35 } : null));
      const v = await noCruise.run(game, plantLab(ctx, "hzck-cruise", "census", r));
      expect(v.state).toBe("fail");
      expect(v.faults!.map((f) => f.path)).toEqual([cruise]);
      expect(noCruise.rows).toEqual(expect.arrayContaining(["LN296", "LN380"]));
      // The same census with no card cruising passes.
      const none = await costedCensus(game, ctx, (c) => (c === cruise || c === strong ? { pay: 3, early: 0.2, late: 0.35 } : null));
      expect((await noCruise.run(game, plantLab(ctx, "hzck-no-cruise", "census", none))).state).toBe("pass");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("lists a starter card far stronger than the rest for tuning, failing nothing, as an advisory", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-hzck-"));
    try {
      const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const made = await starter.make(centre as unknown as Game, ctx);
      const v = await farStronger.run(made.game, made.ctx);
      expect(farStronger.cls).toBe("advisory");
      expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
      expect(v.entries?.length ?? 0).toBeGreaterThan(0);
      expect(v.evidence).toMatch(/for tuning, no fault \(LN380\)/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
