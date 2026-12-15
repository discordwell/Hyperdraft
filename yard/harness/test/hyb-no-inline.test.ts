// No measure is made in line inside `advance` (harness unit HY, gap 1a; builder B's readers). On 2026-12-14 a gate's
// measures job failed twice, the gate fell back to making the measures inside `pnpm yard advance`, and a census of
// 1,200 chunks ran five hours there, printing nothing, unseen by `pnpm yard status`, with no clean way to stop it.
// `advance` now runs a gate's checks with YARD_NO_INLINE_MEASURE=1: a check that finds its measure missing or stale
// makes nothing and reads `verdict.harness-unread`, which holds its stage with no round. Run by hand, it still makes it.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Check, Ctx, Game, Verdict } from "../checks/types.ts";
import dudCensus from "../checks/content/dud-census.check.ts";
import bossThreatens from "../checks/content/boss-threatens.check.ts";
import growthPays from "../checks/balance/growth-pays.check.ts";
import noCruise from "../checks/balance/no-cruise.check.ts";
import poolSeen from "../checks/balance/pool-seen.check.ts";
import poolSeenCensus from "../checks/content/pool-seen-census.check.ts";
import winsThrough from "../checks/players/wins-through.check.ts";
import farStronger from "../checks/bold/far-stronger.check.ts";
import everyFightEnds from "../checks/fights/every-fight-ends.check.ts";
import { HARNESS_UNREAD, NO_INLINE_MEASURE } from "../run/verdict.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const YARD = fileURLToPath(new URL("../..", import.meta.url));
const runs = mkdtempSync(join(tmpdir(), "yard-no-inline-"));
afterAll(() => rmSync(runs, { recursive: true, force: true }));
beforeEach(() => void (process.env[NO_INLINE_MEASURE] = "1"));
afterEach(() => void delete process.env[NO_INLINE_MEASURE]);
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
// The gate's own context (no plant): before, each of these made its measure here, in line.
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: YARD, runs, stamp: STAMP, workers: 1, plant: null };
const unread = (v: Verdict) => (v.faults ?? []).filter((f) => f.code === HARNESS_UNREAD);

describe("inside advance, a check makes no measure in line", () => {
  const checks: readonly [Check, string][] = [
    [dudCensus, "the census measure"],
    [winsThrough, "the census measure"],
    [noCruise, "the census measure"],
    [growthPays, "the growth measure"],
    [bossThreatens, "the boss measure"],
    [poolSeen, "the pool-seen measure"],
    [poolSeenCensus, "the pool-seen measure"],
    [farStronger, "the strength measure"],
    [everyFightEnds, "the reading of fights that cannot end"],
  ];
  for (const [check, what] of checks)
    it(`${check.id}: reads ${what} as not made, holds, and writes nothing`, async () => {
      const v = await check.run(game, ctx);
      expect(v.state).not.toBe("pass");
      const u = unread(v);
      expect(u.length).toBeGreaterThan(0);
      expect(u[0]!.message).toContain(`nothing examined: the harness cannot read ${what}: its gate's measures job did not make it for this tree, and advance makes no measure in line`);
      expect(existsSync(join(runs, "stub", "lab"))).toBe(false);
    }, 120_000);
});
