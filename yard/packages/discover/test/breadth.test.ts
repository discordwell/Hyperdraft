// A measure can be stopped at any point and says how far it came: planted decks and players, each run known, on a pool
// that plays no game.

import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { NO_OVERRIDES, PLAYER_CAUSE_LIMITS, seedsOf } from "@yard/sim";
import { MeasureBudget, emptyAgg, judgeGrowth, measureCause, measureGrowth, packStamped, unpackStamped } from "../src/index.ts";
import type { BudgetRead, CauseJob, CauseRun, CensusChunk, CensusJob, GrowthMeasured, Pool, Sampled } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-breadth-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const FULL = 80;
const SEEDS = seedsOf("dev", FULL, 0);
/** Seconds a part takes, here. */
const PART = 100;
type Of<J> = (job: J, seed: number, i: number) => CauseRun;

/** Tells the runs of each part instead of playing them, keeps them as the cache does, and stops after `stop` parts. */
class PlantPool<J extends { readonly seeds: readonly number[] }> {
  readonly workers = 0;
  onPlayed: ((kind: string, ms: number) => void) | null = null;
  stop = Infinity;
  readonly played: J[] = [];
  private readonly kept = new Map<string, CensusChunk>();
  private readonly of: Of<J>;
  constructor(of: Of<J>) {
    this.of = of;
  }
  threadSeconds = (): number => this.played.length * PART;
  isCached = (_: string, job: J): boolean => this.kept.has(JSON.stringify(job));
  costed = async (kind: string, job: J): Promise<{ result: CensusChunk; ms: number; cached: boolean }> => {
    const key = JSON.stringify(job);
    const kept = this.kept.get(key);
    if (kept !== undefined) return { result: kept, ms: 0, cached: true };
    if (this.played.length >= this.stop) throw new Error("stopped");
    const result = { runs: job.seeds.map((s) => this.of(job, s, SEEDS.indexOf(s))), agg: emptyAgg() };
    this.kept.set(key, result);
    this.played.push(job);
    this.onPlayed?.(kind, PART * 1000);
    return { result, ms: PART * 1000, cached: false };
  };
}
const run = (seed: number, fights: number, won: boolean): CauseRun => ({ seed, result: won ? "won" : "lost", act: 1, fights, score: fights, acts: [{ act: 1, raises: 0, gold: 0, hp: 0, maxHp: 1, fights }], bosses: [], encounters: fights, stalled: false, taken: 0, skipped: 0 });

/** Whether taking cards pays, where the first card costs about two fights, any card none at all, each card added one, and a judge's cards bring about `judged`. */
const growthPool = (judged: number) =>
  new PlantPool<CensusJob>((job, seed, i) => {
    const { draft, added } = job.arm;
    const brings = (draft === "first" ? -2 : draft === "judged" ? judged : 0) - added.length;
    return run(seed, 10 + (seed % 5) + (brings === 0 ? 0 : brings + (i % 2) / 2), false);
  });
async function growth(pool: PlantPool<CensusJob>, budget: MeasureBudget, per = 10) {
  const written: { text: string; read: BudgetRead }[] = [];
  pool.onPlayed = (_, ms) => budget.charge(ms);
  const player = { name: "p", what: "planted", spec: { bot: "greedy" as const } };
  const arms = await measureGrowth({ pool: pool as unknown as Pool, ref: { module: "test:breadth", export: "game" }, difficulty: "hard", runs: FULL, first: 10, per, seedPool: "dev", from: 0, engine: [], player, live: ["a", "b", "c", "d", "e"], act: 1, budget, log: () => {}, onPass: (a, read) => void written.push({ text: JSON.stringify(packStamped(a)), read }) }).catch(() => null);
  return { written, arms, judged: arms === null ? null : judgeGrowth({ players: [player], act: 1, arms } as unknown as GrowthMeasured) };
}

