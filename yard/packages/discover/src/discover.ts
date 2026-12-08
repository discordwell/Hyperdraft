// The discovery loop: hand it a game and a reference player, and it reports what a strong player would learn. Every
// stage is a paired measurement in the lab or in whole runs; every claim that is flagged is measured again on fights
// the search never saw.

import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { DiskCache } from "./cache.ts";
import type { BotSpec, GameRef } from "@yard/sim";
import { loadGame } from "./game.ts";
import type { ArmOptions } from "./arms.ts";
import { Lab, add, buildKey, copies, describe, distinct, removeOne } from "./arms.ts";
import type { Failed, Judged, Test } from "./claims.ts";
import { SIGN_DOWN, SIGN_UP, judged, judgedUse } from "./claims.ts";
import type { RunRecord } from "./harvest.ts";
import { startOf } from "./harvest.ts";
import { Pool } from "./pool.ts";
import type { Bounds, Scored } from "./search.ts";
import { CEILING, byNextCopy, distance, envelope, searchBuilds, within } from "./search.ts";
import type { CopyRow, ModeRow, PairRow, RelicRow, Summary, UpgradeRow, Value } from "./stages.ts";
import { COPIES, READ_COPIES, allPairs, copyCurves, damageCurve, hpValue, modes, nextCopy, pairClaims, pairs, relicsIn, rewardPool, riseAt, summary, upgradesIn, upgradesOne, valuesIn, valuesOut } from "./stages.ts";
import type { Est } from "./stats.ts";
import { estimate, fmt, paired, peerBar, quantile, robustZ, sign } from "./stats.ts";
import { cardTags, hasSpentText, relicTags, tagCounts } from "./tags.ts";
import type { Build, Fight, Gauntlet, Mask, Pilot } from "./types.ts";
import type { RunsReport } from "./runs.ts";
import type { Arms } from "./runs.ts";
import { actionArms, gauntletOf, harvest, runsStage } from "./runs.ts";
import type { RegretReport } from "./regret.ts";
import { regretStage } from "./regret.ts";
import type { LaterReport } from "./later.ts";
import { laterStage } from "./later.ts";
import type { PilotReport } from "./pilot.ts";
import { refitPilot } from "./pilot.ts";

export type Budget = {
  /**
   * Fights an arm: in the working gauntlet, in the held-out gauntlet a claim is read again on, and in the second
   * pilot's. Each fight of the gauntlet is shuffled as often as it takes to reach the number (DESIGN.md 4.2, item 1:
   * at 16 fights an arm one run's tables did not repeat at a second seed; at 48 the top claims did).
   */
  readonly fights: number;
  readonly confirmFights: number;
  readonly secondFights: number;
  /** Copies each card is read at, one to this many (DESIGN.md 4.2, item 2). At least COPIES. */
  readonly copies: number;
  /**
   * Pairs: every pair when the pool holds at most `pairsPool` cards; else among the `pairsTop` best single cards and
   * the best card of each tag, at most `pairsPool` cards. All are tried on the quick fights, the `pairsKeep` most
   * promising on the working fights.
   */
  readonly pairsTop: number;
  readonly pairsPool: number;
  readonly pairsKeep: number;
  readonly population: number;
  readonly generations: number;
  readonly children: number;
  /** Shuffles of a search child's first look. */
  readonly quick: number;
  /** Uses are switched off for every card with a text on being spent, and for this many of the best and of the worst other cards. */
  readonly modesTop: number;
  /** Whole runs of the reference player that the shell, the bounds and the gap are read from; as many again, on seeds of their own, choose the gauntlet. */
  readonly harvest: number;
  /** Whole runs of each forced arm between fights. */
  readonly armRuns: number;
  /** Turn-start positions the pilot's regret is measured on; 0 skips it. */
  readonly regret: number;
  /** Whether the pilot's leaf is refit on the best builds (pilot.ts). */
  readonly refit: boolean;
  /**
   * Whether the pilot is studied (its refit, its regret) on the best build as well as the shell. The best build's
   * fights can cost ten times the shell's to play; without it the study is of the pilot on a typical deck only.
   */
  readonly pilotOnBest: boolean;
  /** Read only the first so many reward cards and relics (0: all of them). For a quick check of the tool itself. */
  readonly poolCap: number;
  /** Cases where the reference's runs die most, beside every boss of the act, in the gauntlet (DESIGN.md 4.2, item 5). */
  readonly deathFights: number;
  /**
   * How many cards and relics are read inside the search's best build, the best by their value in the shell first
   * (0: all of them). A strong build's fights are the slowest to play, and this is the largest stage.
   */
  readonly neighbours: number;
  readonly neighbourRelics: number;
  /**
   * The search stages run on the top claims only: the build search adds the `searchCards` cards whose next copies are
   * worth most in the shell and the `searchRelics` best relics, and every card and relic a held claim names (0: all).
   */
  readonly searchCards: number;
  readonly searchRelics: number;
  /**
   * The horizon (later.ts): mechanics and a short build search read again with every enemy's HP and every hit on the
   * player times this, the stand-in for the acts after. 0 skips it.
   */
  readonly laterStress: number;
  /** Generations of the build search under that stress. */
  readonly laterGenerations: number;
};

export const BUDGETS = {
  small: { fights: 48, confirmFights: 64, secondFights: 48, copies: READ_COPIES, pairsTop: 6, pairsPool: 14, pairsKeep: 24, population: 8, generations: 4, children: 12, quick: 2, modesTop: 3, harvest: 60, armRuns: 40, regret: 0, refit: false, pilotOnBest: true, poolCap: 0, deathFights: 3, neighbours: 0, neighbourRelics: 0, searchCards: 0, searchRelics: 0, laterStress: 0, laterGenerations: 2 },
  full: { fights: 48, confirmFights: 64, secondFights: 48, copies: READ_COPIES, pairsTop: 12, pairsPool: 24, pairsKeep: 40, population: 12, generations: 8, children: 24, quick: 3, modesTop: 10, harvest: 200, armRuns: 60, regret: 90, refit: true, pilotOnBest: true, poolCap: 0, deathFights: 3, neighbours: 16, neighbourRelics: 8, searchCards: 32, searchRelics: 12, laterStress: 1.5, laterGenerations: 4 },
} as const satisfies Record<string, Budget>;

