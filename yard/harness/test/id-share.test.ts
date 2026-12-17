// A measure on a budget reads fewer runs than its full sample, so "nobody wins" is said only where the runs it read can
// bear it (harness unit ID; the IB check's refuted claim 5). Delve's budgeted census read its starter win 1 of 20 runs
// where its full sample reads 7 of 200: before, players.wins-through faulted "nobody wins" on it and the dud census and
// growth measure read as untrusted. The full sample keeps the count `measure.least-wins` sets.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import wins from "../checks/players/wins-through.check.ts";
import census from "../checks/content/dud-census.check.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import { nobodyWins } from "../checks/content/lab-result.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-id-share-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: "test" };
const POINT = "by the run's end with the starter";

/** A sound census read on a budget: the first player's starter played on `runs` runs, `won` of them won; full sample `full`. */
async function budgeted(won: number, runs: number, full: number) {
  const r = await soundCensus(game, "stub");
  const first = r.players[0]!.name;
  const arms = r.arms.map((a) => {
    if (a.arm.id !== `${first}:base`) return a;
    return { ...a, runs: a.runs.slice(0, runs).map((x, i) => (i < won ? { ...x, result: "won" as const, act: 3, bosses: [1, 2, 3] } : { ...x, result: "lost" as const, act: 2, bosses: [1] })) };
  });
  return { ...r, arms, seeds: { ...r.seeds, runs: full } };
}

describe("the share won on a sample smaller than the measure's full one", () => {
  it("says nobody wins on the full sample by the count, and on fewer runs only where the share's interval is under it", () => {
    // The full sample: the count, as set (measure.least-wins 5 of 200).
    expect(nobodyWins(7, 200, POINT, 200)).toBeNull();
    expect(nobodyWins(5, 200, POINT, 200)).toBeNull();
    expect(nobodyWins(4, 200, POINT, 200)).toMatch(/wins 4 of 200 runs by the run's end/);
    // Delve's budgeted census: 1 of 20 cannot tell a share of 3.5% from one under 2.5%.
    expect(nobodyWins(1, 20, POINT, 200)).toBeNull();
    expect(nobodyWins(0, 20, POINT, 200)).toBeNull();
    expect(nobodyWins(0, 0, POINT, 200)).toBeNull();
    // 0 of 160: the share is at most 2.3% by its 95% interval, under 5 of 200.
    expect(nobodyWins(0, 160, POINT, 200)).toMatch(/wins 0 of 160 runs \(at most 2\.3% by the share's 95% interval, under 5 of the full 200, 2\.5%\) by the run's end/);
    // A caller that names no full sample reads its runs as the whole.
    expect(nobodyWins(4, 20, POINT)).toMatch(/wins 4 of 20 runs/);
  });

  it("faults nothing on a budgeted census of 1 won in 20 of a full 200 (a live game's census, 2026-12-15), and says the sample is too small", async () => {
    const c = plantLab(ctx, "id-share-20", "census", await budgeted(1, 20, 200));
    const v = await wins.run(game, c);
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/wins 1 of 20 runs, a sample of the full 200 too small to say it wins under 5 of 200 \(measure\.least-wins\): faulted nowhere/);
    const d = await census.run(game, c);
    expect(d.evidence).not.toMatch(/untrusted: the measuring player wins/);
    expect(d.state).not.toBe("untrusted");
  });

  it("faults every run lost on the full sample, and not the same runs read as part of a larger one", async () => {
    // The plant's arms hold 120 runs. As the whole sample, 0 of 120 is under the count.
    const whole = plantLab(ctx, "id-share-whole", "census", await budgeted(0, 120, 120));
    expect((await wins.run(game, whole)).faults!.map((f) => f.code)).toEqual(["players.nobody-wins"]);
    // As part of a full 200, 0 of 120 is at most 3.1% by its interval, which does not bear "under 2.5%".
    expect((await wins.run(game, plantLab(ctx, "id-share-part", "census", await budgeted(0, 120, 200)))).faults ?? []).toEqual([]);
  });

  it("reads the growth measure's best drafter on its own runs against the full sample", async () => {
    const r = soundGrowth(game, "stub", { "draft:first": -0.3, "draft:random": -0.2, "draft:table": 0.15, "dead:1": -0.1, "live:1": 0.05 });
    // On a budget each drafter read 20 runs, none past act 1's boss, of a full 200.
    const lost = { ...r, seeds: { ...r.seeds, runs: 200 }, arms: r.arms.map((a) => ({ ...a, runs: a.runs.slice(0, 20).map((x) => ({ ...x, result: "lost" as const, bosses: [] })) })) };
    const v = await growth.run(game, plantLab(ctx, "id-share-growth", "growth", lost));
    expect(v.evidence).not.toMatch(/untrusted: the measuring player wins/);
    expect(v.evidence).toMatch(/table against none .* on 20 runs/);
    // The same reading as the full sample: untrusted, by the count.
    const whole = { ...lost, seeds: { ...lost.seeds, runs: 20 } };
    const w = await growth.run(game, plantLab(ctx, "id-share-growth-full", "growth", whole));
    expect(w.state).toBe("untrusted");
    expect(w.evidence).toMatch(/untrusted: the measuring player wins 0 of 20 runs past act 1's boss/);
  });
});
