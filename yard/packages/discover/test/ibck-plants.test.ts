// The independent check of harness unit IB (yard/notes/harness-IB-check.md), on plants of the checker's own: a pool that
// plays no game, whose every run is a seed's shared part, the card's effect and a noise drawn from (noise seed, arm,
// run seed), so its spread is the measure's own on delve (2.6 fights a run between a card's arm and the dead card's,
// the median of 83 cards read whole on 2026-12-14) and a new noise seed is a new measure. Claims tried:
// 1. stopped during the first pass, between passes, or at the budget, the result on disk parses and names every arm
//    wanted with its runs and interval;
// 2. a card far under the line is settled early; one just under it is not settled on a small budget and is on a large
//    one; how often a sound card is settled below the line, across twenty noise seeds;
// 3. a stop and a new start spend one budget;
// 4. HZ's standing readings under the new shape: a round that retunes three cards plays those arms again, keeps the
//    rest, and shows nothing kept as fresh.

import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { CardDef, Content, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { ArmStander, MeasureBudget, armContent, contentParts, emptyAgg, packStamped, unpackStamped } from "../src/index.ts";
import type { ArmStanding, BudgetRead, CensusChunk, CensusJob, CensusRun, ContentParts, Pool, Sampled } from "../src/index.ts";
import { cardAgainst, playCards } from "./fixtures/card-arms.ts";
import { writeWhole } from "../bin/budgeted.ts";
import { testDir } from "../../tmp/src/test.ts";

const LINE = 0.1;
const FULL = 200;
const ARM_SD = 2.6 / Math.SQRT2;

/** A number in [0, 1) from a string, the same on every machine. */
function unit(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return ((h >>> 0) + 0.5) / 4294967296;
}
const gauss = (s: string): number => Math.sqrt(-2 * Math.log(unit(`${s}|a`))) * Math.cos(2 * Math.PI * unit(`${s}|b`));

/**
 * A pool that plays no game. A run's score is its seed's shared part, its arm's card's effect (`effects`, by the card an
 * arm adds; a card named `inert` plays as the dead card, run for run) and its own noise. A chunk played costs `ms`; the
 * pool stops (throws, as a job's wall budget stops it) once it has played `stopAfter`. Chunks are kept by the job and the
 * content its arm plays, as the real pool keeps them (`contentOf`).
 */
class Plants {
  readonly workers = 0;
  onPlayed: ((kind: string, ms: number) => void) | null = null;
  readonly cache = new Map<string, CensusChunk>();
  readonly played: string[] = [];
  stopAfter = Infinity;
  readonly noise: number;
  readonly effects: Readonly<Record<string, number>>;
  readonly ms: number;
  readonly contentOf: (job: CensusJob) => string;
  constructor(noise: number, effects: Readonly<Record<string, number>>, ms = 60_000, contentOf: (job: CensusJob) => string = () => "") {
    this.noise = noise;
    this.effects = effects;
    this.ms = ms;
    this.contentOf = contentOf;
  }
  private key = (input: unknown): string => JSON.stringify([input, this.contentOf(input as CensusJob)]);
  isCached(_kind: string, input: unknown): boolean {
    return this.cache.has(this.key(input));
  }
  async costed(_kind: string, input: unknown): Promise<{ result: CensusChunk; ms: number; cached: boolean }> {
    const hit = this.cache.get(this.key(input));
    if (hit !== undefined) return { result: hit, ms: 0, cached: true };
    if (this.played.length >= this.stopAfter) throw new Error("stopped by the job's wall budget");
    const job = input as CensusJob;
    const card = job.arm.added.find((c) => c !== "census_dead") ?? "";
    const inert = card === "inert";
    const who = inert ? job.arm.id.replace(/card:inert$/, "dead") : job.arm.id;
    const runs = job.seeds.map((s): CensusRun => {
      const score = (s % 17) / 2 + (inert ? 0 : (this.effects[card] ?? 0)) + ARM_SD * gauss(`${this.noise}|${who}|${s}`);
      return { seed: s, result: "lost", act: 1, fights: Math.max(0, Math.floor(score)), score: Math.round(score * 1000) / 1000, acts: [], bosses: [] };
    });
    const chunk: CensusChunk = { runs, agg: emptyAgg() };
    this.cache.set(this.key(input), chunk);
    this.played.push(`${job.arm.id}@${job.seeds[0]}`);
    this.onPlayed?.("census", this.ms);
    return { result: chunk, ms: this.ms, cached: false };
  }
  /** The stander's replay plays whole arms at once. */
  all(kind: string, inputs: readonly unknown[]): Promise<CensusChunk[]> {
    return Promise.all(inputs.map((i) => this.costed(kind, i).then((x) => x.result)));
  }
}

const players = [{ name: "p", what: "a planted player", spec: { bot: "greedy" as const } }];
const ref = { module: "test:ibck-plants", export: "game" };
const root = testDir("yard-ibck-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

type Run = { readonly arms: Sampled[]; readonly last: { readonly text: string; readonly read: BudgetRead } | null; readonly passes: number[] };

/** The measure of `cards` on `pool`, each write put on disk whole as the bin puts it (`file`); `passes`: chunks played at each pass's end. */
async function play(pool: Plants, cards: readonly string[], o: { readonly budget?: MeasureBudget | null; readonly file?: string; readonly writeEvery?: number; readonly stand?: ArmStander } = {}): Promise<Run> {
  const budget = o.budget ?? null;
  pool.onPlayed = (_k, ms) => budget?.charge(ms);
  const file = o.file ?? join(root, `c-${Math.random().toString(36).slice(2)}.json`);
  let last: Run["last"] = null;
  const passes: number[] = [];
  const write = (arms: readonly Sampled[], read: BudgetRead): void => {
    const text = JSON.stringify(packStamped(arms));
    writeWhole(file, `${JSON.stringify({ arms: JSON.parse(text), budget: read })}\n`);
    last = { text: readFileSync(file, "utf8"), read };
  };
  const arms = await playCards({
    pool: pool as unknown as Pool,
    ref,
    players,
    cards,
    runs: FULL,
    first: 10,
    per: 10,
    line: LINE,
    budget,
    ...(o.stand === undefined ? {} : { stand: o.stand }),
    ...(o.writeEvery === undefined ? {} : { writeEvery: o.writeEvery }),
    log: (l) => void (/^(first pass|pass \d+):/.test(l) ? passes.push(pool.played.length) : undefined),
    onPass: write,
  }).catch((e: unknown) => {
    if (!(e instanceof Error) || !e.message.startsWith("stopped")) throw e;
    return null;
  });
  return { arms: arms ?? [], last, passes };
}

/** A result file's arms, parsed from disk. */
const onDisk = (text: string): Sampled[] => unpackStamped((JSON.parse(text) as { arms: Parameters<typeof unpackStamped>[0] }).arms) as Sampled[];

/** Where each card lies against the line, by the result on disk. */
const settled = (text: string): Record<string, string | undefined> => Object.fromEntries(onDisk(text).filter((a) => cardAgainst(a.arm.id) !== null).map((a) => [a.arm.added[0], a.sample.reading?.settled]));

/** What every result on disk must hold, wherever the measure stopped. */
function holdsWhole(arms: readonly Sampled[], cards: readonly string[]): void {
  expect(arms.map((a) => a.arm.id)).toEqual(["p:dead", ...cards.map((c) => `p:card:${c}`)]);
  for (const a of arms) {
    expect(a.sample.runs).toBe(a.runs.length);
    expect(a.sample.full).toBe(FULL);
    const r = a.sample.reading;
    if (a.arm.id !== "p:dead") expect(r, a.arm.id).not.toBeNull();
    if (r === null) continue;
    expect(r.est.n).toBeLessThanOrEqual(a.runs.length);
    if (a.runs.length < 2) expect([r.est.lo, r.est.hi]).toEqual([null, null]);
    else expect(typeof r.est.lo === "number" && typeof r.est.hi === "number").toBe(true);
    // Nothing is settled on an interval that reaches the line.
    if (r.settled === "below") expect(r.est.hi).toBeLessThanOrEqual(LINE);
    if (r.settled === "above") expect(r.est.lo).toBeGreaterThanOrEqual(LINE);
  }
}

const CARDS = ["far", "near", "sound", "strong", "inert"];
const EFFECTS = { far: LINE - 4, near: LINE - 0.8, sound: LINE + 1.5, strong: LINE + 5 };

describe("the checker's plants: a measure usable at any point, on a budget", () => {
  it("is whole on disk wherever it stops: during the first pass, between passes, at the budget", async () => {
    // How many chunks the first pass is.
    const probe = await play(new Plants(1, EFFECTS), CARDS);
    const firstPass = probe.passes[0]!;
    expect(firstPass).toBe(1 + CARDS.length);
    // During the first pass, written as each chunk lands.
    const during = new Plants(1, EFFECTS);
    during.stopAfter = 3;
    const a = await play(during, CARDS, { writeEvery: 0 });
    expect(a.last!.read.ended).toBe("running");
    holdsWhole(onDisk(a.last!.text), CARDS);
    expect(onDisk(a.last!.text).filter((x) => x.runs.length > 0).length).toBe(3);
    // Between passes: the first pass ended and the second's first chunk was stopped.
    const between = new Plants(1, EFFECTS);
    between.stopAfter = firstPass;
    const b = await play(between, CARDS);
    holdsWhole(onDisk(b.last!.text), CARDS);
    expect(onDisk(b.last!.text).every((x) => x.runs.length === 10)).toBe(true);
    // At the budget: ten chunks of a minute.
    const atBudget = new Plants(1, EFFECTS);
    const c = await play(atBudget, CARDS, { budget: new MeasureBudget(join(root, "b10.json"), "k", 10 * 60) });
    expect(atBudget.played.length).toBe(10);
    expect(c.last!.read.ended).toBe("budget");
    holdsWhole(onDisk(c.last!.text), CARDS);
  });

  it("says a write between passes is under way, not ended at the budget, with no budget or with one left", async () => {
    const pool = new Plants(2, EFFECTS);
    const r = await play(pool, CARDS, { budget: new MeasureBudget(join(root, "b-left.json"), "k", 1000 * 60) });
    // The measure ended with its budget left: every pass but the last is a write of a measure still running.
    expect(r.last!.read.ended).not.toBe("budget");
    const stopped = new Plants(2, EFFECTS);
    stopped.stopAfter = r.passes[0]!;
    const s = await play(stopped, CARDS);
    expect(s.last!.read.ended).toBe("running");
  });

  it("settles a card far under the line early, and one just under it later: twenty noise seeds", async () => {
    let nearOpenSmall = 0;
    let nearBelowLarge = 0;
    let farBelowSmall = 0;
    for (const noise of Array.from({ length: 20 }, (_, i) => 11 + i)) {
      // A small budget: the first pass (six chunks) and three more.
      const small = settled((await play(new Plants(noise, EFFECTS), CARDS, { budget: new MeasureBudget(join(root, `small-${noise}.json`), "k", 9 * 60) })).last!.text);
      if (small["far"] === "below") farBelowSmall++;
      if (small["near"] === "open") nearOpenSmall++;
      // The inert card changed no run: not settled on its first runs, below the line on the full sample (it pays nothing).
      expect(small["inert"]).toBe("open");
      const large = settled((await play(new Plants(noise, EFFECTS), CARDS)).last!.text);
      if (large["near"] === "below") nearBelowLarge++;
      expect(large).toMatchObject({ inert: "below", sound: "above", strong: "above" });
    }
    expect(farBelowSmall).toBe(20);
    // Measured: still open at 12 of the twenty. The bound leaves room for a change of the noise, not of the measure.
    expect(nearOpenSmall).toBeGreaterThanOrEqual(8);
    expect(nearBelowLarge).toBeGreaterThanOrEqual(18);
  }, 120_000);

  it("rarely settles a sound card below the line: twenty noise seeds, at the first pass and whole", async () => {
    // Ten cards a measure at each true worth; a card at the line is the hardest case a sound card can be.
    const at = { "+0": LINE, "+0.5": LINE + 0.5, "+1.0": LINE + 1.0 };
    const counts: Record<string, { below10: number; below: number; of: number }> = {};
    for (const [name, worth] of Object.entries(at)) {
      const cards = Array.from({ length: 10 }, (_, i) => `s${i}`);
      const effects = Object.fromEntries(cards.map((c) => [c, worth]));
      const n = { below10: 0, below: 0, of: 0 };
      const below = (r: Run): number => Object.values(settled(r.last!.text)).filter((x) => x === "below").length;
      for (let noise = 100; noise < 120; noise++) {
        n.below += below(await play(new Plants(noise, effects), cards));
        n.below10 += below(await play(new Plants(noise, effects), cards, { budget: new MeasureBudget(null, "k", (1 + cards.length) * 60) }));
        n.of += cards.length;
      }
      counts[name] = n;
    }
    expect(counts["+1.0"]!.below).toBe(0);
    expect(counts["+0.5"]!.below).toBeLessThanOrEqual(2);
    // A card at the line is read below it at 10 runs no more often than a 95% interval allows on one side.
    expect(counts["+0"]!.below10 / counts["+0"]!.of).toBeLessThan(0.05);
  }, 300_000);

  it("spends one budget across a stop and a new start, and gives changed content its own", async () => {
    const file = join(root, "one-budget.json");
    const pool = new Plants(3, EFFECTS);
    pool.stopAfter = 5;
    await play(pool, CARDS, { budget: new MeasureBudget(file, "k1", 10 * 60) });
    expect(MeasureBudget.spentOf(file, "k1")).toBe(5 * 60);
    pool.stopAfter = Infinity;
    const second = await play(pool, CARDS, { budget: new MeasureBudget(file, "k1", 10 * 60) });
    expect(pool.played.length).toBe(10);
    expect(second.last!.read.before).toBeCloseTo((5 * 60) / 3600, 3);
    expect(MeasureBudget.spentOf(file, "k1")).toBe(10 * 60);
    // A third start plays nothing and reads the same arms.
    const third = await play(pool, CARDS, { budget: new MeasureBudget(file, "k1", 10 * 60) });
    expect(pool.played.length).toBe(10);
    expect(third.arms.map((a) => [a.arm.id, a.runs.length])).toEqual(second.arms.map((a) => [a.arm.id, a.runs.length]));
    // Another key (the content changed) starts on its own budget.
    expect(new MeasureBudget(file, "k2", 10 * 60).before).toBe(0);
  });
});

describe("the checker's plants: HZ's standing readings under the new shape", () => {
  // The scaffold with six offered cards of the checker's own (copies of its Look under new ids).
  const look = Object.values(scaffold.content.cards as Readonly<Record<string, CardDef>>).find((d) => d.name === "Scaffold Look")!;
  const pool6 = Array.from({ length: 6 }, (_, i) => `ibck_c${i + 1}`);
  const withCards = (renamed: readonly string[]): Game => {
    const own = Object.fromEntries(pool6.map((id) => [id, { ...look, id, name: `Checker ${id}${renamed.includes(id) ? " (retuned)" : ""}` } as CardDef]));
    return { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, ...own } } as Content };
  };
  const base6 = withCards([]);
  /** A fix round that retunes three cards. */
  const retuned = (ids: readonly string[]): Game => withCards(ids);
  const effects = Object.fromEntries(pool6.map((c, i) => [c, [LINE - 3, LINE + 4, LINE - 0.5, LINE + 0.3, LINE + 2, LINE - 2][i]!]));
  type Was = NonNullable<ArmStanding["was"]>;
  const standing = (parts: ContentParts, was: Was | null): ArmStander => new ArmStander({ tool: "cards", mode: "changed", parts, engine: "e1", players: "p1", was, against: cardAgainst, now: "2026-12-15T06:00:00.000Z" });
  const asResult = (game: Game, r: Run): Was => ({ contentHash: contentHash(game.content), engineHash: "e1", playerHash: "p1", seeds: { pool: "dev", from: 0, runs: FULL }, players, arms: onDisk(r.last!.text) });

  it("plays again only the three retuned cards' arms, keeps the rest, and shows each kept reading as read on its content", async () => {
    const partsA = contentParts(base6);
    expect(partsA.pool).toEqual(expect.arrayContaining(pool6));
    const pool = new Plants(7, effects, 60_000, (job) => armContent(partsA)(job.arm));
    const first = asResult(base6, await play(pool, pool6, { stand: standing(partsA, null) }));
    const three = pool6.slice(1, 4);
    const after = retuned(three);
    const partsB = contentParts(after);
    // The same pool, keyed now by the new content's arms: the three retuned arms are no longer in its cache.
    const poolB = new Plants(7, effects, 60_000, (job) => armContent(partsB)(job.arm));
    for (const [k, v] of pool.cache) poolB.cache.set(k, v);
    const s2 = standing(partsB, first);
    const second = asResult(after, await play(poolB, pool6, { stand: s2 }));
    const ids = three.map((c) => `p:card:${c}`).sort();
    expect(s2.making("arm").made.map((m) => m.id).sort()).toEqual(ids);
    // Only the retuned arms were played; every chunk of a kept arm was read.
    expect([...new Set(poolB.played.map((x) => x.split("@")[0]))].sort()).toEqual(ids);
    // Nothing kept is shown as fresh: each kept arm says the content it was read on, each remade arm the new one.
    const byId = new Map(second.arms.map((a) => [a.arm.id, a] as const));
    for (const c of pool6) expect(byId.get(`p:card:${c}`)!.read?.on, c).toBe(three.includes(c) ? partsB.hash : partsA.hash);
    // The kept arms hold the runs the first measure read (widened past them only where still not settled).
    for (const c of pool6.filter((x) => !three.includes(x))) {
      const was = first.arms.find((a) => a.arm.id === `p:card:${c}`)!.runs;
      expect(byId.get(`p:card:${c}`)!.runs.slice(0, was.length)).toEqual(was);
    }
  }, 120_000);

  it("goes on from a result written part way through a pass without calling its kept readings changed", async () => {
    const partsA = contentParts(base6);
    const pool = new Plants(8, effects, 60_000, (job) => armContent(partsA)(job.arm));
    pool.stopAfter = 1;
    const stopped = asResult(base6, await play(pool, pool6, { stand: standing(partsA, null), writeEvery: 0 }));
    expect(stopped.arms.map((a) => a.runs.length).filter((n) => n > 0)).toEqual([10]);
    pool.stopAfter = Infinity;
    const s2 = standing(partsA, stopped);
    await play(pool, pool6, { stand: s2 });
    const making = s2.making("arm");
    // The kept arm is held to its runs; the arms with none are read for the first time, and say so.
    expect(making.whyAll).toBeNull();
    expect(making.made.find((m) => m.id === `p:card:${pool6[0]}`)!.why).toBe("not read before: the earlier start's budget ended first");
    expect(making.stood.map((x) => x.id)).toContain("p:dead");
  }, 120_000);
});

// Kept out of the way of the other tests' files.
mkdirSync(root, { recursive: true });
