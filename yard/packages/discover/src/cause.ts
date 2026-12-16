// Whether the measuring player is the cause (ledger LN86, LN90; the sim's player-cause.ts), breadth first on a budget
// (harness unit ID, item 3; IB's item 5). Before, `pnpm sim:cause` played every base run, then every wider run, then
// (where the player won few) every drafting run, kept no chunk and wrote nothing until the end: 6.8 thread-hours on
// delve, started whole again under each new key, so a gate's whole measures for the slowest game stood about 3.5 hours
// on four workers. It is now the census's shape (breadth.ts): the same three arms, each a reading at its line, played
// pass by pass on a budget (LIMITS `measure.budget`'s third value), every chunk kept in a cache, what each start spent
// kept beside it, and the reading written whole after every pass, saying the runs each arm rests on.
//
// - The player's own arm, watched: each turn it searched read again by a search `width` times as wide. Its reading is
//   per run the turns beaten less `turnShare` of the turns read, at zero: wholly above, the wider search beats more than
//   the line's share of turns.
// - The wider player's arm against it, paired by seed, by the headline (runs won, or fights won), at zero.
// - Where the player wins few runs, the same player taking the first card of every reward, against it, by runs won.
//
// The judgement is the sim's (`judgePlayerCause`): on its full sample a reading is judged as it always was; on fewer
// runs it fails only where its interval says so, and one not settled is said, never a fault (verdict "open").

import type { Difficulty, Game } from "@yard/core";
import type { BotSpec, CauseSample, GameRef, HeadlineRead, Overrides, PlayerCause, PlayerCauseLimits, RunRow, RunsHeadline, WatchRead } from "@yard/sim";
import { DRAFTS_BELOW, judgePlayerCause, pairedHeadline, runTaskWith, turnsRead, widerSpec } from "@yard/sim";
import type { ArmReading, BudgetRead, MeasureBudget, Sampled, SampleIn, Want } from "./breadth.ts";
import { sampleArms } from "./breadth.ts";
import type { CensusArm, CensusChunk, CensusRun } from "./census.ts";
import { emptyAgg } from "./census.ts";
import { loadGame } from "./game.ts";
import type { Pool } from "./pool.ts";

/** A chunk of a cause arm: whole runs of the sim's own loop (task.ts) by `spec`, each with its watch where it is watched. */
export type CauseJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly overrides: Overrides };

/** A run as a cause arm keeps it: the census's run, and what the readings read of it. */
export type CauseRun = CensusRun & {
  readonly encounters: number;
  /** Cut off inside a fight it lost nothing in (sim harness.ts endAtCap): counted apart from wins and losses. */
  readonly stalled: boolean;
  readonly taken: number;
  readonly skipped: number;
  readonly watch?: WatchRead;
};

/** Fights a run won: each encounter it started, less the one it ended in unless it won (sim player-cause-runs.ts). */
const fightsOf = (r: RunRow): number => r.encounters - (r.result === "won" ? 0 : 1);

export function causeRun(r: RunRow): CauseRun {
  const fights = fightsOf(r);
  return { seed: r.seed, result: r.result === "stalled" ? "capped" : r.result, act: r.act, fights, score: fights, acts: [], bosses: [], encounters: r.encounters, stalled: r.result === "stalled", taken: r.growth?.taken ?? 0, skipped: r.growth?.skipped ?? 0, ...(r.watch === undefined ? {} : { watch: r.watch }) };
}

const games = new Map<string, Game>();

/** A cause chunk on a worker: its game (loaded once a thread) and its runs. */
export async function causeJob(job: CauseJob): Promise<CensusChunk> {
  const k = `${job.game.module}#${job.game.export}`;
  let game = games.get(k);
  if (game === undefined) games.set(k, (game = await loadGame(job.game)));
  const r = runTaskWith(game, { game: job.game, spec: job.spec, seeds: job.seeds, difficulty: job.difficulty, overrides: job.overrides });
  return { runs: r.rows.map(causeRun), agg: emptyAgg() };
}

/** The three arms' ids. */
export const CAUSE_ARMS = { base: "cause:base", wider: "cause:wider", drafts: "cause:drafts" } as const;

const armOf = (id: string): CensusArm => ({ id, player: "cause", added: [], draft: "own", dealAny: [] });

/**
 * The least spread a won-or-lost reading is settled with: a run's outcome spreads at most a half. Read alone (no other
 * arm shares its scale), ten runs that all came out alike would settle it at once, on a sample that never told the arms
 * apart; with the floor such a reading stays open, and is widened.
 */