/** Shuffles of each of `n` fights that reach `fights` fights an arm. */
export function shufflesFor(fights: number, n: number): number {
  return Math.max(1, Math.ceil(fights / Math.max(1, n)));
}

/** The rollout pilot the independent check measured 5.9 HP a fight above the lab's pilot: the second pilot by default. */
export const ROLLOUT_PILOT: Pilot = { bot: { bot: "c3", rollouts: 4 }, rules: [] };

/** Seeds of the runs that choose the gauntlet: the same at every seed of a discovery. */
export function gauntletSeeds(n: number): number[] {
  return Array.from({ length: n }, (_, i) => 7_000_000 + i);
}

export type Config = {
  readonly game: GameRef;
  readonly difficulty: Difficulty;
  readonly act: number;
  /** The shipped strongest preset: the reference the gap is read against, and the first pilot. */
  readonly reference: BotSpec;
  /** The lab's pilot, when it is not the reference with no usage rules. */
  readonly pilot?: Pilot;
  /**
   * The second pilot: every lab claim that holds on the held-out fights is read again by it on fights of its own, and
   * holds only if it holds there too (DESIGN.md 4.2, item 3). Null: no second reading, and the report says so.
   */
  readonly second: Pilot | null;
  /** Other in-fight players to put on the pilot ladder beside the reference and its refit. */
  readonly ladder?: readonly { readonly name: string; readonly bot: BotSpec }[];
  readonly workers: number;
  readonly budget: Budget;
  readonly seed: number;
  /** Fights to use instead of the ones the reference player's runs point at (a game with no run to play). */
  readonly fights?: readonly Fight[];
  readonly bounds?: Bounds;
  /** Every enemy's HP times this in the lab: the stand-in for later acts when the game has only this one. */
  readonly stress?: number;
  /** A folder to keep every result in, so a stopped discovery starts again where it was. */
  readonly cacheDir?: string;
  /**
   * Minutes after which the stages that can be given up are skipped (the best build read card by card, the pilot
   * refit, the regret), and the report is written from what there is. With the cache, a later run with more time
   * adds them. Absent: no deadline.
   */
  readonly deadlineMinutes?: number;
  /** Called as each stage ends with what it found, so a long discovery can be read while it runs. */
  readonly snapshot?: (stage: string, found: unknown) => void;
  readonly log?: (line: string) => void;
};

export type FindingKind = "card-high" | "card-low" | "pair" | "spend" | "never-play" | "upgrade" | "upgrade-null" | "relic-high" | "copies" | "action-high" | "action-low";

/**
 * One flagged claim: measured on the working fights, read again on held-out fights by the same pilot and then on
 * fights of its own by the second pilot. It holds when every reading does.
 */
export type Finding = {
  readonly kind: FindingKind;
  readonly subject: readonly string[];
  readonly claim: string;
  readonly est: Est;
  /**
   * For "far more than its peers": the size a held-out reading must reach, the peers' median plus 3 robust standard
   * deviations on the working fights (per copy for an upgrade). Null for a claim about a sign.
   */
  readonly bar: number | null;
  readonly confirm: Est | null;
  /** The second pilot's reading; null when it did not read the claim (a fact of the data, whole runs, or a claim already failed). */
  readonly second: Est | null;
  readonly holds: boolean;
  /** The reading that failed the claim; null when it holds. */
  readonly failed: Failed | null;
};

export type CardRow = {
  readonly card: string;
  readonly tags: readonly string[];
  /** COPIES of it added to the shell. */
  readonly weak: Est;
  /** One copy added to the search's best build (null when the build holds it), and one copy taken out of it (null when it does not). */
  readonly strongIn: Est | null;
  readonly strongOut: Est | null;
  readonly upgrade: Est | null;
  readonly mode: ModeRow | null;
  /** The card at one to `Budget.copies` copies added to the shell, and each copy's own worth. */
  readonly copies: CopyRow | null;
};

export type BuildRow = {
  readonly build: Build;
  readonly text: string;
  readonly search: Est;
  readonly confirm: Summary;
  readonly tags: Readonly<Record<string, number>>;
  /** The ways of spending a run whose bounds hold it. */
  readonly reachedBy: readonly string[];
};

export type Report = {
  readonly game: string;
  readonly difficulty: Difficulty;
  readonly act: number;
  /** The discovery's seed. One seed is one run, not a finding: a claim counts when it holds at a second seed (pass.ts). */
  readonly seed: number;
  /** The pilot every lab number below was played by, unless a row says otherwise. */
  readonly pilot: Pilot;
  /** The second pilot claims were read again by, and its fights; null when none read them. */
  readonly second: { readonly pilot: Pilot; readonly gauntlet: Gauntlet } | null;
  readonly gauntlet: Gauntlet;
  readonly confirmGauntlet: Gauntlet;
  /** Where the gauntlet's fights came from: given, or every boss of the act and the cases the reference died in most, from runs on seeds of their own. */
  readonly gauntletFrom: "given" | "bosses and deaths";
  readonly stress: number;
  /** What a run can hold: one set of bounds for each way of spending a run that was played. A build is reachable inside any one. */
  readonly bounds: readonly { readonly label: string; readonly bounds: Bounds }[];
  readonly start: { readonly build: Build; readonly working: Summary; readonly confirm: Summary };
  /** The deck every card, upgrade, pair and relic is first read in. */
  readonly shell: { readonly build: Build; readonly working: Summary };
  readonly cards: readonly CardRow[];
  readonly startUpgrades: readonly UpgradeRow[];
  readonly pairs: readonly PairRow[];
  readonly relics: readonly { readonly relic: string; readonly tags: readonly string[]; readonly weak: Est; readonly strong: Est | null }[];
  readonly builds: readonly BuildRow[];
  /**
   * Whether HP left was blind at the top of the search: its best build kept `CEILING` of the HP it entered its fights
   * with or more, so the builds at the top were ranked by damage a turn and turns to win (DESIGN.md 4.2, item 6).
   */
  readonly blind: boolean;
  /** How often each card and tag is in the best tenth of the builds the search looked at, against all of them. */
  readonly enriched: readonly { readonly what: string; readonly top: number; readonly all: number }[];
  readonly searched: number;
  readonly best: {
    readonly build: Build;
    readonly out: readonly Value[];
    readonly upgradeEach: readonly UpgradeRow[];
    readonly upgradeAll: Est | null;
    readonly hp10: Est | null;
    readonly curve: readonly number[];
    readonly startCurve: readonly number[];
    readonly modes: readonly ModeRow[];
  };
  /** Stages a deadline skipped. Their sections of the report are empty, not zero. */
  readonly skipped: readonly string[];
  readonly findings: readonly Finding[];
  /** The pilot's leaf refit on the best builds, and the pilot ladder; null when the budget skips it. */
  readonly refit: PilotReport | null;
  /** Whether the pilot was studied on the best build as well as the shell (the budget's pilotOnBest). */
  readonly pilotOnBest: boolean;
  /** Uses read again by the refit pilot, when it was adopted: in the shell and in the best build. */
  readonly refitModes: { readonly shell: readonly ModeRow[]; readonly best: readonly ModeRow[] };
  readonly runs: RunsReport | null;
  /** The pilot's regret against a deeper search; and, when the refit was adopted, the regret of the pilot before it. */
  readonly regret: RegretReport | null;
  readonly regretBefore: RegretReport | null;
  /** The horizon: mechanics and builds read again with bigger enemies; null when the budget skips it. */
  readonly later: LaterReport | null;
  /**
   * What this run cost. `cachedFights` were read from disk (an earlier, stopped run played them) and are in none of
   * this run's times; `cachedSeconds` is the thread-seconds everything read from disk took when it was played (0 for
   * results kept before costs were recorded).
   */
  readonly cost: { readonly wallSeconds: number; readonly threadSeconds: number; readonly fights: number; readonly cachedFights: number; readonly cachedSeconds: number; readonly workers: number; readonly byStage: Readonly<Record<string, number>> };
};

