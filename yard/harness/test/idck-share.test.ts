// The ID check's plants for the share rule (harness unit ID, item 2; the check, yard/notes/harness-ID-check.md): the
// checker's own numbers, not the builder's. A measure on a budget says "nobody wins" only where the runs it read bear
// it (lab-result.ts `fewWins`): how often a sound starter (7 of 200, delve's census) is faulted on a budgeted sample,
// how often a dead one (0 of 200) is missed, over twenty seeds of the checker's draw; and the readers fed samples the
// builder's tests do not use.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import wins from "../checks/players/wins-through.check.ts";
import census from "../checks/content/dud-census.check.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import { fewWins, nobodyWins } from "../checks/content/lab-result.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-idck-share-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: "test" };
const FULL = 200;

/** mulberry32: the checker's own draw, seeded. */
const draw = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Runs won of `n` at the true share `p`, by the seed's draw. */
const sample = (seed: number, n: number, p: number): number => {
  const r = draw(seed);
  let won = 0;
  for (let i = 0; i < n; i++) if (r() < p) won++;
  return won;
};

/** The chance the rule faults `n` runs at the true share `p` of a full `full`: exact, by the binomial. */
const faultChance = (n: number, p: number, full = FULL): number => {
  let total = 0;
  let pmf = (1 - p) ** n;
  for (let k = 0; k <= n; k++) {
    if (fewWins(k, n, full) !== null) total += pmf;
    pmf = p === 1 ? 0 : (pmf * (n - k) * p) / ((k + 1) * (1 - p));
  }
  return total;
};

const SIZES = [20, 40, 80, 120, 149, 150, 160, 199, 200] as const;
const SEEDS = Array.from({ length: 20 }, (_, i) => 0x1dc0 + 7919 * i);

describe("the share rule on twenty seeds of the checker's draw", () => {
  it("faults no sound starter on a budgeted sample, and misses a dead one under 150 runs of 200", () => {
    const rows: string[] = [];
    for (const n of SIZES) {
      const sound = SEEDS.filter((s) => fewWins(sample(s, n, 7 / FULL), n, FULL) !== null).length;
      const dead = SEEDS.filter((s) => fewWins(sample(s, n, 0), n, FULL) === null).length;
      const thin = SEEDS.filter((s) => fewWins(sample(s, n, 2 / FULL), n, FULL) === null).length;
      rows.push(`${n} runs: sound (3.5%) faulted ${sound} of 20 (exact ${(100 * faultChance(n, 7 / FULL)).toFixed(2)}%); dead (0%) missed ${dead} of 20 (exact ${(100 * (1 - faultChance(n, 0))).toFixed(0)}%); thin (1%) missed ${thin} of 20 (exact ${(100 * (1 - faultChance(n, 2 / FULL))).toFixed(1)}%)`);
      if (n < FULL) expect(faultChance(n, 7 / FULL)).toBeLessThan(0.01);
      // A dead starter wins none of any sample: it is faulted exactly where 0 of n bears "under 2.5%".
      expect(dead).toBe(n < 150 ? 20 : 0);
    }
    console.log(rows.join("\n"));
    // The full sample keeps the count, as set: a sound starter of 3.5% falls under 5 of 200 about one time in six.
    expect(faultChance(FULL, 7 / FULL)).toBeGreaterThan(0.1);
    expect(faultChance(FULL, 7 / FULL)).toBeLessThan(0.25);
  });

  it("does not fault more on fewer runs of the same share than on the full sample", () => {
    // Monotone in the sample at the share: a sample short of the full one never faults a share the full one passes.
    for (const n of [20, 40, 80, 120, 160, 199])
      for (let k = 0; k <= n; k++) if (fewWins(k, n, FULL) !== null) expect(k / n).toBeLessThan(5 / FULL);
    // The edge the count and the interval meet at: 0 of 199 faults, 1 of 199 does not, 4 of 200 does.
    expect(fewWins(0, 199, FULL)).not.toBeNull();
    expect(fewWins(1, 199, FULL)).toBeNull();
    expect(fewWins(4, 200, FULL)).not.toBeNull();
  });
});

/** A sound census on a budget: the first player's starter on `runs` runs, `won` won, of a full `full`. */
async function budgeted(won: number, runs: number, full: number) {
  const r = await soundCensus(game, "stub");
  const first = r.players[0]!.name;
  const arms = r.arms.map((a) => (a.arm.id !== `${first}:base` ? a : { ...a, runs: a.runs.slice(0, runs).map((x, i) => (i < won ? { ...x, result: "won" as const, act: 3, bosses: [1, 2, 3] } : { ...x, result: "lost" as const, act: 2, bosses: [1] })) }));
  return { ...r, arms, seeds: { ...r.seeds, runs: full } };
}

describe("every reader passes the sample it read", () => {
  it("wins-through and the dud census: 3 of 40 and 4 of 100 of a full 200 fault nothing; 4 of 100 as the whole faults by the count", async () => {
    for (const [won, runs] of [[3, 40], [4, 100]] as const) {
      const c = plantLab(ctx, `idck-share-${won}-${runs}`, "census", await budgeted(won, runs, FULL));
      const v = await wins.run(game, c);
      expect(v.faults ?? []).toEqual([]);
      expect(v.evidence).toContain(`wins ${won} of ${runs} runs, a sample of the full 200 too small`);
      const d = await census.run(game, c);
      expect(d.state).not.toBe("untrusted");
    }
    const whole = plantLab(ctx, "idck-share-whole-100", "census", await budgeted(4, 100, 100));
    expect((await wins.run(game, whole)).faults!.map((f) => f.code)).toEqual(["players.nobody-wins"]);
    const d = await census.run(game, whole);
    expect(d.state).toBe("untrusted");
    expect(d.evidence).toMatch(/untrusted: the measuring player wins 4 of 100 runs by the run's end/);
  });

  it("growth: every drafter 0 past the boss on 120 runs faults as the whole sample, and not as 120 of a full 200", async () => {
    const r = soundGrowth(game, "stub", { "draft:first": -0.3, "draft:random": -0.2, "draft:table": 0.15, "dead:1": -0.1, "live:1": 0.05 });
    const lost = { ...r, arms: r.arms.map((a) => ({ ...a, runs: a.runs.map((x) => ({ ...x, result: "lost" as const, bosses: [] })) })) };
    const whole = await growth.run(game, plantLab(ctx, "idck-growth-whole", "growth", lost));
    expect(whole.state).toBe("untrusted");
    const part = await growth.run(game, plantLab(ctx, "idck-growth-part", "growth", { ...lost, seeds: { ...lost.seeds, runs: FULL } }));
    expect(part.state).not.toBe("untrusted");
    expect(part.evidence).toMatch(/on 120 runs/);
  });

  it("the boss reading, read whole, keeps the count", () => {
    // boss-threatens.check.ts passes no full sample: its fights are the whole sample, so the count stands.
    expect(nobodyWins(4, 12, "against the acts' bosses (fights, here)")).toMatch(/wins 4 of 12 runs/);
    expect(nobodyWins(5, 12, "against the acts' bosses (fights, here)")).toBeNull();
  });
});
