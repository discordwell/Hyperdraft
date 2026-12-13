// `bold.routes` beside the scaling measure's reading at the tier a run reaches (asks delve T3-routes-tier,
// A3-scaler-as-run-plays): a scaler that counts raised cards reads dead in the starter as dealt (the second game's
// Temper, which the owner found the strongest thing in the game), so a route found only at the run's tier counts, said
// as found there; a reading at that tier of other content counts nothing and says why.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import routes from "../checks/bold/routes.check.ts";
import { plantRoutes, scalerRead, soundRoutes } from "../plants/bold/routes-base.ts";
import { TARGETS } from "../targets.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-routes-tier-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

/** The starter's reading with one route (b's scaler dead), and a reading at tier 2 where b rides with its partner. */
function planted(tierContent?: string): Ctx {
  const f = soundRoutes(game, "stub");
  const line = TARGETS["routes.line"].value;
  const dead = { alone: 1, filler: 1, partners: 1.2, without: 1 };
  const arranged = { alone: line / 2, filler: line / 2 + 0.1, partners: line * 1.6, without: line / 2 };
  const starter = { ...f.result, reads: f.result.reads.map((r) => (r.scaler.id === f.b ? scalerRead(f.b, [f.pb], dead) : r)) };
  const c = plantRoutes(ctx, `tier-${tierContent ?? "same"}`, starter);
  const tier = { ...f.result, reads: [scalerRead(f.b, [f.pb], arranged)], tier: { tier: 2, from: "the highest tier a run reaches" }, ...(tierContent === undefined ? {} : { contentHash: tierContent }) };
  writeFileSync(join(c.runs!, "stub", "lab", "routes-tier.json"), JSON.stringify(tier));
  return c;
}

describe("bold.routes with the reading at a run's tier", () => {
  // The HW check (2026-12-13): the reading at a run's tier was built and no stage was told to make it, so A3 and A6
  // read the starter's alone. Their briefs now name the command.
  it("is named in the briefs of the stages it reads at, with its command", async () => {
    const { briefIndex } = await import("../brief/generate.ts");
    const index = await briefIndex();
    for (const stage of ["A3", "A6"] as const) expect(index.checks[stage]!.find((c) => c.id === "bold.routes")?.needs).toMatch(/discover:routes --game <game> --tier reached --out runs\/<game>\/lab\/routes-tier\.json/);
  });

  it("counts a route found only at the tier, and says so", async () => {
    const v = await routes.run(game, planted());
    expect(codes(v)).toEqual([]);
    expect(v.value).toBe(2);
    expect(v.evidence).toMatch(/at tier 2 \(the highest tier a run reaches\), routes found there alone: /);
  });

  it("counts nothing from a reading at the tier of other content, and says why", async () => {
    const v = await routes.run(game, planted("other"));
    expect(codes(v)).toEqual(["bold.few-routes"]);
    expect(v.evidence).toMatch(/was not read: the measure read content other/);
  });
});