describe("a measure on a budget", () => {
  // Promise: a reading not settled is told as not settled and settles nothing (2026-12-15).
  it("settles what is far off soon, and says of a deck that changed no run that it does not know", async () => {
    for (const judged of [5, -3]) {
      const pool = growthPool(judged);
      const { written, judged: told } = await growth(pool, new MeasureBudget(null, "k", 10 * PART));
      expect(told).toMatchObject({ open: ["random"], fails: false });
      expect(told!.drafters.find((d) => d.drafter === "judged")!.beats).toBe(judged > 0);
      expect(written.at(-1)!.read.ended).toBe("budget");
      // Each way of taking cards once, then only what was not known.
      expect(pool.played.slice(0, 4).map((j) => j.arm.draft).sort()).toEqual(["first", "judged", "none", "random"]);
      expect(new Set(pool.played.slice(4).map((j) => j.arm.id))).toEqual(new Set(["p:draft:none", "p:draft:random"]));
      expect(pool.played).toHaveLength(10);
    }
  });

  // Bugs 2026-12-15: a measure stopped part way had all runs of its first decks and none of the rest; started again it spent its budget again.
  it("has runs of every deck that decides when it is stopped, and goes on with what is left of its budget", async () => {
    const drafts = (arms: readonly Sampled[]) => Object.fromEntries(arms.filter((a) => a.arm.added.length === 0).map((a) => [a.arm.draft, a.runs.length]));
    // Its budget spent within the first pass.
    expect(drafts((await growth(growthPool(5), new MeasureBudget(null, "k", 4 * PART), 5)).arms!)).toEqual({ none: 5, first: 5, random: 5, judged: 5 });

    const file = join(dir, "budget.json");
    const pool = growthPool(5);
    pool.stop = 7;
    const stopped = await growth(pool, new MeasureBudget(file, "k", 10 * PART));
    expect(stopped.arms).toBeNull();
    expect(drafts(unpackStamped(JSON.parse(stopped.written.at(-1)!.text)) as Sampled[])).toEqual({ none: 20, first: 10, random: 20, judged: 10 });
    pool.stop = Infinity;
    await growth(pool, new MeasureBudget(file, "k", 10 * PART));
    expect(pool.played).toHaveLength(10);
    expect(MeasureBudget.spentOf(file, "k")).toBe(10 * PART);
    expect(new MeasureBudget(file, "another game", 10 * PART).before).toBe(0);
  });

  // Promise: a player that a wider search beats is named as the cause of what a measure reads, and none is while it is not known (2026-12-15).
  it("names the player as the cause where a wider search beats it, and nobody where that is not settled", async () => {
    const cause = async (beaten: (i: number) => number, budget: MeasureBudget | null, wins = (job: CauseJob, i: number): boolean => i % 2 === 0) => {
      const pool = new PlantPool<CauseJob>((job, seed, i) => ({ ...run(seed, 9, wins(job, i)), ...(job.spec.watch === undefined ? {} : { watch: { read: 20, beaten: Array.from({ length: beaten(i) }, (_, turn) => ({ fight: 0, turn, gain: 2, made: "a", wider: "b" })), chance: 0 } }) }));
      pool.onPlayed = (_, ms) => budget?.charge(ms);
      return measureCause({ pool: pool as unknown as Pool, game: { module: "test:cause", export: "game" }, gameId: "g", spec: { bot: "t2", t2: { beam: 2, maxNodes: 10 } }, difficulty: "hard", overrides: NO_OVERRIDES, seeds: SEEDS, arm: "a", limits: PLAYER_CAUSE_LIMITS, headline: "runs won", first: 10, per: 5, budget, log: () => {} });
    };
    // Beaten on a tenth of its turns; and on one turn in forty, beside a line of one in fifty.
    expect((await cause(() => 2, null)).verdict).toBe("player");
    // Beaten on none, but it wins no run, and one that takes the first card of every reward does.
    expect((await cause(() => 0, null, (job, i) => job.spec.draft !== undefined && i % 3 !== 0)).verdict).toBe("player");
    expect(await cause((i) => (i % 2 === 0 ? 1 : 0), new MeasureBudget(null, "k", 10 * PART))).toMatchObject({ verdict: "open", budget: { ended: "budget" } });
  });
});
