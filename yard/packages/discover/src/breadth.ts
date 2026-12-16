// A measure usable at any point, on a budget (harness unit IB; brief 5.46 and 5.47, LN377, LN382, LN385). The owner,
// 2026-12-14: "I want to have production results that aren't being held back by endless rounds of gating and
// measuring." Before this, the dud census played arm by arm: delve's A3 census of 196 arms stood 62 hours at its gate, and
// a start stopped at its wall budget left whole runs of the first seven cards and nothing of the other 190.
//
// Every measure that plays whole runs arm by arm plays them breadth first here:
// - **A first pass** gives every arm the same small sample (LIMITS `measure.first-pass`), in the order the measure
//   wants its arms (its first player's before the second's, each reference arm before the arms read against it).
// - **Each later pass widens only the arms not settled**: an arm whose reading's interval lies wholly above or below the
//   line its check reads needs no more runs; one whose interval straddles it gets twice its runs, up to the full sample
//   the limits name. A reference arm (the dead card the census reads every card against) widens with the arms read
//   against it, so every pair is read on the same seeds.
// - **The result is written whole after every pass**, each arm saying the runs it rests on, its interval and whether
//   it is settled; so a stop at any point leaves a result the gate can read.
// - **A budget of thread-hours** (LIMITS `measure.budget`) ends the passes: what earlier starts of the same measure spent
//   is kept beside its cache (`budget.json`), so a stop and a new start spend one budget, not two. A chunk read from the
//   cache costs nothing; after the budget only cached chunks are read. An arm not settled at the end is written as not
//   settled, and the judgement lists it for tuning and faults nothing on it.
//
// An arm's interval is the paired t interval of its runs against its reference, its spread read as at least what
// PRIOR_RUNS runs of the measure's own spread and its runs say together: on delve 10 of 83 cards read 0.00 +- 0.00 at
// 20 runs (the card changed none of those runs) and one of them, Landslide, straddles the line at 200. A sample in which
// a card never mattered does not settle it.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { BotSpec } from "@yard/sim";
import type { ArmAgg, ArmResult, CensusArm, CensusChunk, CensusRun } from "./census.ts";
import type { JobMap } from "./jobs.ts";
import { emptyAgg, mergeAgg } from "./census.ts";
import type { Pool } from "./pool.ts";
import type { ReadOn, RestsOn } from "./standing.ts";
import type { Est } from "./stats.ts";
import { median, t95 } from "./stats.ts";

// ---- what an arm's reading is --------------------------------------------------------------------------------------

/** Where an arm's interval lies against its line: wholly above, at or below, or across it (not settled). */
export type Settled = "above" | "below" | "open";

/**
 * What an arm is judged on while it is sampled: its runs against its reference arm's, paired by seed, by a number a
 * run gives, at the line the check reads. `flip`: the reading is the reference less the arm (a route's deck read against
 * the same deck with a dead card in a card's place). `orAbove`: a second reading that settles the arm above on its own
 * (the census: a card that wins more runs beyond the noise pays, whatever its score). `scale` names the readings that
 * share one spread.
 */
export type ArmReading = {
  readonly against: string | null;
  readonly what: string;
  readonly scale: string;
  readonly by: (r: CensusRun) => number;
  readonly line: number;
  readonly flip?: true;
  readonly orAbove?: { readonly scale: string; readonly by: (r: CensusRun) => number; readonly line: number };
  /** Its settling decides a check's fault (a dud, a rule that lowers the deck, growing that does not pay): widened first. */
  readonly decides?: true;
  /**
   * The least spread its interval is read with, where no other arm shares its scale to give the measure's own (the
   * player-cause reading's won-or-lost headline, cause.ts): ten runs that all came out alike do not settle it.
   */
  readonly least?: number;
};

/**
 * How far an arm's sample went (one shape with standing.ts's: `StampedArm.sample`): the runs it rests on of the full
 * sample, and the reading it was judged on with its interval and whether it is settled. `reading` null: an arm read
 * only as others' reference, or not judged.
 */
