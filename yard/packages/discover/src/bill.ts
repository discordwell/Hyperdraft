// The bill for a pass, printed before it runs: for each stage, its arms, its fights, and the thread-hours they cost at
// fight costs measured on this machine; then the seeds and the hours on the workers given (BUILD.md, Q1). Counts that
// depend on what a stage finds (how many claims are flagged, how many hold) are stated as assumptions beside the
// table. The run's own report prints what each stage really cost.

import type { CardDef, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { EVAL_WEIGHTS } from "@yard/sim";
import { distinct } from "./arms.ts";
import { DiskCache } from "./cache.ts";
import type { Budget, Config } from "./discover.ts";
import { gauntletSeeds, shufflesFor } from "./discover.ts";
import { loadGame } from "./game.ts";
import type { RunRecord } from "./harvest.ts";
import { startOf } from "./harvest.ts";
import { numbers } from "./pilot.ts";
import { Pool } from "./pool.ts";
import { bossesOf, harvest } from "./runs.ts";
import { rewardPool } from "./stages.ts";
import { cardTags, hasSpentText } from "./tags.ts";
import type { Build, Fight, LabJob } from "./types.ts";

/**
 * Thread-seconds of one reference run, and of one fight by kind of build and pilot. A search build's and the best
 * build's cost cannot be measured before the search: `search` and `best` are the high figures (factors of the shell's
 * cost), `low` what they come to at the costliest reference build's cost.
 */
export type Costs = {
  readonly run: number;
  readonly shell: number;
  readonly search: number;
  readonly best: number;
  readonly second: number;
  readonly low: { readonly search: number; readonly best: number };
  /** How each was measured or assumed. */
  readonly how: readonly string[];
};

/** What the stages are counted from: the game's pool and the gauntlet's size. */
export type Plan = {
  readonly fights: number;
  readonly cards: number;
  readonly startCards: number;
  readonly relics: number;
  readonly spentCards: number;
  /** Kinds of action between fights the forced arms play (0 with fights given). */
  readonly kinds: number;
  /** Mechanics the horizon reads: tags two or more cards carry. */
  readonly tags: number;
  /** Distinct cards in a strong build. */
  readonly buildCards: number;
  readonly leafNumbers: number;
  readonly runs: boolean;
  readonly second: boolean;
};

export type BillRow = { readonly stage: string; readonly unit: "fights" | "runs"; readonly arms: number; readonly anArm: number; readonly count: number; readonly seconds: number; readonly threadHours: number };

export type Bill = {
  /** Every stage at the high costs. */
  readonly rows: readonly BillRow[];
  /** Thread-hours of one seed, of the whole pass, and its wall hours on `workers`: at the high costs, and at the low. */
  readonly seedHours: number;
  readonly seeds: number;
  readonly passHours: number;
  readonly workers: number;
  readonly wallHours: number;
  readonly low: { readonly seedHours: number; readonly passHours: number; readonly wallHours: number };
  readonly plan: Plan;
  readonly costs: Costs;
  readonly assumptions: readonly string[];
};

/** Claims a stage flags, and the share that hold to be read by the second pilot: counts the bill cannot know. */
const FLAGGED = 10;
const FLAGGED_LATE = 6;
const HELD = 0.5;
/** The mean of how many times a held-out reading is doubled when left open. */
const DOUBLING = 1.5;
/** Arms "one step further" tries, and the fights of the pilot's regret a position, in fights of its build. */
const STEPS = 40;
const REGRET_FIGHTS = 10;
/** Lab fights a forced run's later value plays (runs.ts). */
const LATER_FIGHTS = 3;
/** Search builds and the best build cost more a fight than the shell; with no measure, these times the shell. */
export const SEARCH_FACTOR = 3;
export const BEST_FACTOR = 10;

export function billOf(B: Budget, p: Plan, c: Costs, seeds: number, workers: number): Bill {
  const rows = rowsOf(B, p, c);
  const low = rowsOf(B, p, { ...c, search: c.low.search, best: c.low.best });
  const hours = (rs: readonly BillRow[]): number => rs.reduce((a, r) => a + r.threadHours, 0);
  const seedHours = hours(rows);
  const lowSeed = hours(low);
  return {
    rows,
    seedHours,
    seeds,
    passHours: seedHours * seeds,
    workers,
    wallHours: (seedHours * seeds) / Math.max(1, workers),
    low: { seedHours: lowSeed, passHours: lowSeed * seeds, wallHours: (lowSeed * seeds) / Math.max(1, workers) },
    plan: p,
    costs: c,
    assumptions: [
      `${FLAGGED} claims flagged in the shell and ${FLAGGED_LATE} in the best build, each read on held-out fights ${DOUBLING} times on average (an open reading doubles its fights); ${Math.round(100 * HELD)}% of them hold and go to the second pilot.`,
      `The best build has ${p.buildCards} distinct cards. "One step further" tries ${STEPS} builds. A regret position costs ${REGRET_FIGHTS} fights of its build.`,
      `Fights under the horizon's stress cost 1.5 times as much (they last longer).`,
      ...c.how,
    ],
  };
}

function rowsOf(B: Budget, p: Plan, c: Costs): BillRow[] {
  const W = p.fights * shufflesFor(B.fights, p.fights);
  const C = p.fights * shufflesFor(B.confirmFights, p.fights);
  const S = p.fights * shufflesFor(B.secondFights, p.fights);
  const Q = p.fights * B.quick;
  const rows: BillRow[] = [];
  const row = (stage: string, arms: number, anArm: number, seconds: number, unit: "fights" | "runs" = "fights"): void => {
    if (arms <= 0) return;
    const count = Math.round(arms * anArm);
    rows.push({ stage, unit, arms: Math.round(arms), anArm, count, seconds, threadHours: (count * seconds) / 3600 });
  };
  if (p.runs) {
    row("reference runs: the shell's and bounds', and the gauntlet's on seeds of their own", 2, B.harvest, c.run, "runs");
    row("forced whole runs (each kind on and never)", 2 * p.kinds, B.armRuns, c.run, "runs");
    row("forced runs' later value", (2 * p.kinds + 1) * B.armRuns, LATER_FIGHTS, c.shell);
    row("the shell (the reference's builds read)", 14, W, c.shell);
  } else row("the start deck", 1, W, c.shell);
  row(`card values at 1 to ${B.copies} copies`, p.cards * B.copies, W, c.shell);
  row("upgrades", p.cards + p.startCards, W, c.shell);
  const modeCards = Math.min(p.cards, p.spentCards + 2 * B.modesTop);
  row("uses (play, spent text, marks switched off)", p.spentCards * 3 + (modeCards - p.spentCards) * 2, W, c.shell);
  const pool = Math.min(p.cards, B.pairsPool);
  const allPairs = (pool * (pool - 1)) / 2;
  if (allPairs > B.pairsKeep) {
    row("pairs, first look", allPairs, Q, c.shell);
    row("pairs, kept", B.pairsKeep, W, c.shell);
  } else row("pairs", allPairs, W, c.shell);
  row("relics in the shell", p.relics, W, c.shell);
  row(`claims in the shell read again (${FLAGGED} assumed)`, FLAGGED * 2 * DOUBLING, C, c.shell);
  if (p.second) row(`the second pilot on held claims (${Math.round(FLAGGED * HELD)} assumed)`, FLAGGED * HELD * 2 * 1.25, S, c.second);
  const kids = B.generations * B.children;
  row("build search, full looks", 13 + kids / 3, W, c.search);
  row("build search, first looks", kids, Q, c.search);
  row("best builds read on held-out fights", 6, C, c.search);
  if (B.laterStress > 0) {
    const lkids = B.laterGenerations * Math.max(6, Math.ceil((B.children * 2) / 3));
    row("the horizon: mechanics as they stand and under stress", 2 * p.tags + 2, W, c.shell * 1.5);
    row("the horizon: search under stress", 15 + lkids / 3, W, c.search * 1.5);
    row("the horizon: search under stress, first looks", lkids, Q, c.search * 1.5);
    row("the horizon: builds read both ways", 10, C, c.search * 1.25);
  }
  const others = B.neighbours > 0 ? B.neighbours + p.spentCards : p.cards;
  const relicsNear = B.neighbourRelics > 0 ? B.neighbourRelics + 2 : p.relics;
  row("the best build read card by card", p.buildCards + others + relicsNear, W, c.best);
  row("one step further", STEPS, W, c.best);
  row("one step further, held-out", 4, C, c.best);
  row("the best build taken apart", p.buildCards * 2 + 16, W, c.best);
  if (B.refit) {
    const builds = B.pilotOnBest ? 2 : 1;
    const at = B.pilotOnBest ? (c.shell + c.best) / 2 : c.shell;
    row("the pilot refit: every leaf number doubled and halved", 2 * p.leafNumbers * builds, Q, at);
    row("the pilot refit: the third that moved most, stepped", (p.leafNumbers / 3) * 2 * 3 * builds, W, at);
    row("the pilot ladder", 3 * builds, C, (c.second + 4 * at) / 3);
  }
  row(`claims in the best build read again (${FLAGGED_LATE} assumed)`, FLAGGED_LATE * 2 * DOUBLING, C, c.best);
  if (p.second) row("the second pilot on those", FLAGGED_LATE * HELD * 2, S, c.second * (c.best / Math.max(1e-9, c.shell)));
  if (p.runs) {
    row("whole runs: the tool's line and the reference on fresh seeds, and held action claims again", 2 + 4, B.armRuns, c.run, "runs");
    row("their later value", 6 * B.armRuns, LATER_FIGHTS, c.shell);
  }
  if (B.regret > 0) row("the pilot's regret", B.regret * (1 + (B.refit ? 0.5 : 0)), REGRET_FIGHTS, B.pilotOnBest ? c.best : c.shell);
  return rows;
}

const h1 = (x: number): string => (x >= 10 ? x.toFixed(0) : x.toFixed(1));

export function renderBill(b: Bill): string {
  const out: string[] = [];
  out.push(`The bill: ${b.seeds} seed${b.seeds === 1 ? "" : "s"}, ${b.plan.fights} fights in the gauntlet; ${h1(b.low.seedHours)} to ${h1(b.seedHours)} thread-hours a seed, ${h1(b.low.passHours)} to ${h1(b.passHours)} for the pass: about ${h1(b.low.wallHours)} to ${h1(b.wallHours)} hours on ${b.workers} worker${b.workers === 1 ? "" : "s"} (estimate). The table is at the high costs; the low figure prices search builds and the best build at the costliest reference build's fights.`);
  out.push("");
  out.push("| stage | arms | an arm | fights or runs | s each | thread-hours a seed |");
  out.push("|---|---|---|---|---|---|");
  for (const r of b.rows) out.push(`| ${r.stage} | ${r.arms} | ${r.anArm} ${r.unit} | ${r.count} ${r.unit} | ${r.seconds.toFixed(2)} | ${r.threadHours.toFixed(2)} |`);
  out.push(`| **a seed** | | | ${b.rows.filter((r) => r.unit === "fights").reduce((a, r) => a + r.count, 0)} fights, ${b.rows.filter((r) => r.unit === "runs").reduce((a, r) => a + r.count, 0)} runs | | ${b.seedHours.toFixed(1)} (low ${b.low.seedHours.toFixed(1)}) |`);
  out.push(`| **the pass (x ${b.seeds})** | | | | | ${b.passHours.toFixed(1)} (low ${b.low.passHours.toFixed(1)}) |`);
  out.push("");
  out.push("Assumptions:");
  for (const a of b.assumptions) out.push(`- ${a}`);
  return out.join("\n");
}

/** Thread-seconds a pool has spent on a kind of job, and what the results it read from disk took when played. */
const spentOn = (pool: Pool, kind: string): number => (pool.spent[kind] ?? 0) + pool.cachedSeconds;

/** Thread-seconds a fight for a lab job, played now or read from disk at what it cost then. */
async function timed(pool: Pool, job: LabJob): Promise<number> {
  const before = spentOn(pool, "lab");
  const outs = await pool.run("lab", job);
  return (spentOn(pool, "lab") - before) / Math.max(1, outs.length);
}

/**
 * Measures what the bill is priced from, cheaply: `runs` reference runs on the gauntlet's own seeds (the pass plays
 * them again from the cache when `cfg.cacheDir` is its folder), and fights of the reference's builds by the lab's
 * pilot and by the second pilot on the act's bosses. Search builds and the best build are priced from the costliest
 * reference build, and at least `SEARCH_FACTOR` and `BEST_FACTOR` times the shell's fights.
 */
export async function measureBill(cfg: Config, runs = 10): Promise<{ plan: Plan; costs: Costs }> {
  const game: Game = await loadGame(cfg.game);
  const cache = cfg.cacheDir === undefined ? null : new DiskCache(cfg.cacheDir);
  const pool = new Pool(cfg.workers, cache, contentHash(game.content));
  try {
    const B = cfg.budget;
    const start = startOf(game, cfg.difficulty);
    const pilot = cfg.pilot ?? { bot: cfg.reference, rules: [] };
    let records: RunRecord[] = [];
    let run = 0;
    if (cfg.fights === undefined) {
      const before = spentOn(pool, "harvest");
      records = await harvest(pool, cfg, gauntletSeeds(runs), [], null, false);
      run = (spentOn(pool, "harvest") - before) / Math.max(1, records.length);
    }
    const bosses = bossesOf(game, cfg.act);
    const fights: Fight[] = cfg.fights !== undefined ? [...cfg.fights] : bosses.map((c) => ({ case: c, difficulty: cfg.difficulty, hp: start.hp }));
    const builds: Build[] = records.filter((r) => r.fights.length > 0).map((r) => r.fights[r.fights.length - 1]!.build);
    const bySize = [...builds].sort((a, b) => a.deck.length - b.deck.length);
    const shell = bySize[bySize.length >> 1] ?? start.build;
    const biggest = bySize[bySize.length - 1] ?? start.build;
    const g = { fights, shuffles: 2, seedBase: 61_000_000, death: Math.round(0.4 * start.hp) };
    const job = (build: Build, p = pilot, shuffles = 2): LabJob => ({ game: cfg.game, shape: { masks: [], stress: cfg.stress ?? 1 }, pilot: p, build, gauntlet: { ...g, shuffles } });
    // A worker's first job loads the game and builds its pilots: one fight a worker first, uncounted.
    await Promise.all(Array.from({ length: Math.max(1, cfg.workers) }, (_, i) => pool.run("lab", { ...job(start.build), gauntlet: { ...g, fights: fights.slice(0, 1), shuffles: 1, seedBase: 60_000_000 + i } })));
    if (cfg.second !== null) await Promise.all(Array.from({ length: Math.max(1, cfg.workers) }, (_, i) => pool.run("lab", { ...job(start.build, cfg.second!), gauntlet: { ...g, fights: fights.slice(0, 1), shuffles: 1, seedBase: 60_000_100 + i } })));
    const shellCost = await timed(pool, job(shell));
    const bigCost = biggest === shell ? shellCost : await timed(pool, job(biggest));
    const secondCost = cfg.second === null ? 0 : await timed(pool, job(shell, cfg.second, 1));
    const counted = cfg.fights === undefined ? `on the act's ${fights.length} bosses at full HP` : `on the ${fights.length} fights given`;
    const kinds = new Map<string, number>();
    for (const r of records) for (const d of r.decisions) if (d.kinds.length >= 2) for (const k of d.kinds) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    const cards = rewardPool(game);
    const defs = game.content.cards as Record<string, CardDef>;
    const tagN = new Map<string, number>();
    for (const c of cards) for (const t of cardTags(game, c, false)) tagN.set(t, (tagN.get(t) ?? 0) + 1);
    const cap = <T>(xs: readonly T[]): number => (B.poolCap > 0 ? Math.min(B.poolCap, xs.length) : xs.length);
    const plan: Plan = {
      fights: cfg.fights !== undefined ? cfg.fights.length : bosses.length + B.deathFights,
      cards: cap(cards),
      startCards: distinct(start.build).length,
      relics: cap(Object.keys(game.content.relics)),
      spentCards: cards.filter((c) => hasSpentText(defs[c]!)).length,
      kinds: [...kinds.values()].filter((n) => n >= records.length / 4).length,
      tags: [...tagN.values()].filter((n) => n >= 2).length,
      buildCards: Math.max(distinct(biggest).length, distinct(start.build).length + 6),
      leafNumbers: numbers(EVAL_WEIGHTS).filter(([path, v]) => v !== 0 && !["win", "loss", "hp"].includes(path)).length,
      runs: cfg.fights === undefined,
      second: cfg.second !== null,
    };
    const search = Math.max(bigCost, SEARCH_FACTOR * shellCost);
    const best = Math.max(bigCost, BEST_FACTOR * shellCost);
    const costs: Costs = {
      run,
      shell: shellCost,
      search,
      best,
      second: secondCost,
      low: { search: Math.max(bigCost, shellCost), best: Math.max(bigCost, shellCost) },
      how: [
        cfg.fights === undefined ? `A reference run: ${run.toFixed(2)} thread-s, the mean of ${records.length} runs recorded here.` : "No whole runs: fights are given.",
        `A shell fight: ${shellCost.toFixed(2)} thread-s, the reference's median-sized build ${counted}, 2 shuffles each, by ${JSON.stringify(pilot.bot)}.`,
        `A search build's fight: ${search.toFixed(2)} thread-s, the larger of the costliest reference build (${bigCost.toFixed(2)}) and ${SEARCH_FACTOR} times the shell's. The best build's: ${best.toFixed(2)} thread-s, the larger of that build and ${BEST_FACTOR} times the shell's (the strongest builds found have cost ten times the shell's fights to play).`,
        cfg.second === null ? "No second pilot." : `A fight by the second pilot ${JSON.stringify(cfg.second.bot)}: ${secondCost.toFixed(2)} thread-s on the shell; on the best build, that times the best build's cost over the shell's.`,
      ],
    };
    return { plan, costs };
  } finally {
    await pool.close();
  }
}
