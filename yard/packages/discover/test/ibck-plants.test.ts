// The independent check of harness unit IB (yard/notes/harness-IB-check.md), on plants of the checker's own: a pool that
// plays no game, whose every run is a seed's shared part, the card's effect and a noise drawn from (noise seed, arm,
// run seed), so its spread is the measure's own on delve (2.6 fights a run between a card's arm and the dead card's,
// the median of 83 cards read whole on 2026-12-14) and a new noise seed is a new census. Claims tried:
// 1. stopped during the first pass, between passes, or at the budget, the result on disk parses, names every arm wanted
//    with its runs and interval, and the judgement reads it; no card is called a dud on an interval that reaches the line;
// 2. a card far under the line is a dud early; one just under it is not settled on a small budget and is a dud on a
//    large one; the false alarm across twenty noise seeds at the first pass's size;
// 3. a stop and a new start spend one budget;
// 4. HZ's standing readings under the new shape: a round that retunes three cards plays those arms again, keeps the
//    rest, and shows nothing kept as fresh.

import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { CardDef, Content, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { ArmStander, MeasureBudget, armContent, censusAgainst, contentParts, emptyAgg, judgeCensus, measureCensus, packStamped, renderCensus, unpackStamped } from "../src/index.ts";
import type { BudgetRead, CensusChunk, CensusJob, CensusMeasured, CensusRun, ContentParts, Pool, Sampled, StampedArm } from "../src/index.ts";
import { writeWhole } from "../bin/budgeted.ts";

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
    const who = inert ? job.arm.id.replace(/card:inert:grown$/, "grown:dead").replace(/card:inert$/, "dead") : job.arm.id;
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
const root = mkdtempSync(join(tmpdir(), "yard-ibck-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

type Run = { readonly arms: Sampled[]; readonly last: { readonly text: string; readonly read: BudgetRead } | null; readonly passes: number[] };

/** The census of `cards` on `pool`, each write put on disk whole as the bin puts it (`file`); `passes`: chunks played at each pass's end. */
async function census(pool: Plants, cards: readonly string[], o: { readonly budget?: MeasureBudget | null; readonly file?: string; readonly writeEvery?: number; readonly game?: Game; readonly stand?: ArmStander } = {}): Promise<Run> {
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
  const arms = await measureCensus({
    pool: pool as unknown as Pool,
    ref,
    game: o.game ?? scaffold,
    difficulty: "hard",
    players,
    cards,
    runs: FULL,
    first: 10,
    seedPool: "dev",
    from: 0,
    per: 10,
    engine: [],
    payLine: LINE,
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

/** A result file as the gate reads it: parsed from disk, unpacked, the census's frame around it. */
function onDisk(text: string, cards: readonly string[]): CensusMeasured {
  const raw = JSON.parse(text) as { arms: Parameters<typeof unpackStamped>[0]; budget: BudgetRead };
  return {
    tool: "discover:census",
    game: "plants",
    contentHash: "c",
    engineHash: "e",
    playerHash: "p",
    difficulty: "hard",
    players,
    seeds: { pool: "dev", from: 0, runs: FULL },
    starter: [],
    deck: [],
    cards: cards.map((c) => ({ card: c, name: c })),
    engine: [],
    arms: unpackStamped(raw.arms),
    spent: { runs: 0, threadHours: 0 },
    budget: raw.budget,
  };
}

/** What every result on disk must hold, wherever the census stopped. */
function holdsWhole(m: CensusMeasured, cards: readonly string[]): void {
  const ids = new Set(m.arms.map((a) => a.arm.id));
  for (const id of ["p:base", "p:dead", ...cards.map((c) => `p:card:${c}`)]) expect(ids, id).toContain(id);
  for (const a of m.arms as readonly StampedArm[]) {
    expect(a.sample, a.arm.id).toBeDefined();
    expect(a.sample!.runs).toBe(a.runs.length);
    expect(a.sample!.full).toBe(FULL);
    const r = a.sample!.reading;
    if (/^p:card:[^:]+$/.test(a.arm.id)) expect(r, a.arm.id).not.toBeNull();
    if (r === null) continue;
    expect(r.est.n).toBeLessThanOrEqual(a.runs.length);
    if (a.runs.length < 2) expect([r.est.lo, r.est.hi]).toEqual([null, null]);
    else expect(typeof r.est.lo === "number" && typeof r.est.hi === "number").toBe(true);
  }
  const j = judgeCensus(m, { pay: LINE, flips: true });
  // The judgement reads the very interval the file holds: one shape, no second reading beside it.
  for (const c of j.cards) {
    const stored = (m.arms as readonly StampedArm[]).find((a) => a.arm.id === `p:card:${c.card}`)!.sample!.reading!;
    expect(c.pay.mean).toBeCloseTo(stored.est.mean, 2);
    if (stored.est.lo !== null) expect(c.pay.lo).toBeCloseTo(stored.est.lo, 2);
  }
  // Nothing is called a dud on an interval that reaches the line: its pay and its grown deck both wholly below it.
  for (const d of j.duds) {
    expect(d.pay.hi, d.card).toBeLessThan(LINE);
    expect(d.grown, d.card).not.toBeNull();
    expect(d.grown!.hi, d.card).toBeLessThan(LINE);
  }
  // Every card not settled is listed, and none of them is faulted.
  for (const c of j.open) expect(j.duds.map((d) => d.card)).not.toContain(c.card);
}

const CARDS = ["far", "near", "sound", "strong", "inert"];
const EFFECTS = { far: LINE - 4, near: LINE - 0.8, sound: LINE + 1.5, strong: LINE + 5 };

describe("the checker's plants: a measure usable at any point, on a budget", () => {
  it("is whole on disk wherever it stops: during the first pass, between passes, at the budget", async () => {
    // How many chunks the first pass is.
    const probe = await census(new Plants(1, EFFECTS), CARDS);
    const firstPass = probe.passes[0]!;
    expect(firstPass).toBe(2 + CARDS.length);
    // During the first pass, written as each chunk lands.
    const during = new Plants(1, EFFECTS);
    during.stopAfter = 3;
    const a = await census(during, CARDS, { writeEvery: 0 });
    expect(a.last!.read.ended).toBe("running");
    const ma = onDisk(a.last!.text, CARDS);
    holdsWhole(ma, CARDS);
    expect(ma.arms.filter((x) => x.runs.length > 0).length).toBe(3);
    expect(judgeCensus(ma, { pay: LINE, flips: true }).duds).toEqual([]);
    // Between passes: the first pass ended and the second's first chunk was stopped.
    const between = new Plants(1, EFFECTS);
    between.stopAfter = firstPass;
    const b = await census(between, CARDS);
    const mb = onDisk(b.last!.text, CARDS);
    holdsWhole(mb, CARDS);
    expect(mb.arms.filter((x) => /^p:(base|dead|card:[^:]+)$/.test(x.arm.id)).every((x) => x.runs.length === 10)).toBe(true);
    // No grown deck is read yet, so no card is a dud, however far below the line its pay is.
    expect(judgeCensus(mb, { pay: LINE, flips: true }).duds).toEqual([]);
    // At the budget: twelve chunks of a minute.
    const atBudget = new Plants(1, EFFECTS);
    const c = await census(atBudget, CARDS, { budget: new MeasureBudget(join(root, "b12.json"), "k", 12 * 60) });
    expect(atBudget.played.length).toBe(12);
    expect(c.last!.read.ended).toBe("budget");
    holdsWhole(onDisk(c.last!.text, CARDS), CARDS);
  });

  it("says a write between passes is under way, not ended at the budget, with no budget or with one left", async () => {
    const pool = new Plants(2, EFFECTS);
    const r = await census(pool, CARDS, { budget: new MeasureBudget(join(root, "b-left.json"), "k", 1000 * 60) });
    // The census ended with its budget left: every pass but the last is a write of a measure still running.
    expect(r.last!.read.ended).not.toBe("budget");
    const stopped = new Plants(2, EFFECTS);
    stopped.stopAfter = r.passes[0]!;
    const s = await census(stopped, CARDS);
    expect(s.last!.read.ended).toBe("running");
  });

  it("calls a card far under the line a dud early, and one just under it a dud only on a larger budget", async () => {
    let nearOpenSmall = 0;
    let nearDudLarge = 0;
    let farDudSmall = 0;
    for (const noise of [11, 12, 13, 14, 15]) {
      // A small budget: the first pass, the grown decks of the cards that do not pay, and a few more chunks.
      const small = await census(new Plants(noise, EFFECTS), CARDS, { budget: new MeasureBudget(join(root, `small-${noise}.json`), "k", 14 * 60) });
      const js = judgeCensus(onDisk(small.last!.text, CARDS), { pay: LINE, flips: true });
      const v = (j: typeof js, c: string): string => j.cards.find((x) => x.card === c)!.verdict;
      if (v(js, "far") === "dud") farDudSmall++;
      if (v(js, "near") === "open") nearOpenSmall++;
      const large = await census(new Plants(noise, EFFECTS), CARDS);
      const jl = judgeCensus(onDisk(large.last!.text, CARDS), { pay: LINE, flips: true });
      if (v(jl, "near") === "dud") nearDudLarge++;
      // The inert card changed no run: not settled on its first ten runs, a dud on the full sample (it pays nothing).
      expect(js.cards.find((x) => x.card === "inert")!.pay.hi).toBeGreaterThan(LINE);
      expect(v(jl, "inert")).toBe("dud");
      expect(v(jl, "sound")).toBe("pays");
      expect(v(jl, "strong")).toBe("pays");
    }
    expect(farDudSmall).toBe(5);
    expect(nearOpenSmall).toBeGreaterThanOrEqual(4);
    expect(nearDudLarge).toBeGreaterThanOrEqual(4);
  }, 120_000);

  it("rarely calls a sound card a dud: twenty noise seeds at the first pass's size", async () => {
    // Ten cards a census at each true pay; a card at the line is the hardest case a sound card can be.
    const at = { "+0": LINE, "+0.5": LINE + 0.5, "+1.0": LINE + 1.0 };
    const counts: Record<string, { below10: number; dud: number; unreadRisk: number; of: number }> = {};
    for (const [name, pay] of Object.entries(at)) {
      const cards = Array.from({ length: 10 }, (_, i) => `s${i}`);
      const effects = Object.fromEntries(cards.map((c) => [c, pay]));
      const n = { below10: 0, dud: 0, unreadRisk: 0, of: 0 };
      for (let noise = 100; noise < 120; noise++) {
        const r = await census(new Plants(noise, effects), cards);
        // The first pass's reading of each card, on its ten runs.
        const firstPass = await census(new Plants(noise, effects), cards, { budget: new MeasureBudget(null, "k", (2 + cards.length) * 60) });
        const j1 = judgeCensus(onDisk(firstPass.last!.text, cards), { pay: LINE, flips: true });
        n.below10 += j1.cards.filter((c) => c.pay.n >= 2 && c.pay.hi <= LINE).length;
        const j = judgeCensus(onDisk(r.last!.text, cards), { pay: LINE, flips: true });
        n.dud += j.duds.length;
        n.of += cards.length;
      }
      n.unreadRisk = n.below10;
      counts[name] = n;
    }
    console.log(`IB check, the false alarm on plants (spread 2.6 fights a run, line ${LINE}): ${Object.entries(counts).map(([k, n]) => `true pay line${k}: ${n.below10} of ${n.of} read below the line at 10 runs; ${n.dud} of ${n.of} called duds at the measure's end`).join("; ")}`);
    expect(counts["+1.0"]!.dud).toBe(0);
    expect(counts["+0.5"]!.dud).toBeLessThanOrEqual(2);
    // A card at the line is read below it at 10 runs no more often than a 95% interval allows on one side.
    expect(counts["+0"]!.below10 / counts["+0"]!.of).toBeLessThan(0.05);
  }, 300_000);

  it("reads first, when the budget ends among the grown decks, the grown deck of the card furthest below the line", async () => {
    // Three cards whose pay is below the line by its mean and not settled, and one far below, last in the pool's order.
    const cards = ["o1", "o2", "o3", "far"];
    const effects = { o1: LINE - 1.2, o2: LINE - 1.2, o3: LINE - 1.2, far: LINE - 4 };
    // The first pass (base, dead, four cards); then the references (the dead card and the base widened to 20 runs, the
    // grown deck's dead card) and one grown deck.
    const pool = new Plants(21, effects);
    const r = await census(pool, cards, { budget: new MeasureBudget(null, "k", 10 * 60) });
    expect(pool.played.filter((x) => /:grown@/.test(x))).toHaveLength(1);
    const j = judgeCensus(onDisk(r.last!.text, cards), { pay: LINE, flips: true });
    const v = (c: string) => j.cards.find((x) => x.card === c)!;
    for (const c of ["o1", "o2", "o3"]) {
      expect(v(c).pay.mean, c).toBeLessThanOrEqual(LINE);
      expect(v(c).verdict, c).toBe("open");
    }
    expect(v("far").pay.hi).toBeLessThan(LINE);
    expect(v("far").grown).not.toBeNull();
    expect(v("far").verdict).toBe("dud");
  });

  it("spends one budget across a stop and a new start, and gives changed content its own", async () => {
    const file = join(root, "one-budget.json");
    const pool = new Plants(3, EFFECTS);
    pool.stopAfter = 5;
    await census(pool, CARDS, { budget: new MeasureBudget(file, "k1", 13 * 60) });
    expect(MeasureBudget.spentOf(file, "k1")).toBe(5 * 60);
    pool.stopAfter = Infinity;
    const second = await census(pool, CARDS, { budget: new MeasureBudget(file, "k1", 13 * 60) });
    expect(pool.played.length).toBe(13);
    expect(second.last!.read.before).toBeCloseTo((5 * 60) / 3600, 3);
    expect(MeasureBudget.spentOf(file, "k1")).toBe(13 * 60);
    // A third start plays nothing and reads the same arms.
    const third = await census(pool, CARDS, { budget: new MeasureBudget(file, "k1", 13 * 60) });
    expect(pool.played.length).toBe(13);
    expect(third.arms.map((a) => [a.arm.id, a.runs.length])).toEqual(second.arms.map((a) => [a.arm.id, a.runs.length]));
    // Another key (the content changed) starts on its own budget.
    expect(new MeasureBudget(file, "k2", 13 * 60).before).toBe(0);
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
  const standing = (parts: ContentParts, was: CensusMeasured | null): ArmStander =>
    new ArmStander({ tool: "census", mode: "changed", parts, engine: "e1", players: "p1", was: was === null ? null : { engineHash: "e1", playerHash: "p1", contentHash: was.contentHash, seeds: was.seeds, players: was.players, arms: was.arms }, against: censusAgainst, now: "2026-12-15T12:00:00.000Z" });
  const asResult = (game: Game, r: Run, stand: ArmStander): CensusMeasured => ({ ...onDisk(r.last!.text, pool6), contentHash: contentHash(game.content), engineHash: "e1", playerHash: "p1", making: stand.making("arm") });

  it("plays again only the three retuned cards' arms, keeps the rest, and shows each kept reading as read on its content", async () => {
    const partsA = contentParts(base6);
    expect(partsA.pool).toEqual(expect.arrayContaining(pool6));
    const pool = new Plants(7, effects, 60_000, (job) => armContent(partsA)(job.arm));
    const s1 = standing(partsA, null);
    const first = asResult(base6, await census(pool, pool6, { stand: s1, game: base6 }), s1);
    const three = pool6.slice(1, 4);
    const after = retuned(three);
    const partsB = contentParts(after);
    // The same pool, keyed now by the new content's arms: the three retuned arms are no longer in its cache.
    const poolB = new Plants(7, effects, 60_000, (job) => armContent(partsB)(job.arm));
    for (const [k, v] of pool.cache) poolB.cache.set(k, v);
    const s2 = standing(partsB, first);
    const second = asResult(after, await census(poolB, pool6, { stand: s2, game: after }), s2);
    const made = second.making!.made.map((m) => m.id).filter((id) => /^p:card:[^:]+$/.test(id)).sort();
    expect(made).toEqual(three.map((c) => `p:card:${c}`).sort());
    // Only the retuned arms (and the grown decks that hold them) were played; every chunk of a kept arm was read.
    expect([...new Set(poolB.played.filter((x) => /^p:card:[^:@]+@/.test(x)).map((x) => x.split("@")[0]))].sort()).toEqual(three.map((c) => `p:card:${c}`).sort());
    // Nothing kept is shown as fresh: each kept arm says the content it was read on, each remade arm the new one.
    const byId = new Map((second.arms as readonly StampedArm[]).map((a) => [a.arm.id, a] as const));
    for (const c of pool6) expect(byId.get(`p:card:${c}`)!.read?.on, c).toBe(three.includes(c) ? partsB.hash : partsA.hash);
    const page = renderCensus(second, judgeCensus(second, { pay: LINE, flips: true }), { pay: LINE, flips: true });
    for (const c of pool6.filter((x) => !three.includes(x))) expect(page).toContain(`(read on content ${partsA.hash}`);
    // The kept arms hold the runs the first census read (widened past them only where still not settled).
    for (const c of pool6.filter((x) => !three.includes(x))) {
      const was = (first.arms as readonly StampedArm[]).find((a) => a.arm.id === `p:card:${c}`)!.runs;
      expect(byId.get(`p:card:${c}`)!.runs.slice(0, was.length)).toEqual(was);
    }
  }, 120_000);

  it("goes on from a result written part way through a pass without calling its kept readings changed", async () => {
    const partsA = contentParts(base6);
    const pool = new Plants(8, effects, 60_000, (job) => armContent(partsA)(job.arm));
    pool.stopAfter = 1;
    const s1 = standing(partsA, null);
    const stopped = asResult(base6, await census(pool, pool6, { stand: s1, game: base6, writeEvery: 0 }), s1);
    expect(stopped.arms.map((a) => a.runs.length).filter((n) => n > 0)).toEqual([10]);
    pool.stopAfter = Infinity;
    const s2 = standing(partsA, stopped);
    await census(pool, pool6, { stand: s2, game: base6 });
    const making = s2.making("arm");
    // The kept arm is held to its runs; the arms with none are read for the first time, and say so.
    expect(making.whyAll).toBeNull();
    expect(making.made.find((m) => m.id === "p:dead")!.why).toBe("not read before: the earlier start's budget ended first");
    expect(making.stood.map((x) => x.id)).toContain("p:base");
  }, 120_000);
});

// Kept out of the way of the other tests' files.
mkdirSync(root, { recursive: true });