/** Kinds of finding that say a card is worth taking: beside another, upgraded, for its text on being spent, or alone. */
const WORTH_TAKING: readonly FindingKind[] = ["pair", "upgrade", "spend", "card-high"];

/**
 * The cards to call "nobody should take it": worse in the shell and worse in the best build, and named by no held
 * finding that says when to take them. A card that pays only beside another (it cannot be played without it), or only
 * once upgraded, reads as worse in any build that holds it bare, and the other finding already says how it is good.
 */
export function cardsNobodyTakes(weak: readonly Value[], inBest: (card: string) => Est | null, findings: readonly Finding[]): Value[] {
  const good = new Set(findings.filter((f) => f.holds && WORTH_TAKING.includes(f.kind)).flatMap((f) => f.subject));
  return weak.filter((v) => {
    const strong = inBest(v.card);
    return v.est.hi < 0 && strong !== null && strong.hi < 0 && !good.has(v.card);
  });
}

/**
 * The gauntlet of a game with a run layer: every boss of the act and the cases where the reference's runs die most,
 * read from runs on seeds of their own (`gauntletSeeds`), so the same at every seed of a discovery.
 */
export async function gauntletFor(pool: Pool, cfg: Config, game: Game): Promise<Fight[]> {
  const fixed = await harvest(pool, cfg, gauntletSeeds(cfg.budget.harvest), [], null, false);
  return gauntletOf(game, cfg.act, cfg.difficulty, fixed, cfg.budget.deathFights, startOf(game, cfg.difficulty).hp);
}

/** A claim before it is read again: how to read it on given fights by a given pilot, judged as it says. */
type Claim = {
  readonly kind: FindingKind;
  readonly subject: readonly string[];
  readonly claim: string;
  readonly est: Est;
  readonly bar: number | null;
  /** Reads the claim on `o`'s fights by `o`'s pilot. `bySecond`: the second pilot's reading, which tests the claim's direction, not its size against peers it did not read. */
  readonly read: (o: ArmOptions, bySecond: boolean) => Promise<Judged>;
};

/** A test with its bar dropped when the second pilot reads it. */
const byWhom = (t: Test, bySecond: boolean): Test => (bySecond ? { ...t, bar: null } : t);

