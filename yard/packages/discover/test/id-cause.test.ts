// The player-cause reading breadth first on a budget (harness unit ID, item 3; src/cause.ts), on planted arms whose
// every run is known (a pool that plays no game, each chunk's runs written from its arm and seed):
// - a player a wider search beats on a tenth of its turns is called the cause;
// - a player at the line (its runs' beaten turns sit either side of 2%) is never settled: at the budget's end the
//   reading says "open", each arm's runs and the budget, and names no cause;
// - every write parses whole and holds each arm's sample, wherever the measure stops;
// - a start stopped part way and a new start spend one budget, not two;
// - two arms whose every run came out alike do not settle the headline on ten runs;
// - a player that wins few runs has its run policy read too, and on the full sample the reading is judged as before.

import { describe, expect, it } from "vitest";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll } from "vitest";
import type { BotSpec, WatchRead } from "@yard/sim";
import { NO_OVERRIDES, PLAYER_CAUSE_LIMITS, seedsOf } from "@yard/sim";
import { CAUSE_ARMS, MeasureBudget, emptyAgg, measureCause } from "../src/index.ts";
import type { CauseJob, CauseMeasured, CauseRun, CensusChunk, Pool } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const FULL = 80;
const SEEDS = seedsOf("dev", FULL, 0);
const AT = new Map(SEEDS.map((s, i) => [s, i] as const));
type Plant = { readonly beaten: (i: number) => number; readonly wins: (arm: string, i: number) => boolean };

/** A run of a cause arm: `read` turns searched, `beaten` of them by the wider search, won or lost. */
const run = (seed: number, won: boolean, watch: WatchRead | null): CauseRun => ({ seed, result: won ? "won" : "lost", act: 1, fights: won ? 9 : 4, score: won ? 9 : 4, acts: [], bosses: [], encounters: won ? 9 : 5, stalled: false, taken: 3, skipped: 1, ...(watch === null ? {} : { watch }) });
const READ = 20;
const watchOf = (beaten: number): WatchRead => ({ read: READ, beaten: Array.from({ length: beaten }, (_, k) => ({ fight: 0, turn: k + 1, gain: 2, made: "a", wider: "b" })), chance: 0 });

/** A pool that plays no game: each chunk's runs from the plant; each chunk played costs `ms`. Stops after `stopAfter` played. */
class PlantPool {
  readonly workers = 0;
  onPlayed: ((kind: string, ms: number) => void) | null = null;
  readonly cache = new Map<string, CensusChunk>();
  readonly played: string[] = [];
  stopAfter = Infinity;
  readonly ms = 60_000;
  private readonly plant: Plant;
  constructor(plant: Plant) {
    this.plant = plant;
  }
  private key = (input: unknown): string => JSON.stringify(input);
  threadSeconds(): number {
    return (this.played.length * this.ms) / 1000;
  }
  isCached(_kind: string, input: unknown): boolean {
    return this.cache.has(this.key(input));
  }
  async costed(kind: string, input: unknown): Promise<{ result: CensusChunk; ms: number; cached: boolean }> {
    expect(kind).toBe("cause");
    const hit = this.cache.get(this.key(input));
    if (hit !== undefined) return { result: hit, ms: 0, cached: true };
    if (this.played.length >= this.stopAfter) throw new Error("stopped: the wall budget");
    const job = input as CauseJob;
    const arm = job.spec.watch !== undefined ? CAUSE_ARMS.base : job.spec.draft !== undefined ? CAUSE_ARMS.drafts : CAUSE_ARMS.wider;
    const chunk: CensusChunk = { runs: job.seeds.map((s) => run(s, this.plant.wins(arm, AT.get(s)!), arm === CAUSE_ARMS.base ? watchOf(this.plant.beaten(AT.get(s)!)) : null)), agg: emptyAgg() };
    this.cache.set(this.key(input), chunk);
    this.played.push(`${arm}@${job.seeds[0]}`);
    this.onPlayed?.("cause", this.ms);
    return { result: chunk, ms: this.ms, cached: false };
  }
}