export type ArmSample = {
  readonly runs: number;
  readonly full: number;
  readonly reading: { readonly against: string | null; readonly what: string; readonly line: number; readonly est: SampleEst; readonly settled: Settled } | null;
};

/** An interval as a result file keeps it: an end the sample cannot bound (fewer than two runs) is null. */
export type SampleEst = { readonly mean: number; readonly lo: number | null; readonly hi: number | null; readonly n: number };
export const sampleEst = (e: Est): SampleEst => {
  const r = (x: number): number | null => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
  return { mean: r(e.mean) ?? 0, lo: r(e.lo), hi: r(e.hi), n: e.n };
};

/** The sample a measure asks: the first pass's runs, the full sample's, and the runs a chunk plays. */
export type SampleShape = { readonly first: number; readonly full: number; readonly per: number };

/** An arm's spread is read as at least what this many runs of the measure's own spread and its own runs say together. */
export const PRIOR_RUNS = 10;

/** An arm's numbers against its reference's, run by run on the seeds both played (the reference less the arm when flipped). */
export function differences(arm: ArmResult, ref: ArmResult | null, by: (r: CensusRun) => number, flip = false): number[] {
  if (ref === null) return arm.runs.map(by);
  const at = new Map(ref.runs.map((r) => [r.seed, by(r)] as const));
  return arm.runs.flatMap((r) => (at.has(r.seed) ? [flip ? at.get(r.seed)! - by(r) : by(r) - at.get(r.seed)!] : []));
}

const sdOf = (xs: readonly number[]): number => {
  if (xs.length < 2) return 0;
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};

/** The measure's own spread: the median spread of the readings given (each a list of differences with two or more). */
export const spreadOf = (readings: readonly (readonly number[])[]): number => median(readings.filter((d) => d.length >= 2).map(sdOf));

/** The interval an arm is settled on: its differences' t interval, its spread at least the prior's with its own (PRIOR_RUNS). */
export function settleEst(ds: readonly number[], spread: number): Est {
  const n = ds.length;
  if (n === 0) return { mean: 0, se: Infinity, lo: -Infinity, hi: Infinity, n: 0 };
  const mean = ds.reduce((a, b) => a + b, 0) / n;
  if (n === 1) return { mean, se: Infinity, lo: -Infinity, hi: Infinity, n };
  const own = sdOf(ds) ** 2;
  const sd = Math.sqrt(Math.max(own, (PRIOR_RUNS * spread ** 2 + (n - 1) * own) / (PRIOR_RUNS + n - 1)));
  const se = sd / Math.sqrt(n);
  const h = t95(n - 1) * se;
  return { mean, se, lo: mean - h, hi: mean + h, n };
}

/** Wholly above the line, at or below it, or across it. */
export const settledAt = (e: Est, line: number): Settled => (e.n >= 2 && e.lo > line ? "above" : e.n >= 2 && e.hi <= line ? "below" : "open");

/** The spreads of a measure's readings, by scale: each from every reading of that scale the arms given can make. */
export function spreadsOf(byId: ReadonlyMap<string, ArmResult>, readingOf: (id: string) => ArmReading | null): ReadonlyMap<string, number> {
  const by = new Map<string, number[][]>();
  const add = (scale: string, ds: number[]): void => void by.set(scale, [...(by.get(scale) ?? []), ds]);
  for (const id of byId.keys()) {
    const r = readingOf(id);
    const a = byId.get(id);
    if (r === null || a === undefined) continue;
    const ref = r.against === null ? null : (byId.get(r.against) ?? null);
    if (r.against !== null && ref === null) continue;
    add(r.scale, differences(a, ref, r.by, r.flip === true));
    if (r.orAbove !== undefined) add(r.orAbove.scale, differences(a, ref, r.orAbove.by));
  }
  return new Map([...by].map(([k, v]) => [k, spreadOf(v)] as const));
}