export const WON_SPREAD = 0.5;

const won = (r: CensusRun): number => (r.result === "won" ? 1 : 0);
const watchOf = (r: CensusRun): WatchRead | undefined => (r as CauseRun).watch;

/** What each arm is judged on while it is sampled. */
export function causeReading(limits: PlayerCauseLimits, headline: RunsHeadline): (id: string) => ArmReading | null {
  return (id) => {
    if (id === CAUSE_ARMS.base)
      return { against: null, what: `turns a search ${limits.width} times as wide beats by more than ${limits.margin} HP, less ${(100 * limits.turnShare).toFixed(1)}% of the turns read, a run`, scale: "turns", by: (r) => (watchOf(r)?.beaten.length ?? 0) - limits.turnShare * (watchOf(r)?.read ?? 0), line: 0, decides: true };
    if (id === CAUSE_ARMS.wider) return { against: CAUSE_ARMS.base, what: `${headline} by the wider player against the player`, scale: "headline", by: headline === "runs won" ? won : (r) => r.fights, line: 0, decides: true, ...(headline === "runs won" ? { least: WON_SPREAD } : {}) };
    if (id === CAUSE_ARMS.drafts) return { against: CAUSE_ARMS.base, what: "runs won taking the first card of every reward against the player", scale: "drafts", by: won, line: 0, decides: true, least: WON_SPREAD };
    return null;
  };
}

/** The measured reading: the sim's, with each arm's sample and how far its passes went on its budget. */
export type CauseMeasured = PlayerCause & {
  readonly sample: { readonly base: CauseSample; readonly wider: CauseSample; readonly drafts?: CauseSample };
  readonly budget: BudgetRead;
  readonly spent: { readonly runs: number; readonly threadHours: number };
};

export type CauseInput = {
  readonly pool: Pool;
  readonly game: GameRef;
  readonly gameId: string;
  readonly spec: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  readonly seeds: readonly number[];
  readonly arm: string;
  readonly limits: PlayerCauseLimits;
  readonly headline: RunsHeadline;
  readonly first: number;
  readonly per: number;
  readonly budget: MeasureBudget | null;
  readonly onPass?: (m: CauseMeasured) => void;
  readonly writeEvery?: number;
  readonly log: (line: string) => void;
};

/** The arms the reading wants: the player watched and the wider player; the drafting player where the player wins few. */
export function causeWants(x: Pick<CauseInput, "spec" | "limits" | "seeds">, read: ReadonlyMap<string, { readonly runs: readonly CensusRun[] }>): Want[] {
  const watched: BotSpec = { ...x.spec, watch: { width: x.limits.width, margin: x.limits.margin, ...(x.limits.every === undefined ? {} : { every: x.limits.every }) } };
  const wants: Want[] = [
    { arm: armOf(CAUSE_ARMS.base), bot: watched },
    { arm: armOf(CAUSE_ARMS.wider), bot: widerSpec(x.spec, x.limits.width) },
  ];
  // Where the player wins fewer than `DRAFTS_BELOW` of the full sample's runs, by the share its runs so far win (the
  // sim's rule, on its full sample a count; ask last-train T5-cause-run-policy).
  const base = read.get(CAUSE_ARMS.base)?.runs ?? [];
  const wins = base.filter((r) => r.result === "won").length;
  if (x.spec.draft === undefined && base.length > 0 && wins * x.seeds.length < DRAFTS_BELOW * base.length) wants.push({ arm: armOf(CAUSE_ARMS.drafts), bot: { ...x.spec, draft: { kind: "first" } } });
  return wants;
}

/** The sim's run rows as far as the arm's runs go (the readings read rows; a cause run holds what they read). */
const rowsOf = (runs: readonly CensusRun[]): { readonly seed: number; readonly result: "won" | "lost" | "capped" | "stalled"; readonly encounters: number; readonly watch?: WatchRead; readonly growth: { readonly taken: number; readonly skipped: number } }[] =>
  runs.map((r) => {
    const c = r as CauseRun;
    return { seed: c.seed, result: c.stalled ? "stalled" : c.result, encounters: c.encounters, ...(c.watch === undefined ? {} : { watch: c.watch }), growth: { taken: c.taken, skipped: c.skipped } };
  });

