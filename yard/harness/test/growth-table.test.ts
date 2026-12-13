// The growth measure's table drafter reads the census of the content it measures (ask beast T5-growth-table): at the
// third game's T5 gates (r5, r6) the growth measure was made before the census after a change of content, so its table
// read "none: the census ... read other content" and its table arm was dropped though the gate then made the census.
// `balance.growth-pays` makes the census first, and reads again a growth result whose table found no census of its
// content while one is beside it now.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-growth-table-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const PAYS = { "draft:first": -0.3, "draft:random": -0.2, "draft:table": 0.15, "dead:1": -0.1, "live:1": 0.05 };

async function planted(table: string): Promise<Ctx> {
  const c = plantLab(ctx, `table-${table.slice(0, 4)}`, "census", await soundCensus(game, "stub"));
  writeFileSync(join(c.runs!, "stub", "lab", "growth.json"), JSON.stringify({ ...soundGrowth(game, "stub", PAYS), table }));
  return c;
}

describe("the growth measure's table beside a census of its content", () => {
  it("is read again when its table drafter found no census of this content", async () => {
    const v = await growth.run(game, await planted("none: the census at runs/stub/lab/census.json read other content"));
    expect((v.faults ?? []).map((f) => f.code)).toContain("content.stale-growth");
    expect(v.faults!.find((f) => f.code === "content.stale-growth")!.message).toMatch(/its table drafter took nothing .* the census of this content is beside it now/);
  });

  it("is read as it is when its table read the census", async () => {
    const v = await growth.run(game, await planted("the census's pay for strongest, runs/stub/lab/census.json"));
    expect((v.faults ?? []).map((f) => f.code)).not.toContain("content.stale-growth");
  });
});