/** An arm's reading: its interval at its line and where it lies (the second reading can settle it above). */
export function readArm(byId: ReadonlyMap<string, ArmResult>, id: string, r: ArmReading, spreads: ReadonlyMap<string, number>): { readonly est: Est; readonly settled: Settled } {
  const a = byId.get(id);
  const ref = r.against === null ? null : (byId.get(r.against) ?? null);
  if (a === undefined || (r.against !== null && ref === null)) return { est: settleEst([], 0), settled: "open" };
  const est = settleEst(differences(a, ref, r.by, r.flip === true), Math.max(spreads.get(r.scale) ?? 0, r.least ?? 0));
  const main = settledAt(est, r.line);
  if (main !== "above" && r.orAbove !== undefined && settledAt(settleEst(differences(a, ref, r.orAbove.by), spreads.get(r.orAbove.scale) ?? 0), r.orAbove.line) === "above") return { est, settled: "above" };
  return { est, settled: main };
}

// ---- the budget ------------------------------------------------------------------------------------------------------

/** What a measure spent of its budget, and how its passes ended. Thread-hours. */
export type BudgetRead = {
  readonly threadHours: number;
  /** Spent on this measure's stamps by every start, this one's included, and of it by earlier starts. */
  readonly spent: number;
  readonly before: number;
  /** The passes this start played (a start after a stop goes on from the arms as read). */
  readonly passes: number;
  /**
   * Every arm settled; every arm not settled at the full sample; the budget spent with arms below it; or, written
   * inside a pass (every `writeEvery`), still running.
   */
  readonly ended: "settled" | "full" | "budget" | "running";
  readonly first: number;
  readonly full: number;
  /** The arms not settled, read as far as their sample goes: listed for tuning, faulted nowhere. */
  readonly open: readonly string[];
};

/** How far a measure went, in a sentence. */
export function budgetLine(b: BudgetRead): string {
  if (b.ended === "running") return `${b.passes} passes done this start and one under way, ${b.first} runs an arm first and up to ${b.full}; ${b.spent} of ${b.threadHours} thread-hours spent so far${b.before > 0 ? ` (${b.before} by earlier starts)` : ""}; ${b.open.length} arms not settled yet.`;
  const ended = b.ended === "settled" ? "every arm settled" : b.ended === "full" ? `the full sample, ${b.open.length} arms not settled at it` : `the budget, ${b.open.length} arms not settled: read as far as their runs go, listed for tuning and faulted nowhere`;
  return `${b.passes} passes this start, ${b.first} runs an arm first and up to ${b.full}; ${b.spent} of ${b.threadHours} thread-hours spent${b.before > 0 ? ` (${b.before} by earlier starts)` : ""}; it ended at ${ended}.`;
}

type Ledger = { readonly version: 1; readonly measures: Readonly<Record<string, { readonly seconds: number; readonly starts: number; readonly at: string }>> };

/**
 * A measure's budget in thread-seconds, kept per measure in `file` (beside its cache) under `key`, which names what
 * the measure's chunks rest on: a measure asked again on the same content, engine and players goes on from what its
 * earlier starts spent; one asked on anything else has its whole budget.
 */
export class MeasureBudget {
  readonly limit: number;
  readonly before: number;
  private now = 0;
  private readonly file: string | null;
  private readonly key: string;

  constructor(file: string | null, key: string, limitSeconds: number) {
    this.file = file;
    this.key = key;
    this.limit = limitSeconds;
    const was = file === null ? undefined : MeasureBudget.read(file).measures[key];
    this.before = was?.seconds ?? 0;
    this.flush(1);
  }

  static read(file: string): Ledger {
    try {
      const j = JSON.parse(readFileSync(file, "utf8")) as Ledger;
      return j.version === 1 && typeof j.measures === "object" ? j : { version: 1, measures: {} };
    } catch {
      return { version: 1, measures: {} };
    }
  }

