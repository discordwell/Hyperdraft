// A measure usable at any point, on a budget (harness unit IB; src/breadth.ts), on planted arms whose every run is known
// (a pool that plays no game, each chunk's runs written from its arm and seed):
// - a planted dud (2 fights a run worse than the dead card) is settled below the line by the first pass;
// - a planted strong card (5 better) is settled above it by the first pass, and neither gets more runs;
// - a card at the line (its runs alternate one fight either side of it) is never settled: at the budget's end it is
//   written as not settled with its runs and interval;
// - the result written after each pass parses;
// - a start stopped part way and a new start spend one budget, not two;
// - a sample in which a card changed no run does not settle it.

import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { seedsOf } from "@yard/sim";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { MeasureBudget, emptyAgg, packStamped, settleEst, settledAt, unpackStamped } from "../src/index.ts";
import type { BudgetRead, CensusChunk, CensusJob, CensusRun, Pool, Sampled } from "../src/index.ts";
import { playCards } from "./fixtures/card-arms.ts";
import { testDir } from "../../tmp/src/test.ts";

const LINE = 0.1;
const FULL = 80;
const SEEDS = seedsOf("dev", FULL, 0);
const AT = new Map(SEEDS.map((s, i) => [s, i] as const));
/** What every run of a deck holds, by seed: it cancels in every pair. */
const base = (seed: number): number => (seed * 7919) % 13;
/** A card's effect on a run, by the card an arm adds: a dud costs 2, a strong card adds 5, a card at the line adds the line and one either way. */
const effect = (card: string, seed: number): number => {
  const i = AT.get(seed)!;
  if (card === "dud") return -2 + (i % 2 === 0 ? 0.5 : -0.5);
  if (card === "strong") return 5 + (i % 3 === 0 ? 0.6 : -0.3);
  if (card === "line") return LINE + (i % 2 === 0 ? 1 : -1);
  return 0;
};
const run = (seed: number, score: number): CensusRun => ({ seed, result: "lost", act: 1, fights: Math.max(0, Math.floor(score)), score: Math.round(score * 1000) / 1000, acts: [], bosses: [] });

/** A pool that plays no game: each chunk's runs from its arm's card and its seeds; each chunk played costs `ms`. Stops after `stopAfter` played. */
class PlantPool {
  readonly workers = 0;
  onPlayed: ((kind: string, ms: number) => void) | null = null;
  readonly cache = new Map<string, CensusChunk>();
  readonly played: string[] = [];
  stopAfter = Infinity;
  readonly ms = 100_000;
  private key = (input: unknown): string => JSON.stringify(input);
  isCached(_kind: string, input: unknown): boolean {
    return this.cache.has(this.key(input));
  }
  async costed(_kind: string, input: unknown): Promise<{ result: CensusChunk; ms: number; cached: boolean }> {
    const hit = this.cache.get(this.key(input));
    if (hit !== undefined) return { result: hit, ms: 0, cached: true };
    if (this.played.length >= this.stopAfter) throw new Error("stopped: the wall budget");
    const job = input as CensusJob;
    const card = job.arm.added.find((c) => c !== "census_dead") ?? "";
    const chunk: CensusChunk = { runs: job.seeds.map((s) => run(s, base(s) + effect(card, s))), agg: emptyAgg() };
    this.cache.set(this.key(input), chunk);
    this.played.push(`${job.arm.id}@${job.seeds[0]}`);
    this.onPlayed?.("census", this.ms);
    return { result: chunk, ms: this.ms, cached: false };
  }
}