/** A headline of two arms' runs, paired by seed (the sim's runsHeadline, on the runs each holds). */
function headlineOf(name: RunsHeadline, base: readonly CensusRun[], wider: readonly CensusRun[]): HeadlineRead {
  const b = new Map(base.map((r) => [r.seed, r as CauseRun]));
  const w = new Map(wider.map((r) => [r.seed, r as CauseRun]));
  const seeds = [...b.keys()].filter((s) => w.has(s)).sort((x, y) => x - y);
  const value = (r: CauseRun): number => (name === "runs won" ? won(r) : r.fights);
  const stalled = (m: Map<number, CauseRun>): number => seeds.filter((s) => m.get(s)!.stalled).length;
  return { ...pairedHeadline(name, seeds.map((s) => value(b.get(s)!)), seeds.map((s) => value(w.get(s)!))), stalled: { base: stalled(b), wider: stalled(w) } };
}

/** The reading of the arms as sampled: the sim's judgement, each reading with its sample. */
export function judgeCause(x: Pick<CauseInput, "gameId" | "spec" | "limits" | "headline" | "arm">, arms: readonly Sampled[], read: BudgetRead, spentRuns: number, threadHours: number): CauseMeasured {
  const at = (id: string): Sampled | undefined => arms.find((a) => a.arm.id === id);
  const base = at(CAUSE_ARMS.base);
  const wider = at(CAUSE_ARMS.wider);
  const drafts = at(CAUSE_ARMS.drafts);
  const sampleOf = (a: Sampled | undefined): CauseSample => ({ runs: a?.sample.runs ?? 0, of: a?.sample.full ?? read.full, full: a !== undefined && a.sample.runs >= a.sample.full, settled: a?.sample.reading?.settled ?? "open" });
  const turns = turnsRead(rowsOf(base?.runs ?? []));
  const headline = headlineOf(x.headline, base?.runs ?? [], wider?.runs ?? []);
  const took = (runs: readonly CensusRun[]): { readonly taken: number; readonly offered: number } => ({ taken: runs.reduce((n, r) => n + (r as CauseRun).taken, 0), offered: runs.reduce((n, r) => n + (r as CauseRun).taken + (r as CauseRun).skipped, 0) });
  const draftSpec: BotSpec = { ...x.spec, draft: { kind: "first" } };
  const draftsRead = drafts === undefined ? null : { spec: draftSpec, headline: headlineOf("runs won", base?.runs ?? [], drafts.runs), took: { player: took(base?.runs ?? []), drafts: took(drafts.runs) } };
  const sample = { base: sampleOf(base), wider: sampleOf(wider), ...(drafts === undefined ? {} : { drafts: sampleOf(drafts) }) };
  const { verdict, reasons } = judgePlayerCause(turns, headline, x.limits, draftsRead, sample);
  return {
    tool: "player-cause",
    game: x.gameId,
    arm: x.arm,
    player: x.spec,
    wider: widerSpec(x.spec, x.limits.width),
    limits: x.limits,
    turns,
    headline,
    ...(draftsRead === null ? {} : { drafts: draftsRead }),
    verdict,
    reasons,
    sample,
    budget: read,
    spent: { runs: spentRuns, threadHours },
  };
}

/** The reading, breadth first on its budget: the player watched, the wider player, and the drafting player where wanted. */
export async function measureCause(x: CauseInput): Promise<CauseMeasured> {
  const reading = causeReading(x.limits, x.headline);
  let runsPlayed = 0;
  const judged = (arms: readonly Sampled[], read: BudgetRead): CauseMeasured => judgeCause(x, arms, read, runsPlayed, Math.round((x.pool.threadSeconds() / 3600) * 1000) / 1000);
  const input: SampleIn<"cause"> = {
    kind: "cause",
    pool: x.pool,
    shape: { first: Math.min(x.first, x.seeds.length), full: x.seeds.length, per: x.per },
    seeds: x.seeds,
    jobOf: (w, seeds) => ({ game: x.game, spec: w.bot, seeds, difficulty: x.difficulty, overrides: x.overrides }),
    wants: (read) => causeWants(x, read),
    reading,
    stand: async (ws) => ws.map(() => ({ kept: null, widen: true })),
    budget: x.budget,
    onPass: (arms, read) => {
      runsPlayed = arms.reduce((n, a) => n + a.runs.length, 0);
      x.onPass?.(judged(arms, read));
    },
    ...(x.writeEvery === undefined ? {} : { writeEvery: x.writeEvery }),
    log: x.log,
  };
  const { arms, read } = await sampleArms(input);
  runsPlayed = arms.reduce((n, a) => n + a.runs.length, 0);
  return judged(arms, read);
}
