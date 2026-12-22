// The rows brief 5.46 narrowed, as harness unit HZ-b binds them (LN379, LN380). One way on is fine: content.board-ways
// holds only the harder fight offered beside a plain way, and the page that draws a single option as a choice waits on the
// screen check that reads pages. A stronger card is no fault: bold.far-stronger is an advisory reading for the tuning
// stages, and no check reads a card that wins a run by itself.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import farStronger from "../checks/bold/far-stronger.check.ts";
import card from "../plants/bold/far-stronger-card.plant.ts";
import { centre } from "../../packages/discover/test/fixtures/strength.ts";
import { rmSync } from "node:fs";
import { YARD } from "./toy.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

describe("the rows brief 5.46 narrowed", () => {
  it("binds them: board-ways holds the harder fight alone, far-stronger is advisory, a judge holds LN380", async () => {
    const h = await openHarness(join(YARD, "harness"));
    const c = (id: string) => h.registry.checks.get(id)!;
    expect(c("content.board-ways").rows).toEqual(["B5.24-harder-offered"]);
    expect(c("content.board-ways").plants).toEqual(["content.harder-never-beside"]);
    expect(c("bold.far-stronger").cls).toBe("advisory");
    const row = (id: string) => h.rows.find((r) => r.id === id)!;
    for (const id of ["LN296", "LN380"]) expect(row(id).holder.kind).toBe("none");
    expect(row("LN70").holder).toEqual({ kind: "check", id: "bold.far-stronger" });
    // The page with one choice is the screen check's, bound at the merge (harness unit HZ check).
    for (const id of ["B5.21-one-way-board", "LN379"]) expect(row(id).holder).toEqual({ kind: "check", id: "screen.harder-way" });
  });

  it("lists a card far stronger than the rest, failing nothing", async () => {
    const root = testDir("yard-hzb-");
    try {
      const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const strong = await card.make(centre as unknown as Game, ctx);
      const v = await farStronger.run(strong.game, strong.ctx);
      expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
      expect(v.entries?.length).toBe(1);
      expect(v.evidence).toMatch(/for tuning, no fault \(LN380\): .* carries the starter as dealt with nothing arranged/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