const players = [{ name: "p", what: "a planted player", spec: { bot: "greedy" as const } }];
const CARDS = ["dud", "strong", "line"];
const ref = { module: "test:ib-plants", export: "game" };
const root = testDir("yard-ib-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

/** The planted arms on `pool`, with `budget` thread-seconds (null: none); every result each pass wrote. */
async function cards(pool: PlantPool, budget: MeasureBudget | null): Promise<{ arms: Sampled[]; written: { text: string; arms: readonly Sampled[]; read: BudgetRead }[] }> {
  const written: { text: string; arms: readonly Sampled[]; read: BudgetRead }[] = [];
  pool.onPlayed = (_k, ms) => budget?.charge(ms);
  const arms = await playCards({ pool: pool as unknown as Pool, ref, players, cards: CARDS, runs: FULL, first: 10, per: 10, line: LINE, budget, onPass: (a, read) => void written.push({ text: JSON.stringify(packStamped(a)), arms: a, read }) });
  return { arms, written };
}

/** Where each card of a written result lies against the line. */
const settled = (arms: readonly Sampled[]): Record<string, string | undefined> => Object.fromEntries(arms.filter((a) => a.arm.added[0] !== "census_dead").map((a) => [a.arm.added[0], a.sample.reading?.settled]));
const back = (text: string): Sampled[] => unpackStamped(JSON.parse(text)) as Sampled[];
const runsOf = (arms: readonly Sampled[], id: string): number => arms.find((a) => a.arm.id === id)?.runs.length ?? 0;

describe("a measure usable at any point, on a budget", () => {
  // Promise: a reading not settled is said and settles nothing, and a measure ends at its budget (2026-12-15).
  it("settles a planted dud and a strong card in the first pass, and leaves a card at the line open", async () => {
    const pool = new PlantPool();
    // Ten chunks: the first pass (dead and three cards), then the line card and its reference widened, twice.
    const budget = new MeasureBudget(join(root, "one.json"), "k", 10 * 100);
    const { arms, written } = await cards(pool, budget);
    expect(settled(back(written[0]!.text))).toEqual({ dud: "below", strong: "above", line: "open" });
    for (const c of ["dud", "strong"]) expect(pool.played.filter((x) => x.startsWith(`p:card:${c}@`))).toHaveLength(1);
    expect(runsOf(arms, "p:card:strong")).toBe(10);
    // The card at the line: widened while the budget lasted, short of the full sample, and open.
    const end = written.at(-1)!;
    expect(end.read.ended).toBe("budget");
    expect(end.read.open).toEqual(["p:card:line"]);
    const line = back(end.text).find((a) => a.arm.id === "p:card:line")!;
    expect(line.runs.length).toBeGreaterThan(10);
    expect(line.runs.length).toBeLessThan(FULL);
    // It says the runs it rests on, its interval and that it is not settled.
    expect(line.sample).toMatchObject({ runs: line.runs.length, full: FULL, reading: { against: "p:dead", line: LINE, settled: "open" } });
    expect(line.sample.reading!.est.lo).toBeLessThan(LINE);
    expect(line.sample.reading!.est.hi).toBeGreaterThan(LINE);
    // The budget: ten chunks played, one budget spent.
    expect(pool.played).toHaveLength(10);
    expect(end.read.spent).toBeCloseTo((10 * 100) / 3600, 3);
  });

  it("writes after every pass a result that parses, each arm with the runs it rests on", async () => {
    const pool = new PlantPool();
    const { arms, written } = await cards(pool, null);
    expect(written.length).toBeGreaterThan(2);
    for (const w of written) {
      expect(back(w.text)).toEqual(w.arms);
      for (const a of w.arms) expect(a.sample.runs).toBe(a.runs.length);
    }
    // With no budget the line card is widened to the full sample and is still open there: "the full sample" ends it.
    expect(runsOf(arms, "p:card:line")).toBe(FULL);
    expect(written.at(-1)!.read.ended).toBe("full");
  });

  // Bug 2026-12-15: a measure started again spent its budget again.
  it("spends one budget across a stop and a new start, not two", async () => {
    const file = join(root, "stop.json");
    const pool = new PlantPool();
    pool.stopAfter = 6;
    await expect(cards(pool, new MeasureBudget(file, "k", 10 * 100))).rejects.toThrow(/stopped/);
    expect(MeasureBudget.spentOf(file, "k")).toBe(600);
    // Started again on the same cache: the six chunks are read, not played, and the budget left is four chunks.
    pool.stopAfter = Infinity;
    const again = await cards(pool, new MeasureBudget(file, "k", 10 * 100));
    expect(pool.played).toHaveLength(10);
    expect(MeasureBudget.spentOf(file, "k")).toBe(1000);
    expect(again.written.at(-1)!.read.before).toBeCloseTo(600 / 3600, 3);
    // Under another key (other content, engine or players) a measure has its whole budget.
    expect(new MeasureBudget(file, "other", 10 * 100).before).toBe(0);
  });

  it("plays the arms that decide a fault before the arms only listed: a second player's cards wait", async () => {
    const pool = new PlantPool();
    const two = [...players, { name: "q", what: "a second planted player", spec: { bot: "t2" as const } }];
    const budget = new MeasureBudget(join(root, "two.json"), "k", 10 * 100);
    pool.onPlayed = (_k, ms) => budget.charge(ms);
    const arms = await playCards({ pool: pool as unknown as Pool, ref, players: two, cards: CARDS, runs: FULL, first: 10, per: 10, line: LINE, budget });
    // The first player's card at the line is widened past its first pass while the second player's arms wait.
    expect(runsOf(arms, "p:card:line")).toBeGreaterThan(10);
    expect(arms.filter((a) => a.arm.player === "q").map((a) => a.runs.length)).toEqual([0, 0, 0, 0]);
    // With no budget the deciding arms end, settled or at the full sample, and then every arm of the second player is read.
    const all = await playCards({ pool: new PlantPool() as unknown as Pool, ref, players: two, cards: CARDS, runs: FULL, first: 10, per: 10, line: LINE });
    expect(all.filter((a) => a.arm.player === "q").every((a) => a.runs.length >= 10)).toBe(true);
  });

  it("does not settle a card on a sample in which it changed no run", () => {
    // Twenty runs alike: the plain interval is [0, 0], below the line; read with the measure's own spread, it is open.
    const none = Array.from({ length: 20 }, () => 0);
    expect(settledAt(settleEst(none, 0), LINE)).toBe("below");
    expect(settledAt(settleEst(none, 2.6), LINE)).toBe("open");
    // Two hundred such runs are evidence: the same spread settles the card below the line.
    expect(settledAt(settleEst(Array.from({ length: 200 }, () => 0), 2.6), LINE)).toBe("below");
  });
});

describe("the job's estimate for a measure on a budget (harness unit IB, item 4)", () => {
  it("is the budget, less what earlier starts spent, or less again where the cache holds most of the full sample", async () => {
    const { estimate } = await import("../bin/budgeted.ts");
    const { DiskCache, Pool, censusJobOf, knownGame } = await import("../src/index.ts");
    const ref2 = { module: "test:ib-estimate", export: "game" };
    knownGame(ref2, scaffold);
    const cacheDir = join(root, "estimate-cache");
    const pool = new Pool(0, new DiskCache(cacheDir), "arms|e");
    const arm = { id: "p:base", player: "p", added: [], draft: "none" as const };
    const jobs = seedsOf("dev", 4, 0).map((s) => censusJobOf({ ref: ref2, difficulty: "hard", engine: [] }, { arm, bot: { bot: "greedy" as const } }, [s]));
    const file = join(root, "estimate.json");
    // Nothing kept, nothing spent: the budget.
    expect(estimate({ budget: 3600, file, key: "k", cacheDir, pool, jobs }).threadSeconds).toBe(3600);
    // An earlier start spent 1,000 thread-seconds on the same measure: the rest of the budget.
    new MeasureBudget(file, "k", 3600).charge(1_000_000);
    expect(estimate({ budget: 3600, file, key: "k", cacheDir, pool, jobs }).threadSeconds).toBe(2600);
    // The cache holds three of the four chunks: the fourth, at what the kept ones cost, is less than the budget left.
    for (const j of jobs.slice(0, 3)) await pool.costed("census", j);
    await pool.close();
    const e = estimate({ budget: 3600, file, key: "k", cacheDir, pool: new Pool(0, new DiskCache(cacheDir), "arms|e"), jobs });
    expect(e.threadSeconds).toBeLessThan(60);
    expect(e.source).toMatch(/its cache holds 3 of the full sample's 4 chunks/);
  });
});