const spec: BotSpec = { bot: "t2", t2: { beam: 2, maxNodes: 10 } };
const game = { module: "test:id-plants", export: "game" };
const root = testDir("yard-id-cause-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

/** The reading on `pool` with `budget` thread-seconds (null: none); every reading each pass wrote, as text. */
async function cause(pool: PlantPool, budget: MeasureBudget | null): Promise<{ m: CauseMeasured; written: string[] }> {
  const written: string[] = [];
  pool.onPlayed = (_k, ms) => budget?.charge(ms);
  const m = await measureCause({ pool: pool as unknown as Pool, game, gameId: "plants", spec, difficulty: "hard", overrides: NO_OVERRIDES, seeds: SEEDS, arm: "the planted runs", limits: PLAYER_CAUSE_LIMITS, headline: "runs won", first: 10, per: 5, budget, log: () => {}, onPass: (x) => void written.push(JSON.stringify(x)) });
  return { m, written };
}

/** Wins every other run, whichever arm: the arms are alike in wins. */
const evenWins = (_arm: string, i: number): boolean => i % 2 === 0;

describe("the player-cause reading on a budget", () => {
  // Promise: a player that a wider search beats is named as the cause of what a measure reads (2026-12-15).
  it("calls a player the cause on the first pass where a wider search beats a tenth of its turns", async () => {
    const pool = new PlantPool({ beaten: () => 2, wins: evenWins });
    const { m } = await cause(pool, null);
    expect(m.verdict).toBe("player");
    expect(m.reasons[0]).toMatch(/beat the play made by more than 1 HP in \d+ of \d+ turns \(10\.0%, over the line of 2\.0%\)/);
    expect(m.sample.base.settled).toBe("above");
    // The headline, alike in every run, is widened to the full sample, and the player's arm with it as its reference.
    expect(m.sample.wider).toMatchObject({ runs: FULL, of: FULL, full: true });
  });

  // Promise: a cause not settled names nobody (2026-12-15).
  it("says a player at the line is not settled at the budget's end, names no cause, and every write is whole", async () => {
    // Beaten turns 0 or 1 of 20 by turns: 2.5% and 0% about a line of 2%, so the interval straddles it for long.
    const pool = new PlantPool({ beaten: (i) => (i % 2 === 0 ? 1 : 0), wins: evenWins });
    const budget = new MeasureBudget(join(root, "line-budget.json"), "line", 10 * 60);
    const { m, written } = await cause(pool, budget);
    expect(m.verdict).toBe("open");
    expect(m.reasons[0]).toMatch(/^not settled on the runs read, so faulted nowhere: the turns beaten on \d+ of 80 runs/);
    expect(m.budget.ended).toBe("budget");
    expect(m.sample.base.full).toBe(false);
    expect(written.length).toBeGreaterThan(0);
    for (const w of written) {
      const r = JSON.parse(w) as CauseMeasured;
      expect(r.tool).toBe("player-cause");
      expect(["trusted", "player", "blind", "open"]).toContain(r.verdict);
      expect(r.sample.base.of).toBe(FULL);
      expect(typeof r.budget.spent).toBe("number");
    }
    expect(pool.played).toHaveLength(10);
  });

  it("spends one budget over a start stopped part way and a new start", async () => {
    const plant: Plant = { beaten: (i) => (i % 2 === 0 ? 1 : 0), wins: evenWins };
    const file = join(root, "stop-budget.json");
    const first = new PlantPool(plant);
    first.stopAfter = 4;
    await expect(cause(first, new MeasureBudget(file, "stop", 10 * 60))).rejects.toThrow(/stopped/);
    expect(MeasureBudget.spentOf(file, "stop")).toBe(4 * 60);
    // The new start reads the first's chunks from the cache (as the disk cache keeps them) and spends what is left.
    const second = new PlantPool(plant);
    for (const [k, v] of first.cache) second.cache.set(k, v);
    const { m } = await cause(second, new MeasureBudget(file, "stop", 10 * 60));
    expect(second.played).toHaveLength(6);
    expect(MeasureBudget.spentOf(file, "stop")).toBe(10 * 60);
    expect(m.budget.before).toBeCloseTo(4 / 60, 3);
  });

  it("does not settle a headline on runs that all came out alike, and reads the run policy where the player wins few", async () => {
    // Nobody wins: the headline's differences are all zero. The player is read on its full sample and its turns sit far
    // under the line.
    const pool = new PlantPool({ beaten: () => 0, wins: () => false });
    const budget = new MeasureBudget(join(root, "alike-budget.json"), "alike", 6 * 60);
    const { m } = await cause(pool, budget);
    expect(m.sample.wider.settled).toBe("open");
    expect(m.drafts).toBeDefined();
    expect(m.verdict).toBe("open");
    // With no budget, the full sample: the headline is judged as before (no move), the run policy too.
    const whole = await cause(new PlantPool({ beaten: () => 0, wins: () => false }), null);
    expect(whole.m.sample.wider).toMatchObject({ runs: FULL, full: true });
    expect(whole.m.verdict).toBe("blind");
    expect(whole.m.reasons[0]).toMatch(/no arm here tells whether the player is the cause/);
  });

  it("calls the run policy the cause where taking the first card of every reward wins plainly more", async () => {
    const pool = new PlantPool({ beaten: () => 0, wins: (arm, i) => arm === CAUSE_ARMS.drafts && i % 3 !== 0 });
    const { m } = await cause(pool, null);
    expect(m.verdict).toBe("player");
    expect(m.reasons.some((r) => r.startsWith("the run policy"))).toBe(true);
    expect(m.sample.drafts?.settled).toBe("above");
  });
});
