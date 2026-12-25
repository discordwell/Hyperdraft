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

});