/** Runs the whole loop. The caller owns nothing: the pool is made and closed here. */
export async function discover(cfg: Config): Promise<Report> {
  const t0 = performance.now();
  const log = cfg.log ?? (() => {});
  const game: Game = await loadGame(cfg.game);
  const cache = cfg.cacheDir === undefined ? null : new DiskCache(cfg.cacheDir);
  const pool = new Pool(cfg.workers, cache, contentHash(game.content));
  if (cache !== null && cache.loaded > 0) log(`${cache.loaded} results read from ${cfg.cacheDir}`);
  const byStage: Record<string, number> = {};
  const skipped: string[] = [];
  const late = (what: string): boolean => {
    if (cfg.deadlineMinutes === undefined || (performance.now() - t0) / 60_000 < cfg.deadlineMinutes) return false;
    skipped.push(what);
    log(`past the deadline of ${cfg.deadlineMinutes} minutes: skipping ${what}`);
    return true;
  };
  let counted = 0;
  const stage = (name: string, found?: unknown): void => {
    if (found !== undefined) cfg.snapshot?.(name, found);
    const now = pool.threadSeconds();
    byStage[name] = (byStage[name] ?? 0) + now - counted;
    counted = now;
    log(`[${((performance.now() - t0) / 1000).toFixed(0)} s] ${name} done (${pool.fights} fights played${pool.cached > 0 ? `, ${pool.cached} read from disk` : ""})`);
  };
  try {
    const B = cfg.budget;
    if (B.copies < COPIES) throw new Error(`budget copies ${B.copies}: cards are read at ${COPIES} copies or more`);
    const stress = cfg.stress ?? 1;
    const start = startOf(game, cfg.difficulty);
    const death = Math.round(0.4 * start.hp);
    const pilot: Pilot = cfg.pilot ?? { bot: cfg.reference, rules: [] };

    // The reference player's own runs: what a run can hold, how it uses and picks cards, the shell. And runs on seeds
    // of their own, the same at every seed, for the gauntlet: every boss of the act and where the runs die.
    let records: RunRecord[] = [];
    let fights: readonly Fight[] = cfg.fights ?? [];
    if (cfg.fights === undefined) {
      [records, fights] = await Promise.all([harvest(pool, cfg, Array.from({ length: B.harvest }, (_, i) => cfg.seed * 100_000 + i), [], null, true), gauntletFor(pool, cfg, game)]);
      stage("reference runs");
    }
    if (fights.length === 0) throw new Error("no fights to play: the reference player met none");
    const gauntlet: Gauntlet = { fights, shuffles: shufflesFor(B.fights, fights.length), seedBase: 71_000_000 + cfg.seed * 1_000_000, death };
    const confirmG: Gauntlet = { fights, shuffles: shufflesFor(B.confirmFights, fights.length), seedBase: 83_000_000 + cfg.seed * 1_000_000, death };
    const secondG: Gauntlet = { fights, shuffles: shufflesFor(B.secondFights, fights.length), seedBase: 89_000_000 + cfg.seed * 1_000_000, death };
    const lab = new Lab(pool, cfg.game, gauntlet, pilot, stress);
    const shape = { masks: [] as Mask[], stress };

    // Each kind of action between fights, forced on or off in whole runs: what it is worth, and what a run spent that
    // way can hold. The search below stays inside those bounds.
    let arms: Arms | null = null;
    if (cfg.fights === undefined) {
      arms = await actionArms(pool, cfg, game, lab, records, log);
      stage("forced whole runs", arms);
    }
    const boxes = cfg.bounds !== undefined ? [{ label: "given", bounds: cfg.bounds }] : (arms?.boxes ?? [{ label: "default", bounds: { adds: 8, removals: 0, upgrades: 2, relics: 0, copies: B.copies } }]);
    const allBounds = boxes.map((b) => b.bounds);
    const bounds = envelope(allBounds);
    const reachedBy = (b: Build): string[] => boxes.filter((x) => within(start.build, b, x.bounds)).map((x) => x.label);

    const cap = <T>(xs: T[]): T[] => (B.poolCap > 0 ? xs.slice(0, B.poolCap) : xs);
    const cards = cap(rewardPool(game));
    const startCards = distinct(start.build).filter((c) => (game.content.cards as Record<string, CardDef>)[c]?.type !== "junk");
    log(`game ${game.content.name}, seed ${cfg.seed}: ${cards.length} reward cards, ${Object.keys(game.content.relics).length} relics; gauntlet ${fights.map((f) => `${f.case}@${f.hp}`).join(", ")} x ${gauntlet.shuffles} shuffles (${gauntlet.fights.length * gauntlet.shuffles} fights an arm); second pilot ${cfg.second === null ? "none" : JSON.stringify(cfg.second.bot)}; bounds ${boxes.map((b) => `${b.label}: ${JSON.stringify(b.bounds)}`).join("; ")}`);

    // The shell every card is first read in: the start deck, unless it loses half of these fights or more (little shows
    // in a deck that dies); then the reference player's median build.
    const startWorking = await summary(lab, start.build);
    let shell = start.build;
    if (startWorking.wins < 0.5 && records.length > 0) {
      const refs = records.filter((r) => r.survived && r.fights.length > 0).slice(0, 12).map((r) => r.fights[r.fights.length - 1]!.build);
      const scored = await Promise.all(refs.map(async (b) => ({ b, v: (await summary(lab, b)).value.mean })));
      scored.sort((a, b) => a.v - b.v);
      if (scored.length > 0) shell = scored[scored.length >> 1]!.b;
    }
    const shellWorking = await summary(lab, shell);
    log(`shell: ${describe(shell)}; value ${shellWorking.value.mean.toFixed(1)}, wins ${Math.round(100 * shellWorking.wins)}% (start deck wins ${Math.round(100 * startWorking.wins)}%)`);
    stage("the shell", { shell, shellWorking, startWorking });

    // 1. Every card alone, in the shell, at one copy and more: what each copy adds.
    const curves = await copyCurves(lab, shell, cards, B.copies);
    const weak: Value[] = curves.map((c) => ({ card: c.card, est: c.at[COPIES - 1]! }));
    stage("card values in the shell", curves);

    // 2. Every upgrade, in the shell.
    const upWeak = await upgradesIn(lab, shell, cards);
    const upStart = await upgradesIn(lab, shell, startCards);
    stage("upgrade values", { upWeak, upStart });

    // 3. Uses: every card with a text on being spent, and the best and worst of the rest.
    const defs = game.content.cards as Record<string, CardDef>;
    const ranked = [...weak].sort((a, b) => b.est.mean - a.est.mean);
    const modeCards = [...new Set([...cards.filter((c) => hasSpentText(defs[c]!)), ...ranked.slice(0, B.modesTop).map((v) => v.card), ...ranked.slice(-B.modesTop).map((v) => v.card)])];
    const modeWeak = await modes(lab, game, shell, modeCards);
    stage("uses", modeWeak);

    // 4. Pairs: all of them on a few fights, the most promising on the working fights.
    let pairCards = cards;
    if (cards.length > B.pairsPool) {
      const reps = new Map<string, string>();
      for (const v of ranked) for (const t of cardTags(game, v.card, false)) if (!reps.has(t)) reps.set(t, v.card);
      pairCards = [...new Set([...ranked.slice(0, B.pairsTop).map((v) => v.card), ...reps.values()])].slice(0, B.pairsPool);
    }
    const quickG: Gauntlet = { ...gauntlet, shuffles: B.quick };
    const promise = (p: PairRow): number => Math.max(p.beyond.mean / (p.beyond.se || 1), p.dealtBeyond.mean / (p.dealtBeyond.se || 1));
    let candidates = allPairs(pairCards);
    if (candidates.length > B.pairsKeep) {
      const first = await pairs(lab, shell, candidates, { gauntlet: quickG });
      candidates = [...first].sort((x, y) => promise(y) - promise(x)).slice(0, B.pairsKeep).map((p) => [p.a, p.b] as [string, string]);
    }
    const pairRows = await pairs(lab, shell, candidates);
    stage("pairs", pairRows);

    // 5. Relics alone.
    const relicIds = cap(Object.keys(game.content.relics));
    const relicWeak = bounds.relics > 0 ? await relicsIn(lab, shell, relicIds) : [];
    stage("relics in the shell", relicWeak);

    // 5b. Findings in the shell: what stands far from its peers, each read again on the held-out fights, and then by
    // the second pilot. These do not wait for the search: a long discovery says them first.
    const findings: Finding[] = [];
    const more = (g: Gauntlet, times: number): Gauntlet => ({ ...g, shuffles: g.shuffles * times });
    // A reading left open (the mean on the claim's side, the interval still reaching what the claim needs) gets twice
    // the fights, twice at most; the largest reading decides. The second pilot gets twice its fights once.
    const again = async (c: Claim): Promise<void> => {
      let r = await c.read({ gauntlet: confirmG }, false);
      for (let times = 2; times <= 4 && r.verdict === "open"; times *= 2) r = await c.read({ gauntlet: more(confirmG, times) }, false);
      let second: Judged | null = null;
      if (r.verdict === "holds" && cfg.second !== null) {
        const by = cfg.second;
        second = await c.read({ gauntlet: secondG, pilot: by }, true);
        if (second.verdict === "open") second = await c.read({ gauntlet: more(secondG, 2), pilot: by }, true);
      }
      const holds = r.verdict === "holds" && (second === null || second.verdict === "holds");
      findings.push({ kind: c.kind, subject: c.subject, claim: c.claim, est: c.est, bar: c.bar, confirm: r.est, second: second?.est ?? null, holds, failed: holds ? null : r.verdict !== "holds" ? r.failed : "second pilot" });
    };
    const useRead = (card: string, where: Build) => async (o: ArmOptions) => (await modes(lab, game, where, [card], o))[0]!;
    /** Flags uses: a card is flagged once for its spent text and once for its play, by the reading that says it most. */
    const useClaims = (reads: readonly { m: ModeRow; where: Build }[]): Claim[] => {
      const flagged = (kind: FindingKind, card: string): boolean => findings.some((f) => f.kind === kind && f.subject[0] === card);
      const spendBy = new Map<string, { m: ModeRow; where: Build }>();
      const neverBy = new Map<string, { m: ModeRow; where: Build }>();
      for (const r of reads) {
        const m = r.m;
        if (!flagged("spend", m.card) && m.spent !== null && judgedUse({ play: m.play, spent: m.spent }).verdict === "holds" && (spendBy.get(m.card)?.m.spent?.mean ?? -Infinity) < m.spent.mean) spendBy.set(m.card, r);
        if (!flagged("never-play", m.card) && m.play.hi < 0 && (neverBy.get(m.card)?.m.play.mean ?? Infinity) > m.play.mean) neverBy.set(m.card, r);
      }
      return [
        ...[...spendBy.values()].map((r): Claim => {
          const read = useRead(r.m.card, r.where);
          return { kind: "spend", subject: [r.m.card], claim: "being spent is worth more than its play: its second use is the card", est: r.m.spent!, bar: null, read: async (o) => {
            const m = await read(o);
            return m.spent === null ? { est: m.play, verdict: "fails", failed: "held-out" } : judgedUse({ play: m.play, spent: m.spent });
          } };
        }),
        ...[...neverBy.values()].map((r): Claim => {
          const read = useRead(r.m.card, r.where);
          return { kind: "never-play", subject: [r.m.card], claim: "the pilot loses by playing it: never play it", est: r.m.play, bar: null, read: async (o) => judged((await read(o)).play, SIGN_DOWN) };
        }),
      ];
    };
    {
      const claims: Claim[] = [];
      const cardMeans = weak.map((v) => v.est.mean);
      const zCard = robustZ(cardMeans);
      const q3 = quantile(cardMeans, 0.75);
      const cardBar = peerBar(cardMeans);
      for (const v of weak) {
        if (v.est.lo > q3 && zCard(v.est.mean) > 3) {
          const t: Test = { side: 1, bar: cardBar, per: 1 };
          claims.push({ kind: "card-high", subject: [v.card], claim: `worth far more than its peers (${COPIES} copies in the shell)`, est: v.est, bar: cardBar, read: async (o, by2) => judged(paired(await lab.values(add(shell, v.card, COPIES), o), await lab.values(shell, o)), byWhom(t, by2)) });
        }
      }
      // A card that pays at more copies: its last copy read is worth more than the copy before it, fight by fight, and
      // is worth having. A claim about a sign: returns that rise are the claim, not a size against other cards' last
      // copies. The contrast is noisy (three arms), so it is flagged when its working reading leans the claim's way by
      // a standard error and the last copy beats the first; the held-out reading decides, with more fights if open.
      const K = B.copies;
      if (K >= 3) {
        for (const c of curves) {
          const last = c.marginal[K - 1]!;
          if (!(last.lo > 0 && last.mean > c.marginal[0]!.mean && last.mean > c.marginal[K - 2]!.mean)) continue;
          const read = async (o: ArmOptions): Promise<Judged> => {
            const r = await riseAt(lab, shell, c.card, K, o);
            return r.last.mean > 0 ? judged(r.rise, SIGN_UP) : { est: r.rise, verdict: "fails", failed: "held-out" };
          };
          const working = await riseAt(lab, shell, c.card, K);
          if (working.rise.mean > working.rise.se) claims.push({ kind: "copies", subject: [c.card], claim: `pays at ${K} copies: copy ${K} is worth more than copy ${K - 1} (returns rise)`, est: working.rise, bar: null, read: (o) => read(o) });
        }
      }
      const upAll = [...upWeak, ...upStart];
      const upPer = upAll.map((u) => u.est.mean / u.copies);
      const zUp = robustZ(upPer);
      const upBar = peerBar(upPer);
      for (const u of upAll) {
        if (u.est.lo > 0 && zUp(u.est.mean / u.copies) > 3) {
          const t: Test = { side: 1, bar: upBar, per: u.copies };
          claims.push({ kind: "upgrade", subject: [u.card], claim: "its upgrade is worth far more than other upgrades", est: u.est, bar: upBar, read: async (o, by2) => judged((await upgradesIn(lab, shell, [u.card], o))[0]!.est, byWhom(t, by2)) });
        }
      }
      claims.push(...useClaims(modeWeak.map((m) => ({ m, where: shell }))));
      // A pair is flagged when what it adds beyond its two cards stands far from the other pairs', by the outcome or by
      // damage a turn, and the two are worth having together (stages.ts pairClaims).
      const valueBar = peerBar(pairRows.map((p) => p.beyond.mean));
      const dealtBar = peerBar(pairRows.map((p) => p.dealtBeyond.mean));
      for (const { pair: p, by } of pairClaims(pairRows)) {
        const bar = by === "value" ? valueBar : dealtBar;
        const t: Test = { side: 1, bar, per: 1 };
        const pick = (r: PairRow): Est => (by === "value" ? r.beyond : r.dealtBeyond);
        claims.push({ kind: "pair", subject: [p.a, p.b], claim: by === "value" ? "worth far more together than their two values (HP left)" : "deal far more damage a turn together than their two gains (they multiply)", est: pick(p), bar, read: async (o, by2) => judged(pick((await pairs(lab, shell, [[p.a, p.b]], o))[0]!), byWhom(t, by2)) });
      }
      const relicMeans = relicWeak.map((r) => r.est.mean);
      const zRelic = robustZ(relicMeans);
      const relicBar = peerBar(relicMeans);
      for (const r of relicWeak) {
        if (r.est.lo > 0 && zRelic(r.est.mean) > 3) {
          const t: Test = { side: 1, bar: relicBar, per: 1 };
          claims.push({ kind: "relic-high", subject: [r.relic], claim: "worth far more than other relics", est: r.est, bar: relicBar, read: async (o, by2) => judged((await relicsIn(lab, shell, [r.relic], o))[0]!.est, byWhom(t, by2)) });
        }
      }
      await Promise.all(claims.map(again));
      for (const u of upAll) {
        const def = defs[u.card];
        if (def !== undefined && def.type !== "junk" && JSON.stringify(def.base) === JSON.stringify(def.upgraded)) findings.push({ kind: "upgrade-null", subject: [u.card], claim: "its upgrade changes nothing", est: u.est, bar: null, confirm: null, second: null, holds: true, failed: null });
      }
    }
    stage("findings in the shell confirmed", findings);

    // 6. Build search, on the top claims only: the cards whose next copies are worth most in the shell and the best
    // relics, every card and relic a held claim names; started from the best builds by the next copy's worth, the best
    // pairs and the reference player's own builds.
    const held = new Set(findings.filter((f) => f.holds).flatMap((f) => f.subject));
    const marginals = Object.fromEntries(curves.map((c) => [c.card, c.marginal.map((e) => e.mean)]));
    const top = <T>(xs: readonly T[], n: number, id: (x: T) => string): T[] => (n > 0 ? xs.filter((x, i) => i < n || held.has(id(x))) : [...xs]);
    const cardOrder = [...curves].sort((a, b) => nextCopy(marginals[b.card]!, 0) - nextCopy(marginals[a.card]!, 0));
    const table: Record<string, readonly number[]> = Object.fromEntries(top(cardOrder, B.searchCards, (c) => c.card).map((c) => [c.card, marginals[c.card]!]));
    const relicPrior: Record<string, number> = Object.fromEntries(top([...relicWeak].sort((a, b) => b.est.mean - a.est.mean), B.searchRelics, (r) => r.relic).map((v) => [v.relic, v.est.mean]));
    const most = Math.min(bounds.copies, B.copies);
    const seeds: Build[] = [byNextCopy(start.build, table, Math.ceil(bounds.adds / 2), most), byNextCopy(start.build, table, bounds.adds, most), shell];
    for (const f of findings.filter((x) => x.holds && x.kind === "copies")) seeds.push(byNextCopy(add(start.build, f.subject[0]!, most), table, Math.max(0, bounds.adds - most), most));
    for (const p of [...pairRows].sort((a, b) => b.together.mean - a.together.mean).slice(0, 4)) seeds.push(add(add(start.build, p.a, Math.min(COPIES, bounds.copies)), p.b, Math.min(COPIES, bounds.copies)));
    const refBuilds = records.filter((r) => r.survived && r.fights.length > 0).map((r) => r.fights[r.fights.length - 1]!.build);
    seeds.push(...refBuilds.slice(0, 6));
    const found = await searchBuilds(lab, {
      start: start.build,
      bounds: allBounds,
      cards: table,
      relics: relicPrior,
      seeds,
      population: B.population,
      generations: B.generations,
      children: B.children,
      seed: cfg.seed,
      quick: quickG,
      full: gauntlet,
      log,
    });
    const searched: readonly Scored[] = found.builds;
    stage("build search", { blind: found.blind, builds: searched.slice(0, 20).map((x) => ({ text: describe(x.build), est: x.est, dealt: x.dealt, turns: x.turns, kept: x.kept, reachedBy: reachedBy(x.build) })) });

    // 7. The best builds again, on fights the search never saw. Blind at the top, the best is the one at the ceiling
    // that deals the most damage a turn.
    const topBuilds = searched.slice(0, 5);
    const buildRows: BuildRow[] = await Promise.all(
      topBuilds.map(async (s) => ({ build: s.build, text: describe(s.build), search: s.est, confirm: await summary(lab, s.build, confirmG), tags: Object.fromEntries(tagCounts(game, s.build.deck)), reachedBy: reachedBy(s.build) })),
    );
    const startConfirm = await summary(lab, start.build, confirmG);
    const atTop = (x: Summary): boolean => found.blind && x.kept >= CEILING;
    buildRows.sort((a, b) => (atTop(a.confirm) !== atTop(b.confirm) ? (atTop(a.confirm) ? -1 : 1) : atTop(a.confirm) ? b.confirm.dealt - a.confirm.dealt : b.confirm.value.mean - a.confirm.value.mean));
    const first = buildRows[0]!.build;
    stage("best builds confirmed", buildRows);

    // 7b. The horizon: what gains when fights are longer, and the strongest builds then.
    let later: LaterReport | null = null;
    if (B.laterStress > 0) {
      later = await laterStage({
        lab,
        game,
        start: start.build,
        shell,
        first,
        firstBest: buildRows.slice(0, 4).map((b) => b.build),
        weak,
        relics: relicPrior,
        bounds: boxes,
        stress: stress * B.laterStress,
        quick: quickG,
        confirm: confirmG,
        generations: B.laterGenerations,
        population: B.population,
        children: Math.max(6, Math.ceil((B.children * 2) / 3)),
        seed: cfg.seed,
        log,
      });
      stage("the horizon", later);
    }


    // What a deadline may skip (cfg.deadlineMinutes): the stages below, in this order of what is given up last.
    let firstOut: Value[] = [];
    let strongIn: Value[] = [];
    let relicStrong: RelicRow[] = [];
    let best = first;
    let strongOut: Value[] = [];
    let up: { rows: UpgradeRow[]; all: Est | null } = { rows: [], all: null };
    let hp10: Est | null = null;
    let bestModes: ModeRow[] = [];
    let curve: number[] = [];
    let startCurve: number[] = [];
    if (!late("the best build read card by card, one step further, and taken apart")) {
      // 8. The search's best build read card by card: each of its cards out, every other card in, every relic. A card
      // worth much more here than in the shell is one the build is built around.
      const outside = ranked.map((v) => v.card).filter((c) => copies(first, c) === 0);
      const others = B.neighbours > 0 ? [...new Set([...outside.slice(0, B.neighbours), ...outside.filter((c) => hasSpentText(defs[c]!) || held.has(c))])] : outside;
      const relicRanked = [...relicWeak].sort((x, y) => y.est.mean - x.est.mean).map((r) => r.relic);
      const relicNear = B.neighbourRelics > 0 ? [...new Set([...first.relics, ...relicRanked.slice(0, B.neighbourRelics)])] : relicIds;
      [firstOut, strongIn, relicStrong] = await Promise.all([valuesOut(lab, first), valuesIn(lab, first, others, 1), bounds.relics > 0 ? relicsIn(lab, first, relicNear) : Promise.resolve([])]);
      stage("the search's best build read card by card", { first, firstOut, strongIn, relicStrong });

      // Then one step further by that reading: the best cards and relics in, the worst out, as far as a run can reach.
      // A step is kept only if it also wins on the held-out fights: by HP left, or blind at the top by damage a turn
      // with the ceiling kept.
      const base = new Set(start.build.deck.map(([c]) => c));
      const ins = [...strongIn].sort((x, y) => y.est.mean - x.est.mean).filter((v) => v.est.mean > 0 || found.blind).slice(0, 5).map((v) => v.card);
      const outs = [...firstOut].sort((x, y) => x.est.mean - y.est.mean).filter((v) => !base.has(v.card) || distance(start.build, first).removals < bounds.removals).slice(0, 3).map((v) => v.card);
      const relicIn = relicStrong.filter((r) => !first.relics.includes(r.relic) && r.est.mean > 0).sort((x, y) => y.est.mean - x.est.mean).slice(0, 3).map((r) => r.relic);
      const relicOut = relicStrong.filter((r) => first.relics.includes(r.relic)).sort((x, y) => x.est.mean - y.est.mean)[0]?.relic;
      const steps: Build[] = [];
      for (const c of ins) {
        steps.push(add(first, c));
        for (const o of outs) steps.push(add(removeOne(first, o), c));
      }
      for (let i = 0; i + 1 < ins.length; i++) {
        steps.push(add(add(first, ins[i]!), ins[i + 1]!));
        if (outs.length >= 2) steps.push(add(add(removeOne(removeOne(first, outs[0]!), outs[1]!), ins[i]!), ins[i + 1]!));
      }
      for (const r of relicIn) {
        steps.push({ ...first, relics: [...first.relics, r] });
        if (relicOut !== undefined) steps.push({ ...first, relics: [...first.relics.filter((x) => x !== relicOut), r] });
      }
      const reachable = [...new Map(steps.filter((b) => within(start.build, b, allBounds)).map((b) => [buildKey(b), b])).values()];
      const measure = found.blind ? ("dealt" as const) : ("value" as const);
      const stepped = (await Promise.all(reachable.map(async (b) => ({ b, est: estimate(await lab.values(b, {}, measure)) })))).sort((x, y) => y.est.mean - x.est.mean).slice(0, 3);
      const firstConfirm = await lab.values(first, { gauntlet: confirmG }, measure);
      let lead: Est | null = null;
      for (const s of stepped) {
        const d = paired(await lab.values(s.b, { gauntlet: confirmG }, measure), firstConfirm);
        const keeps = !found.blind || (await summary(lab, s.b, confirmG)).kept >= CEILING;
        if (keeps && sign(d) > 0 && (lead === null || d.mean > lead.mean)) {
          best = s.b;
          lead = d;
        }
      }
      if (best !== first) {
        buildRows.unshift({ build: best, text: describe(best), search: estimate(await lab.values(best)), confirm: await summary(lab, best, confirmG), tags: Object.fromEntries(tagCounts(game, best.deck)), reachedBy: reachedBy(best) });
        log(`one step further holds on the held-out fights (${measure === "dealt" ? "damage a turn" : "HP left"}): ${fmt(lead!)}: ${describe(best)}`);
      } else log(`one step further: none of ${reachable.length} steps held on the held-out fights`);
      stage("one step further", { best, lead });

      // The best build taken apart: each card out, each upgrade, HP, uses, damage by turn.
      strongOut = best === first ? firstOut : await valuesOut(lab, best);
      up = await upgradesOne(lab, best);
      hp10 = await hpValue(lab, best, 10, gauntlet);
      bestModes = await modes(lab, game, best, distinct(best).filter((c) => defs[c] !== undefined && defs[c]!.type !== "junk" && (hasSpentText(defs[c]!) || modeCards.includes(c))));
      curve = await damageCurve(lab, best);
      startCurve = await damageCurve(lab, start.build);
      stage("the best build taken apart", { strongOut, up, hp10, bestModes, curve, startCurve });
    }

    // 9. The pilot: its leaf refit on the strongest builds, and the ladder of pilots on the same fights. When the refit
    // holds, uses are read again by it: how a card is best used is a fact about the best play of it.
    let refit: PilotReport | null = null;
    let finalPilot = pilot;
    let refitShell: ModeRow[] = [];
    let refitBest: ModeRow[] = [];
    if (B.refit && !late("the pilot refit")) {
      refit = await refitPilot(lab, B.pilotOnBest ? [best, shell] : [shell], pilot, quickG, confirmG, cfg.ladder ?? [], log);
      stage("the pilot refit", refit);
      if (refit.adopted) {
        finalPilot = refit.pilot;
        const spent = (list: readonly string[]): string[] => list.filter((c) => defs[c] !== undefined && hasSpentText(defs[c]!));
        refitShell = await modes(lab, game, shell, spent(cards), { pilot: finalPilot });
        refitBest = await modes(lab, game, best, spent(distinct(best)), { pilot: finalPilot });
        stage("uses by the refit pilot", { refitShell, refitBest });
      }
    }

    // 10. Findings that need the best build: cards nobody should take, and uses read inside it or by the refit pilot.
    {
      const claims: Claim[] = [];
      const inBest = (card: string): Est | null => strongIn.find((x) => x.card === card)?.est ?? firstOut.find((x) => x.card === card)?.est ?? null;
      for (const v of cardsNobodyTakes(weak, inBest, findings)) {
        claims.push({ kind: "card-low", subject: [v.card], claim: "makes the shell and the best build worse: nobody should take it", est: v.est, bar: null, read: async (o) => judged(paired(await lab.values(add(shell, v.card, COPIES), o), await lab.values(shell, o)), SIGN_DOWN) });
      }
      claims.push(...useClaims(bestModes.map((m) => ({ m, where: best }))));
      // Uses read by the refit pilot are read again by it: its readings carry it as the pilot.
      for (const c of useClaims([...refitShell.map((m) => ({ m, where: shell })), ...refitBest.map((m) => ({ m, where: best }))])) claims.push({ ...c, read: (o, by2) => c.read(by2 ? o : { ...o, pilot: finalPilot }, by2) });
      await Promise.all(claims.map(again));
    }
    stage("findings confirmed", findings);

    // 11. Whole runs: what each action between fights is worth, the guided line against the reference, the gap.
    let runs: RunsReport | null = null;
    if (arms !== null) {
      const rules: Mask[] = findings.filter((f) => f.kind === "never-play" && f.holds).map((f) => ({ card: f.subject[0]!, mode: "noPlay" as const }));
      runs = await runsStage({ pool, cfg, game, lab, records, arms, best, weak, strongIn, strongOut: firstOut, upgradeEach: up.rows, upWeak, relicWeak, relicStrong, modeRows: [...modeWeak, ...bestModes], findings, pilot: { ...finalPilot, rules: [...finalPilot.rules, ...rules] }, log });
      findings.push(...runs.findings);
      stage("whole runs", runs);
    }

    // 12. The pilot's regret against a much deeper search.
    let regret: RegretReport | null = null;
    let regretBefore: RegretReport | null = null;
    if (B.regret > 0 && !late("the pilot's regret")) {
      const on = B.pilotOnBest ? best : shell;
      regret = await regretStage({ pool, game: cfg.game, shape, pilot: finalPilot, build: on, gauntlet, positions: B.regret, log });
      if (finalPilot !== pilot) regretBefore = await regretStage({ pool, game: cfg.game, shape, pilot, build: on, gauntlet, positions: B.regret, log });
      stage("regret", { regret, regretBefore });
    }

    // The report.
    const upOf = new Map(upWeak.map((u) => [u.card, u.est]));
    const modeOf = new Map(modeWeak.map((m) => [m.card, m]));
    const curveOf = new Map(curves.map((c) => [c.card, c]));
    const cardRows: CardRow[] = weak.map((v) => ({
      card: v.card,
      tags: cardTags(game, v.card, false),
      weak: v.est,
      strongIn: strongIn.find((x) => x.card === v.card)?.est ?? null,
      strongOut: firstOut.find((x) => x.card === v.card)?.est ?? null,
      upgrade: upOf.get(v.card) ?? null,
      mode: modeOf.get(v.card) ?? null,
      copies: curveOf.get(v.card) ?? null,
    }));
    const tenth = searched.slice(0, Math.max(3, Math.ceil(searched.length / 10)));
    const freq = (set: readonly Scored[]): Map<string, number> => {
      const m = new Map<string, number>();
      for (const s of set) {
        for (const c of distinct(s.build)) m.set(`card ${c}`, (m.get(`card ${c}`) ?? 0) + 1 / set.length);
        for (const r of s.build.relics) m.set(`relic ${r}`, (m.get(`relic ${r}`) ?? 0) + 1 / set.length);
        for (const [t, n] of tagCounts(game, s.build.deck)) m.set(`tag ${t}`, (m.get(`tag ${t}`) ?? 0) + n / set.length);
      }
      return m;
    };
    const fTop = freq(tenth);
    const fAll = freq(searched);
    const enriched = [...fTop].map(([what, t]) => ({ what, top: t, all: fAll.get(what) ?? 0 })).sort((a, b) => b.top - b.all - (a.top - a.all)).slice(0, 24);
    return {
      game: game.content.name,
      difficulty: cfg.difficulty,
      act: cfg.act,
      seed: cfg.seed,
      pilot,
      second: cfg.second === null ? null : { pilot: cfg.second, gauntlet: secondG },
      gauntlet,
      confirmGauntlet: confirmG,
      gauntletFrom: cfg.fights === undefined ? "bosses and deaths" : "given",
      stress,
      bounds: boxes,
      start: { build: start.build, working: startWorking, confirm: startConfirm },
      cards: cardRows,
      startUpgrades: upStart,
      shell: { build: shell, working: shellWorking },
      pairs: [...pairRows].sort((a, b) => b.dealtBeyond.mean - a.dealtBeyond.mean),
      relics: relicWeak.map((r) => ({ relic: r.relic, tags: relicTags(game, r.relic), weak: r.est, strong: relicStrong.find((x) => x.relic === r.relic)?.est ?? null })),
      builds: buildRows,
      blind: found.blind,
      enriched,
      searched: searched.length,
      best: { build: best, out: strongOut, upgradeEach: up.rows, upgradeAll: up.all, hp10, curve, startCurve, modes: bestModes },
      skipped,
      findings,
      refit,
      pilotOnBest: B.pilotOnBest,
      refitModes: { shell: refitShell, best: refitBest },
      runs,
      regret,
      regretBefore,
      later,
      cost: { wallSeconds: (performance.now() - t0) / 1000, threadSeconds: pool.threadSeconds(), fights: pool.fights, cachedFights: pool.cached, cachedSeconds: pool.cachedSeconds, workers: cfg.workers, byStage },
    };
  } finally {
    await pool.close();
  }
}

export { buildKey, estimate, paired };
