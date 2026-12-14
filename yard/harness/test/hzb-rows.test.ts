// The rows brief 5.46 narrowed, as harness unit HZ-b binds them (LN379, LN380). One way on is fine: content.board-ways
// holds only the harder fight offered beside a plain way, and the page that draws a single option as a choice waits on the
// screen check that reads pages. A stronger card is no fault: bold.far-stronger is an advisory reading for the tuning
// stages, and a card that wins a run by itself is balance.no-cruise's, which still fails its plant.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import { loadGame } from "../cmd/check.ts";
import farStronger from "../checks/bold/far-stronger.check.ts";
import noCruise from "../checks/balance/no-cruise.check.ts";
import carries from "../plants/balance/pick-carries-run.plant.ts";
import card from "../plants/bold/far-stronger-card.plant.ts";
import dudCensus from "../checks/content/dud-census.check.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { centre } from "../../packages/discover/test/fixtures/strength.ts";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { YARD } from "./toy.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };

describe("the rows brief 5.46 narrowed", () => {
  it("binds them: board-ways holds the harder fight alone, far-stronger is advisory, no-cruise holds LN380", async () => {
    const h = await openHarness(join(YARD, "harness"));
    const c = (id: string) => h.registry.checks.get(id)!;
    expect(c("content.board-ways").rows).toEqual(["B5.24-harder-offered"]);
    expect(c("content.board-ways").plants).toEqual(["content.harder-never-beside"]);
    expect(c("bold.far-stronger").cls).toBe("advisory");
    expect(c("balance.no-cruise").rows).toEqual(expect.arrayContaining(["LN296", "LN380"]));
    const row = (id: string) => h.rows.find((r) => r.id === id)!;
    expect(row("LN380").holder).toEqual({ kind: "check", id: "balance.no-cruise" });
    expect(row("LN70").holder).toEqual({ kind: "check", id: "bold.far-stronger" });
    // The page with one choice is the screen check's, bound at the merge (harness unit HZ check).
    for (const id of ["B5.21-one-way-board", "LN379"]) expect(row(id).holder).toEqual({ kind: "check", id: "screen.harder-way" });
  });

  // LN378: a reading kept from an earlier content after a fix round is never shown as fresh.
  it("names the content a kept census reading was read on in the fault it raises", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-hzb-"));
    try {
      const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const stub = await loadGame("stub");
      const { rewardPool, packStamped } = await import("../../packages/discover/src/index.ts");
      const dud = rewardPool(stub)[0]!;
      const r = await soundCensus(stub, "stub", (c) => (c === dud ? { pay: -0.35 } : null));
      const kept = r.arms.map((a) => ({ ...a, read: a.arm.added.includes(dud) ? { on: "0123456789abcdef", at: "2026-12-13T10:00:00.000Z" } : { on: r.contentHash, at: "2026-12-14T10:00:00.000Z" } }));
      const making = { version: 1, mode: "changed", whyAll: null, made: [], stood: [], sample: null, replay: null, lines: ["census: 2 of 2 arms kept"] };
      const v = await dudCensus.run(stub, plantLab(ctx, "content.dud-card", "census", { ...r, arms: packStamped(kept), making }));
      const f = v.faults!.filter((x) => x.code === "content.dud-card");
      expect(f.length).toBeGreaterThan(0);
      for (const x of f) expect(x.message).toContain("(read on content 0123456789abcdef of 2026-12-13, kept: what it rests on did not change past the measure's noise)");
      expect(v.evidence).toContain("census: 2 of 2 arms kept");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("fails a card that wins the run by itself and lists a card far stronger than the rest, failing nothing", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-hzb-"));
    try {
      const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null };
      const stub = await loadGame("stub");
      const run = await carries.make(stub, ctx);
      const cruise = await noCruise.run(run.game, run.ctx);
      expect(cruise.state).toBe("fail");
      expect(cruise.faults!.map((f) => f.code)).toEqual(["balance.pick-carries-run"]);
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