  /** What `file` says a measure under `key` spent before, in thread-seconds. */
  static spentOf(file: string, key: string): number {
    return existsSync(file) ? (MeasureBudget.read(file).measures[key]?.seconds ?? 0) : 0;
  }

  charge(ms: number): void {
    this.now += ms / 1000;
    this.flush(0);
  }

  /** Thread-seconds spent on this measure, every start. */
  spent(): number {
    return this.before + this.now;
  }

  /** Spent, with `inflight` chunks still playing at `perChunk` seconds each counted as spent. */
  exhausted(inflight = 0, perChunk = 0): boolean {
    return this.spent() + inflight * perChunk >= this.limit;
  }

  private flush(start: number): void {
    if (this.file === null) return;
    const l = MeasureBudget.read(this.file);
    const was = l.measures[this.key];
    const next: Ledger = { version: 1, measures: { ...l.measures, [this.key]: { seconds: Math.round((this.before + this.now) * 1000) / 1000, starts: (was?.starts ?? 0) + start, at: new Date().toISOString() } } };
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(next)}\n`);
    renameSync(tmp, this.file);
  }
}

// ---- the passes --------------------------------------------------------------------------------------------------------

export type Want = { readonly arm: CensusArm; readonly bot: BotSpec };

/** An arm the measure's earlier result keeps (standing.ts): its runs, and whether more of its runs may be played now. */
export type Stood = {
  readonly kept: (ArmResult & { readonly rests?: RestsOn; readonly read?: ReadOn }) | null;
  /** Its runs may be widened: what it rests on is the tree's (a kept reading on changed shared content stays as read). */
  readonly widen: boolean;
  /** What an arm played now rests on, and the content it is read on. */
  readonly rests?: RestsOn;
  readonly read?: ReadOn;
};

export type Sampled = ArmResult & { readonly rests?: RestsOn; readonly read?: ReadOn; readonly sample: ArmSample };

/** The pool jobs a sampled measure's chunks are: each plays an arm's runs on its seeds and gives the census's chunk. */
export type ChunkKind = "census" | "cause";

export type SampleIn<K extends ChunkKind = "census"> = {
  /** Its chunks' kind (default the census's). */
  readonly kind?: K;
  readonly pool: Pool;
  readonly shape: SampleShape;
  /** The full sample's seeds, in order: an arm of n runs holds the first n. */
  readonly seeds: readonly number[];
  readonly jobOf: (w: Want, seeds: readonly number[]) => JobMap[K][0];
  /** The arms the measure wants, given the arms read so far: a measure adds arms as its readings come in. */
  readonly wants: (read: ReadonlyMap<string, ArmResult>) => readonly Want[];
  readonly reading: (id: string) => ArmReading | null;
  /** An arm whose sample follows another's though nothing reads it against that one (the census's base follows its dead card). */
  readonly follows?: (id: string) => string | null;
  /** Each new arm kept from the measure's earlier result, or started empty. */
  readonly stand: (wants: readonly Want[]) => Promise<readonly Stood[]>;
  readonly budget: MeasureBudget | null;
  /** Told the arms after every pass, every `writeEvery` inside one, and once at the end with how the passes ended. */
  readonly onPass?: (arms: readonly Sampled[], read: BudgetRead) => void;
  /**
   * Milliseconds between writes inside a pass (default WRITE_EVERY): delve's first pass is 196 chunks of three minutes
   * each on the second machine, and a start stopped inside it is read as far as it went.
   */
  readonly writeEvery?: number;
  readonly log: (line: string) => void;
};

export const WRITE_EVERY = 120_000;

type Slot = { readonly want: Want; runs: CensusRun[]; agg: ArmAgg; readonly widen: boolean; readonly stood: Stood; order: number; live: boolean };

/** Plays the arms breadth first, pass after pass, until each is settled, at the full sample, or the budget is spent. */
export async function sampleArms<K extends ChunkKind = "census">(x: SampleIn<K>): Promise<{ readonly arms: readonly Sampled[]; readonly read: BudgetRead }> {
  const per = Math.max(1, x.shape.per);
  const fullBlocks = Math.max(1, Math.floor(Math.min(x.shape.full, x.seeds.length) / per));
  const firstBlocks = Math.min(fullBlocks, Math.max(1, Math.ceil(x.shape.first / per)));
  const blockSeeds = (b: number): readonly number[] => x.seeds.slice(b * per, (b + 1) * per);
  const slots = new Map<string, Slot>();
  const blocks = (s: Slot): number => Math.floor(s.runs.length / per);
  const asRead = (): Map<string, ArmResult> => new Map([...slots].map(([id, s]) => [id, { arm: s.want.arm, runs: s.runs, agg: s.agg }] as const));
  let passes = 0;
  let order = 0;

  const sampleOf = (byId: ReadonlyMap<string, ArmResult>, spreads: ReadonlyMap<string, number>, id: string, s: Slot): ArmSample => {
    const r = x.reading(id);
    const got = r === null ? null : readArm(byId, id, r, spreads);
    const reading = r === null || got === null ? null : { against: r.against, what: r.what, line: r.line, est: sampleEst(got.est), settled: got.settled };
    return { runs: s.runs.length, full: fullBlocks * per, reading };
  };
  const out = (running = false): { arms: Sampled[]; read: BudgetRead } => {
    const byId = asRead();
    // The spreads of every arm read, as the judgement reads the result: the same readings, the same spreads.
    const spreads = spreadsOf(byId, x.reading);
    const arms = [...slots].sort((a, b) => a[1].order - b[1].order).map(([id, s]): Sampled => {
      const kept = s.stood.kept;
      const fresh = kept === null || s.runs.length > kept.runs.length;
      const rests = fresh ? (s.stood.rests ?? kept?.rests) : kept?.rests;
      const read = kept?.read ?? s.stood.read;
      return { arm: s.want.arm, runs: s.runs, agg: s.agg, ...(rests === undefined ? {} : { rests }), ...(read === undefined ? {} : { read }), sample: sampleOf(byId, spreads, id, s) };
    });
    const open = arms.filter((a) => slots.get(a.arm.id)!.live && a.sample.reading !== null && a.sample.reading.settled === "open").map((a) => a.arm.id);
    const atFull = open.every((id) => slots.get(id)!.runs.length >= fullBlocks * per || !slots.get(id)!.widen);
    const b = x.budget;
    return {
      arms,
      read: {
        threadHours: b === null ? 0 : Math.round((b.limit / 3600) * 1000) / 1000,
        spent: b === null ? 0 : Math.round((b.spent() / 3600) * 1000) / 1000,
        before: b === null ? 0 : Math.round((b.before / 3600) * 1000) / 1000,
        passes,
        ended: running ? "running" : open.length === 0 ? "settled" : atFull ? "full" : "budget",
        first: firstBlocks * per,
        full: fullBlocks * per,
        open,
      },
    };
  };

  for (;;) {
    // The arms wanted now; each new one kept from the earlier result or started empty. Arms kept with their runs can
    // ask for more (a card a rule dealt first, a card that does not pay): asked again until none is new.
    let wanted = x.wants(asRead());
    for (let fresh = wanted.filter((w) => !slots.has(w.arm.id)); fresh.length > 0; wanted = x.wants(asRead()), fresh = wanted.filter((w) => !slots.has(w.arm.id))) {
      const stood = await x.stand(fresh);
      fresh.forEach((w, i) => {
        const st = stood[i]!;
        const k = st.kept;
        // A kept arm widens only where its runs are this sample's first seeds, in blocks of this size.
        const prefix = k !== null && k.runs.length % per === 0 && k.runs.every((r, j) => r.seed === x.seeds[j]);
        slots.set(w.arm.id, { want: w, runs: k === null ? [] : [...k.runs], agg: k === null ? emptyAgg() : k.agg, widen: k === null || (st.widen && prefix), stood: st, order: order++, live: true });
      });
    }
    const liveIds = new Set(wanted.map((w) => w.arm.id));
    for (const [id, s] of slots) s.live = liveIds.has(id);

    // How many blocks each arm should hold at this pass's end.
    const byId = asRead();
    const spreads = spreadsOf(byId, x.reading);
    const target = new Map<string, number>();
    const closeness = new Map<string, number>();
    for (const [id, s] of slots) {
      const b = blocks(s);
      if (!s.live || !s.widen) {
        target.set(id, b);
        continue;
      }
      const r = x.reading(id);
      if (b < firstBlocks) target.set(id, firstBlocks);
      else if (r === null) target.set(id, b);
      else {
        const { est, settled } = readArm(byId, id, r, spreads);
        const half = (est.hi - est.lo) / 2;
        closeness.set(id, Number.isFinite(half) && half > 0 ? Math.abs(est.mean - r.line) / half : 0);
        target.set(id, settled === "open" ? Math.min(fullBlocks, Math.max(b + 1, 2 * b)) : b);
      }
    }
    // A reference holds at least the blocks of every live arm read against it; an arm that follows another, its blocks.
    for (let round = 0; round < 4; round++)
      for (const [id, s] of slots) {
        if (!s.live) continue;
        const r = x.reading(id);
        const lift = (to: string): void => {
          const ref = slots.get(to);
          if (ref !== undefined && ref.widen && ref.live) target.set(to, Math.min(fullBlocks, Math.max(target.get(to) ?? 0, target.get(id) ?? 0)));
        };
        if (r?.against != null) lift(r.against);
        const f = x.follows?.(id) ?? null;
        if (f !== null && s.widen) target.set(id, Math.max(target.get(id) ?? 0, target.get(f) ?? 0));
      }
    const isRef = new Set([...slots.keys()].flatMap((id) => {
      const a = x.reading(id)?.against;
      return a == null ? [] : [a];
    }));
    // An arm decides when its reading decides a check's fault, or when a live arm that decides is read against it (or
    // follows it). While any arm that decides has runs to get, a pass plays only those: the arms only listed (the
    // expert's cards for the flips, a card's parts) wait until the deciding arms are settled or at the full sample. On
    // delve the expert's first pass alone is 98 chunks, a third of the census's budget at the Mac's speed.
    const decides = new Set([...slots.keys()].filter((id) => slots.get(id)!.live && x.reading(id)?.decides === true));
    for (let grew = true; grew; ) {
      grew = false;
      for (const id of [...decides]) {
        const a = x.reading(id)?.against;
        if (a == null || decides.has(a)) continue;
        decides.add(a);
        grew = true;
      }
      for (const id of slots.keys()) {
        const f = x.follows?.(id) ?? null;
        if (f === null || !decides.has(f) || decides.has(id)) continue;
        decides.add(id);
        grew = true;
      }
    }
    // The chunks of this pass, block by block: each reference before the arms read against it, then the arms not yet
    // read in the measure's order, then the arms whose reading decides a fault before those only listed, each set
    // nearest to settling first, so a budget spent mid-pass settles the most of what the checks read.
    const rank = (id: string): number => {
      const s = slots.get(id)!;
      if (isRef.has(id) || x.follows?.(id) != null) return -1e9 + s.order;
      if (blocks(s) < firstBlocks) return s.order;
      return (x.reading(id)?.decides === true ? 1e9 : 2e9) - Math.min(1e5, closeness.get(id) ?? 0) * 1e3;
    };
    const wanting = [...slots.keys()].filter((id) => (target.get(id) ?? 0) > blocks(slots.get(id)!));
    const deciding = wanting.filter((id) => decides.has(id));
    const ids = (deciding.length > 0 ? deciding : wanting).sort((a, b) => rank(a) - rank(b));
    const most = Math.max(0, ...ids.map((id) => target.get(id)! - blocks(slots.get(id)!)));
    const queue: { readonly id: string; readonly block: number }[] = [];
    for (let k = 0; k < most; k++) for (const id of ids) if (blocks(slots.get(id)!) + k < target.get(id)!) queue.push({ id, block: blocks(slots.get(id)!) + k });
    if (queue.length === 0) break;

    // Each chunk joins its arm as it lands, in block order, so a write inside the pass reads every arm's first seeds.
    let gained = 0;
    const pending = new Map<string, Map<number, CensusChunk>>();
    let wrote = Date.now();
    const land = (id: string, block: number, c: CensusChunk): void => {
      const s = slots.get(id)!;
      let mine = pending.get(id);
      if (mine === undefined) pending.set(id, (mine = new Map()));
      mine.set(block, c);
      for (let b = blocks(s); mine.has(b); b++) {
        const next = mine.get(b)!;
        mine.delete(b);
        s.runs = [...s.runs, ...next.runs];
        s.agg = mergeAgg(s.agg, next.agg);
        gained++;
      }
      if (x.onPass !== undefined && Date.now() - wrote >= (x.writeEvery ?? WRITE_EVERY)) {
        wrote = Date.now();
        const o = out(true);
        x.onPass(o.arms, o.read);
      }
    };
    await playQueue(x, queue, (id) => slots.get(id)!.want, blockSeeds, land);
    // Nothing gained: the budget is spent and the cache holds none of the chunks still wanted.
    if (gained === 0) break;
    passes++;
    // A pass's end is no end of the measure: the next pass may follow, so its write says the measure is under way. The
    // write after the last pass names how the passes ended (the IB check: a write between passes said "ended at the
    // budget" with no budget, or with most of one left).
    const o = out(true);
    x.log(`${passes === 1 ? "first pass" : `pass ${passes}`}: ${gained} chunks; ${o.arms.filter((a) => a.sample.reading?.settled === "above").length} arms settled above, ${o.arms.filter((a) => a.sample.reading?.settled === "below").length} below, ${o.read.open.length} not settled; ${o.read.spent} of ${o.read.threadHours} thread-hours spent`);
    x.onPass?.(o.arms, o.read);
  }
  const o = out();
  x.onPass?.(o.arms, o.read);
  return o;
}

/**
 * Plays a pass's chunks in order, as many at once as the pool has workers, each handed to `land` as it ends: a chunk the
 * cache holds is read at once and costs nothing; one that is not is played while the budget lasts. An arm's chunks are
 * asked in order, and one missed ends that arm's pass, so every arm holds its sample's first seeds.
 */
async function playQueue<K extends ChunkKind>(x: SampleIn<K>, queue: readonly { readonly id: string; readonly block: number }[], wantOf: (id: string) => Want, blockSeeds: (b: number) => readonly number[], land: (id: string, block: number, c: CensusChunk) => void): Promise<void> {
  const kind = (x.kind ?? "census") as K;
  const ended = new Set<string>();
  const inflight = new Set<Promise<void>>();
  const cap = Math.max(1, x.pool.workers);
  let played = 0;
  let playedMs = 0;
  for (const q of queue) {
    if (ended.has(q.id)) continue;
    const job = x.jobOf(wantOf(q.id), blockSeeds(q.block));
    const free = x.pool.isCached(kind, job);
    if (!free) {
      while (inflight.size >= cap) await Promise.race(inflight);
      if (x.budget !== null && x.budget.exhausted(inflight.size, played === 0 ? 0 : playedMs / played / 1000)) {
        ended.add(q.id);
        continue;
      }
    }
    const p: Promise<void> = x.pool.costed(kind, job).then((r) => {
      if (!r.cached) {
        played++;
        playedMs += r.ms;
      }
      land(q.id, q.block, r.result as CensusChunk);
    });
    const tracked = p.finally(() => inflight.delete(tracked));
    inflight.add(tracked);
    if (free) await tracked;
  }
  await Promise.all(inflight);
}
