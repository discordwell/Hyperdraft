// Tables over fight-log.ts's rows: per case and per case kind (normal, elite,
// boss), per run, and two arms paired by seed. A death counts the HP the fight
// started with as lost. Every paired difference is B minus A with a 95%
// interval over the pairs (a normal approximation, as ab.ts gives).

import type { CaseTier } from "@yard/core";
import type { FightRow, FightRunRow } from "./fight-log.ts";
import { LIFE_TURNS } from "./fight-log.ts";

export const KINDS: readonly CaseTier[] = ["normal", "elite", "boss"];

export type Spread = { readonly mean: number; readonly median: number; readonly p90: number };

/** A mean with its 95% interval over `n` (no interval from one value). */
export type Mean = { readonly mean: number; readonly lo: number; readonly hi: number; readonly n: number };

export type StepStat = {
  readonly key: string;
  /** Fights that filled it, the mean turn it filled, and the mean turns since the step before it filled (0 for the first). */
  readonly filled: number;
  readonly turn: number;
  readonly span: number;
};

/** Drinking over a set of fights (rules 165-172), each per-Drunk figure summed over the fights' turns that read that Drunk. */
export type DrinkStat = {
  /** Turns played, by the Drunk read as each started (0 to the cap). */
  readonly turns: readonly number[];
  readonly deadCards: readonly number[];
  readonly deadSymbols: readonly number[];
  readonly misses: readonly number[];
  readonly missLost: readonly number[];
  readonly placed: readonly number[];
  readonly dealt: readonly number[];
  /** Turns whose plays took Drunk above the free line, fights with a turn read at 3 or more, fights won with Drunk above the free line, and fights lost on a turn read at 3 or more. */
  readonly drankPast: number;
  readonly drunkFights: number;
  readonly burstWins: number;
  readonly drunkDeaths: number;
  /** HP lost in the fights with a turn read at 3 or more, and in the others (a death counting the HP going in). */
  readonly hpDrunk: Spread;
  readonly hpSober: Spread;
};

/** Rules 176-182 over a set of fights (encounter v2's A2). */
export type WaveStat = {
  /** Won fights, and of those the ones passed by fighting (rule 181). */
  readonly won: number;
  readonly passed: number;
  /** Turns that reached an enemy turn; the share that began it with exactly one enemy standing, and with one standing and a later wave still to come (ruling 8's gate). */
  readonly turnEnds: number;
  readonly oneLeft: number;
  readonly oneLeftWaveToCome: number;
  /** Ruling 9's measure: the share of turn ends that left standing a last enemy the hand could have killed (look again past 15%). */
  readonly lethalLeft: number;
  /** HP lost to enemies a later wave brought, per fight. */
  readonly waveDmg: number;
  /** Fights the last wave came in, the mean turn it first came, and how many came on its turn, called, or on a cleared room. */
  readonly lastCame: number;
  readonly lastTurn: number;
  readonly lastWhy: Readonly<Record<string, number>>;
};

export type FightStat = {
  /** A case id, or a kind. */
  readonly key: string;
  readonly tier: CaseTier;
  readonly fights: number;
  readonly deaths: number;
  /** The median turn the fights that killed you ended on; NaN with none. */
  readonly deathTurn: number;
  readonly hpLost: Spread;
  readonly turns: Spread;
  /** Fights won on turn 1. */
  readonly oneTurn: number;
  /** Turns with no progress, turns that put nothing on the case, turns that spent a card, turns that started on a Defeat step, and on any step taking no symbols, each over turns played. */
  readonly zeroShare: number;
  readonly idleCaseShare: number;
  readonly spendShare: number;
  readonly defeatShare: number;
  readonly noSymbolShare: number;
  /** Turns in which symbols were lost (rule 28), over turns played. */
  readonly lostShare: number;
  /** HP lost to each source per fight, largest first. */
  readonly dmg: readonly (readonly [string, number])[];
  readonly healed: number;
  /** Per step in the case's order; empty for a kind. */
  readonly steps: readonly StepStat[];
  readonly drink: DrinkStat;
  readonly waves: WaveStat;
  /**
   * The maintainer's ruling 17 (2026-12-04): enemy turns after a turn ended with the kill of the last enemy in hand, the
   * HP lost a such turn (all of it, and the part the enemy left standing took), against the HP lost per enemy turn over
   * every turn that reached one.
   */
  readonly lingering: { readonly turns: number; readonly hp: number; readonly fromIt: number; readonly perTurn: number };
  /** The maintainer's ruling 28 (2026-12-04): the share of turns that spent a card whose spend earned a Hunch. */
  readonly hunchShare: number;
};

/** Ruling 17, per enemy type over every fight: its acts by the turn of its life (1st ... the last LIFE_TURNS index and later), and the HP each turn of life cost per act. */
export type LingerByEnemy = { readonly enemy: string; readonly acts: readonly number[]; readonly hpPerAct: readonly number[] };

export type RunStat = {
  readonly runs: number;
  readonly won: number;
  /** Per act: HP lost over the act's fights, a death counting the HP going in. */
  readonly actDamage: Readonly<Record<string, Mean>>;
  readonly bossHp: Mean;
  readonly bossEndHp: Mean;
  readonly fightsPerRun: number;
  readonly offDuty: { readonly rest: number; readonly study: number; readonly fence: number };
  /** Each off-duty action: how many in all, and the HP and day it was taken at (means). */
  readonly offDutyAt: Readonly<Record<string, { readonly n: number; readonly hp: number; readonly day: number }>>;
  readonly follows: number;
  /** Wall seconds a run on its worker thread: mean, P90 by nearest rank, the slowest, and runs over 2.5 s. */
  readonly seconds: { readonly mean: number; readonly p90: number; readonly max: number; readonly over: number };
  /** Each Habit drawn: times drawn and played over every run, most drawn first. */
  readonly habits: readonly (readonly [string, { readonly drawn: number; readonly played: number }])[];
};

/** The time limit a T2 run is held to (the bots-check task: a T2 run stays under 2.5 seconds). */
export const RUN_SECONDS = 2.5;

export type FightTable = { readonly runs: RunStat; readonly kinds: readonly FightStat[]; readonly cases: readonly FightStat[]; readonly lines: RulingLines | null; readonly caseLines: readonly CaseLine[]; readonly enemies: readonly LingerByEnemy[] };

/**
 * Ordinary fights against the act1-rulings' lines (game2-players, 2026-12-04): the spread of what they cost (clean is 0
 * or 1 HP), their length, one-turn closes; the growth thirds (each case's fights split by how much the deck had grown
 * as it met them, cards taken, upgrades and relics, then pooled: the top third should pay about half what the bottom
 * pays); and cracked against passed by the deck's home symbol.
 */
export type RulingLines = {
  readonly fights: number;
  readonly clean: number;
  readonly hp: Spread;
  readonly eleven: number;
  readonly deaths: number;
  readonly turnsMedian: number;
  readonly turnsMean: number;
  readonly oneTurn: number;
  /** HP lost a fight in each third of growth, bottom to top. */
  readonly thirds: readonly [Mean, Mean, Mean];
  /** By the deck's home symbol: fights won, and the share passed by fighting. */
  readonly passedByHome: Readonly<Record<string, { readonly won: number; readonly passed: number }>>;
  /**
   * The maintainer's ruling 28 (2026-12-04: "the retuning measures the share of spends that earn a Hunch by deck, and
   * how often a 7-symbol case closes in two turns because of it"): by the deck's home symbol, turns that spent a card
   * and those whose spend earned a Hunch; and of fights won with a Hunch and without one, how many and the share closed
   * in two turns or fewer.
   */
  readonly hunchByHome: Readonly<Record<string, { readonly spends: number; readonly hunches: number }>>;
  readonly twoTurns: { readonly withHunch: { readonly fights: number; readonly share: number }; readonly without: { readonly fights: number; readonly share: number } };
};

/**
 * How much a build had grown as it met a fight, one point for each: a card gained, a starting card removed, an upgrade,
 * a relic. Rows written before 2026-12-05 have no gains or removals and read their cards past the starter's 10.
 */
export const growthOf = (f: FightRow): number => (f.build.added ?? Math.max(0, f.build.cards - 10)) + (f.build.removed ?? 0) + f.build.upgraded + f.build.relics;

/**
 * Growth for the day (act1-rulings: "Split runs by how much the deck has grown by that day"): each fight's growth less
 * the median growth of every fight in `fs` met on the same act and day, so a deck is ranked against the decks that met
 * their fights when it did.
 */
export function growthForDay(fs: readonly FightRow[]): Map<FightRow, number> {
  const byDay = new Map<string, number[]>();
  for (const f of fs) byDay.set(`${f.act}:${f.day}`, [...(byDay.get(`${f.act}:${f.day}`) ?? []), growthOf(f)]);
  const medians = new Map([...byDay.entries()].map(([k, gs]) => [k, spread(gs).median]));
  return new Map(fs.map((f) => [f, growthOf(f) - medians.get(`${f.act}:${f.day}`)!]));
}

/** HP lost a fight in each third of `list` ranked by `score` (ties keep the list's order). */
function thirdsOf(list: readonly FightRow[], score: ReadonlyMap<FightRow, number>, into: number[][] = [[], [], []]): number[][] {
  const sorted = [...list].sort((a, b) => score.get(a)! - score.get(b)!);
  sorted.forEach((f, i) => into[Math.min(2, Math.floor((3 * i) / sorted.length))]!.push(hpLost(f)));
  return into;
}

export function rulingLines(fs: readonly FightRow[]): RulingLines | null {
  const ordinary = fs.filter((f) => f.tier === "normal");
  if (ordinary.length === 0) return null;
  const hp = ordinary.map(hpLost);
  const turns = ordinary.map((f) => f.turns);
  const byCase = new Map<string, FightRow[]>();
  for (const f of ordinary) byCase.set(f.case, [...(byCase.get(f.case) ?? []), f]);
  const forDay = growthForDay(ordinary);
  const thirds: number[][] = [[], [], []];
  for (const list of byCase.values()) if (list.length >= 3) thirdsOf(list, forDay, thirds);
  const passedByHome: Record<string, { won: number; passed: number }> = {};
  for (const f of ordinary) {
    if (f.result !== "won") continue;
    const k = f.build.home ?? "none";
    const e = (passedByHome[k] ??= { won: 0, passed: 0 });
    e.won++;
    if (f.waves.way === "passed") e.passed++;
  }
  const hunchByHome: Record<string, { spends: number; hunches: number }> = {};
  for (const f of ordinary) {
    const e = (hunchByHome[f.build.home ?? "none"] ??= { spends: 0, hunches: 0 });
    e.spends += f.spendTurns;
    e.hunches += f.hunches ?? 0;
  }
  const won = ordinary.filter((f) => f.result === "won");
  const twoOf = (fs: readonly FightRow[]) => ({ fights: fs.length, share: fs.length === 0 ? Number.NaN : fs.filter((f) => f.turns <= 2).length / fs.length });
  return {
    fights: ordinary.length,
    hunchByHome,
    twoTurns: { withHunch: twoOf(won.filter((f) => (f.hunches ?? 0) > 0)), without: twoOf(won.filter((f) => (f.hunches ?? 0) === 0)) },
    clean: hp.filter((x) => x <= 1).length / hp.length,
    hp: spread(hp),
    eleven: hp.filter((x) => x >= 11).length / hp.length,
    deaths: ordinary.filter((f) => f.result === "lost").length,
    turnsMedian: spread(turns).median,
    turnsMean: sum(turns) / turns.length,
    oneTurn: turns.filter((t) => t === 1).length / turns.length,
    thirds: [meanOf(thirds[0]!), meanOf(thirds[1]!), meanOf(thirds[2]!)],
    passedByHome,
  };
}

/**
 * One ordinary case against the rulings' lines (tune-attrition, 2026-12-05): the spread of what it cost, its length,
 * the share closed in one turn and in two or fewer, cracked against passed by fighting (the share passed, and the HP
 * each way cost), and the HP each third of its fights paid, ranked by growth for the day (growthForDay over every
 * ordinary fight given, so a case met on day 4 is ranked against the decks of day 4).
 */
export type CaseLine = {
  readonly key: string;
  readonly fights: number;
  readonly clean: number;
  readonly hp: Spread;
  readonly eleven: number;
  readonly deaths: number;
  readonly turnsMedian: number;
  readonly turnsMean: number;
  readonly oneTurn: number;
  readonly twoTurns: number;
  readonly passed: number;
  readonly hpCracked: Mean;
  readonly hpPassed: Mean;
  readonly thirds: readonly [Mean, Mean, Mean];
};

export function caseLines(fs: readonly FightRow[]): CaseLine[] {
  const ordinary = fs.filter((f) => f.tier === "normal");
  const forDay = growthForDay(ordinary);
  const byCase = new Map<string, FightRow[]>();
  for (const f of ordinary) byCase.set(f.case, [...(byCase.get(f.case) ?? []), f]);
  const out: CaseLine[] = [];
  for (const [key, list] of byCase) {
    const hp = list.map(hpLost);
    const turns = list.map((f) => f.turns);
    const won = list.filter((f) => f.result === "won");
    const t = list.length >= 3 ? thirdsOf(list, forDay) : [[], [], []];
    out.push({
      key, fights: list.length,
      clean: hp.filter((x) => x <= 1).length / list.length,
      hp: spread(hp),
      eleven: hp.filter((x) => x >= 11).length / list.length,
      deaths: list.length - won.length,
      turnsMedian: spread(turns).median,
      turnsMean: sum(turns) / list.length,
      oneTurn: turns.filter((x) => x === 1).length / list.length,
      twoTurns: turns.filter((x) => x <= 2).length / list.length,
      passed: won.filter((f) => f.waves.way === "passed").length / Math.max(1, won.length),
      hpCracked: meanOf(won.filter((f) => f.waves.way !== "passed").map(hpLost)),
      hpPassed: meanOf(won.filter((f) => f.waves.way === "passed").map(hpLost)),
      thirds: [meanOf(t[0]!), meanOf(t[1]!), meanOf(t[2]!)],
    });
  }
  return out.sort((a, b) => b.hp.mean - a.hp.mean);
}

const CASE_LINE_HEAD = ["", "fights", "clean", "median", "mean", "P90", "11+", "deaths", "turns med", "mean", "1 turn", "<=2", "passed", "HP cracked", "HP passed", "growth thirds (for the day)"];

function caseLineCells(l: CaseLine): string[] {
  const m = (x: Mean) => (Number.isNaN(x.mean) ? "-" : f1(x.mean));
  return [l.key, String(l.fights), pc(l.clean), f1(l.hp.median), f1(l.hp.mean), f1(l.hp.p90), pc(l.eleven), String(l.deaths), f1(l.turnsMedian), f1(l.turnsMean), pc(l.oneTurn), pc(l.twoTurns), pc(l.passed), m(l.hpCracked), m(l.hpPassed), l.thirds.map(m).join(" / ")];
}

export function formatCaseLines(ls: readonly CaseLine[]): string[] {
  return table(CASE_LINE_HEAD, ls.map(caseLineCells));
}

function rulingLinesText(l: RulingLines): string[] {
  const out = [
    `  ordinary, ${l.fights} fights: clean (0-1 HP) ${pc(l.clean)}; HP lost median ${f1(l.hp.median)}, mean ${f1(l.hp.mean)}, P90 ${f1(l.hp.p90)}; 11+ HP ${pc(l.eleven)}; deaths ${l.deaths}; turns median ${f1(l.turnsMedian)}, mean ${f1(l.turnsMean)}; one-turn closes ${pc(l.oneTurn)}`,
    "  the rulings' lines: clean 30-40%, median near 2, mean about 4, P90 near 11, one in ten at 11+, a rare death; median 3 turns, mean 3.3-3.7; one-turn closes about 5% at most",
    "  Slay the Spire's Act 1 hallway fights (A0 / first runs): median 3 turns (mean 3.3 / 3.7); no damage 40% / 16%; median HP lost 2.5% / 7.5% of max (1.8 / 5.3 of 70); P90 16% / 20% (11 / 14 of 70); deaths 0.5% a fight",
    `  growth thirds (each case's fights by cards taken, upgrades and relics as met; HP lost a fight): bottom ${ci(l.thirds[0])}, middle ${ci(l.thirds[1])}, top ${ci(l.thirds[2])} (no longer a target: one preset's decks grow alike, so its thirds cannot part; read growth's worth by intervention, Study's upgrades forced to 0, 2 and 4 on the same seeds; teeth, 2026-12-07)`,
    `  passed by fighting, by the deck's home symbol: ${Object.entries(l.passedByHome).sort((a, b) => b[1].won - a[1].won).map(([k, v]) => `${k} ${v.passed} of ${v.won} (${pc(v.passed / Math.max(1, v.won))})`).join(", ")}`,
    `  Hunch (ruling 28): spends that earned one, by the deck's home symbol: ${Object.entries(l.hunchByHome).sort((a, b) => b[1].spends - a[1].spends).map(([k, v]) => `${k} ${v.hunches} of ${v.spends} (${pc(v.hunches / Math.max(1, v.spends))})`).join(", ")}`,
    `  closed in two turns or fewer: with a Hunch ${pc(l.twoTurns.withHunch.share)} of ${l.twoTurns.withHunch.fights} won, without one ${pc(l.twoTurns.without.share)} of ${l.twoTurns.without.fights}`,
  ];
  return out;
}

export const hpLost = (f: FightRow): number => Math.max(0, f.hpStart - f.hpEnd);

export function meanOf(xs: readonly number[]): Mean {
  const n = xs.length;
  if (n === 0) return { mean: Number.NaN, lo: Number.NaN, hi: Number.NaN, n };
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  if (n < 2) return { mean, lo: Number.NaN, hi: Number.NaN, n };
  const variance = xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1);
  const half = 1.96 * Math.sqrt(variance / n);
  return { mean, lo: mean - half, hi: mean + half, n };
}

/** Mean, median (the middle two averaged) and 90th percentile (nearest rank: the smallest value with at least 90% of the values at or under it). */
export function spread(xs: readonly number[]): Spread {
  if (xs.length === 0) return { mean: Number.NaN, median: Number.NaN, p90: Number.NaN };
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  const median = s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
  return { mean: s.reduce((a, b) => a + b, 0) / s.length, median, p90: s[Math.ceil(0.9 * s.length) - 1]! };
}

function sum(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}

function fightStat(key: string, tier: CaseTier, fs: readonly FightRow[], withSteps: boolean): FightStat {
  const n = fs.length;
  const turnsPlayed = sum(fs.map((f) => Math.max(1, f.turns)));
  const dmg = new Map<string, number>();
  for (const f of fs) for (const [k, v] of Object.entries(f.dmg)) dmg.set(k, (dmg.get(k) ?? 0) + v);
  const steps: StepStat[] = [];
  if (withSteps && n > 0) {
    const order: string[] = [];
    for (const f of fs) for (const k of f.steps) if (!order.includes(k)) order.push(k);
    for (const k of order) {
      const turns: number[] = [];
      const spans: number[] = [];
      for (const f of fs) {
        const t = f.filled[k];
        if (t === undefined) continue;
        turns.push(t);
        const i = f.steps.indexOf(k);
        const prev = i <= 0 ? 0 : (f.filled[f.steps[i - 1]!] ?? 0);
        spans.push(t - prev);
      }
      steps.push({ key: k, filled: turns.length, turn: turns.length === 0 ? Number.NaN : sum(turns) / turns.length, span: spans.length === 0 ? Number.NaN : sum(spans) / spans.length });
    }
  }
  const ends = sum(fs.map((f) => f.waves.turnEnds));
  const last = fs.flatMap((f) => (f.waves.lastWave === null ? [] : [f.waves.lastWave]));
  const lastWhy: Record<string, number> = {};
  for (const l of last) lastWhy[l.why] = (lastWhy[l.why] ?? 0) + 1;
  return {
    key, tier, fights: n,
    deaths: fs.filter((f) => f.result === "lost").length,
    deathTurn: spread(fs.filter((f) => f.result === "lost").map((f) => f.turns)).median,
    hpLost: spread(fs.map(hpLost)),
    turns: spread(fs.map((f) => f.turns)),
    oneTurn: n === 0 ? 0 : fs.filter((f) => f.result === "won" && f.turns <= 1).length / n,
    zeroShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.zeroTurns)) / turnsPlayed,
    idleCaseShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.idleCaseTurns)) / turnsPlayed,
    spendShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.spendTurns)) / turnsPlayed,
    defeatShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.defeatTurns)) / turnsPlayed,
    noSymbolShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.noSymbolTurns)) / turnsPlayed,
    lostShare: turnsPlayed === 0 ? 0 : sum(fs.map((f) => f.lostTurns)) / turnsPlayed,
    dmg: [...dmg.entries()].map(([k, v]) => [k, v / Math.max(1, n)] as const).sort((a, b) => b[1] - a[1]),
    healed: n === 0 ? 0 : sum(fs.map((f) => f.healed)) / n,
    steps,
    drink: drinkStat(fs),
    waves: {
      won: fs.filter((f) => f.result === "won").length,
      passed: fs.filter((f) => f.waves.way === "passed").length,
      turnEnds: ends,
      oneLeft: ends === 0 ? 0 : sum(fs.map((f) => f.waves.oneLeft)) / ends,
      oneLeftWaveToCome: ends === 0 ? 0 : sum(fs.map((f) => f.waves.oneLeftWaveToCome)) / ends,
      lethalLeft: ends === 0 ? 0 : sum(fs.map((f) => f.waves.lethalLeft)) / ends,
      waveDmg: n === 0 ? 0 : sum(fs.map((f) => f.waves.waveDmg)) / n,
      lastCame: last.length,
      lastTurn: last.length === 0 ? Number.NaN : sum(last.map((l) => l.turn)) / last.length,
      lastWhy,
    },
    lingering: {
      turns: sum(fs.map((f) => f.lingering?.afterLethal.turns ?? 0)),
      hp: sum(fs.map((f) => f.lingering?.afterLethal.hp ?? 0)) / Math.max(1, sum(fs.map((f) => f.lingering?.afterLethal.turns ?? 0))),
      fromIt: sum(fs.map((f) => f.lingering?.afterLethal.fromIt ?? 0)) / Math.max(1, sum(fs.map((f) => f.lingering?.afterLethal.turns ?? 0))),
      perTurn: ends === 0 ? 0 : sum(fs.map(hpLost)) / ends,
    },
    hunchShare: sum(fs.map((f) => f.spendTurns)) === 0 ? 0 : sum(fs.map((f) => f.hunches ?? 0)) / sum(fs.map((f) => f.spendTurns)),
  };
}

/** Ruling 17, per enemy type: acts and HP by the turn of its life, summed over the fights, the most acts first. */
export function lingerByEnemy(fs: readonly FightRow[]): LingerByEnemy[] {
  const sums = new Map<string, { acts: number[]; hp: number[] }>();
  for (const f of fs) {
    for (const [enemy, b] of Object.entries(f.lingering?.byAct ?? {})) {
      const t = sums.get(enemy) ?? { acts: Array<number>(LIFE_TURNS).fill(0), hp: Array<number>(LIFE_TURNS).fill(0) };
      b.acts.forEach((n, i) => (t.acts[i]! += n));
      b.hp.forEach((n, i) => (t.hp[i]! += n));
      sums.set(enemy, t);
    }
  }
  return [...sums.entries()]
    .map(([enemy, t]) => ({ enemy, acts: t.acts, hpPerAct: t.hp.map((h, i) => (t.acts[i]! === 0 ? Number.NaN : h / t.acts[i]!)) }))
    .sort((a, b) => sum(b.acts) - sum(a.acts));
}

/** HP lost over each act's fights in a run. */
export function actDamage(r: FightRunRow): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of r.fights) out[String(f.act)] = (out[String(f.act)] ?? 0) + hpLost(f);
  return out;
}

function runStat(rows: readonly FightRunRow[]): RunStat {
  const n = rows.length;
  const acts = new Set(rows.flatMap((r) => Object.keys(actDamage(r))));
  const ad: Record<string, Mean> = {};
  for (const a of [...acts].sort()) ad[a] = meanOf(rows.map((r) => actDamage(r)[a] ?? 0));
  const per = (f: (r: FightRunRow) => number) => (n === 0 ? 0 : sum(rows.map(f)) / n);
  return {
    runs: n,
    won: rows.filter((r) => r.result === "won").length,
    actDamage: ad,
    bossHp: meanOf(rows.flatMap((r) => (r.bossHp === null ? [] : [r.bossHp]))),
    bossEndHp: meanOf(rows.flatMap((r) => (r.bossEndHp === null ? [] : [r.bossEndHp]))),
    fightsPerRun: per((r) => r.fights.length),
    offDuty: { rest: per((r) => r.offDuty.rest), study: per((r) => r.offDuty.study), fence: per((r) => r.offDuty.fence) },
    offDutyAt: offDutyAtOf(rows),
    follows: per((r) => r.follows),
    seconds: secondsOf(rows.map((r) => r.seconds ?? 0)),
    habits: habitsOf(rows),
  };
}

function offDutyAtOf(rows: readonly FightRunRow[]): RunStat["offDutyAt"] {
  const out: Record<string, { n: number; hp: number; day: number }> = {};
  for (const d of rows.flatMap((r) => r.offDutyDays ?? [])) {
    const e = (out[d.what] ??= { n: 0, hp: 0, day: 0 });
    e.n++;
    e.hp += d.hp;
    e.day += d.day;
  }
  for (const e of Object.values(out)) {
    e.hp /= e.n;
    e.day /= e.n;
  }
  return out;
}

function secondsOf(xs: readonly number[]): RunStat["seconds"] {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return { mean: n === 0 ? 0 : sum(s) / n, p90: n === 0 ? 0 : s[Math.max(0, Math.ceil(0.9 * n) - 1)]!, max: n === 0 ? 0 : s[n - 1]!, over: s.filter((x) => x > RUN_SECONDS).length };
}

function habitsOf(rows: readonly FightRunRow[]): RunStat["habits"] {
  const out = new Map<string, { drawn: number; played: number }>();
  for (const r of rows) {
    for (const [id, h] of Object.entries(r.habits ?? {})) {
      const t = out.get(id) ?? { drawn: 0, played: 0 };
      out.set(id, { drawn: t.drawn + h.drawn, played: t.played + h.played });
    }
  }
  return [...out.entries()].sort((a, b) => b[1].drawn - a[1].drawn || (a[0] < b[0] ? -1 : 1));
}

/** Per kind and per case (worst mean HP lost first), and per run. `only` keeps the named cases. */
export function fightTable(rows: readonly FightRunRow[], only: ReadonlySet<string> | null = null): FightTable {
  const all = rows.flatMap((r) => r.fights);
  const byCase = new Map<string, FightRow[]>();
  for (const f of all) {
    if (only !== null && !only.has(f.case)) continue;
    const list = byCase.get(f.case) ?? [];
    list.push(f);
    byCase.set(f.case, list);
  }
  const cases = [...byCase.entries()].map(([k, fs]) => fightStat(k, fs[0]!.tier, fs, true)).sort((a, b) => b.hpLost.mean - a.hpLost.mean);
  const kinds = KINDS.map((t) => fightStat(t, t, all.filter((f) => f.tier === t), false)).filter((s) => s.fights > 0);
  const kept = all.filter((f) => only === null || only.has(f.case));
  return { runs: runStat(rows), kinds, cases, lines: rulingLines(kept), caseLines: caseLines(kept), enemies: lingerByEnemy(kept) };
}

// ---------------------------------------------------------------------------
// Two arms on the same seeds

export type CasePair = {
  readonly key: string;
  readonly tier: CaseTier;
  readonly a: FightStat;
  readonly b: FightStat;
  /** Over seeds where both arms played the fight (its k-th time in the run, for a street case played twice): B minus A. */
  readonly hpLost: Mean;
  readonly turns: Mean;
  readonly died: Mean;
};

export type KindPair = {
  readonly tier: CaseTier;
  readonly a: FightStat;
  readonly b: FightStat;
  /** Per run, over every pair: HP lost in fights of this kind, and fights played, B minus A. */
  readonly hpPerRun: Mean;
  readonly fightsPerRun: Mean;
};

export type FightPairs = {
  readonly pairs: number;
  readonly a: RunStat;
  readonly b: RunStat;
  readonly won: Mean;
  readonly actDamage: Readonly<Record<string, Mean>>;
  /** Over pairs that both reached the boss. */
  readonly bossHp: Mean;
  readonly bossEndHp: Mean;
  readonly offDuty: { readonly rest: Mean; readonly study: Mean; readonly fence: Mean };
  readonly kinds: readonly KindPair[];
  readonly cases: readonly CasePair[];
};

/** The k-th time each case was played in a run, keyed "case#k". */
function byOccurrence(r: FightRunRow): Map<string, FightRow> {
  const seen = new Map<string, number>();
  const out = new Map<string, FightRow>();
  for (const f of r.fights) {
    const k = seen.get(f.case) ?? 0;
    seen.set(f.case, k + 1);
    out.set(`${f.case}#${k}`, f);
  }
  return out;
}

/** Pairs two arms' rows by seed (the same seeds in the same order). */
export function pairFights(a: readonly FightRunRow[], b: readonly FightRunRow[], only: ReadonlySet<string> | null = null): FightPairs {
  if (a.length !== b.length) throw new Error("paired rows differ in length");
  for (let i = 0; i < a.length; i++) if (a[i]!.seed !== b[i]!.seed) throw new Error(`pair ${i} has seeds ${a[i]!.seed} and ${b[i]!.seed}`);
  const ta = fightTable(a, only);
  const tb = fightTable(b, only);
  const diff = (f: (r: FightRunRow) => number) => meanOf(a.map((ra, i) => f(b[i]!) - f(ra)));
  const both = (f: (r: FightRunRow) => number | null) => {
    const xs: number[] = [];
    a.forEach((ra, i) => {
      const x = f(ra);
      const y = f(b[i]!);
      if (x !== null && y !== null) xs.push(y - x);
    });
    return meanOf(xs);
  };
  const acts = new Set([...Object.keys(ta.runs.actDamage), ...Object.keys(tb.runs.actDamage)]);
  const ad: Record<string, Mean> = {};
  for (const act of [...acts].sort()) ad[act] = diff((r) => actDamage(r)[act] ?? 0);

  const kinds: KindPair[] = [];
  for (const t of KINDS) {
    const sa = ta.kinds.find((k) => k.key === t);
    const sb = tb.kinds.find((k) => k.key === t);
    if (sa === undefined && sb === undefined) continue;
    const inKind = (r: FightRunRow) => r.fights.filter((f) => f.tier === t && (only === null || only.has(f.case)));
    kinds.push({
      tier: t, a: sa ?? fightStat(t, t, [], false), b: sb ?? fightStat(t, t, [], false),
      hpPerRun: diff((r) => sum(inKind(r).map(hpLost))),
      fightsPerRun: diff((r) => inKind(r).length),
    });
  }

  const cases: CasePair[] = [];
  const keys = [...new Set([...ta.cases.map((c) => c.key), ...tb.cases.map((c) => c.key)])];
  for (const key of keys) {
    const sa = ta.cases.find((c) => c.key === key);
    const sb = tb.cases.find((c) => c.key === key);
    const tier = (sa ?? sb)!.tier;
    const hp: number[] = [];
    const turns: number[] = [];
    const died: number[] = [];
    a.forEach((ra, i) => {
      const oa = byOccurrence(ra);
      const ob = byOccurrence(b[i]!);
      for (const [k, fa] of oa) {
        if (fa.case !== key) continue;
        const fb = ob.get(k);
        if (fb === undefined) continue;
        hp.push(hpLost(fb) - hpLost(fa));
        turns.push(fb.turns - fa.turns);
        died.push((fb.result === "lost" ? 1 : 0) - (fa.result === "lost" ? 1 : 0));
      }
    });
    cases.push({ key, tier, a: sa ?? fightStat(key, tier, [], true), b: sb ?? fightStat(key, tier, [], true), hpLost: meanOf(hp), turns: meanOf(turns), died: meanOf(died) });
  }
  cases.sort((x, y) => Math.max(y.a.hpLost.mean || 0, y.b.hpLost.mean || 0) - Math.max(x.a.hpLost.mean || 0, x.b.hpLost.mean || 0));

  return {
    pairs: a.length, a: ta.runs, b: tb.runs,
    won: diff((r) => (r.result === "won" ? 1 : 0)),
    actDamage: ad,
    bossHp: both((r) => r.bossHp),
    bossEndHp: both((r) => r.bossEndHp),
    offDuty: { rest: diff((r) => r.offDuty.rest), study: diff((r) => r.offDuty.study), fence: diff((r) => r.offDuty.fence) },
    kinds, cases,
  };
}

// ---------------------------------------------------------------------------
// Text

const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "-");
const pc = (x: number) => (Number.isFinite(x) ? `${(100 * x).toFixed(0)}%` : "-");
const ci = (m: Mean, scale = 1, digits = 1) => {
  if (m.n === 0) return "-";
  const mean = `${m.mean * scale >= 0 ? "+" : ""}${(m.mean * scale).toFixed(digits)}`;
  return m.n < 2 ? `${mean} (one pair)` : `${mean} [${(m.lo * scale).toFixed(digits)}, ${(m.hi * scale).toFixed(digits)}]`;
};

function table(head: readonly string[], rows: readonly (readonly string[])[]): string[] {
  const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] ?? "").length)));
  const line = (r: readonly string[]) => r.map((c, i) => (i === 0 ? c.padEnd(w[i]!) : c.padStart(w[i]!))).join("  ").trimEnd();
  return [line(head), ...rows.map(line)];
}

const FIGHT_HEAD = ["", "fights", "deaths", "died on turn", "HP lost", "median", "P90", "turns (median)", "1 turn", "no progress", "case idle", "spent", "Defeat step", "no-symbol step", "spend lost"];

function fightCells(s: FightStat): string[] {
  return [s.key, String(s.fights), String(s.deaths), f1(s.deathTurn), f1(s.hpLost.mean), f1(s.hpLost.median), f1(s.hpLost.p90), f1(s.turns.median), pc(s.oneTurn), pc(s.zeroShare), pc(s.idleCaseShare), pc(s.spendShare), pc(s.defeatShare), pc(s.noSymbolShare), pc(s.lostShare)];
}

function damageLine(s: FightStat, top = 8): string {
  const parts = s.dmg.slice(0, top).map(([k, v]) => `${k} ${v.toFixed(1)}`);
  const rest = s.dmg.slice(top).reduce((a, [, v]) => a + v, 0);
  if (rest > 0.05) parts.push(`others ${rest.toFixed(1)}`);
  return parts.length === 0 ? "none" : parts.join(", ");
}

function stepsLine(s: FightStat): string {
  return s.steps.map((st) => `${st.key} turn ${f1(st.turn)} (+${f1(st.span)})${st.filled < s.fights ? `, unfilled ${s.fights - st.filled}` : ""}`).join("; ");
}

/** The free line the rows were read against: rule 165's 2 (the owner's numbers, BRIEF 5.3). */
const FREE = 2;

/** A fight with a turn read at 3 or more. */
const drunkFight = (f: FightRow): boolean => f.drink.turns.some((n, d) => d > FREE && n > 0);

function drinkStat(fs: readonly FightRow[]): DrinkStat {
  const add = (pick: (f: FightRow) => readonly number[]): number[] => {
    const out: number[] = [];
    for (const f of fs) pick(f).forEach((v, i) => (out[i] = (out[i] ?? 0) + v));
    return out;
  };
  return {
    turns: add((f) => f.drink.turns), deadCards: add((f) => f.drink.deadCards), deadSymbols: add((f) => f.drink.deadSymbols),
    misses: add((f) => f.drink.misses), missLost: add((f) => f.drink.missLost), placed: add((f) => f.drink.placed), dealt: add((f) => f.drink.dealt),
    drankPast: sum(fs.map((f) => f.drink.drankPast)),
    drunkFights: fs.filter(drunkFight).length,
    hpDrunk: spread(fs.filter(drunkFight).map(hpLost)),
    hpSober: spread(fs.filter((f) => !drunkFight(f)).map(hpLost)),
    burstWins: fs.filter((f) => f.drink.burstWin).length,
    drunkDeaths: fs.filter((f) => f.result === "lost" && f.drink.lastRead > FREE).length,
  };
}

/** Rules 165-172: turns read above the free line, the count's spread, and what a turn at each read cost against a turn read at 2 or less. */
function drinkLines(s: FightStat): string[] {
  const d = s.drink;
  const total = sum(d.turns);
  const past = sum(d.turns.slice(FREE + 1));
  const per = (xs: readonly number[], from: number, to: number) => {
    const n = sum(d.turns.slice(from, to + 1));
    return n === 0 ? Number.NaN : sum(xs.slice(from, to + 1)) / n;
  };
  const spreadOf = d.turns.map((n, i) => (n === 0 ? "" : `${i}: ${pc(n / Math.max(1, total))}`)).filter((x) => x !== "").join(", ");
  const out = [
    `  ${s.key}: turns read at 3+ ${pc(past / Math.max(1, total))} (${past} of ${total}); in ${s.fights === 0 ? "0%" : pc(d.drunkFights / s.fights)} of fights; turns that drank past 2 ${pc(d.drankPast / Math.max(1, total))}; won unpaid ${d.burstWins}; lost on a turn read at 3+ ${d.drunkDeaths}`,
    `    Drunk read: ${spreadOf}`,
    `    HP lost in the fights with a turn read at 3+: mean ${f1(d.hpDrunk.mean)}, median ${f1(d.hpDrunk.median)}, P90 ${f1(d.hpDrunk.p90)}; in the others: mean ${f1(d.hpSober.mean)}, median ${f1(d.hpSober.median)}, P90 ${f1(d.hpSober.p90)}`,
    `    a turn read at 0-2: dealt ${f1(per(d.dealt, 0, FREE))}, placed ${f1(per(d.placed, 0, FREE))}`,
  ];
  for (let i = FREE + 1; i < d.turns.length; i++) {
    if ((d.turns[i] ?? 0) === 0) continue;
    out.push(`    at ${i} (${d.turns[i]} turns): dealt ${f1(per(d.dealt, i, i))}, placed ${f1(per(d.placed, i, i))}; misses ${f1(per(d.misses, i, i))} losing ${f1(per(d.missLost, i, i))} enemy HP; dead cards ${f1(per(d.deadCards, i, i))} with ${f1(per(d.deadSymbols, i, i))} symbols`);
  }
  return out;
}

function wavesLine(s: FightStat): string {
  const w = s.waves;
  const why = Object.entries(w.lastWhy).map(([k, v]) => `${k} ${v}`).join(", ");
  return `passed ${w.passed} of ${w.won} won (${pc(w.passed / Math.max(1, w.won))}); one enemy standing at ${pc(w.oneLeft)} of ${w.turnEnds} turn ends (${pc(w.oneLeftWaveToCome)} with a wave still to come), lethal left standing at ${pc(w.lethalLeft)}; HP to wave enemies ${w.waveDmg.toFixed(1)} a fight; last wave in ${w.lastCame} of ${s.fights}${w.lastCame === 0 ? "" : `, first on turn ${f1(w.lastTurn)} (${why})`}`;
}

function runLines(r: RunStat): string[] {
  const ad = Object.entries(r.actDamage).map(([a, m]) => `act ${a} ${f1(m.mean)} [${f1(m.lo)}, ${f1(m.hi)}]`).join(", ");
  return [
    `runs ${r.runs}: won ${r.won} (${pc(r.won / Math.max(1, r.runs))}); ${r.fightsPerRun.toFixed(2)} fights a run`,
    `act damage (HP lost over the act's fights, a death counting the HP going in): ${ad}`,
    `HP as the boss starts ${f1(r.bossHp.mean)} (${r.bossHp.n} runs); as the boss fight ends, before its heal (0 if it killed) ${f1(r.bossEndHp.mean)}`,
    `a run: leads followed ${r.follows.toFixed(2)}; off duty: Study ${r.offDuty.study.toFixed(2)}, Rest ${r.offDuty.rest.toFixed(2)}, Fence ${r.offDuty.fence.toFixed(2)}`,
    `off-duty days as taken (mean HP, mean day): ${Object.entries(r.offDutyAt).map(([k, e]) => `${k} ${e.n} at HP ${f1(e.hp)}, day ${f1(e.day)}`).join("; ") || "none"}`,
    `time a run on its thread: mean ${r.seconds.mean.toFixed(2)} s, P90 ${r.seconds.p90.toFixed(2)}, slowest ${r.seconds.max.toFixed(2)}; ${r.seconds.over} of ${r.runs} over ${RUN_SECONDS} s`,
  ];
}

function habitLines(r: RunStat): string[] {
  if (r.habits.length === 0) return ["  none drawn"];
  return r.habits.map(([id, h]) => `  ${id}: played ${h.played} of ${h.drawn} drawn (${pc(h.played / Math.max(1, h.drawn))})`);
}

export function formatFightTable(t: FightTable, label: string): string {
  const out = [label, ...runLines(t.runs), "", "By kind (HP lost per fight; turns as played; shares of turns played):"];
  out.push(...table(FIGHT_HEAD, t.kinds.map(fightCells)));
  if (t.lines !== null) out.push("", "Ordinary fights against the act1-rulings' lines and Slay the Spire's:", ...rulingLinesText(t.lines));
  if (t.caseLines.length > 0) out.push("", "Ordinary cases, each against the rulings' lines (HP lost a fight; clean is 0-1 HP; passed is of fights won; growth thirds rank each case's fights by growth for the day, bottom / middle / top):", ...formatCaseLines(t.caseLines));
  out.push("", "By case:");
  out.push(...table(FIGHT_HEAD, t.cases.map(fightCells)));
  out.push("", "Damage by source, HP per fight (self: your own cards):");
  for (const s of [...t.kinds, ...t.cases]) out.push(`  ${s.key}: ${damageLine(s)}${s.healed > 0.05 ? `; healed ${s.healed.toFixed(1)}` : ""}`);
  out.push("", "Steps, the mean turn each filled (+ mean turns since the step before it):");
  for (const s of t.cases) out.push(`  ${s.key}: ${stepsLine(s)}`);
  out.push("", "Drinking (rules 165-172), per turn by the Drunk it read: enemy HP dealt and symbols placed, misses and the enemy HP they cost, cards with dead symbols as it started:");
  for (const s of t.kinds) out.push(...drinkLines(s));
  out.push("", "Waves (rules 176-182): cracked against passed, turns ending with one enemy standing and those where the hand could have killed it (ruling 9: look again past 15%), HP to wave enemies, the last wave:");
  for (const s of [...t.kinds, ...t.cases]) out.push(`  ${s.key}: ${wavesLine(s)}`);
  out.push("", "Ruling 17: enemy turns after a turn ended with the last enemy's kill in hand, the HP each cost (and the part he took), against the HP an enemy turn cost in all:");
  for (const s of [...t.kinds, ...t.cases]) if (s.lingering.turns > 0) out.push(`  ${s.key}: ${s.lingering.turns} turns, ${f1(s.lingering.hp)} HP a turn (${f1(s.lingering.fromIt)} his), against ${f1(s.lingering.perTurn)} a turn in all`);
  out.push("", `Ruling 17: HP an enemy's act cost by the turn of its life (1st to ${LIFE_TURNS - 1}th, then ${LIFE_TURNS}th and later; acts in brackets):`);
  for (const e of t.enemies) out.push(`  ${e.enemy}: ${e.hpPerAct.map((h, i) => `${f1(h)} (${e.acts[i]})`).join(", ")}`);
  out.push("", "Habits, played of drawn (a card drawn again after a reshuffle counts again):");
  out.push(...habitLines(t.runs));
  return out.join("\n");
}

export function formatFightPairs(p: FightPairs, labelA: string, labelB: string): string {
  const out = [`A: ${labelA}`, `B: ${labelB}`, `pairs ${p.pairs}; every difference is B - A with its 95% interval`, ""];
  out.push(`won: A ${p.a.won}, B ${p.b.won}; B - A ${ci(p.won, 100)} points`);
  for (const [act, m] of Object.entries(p.actDamage)) out.push(`act ${act} damage: A ${f1(p.a.actDamage[act]?.mean ?? Number.NaN)}, B ${f1(p.b.actDamage[act]?.mean ?? Number.NaN)}; B - A ${ci(m)}`);
  out.push(`HP as the boss starts: A ${f1(p.a.bossHp.mean)}, B ${f1(p.b.bossHp.mean)}; B - A ${ci(p.bossHp)} over ${p.bossHp.n} pairs that both reached it`);
  out.push(`HP as the boss fight ends (0 if it killed): A ${f1(p.a.bossEndHp.mean)}, B ${f1(p.b.bossEndHp.mean)}; B - A ${ci(p.bossEndHp)}`);
  out.push(`off duty a run, B - A: Study ${ci(p.offDuty.study, 1, 2)}, Rest ${ci(p.offDuty.rest, 1, 2)}, Fence ${ci(p.offDuty.fence, 1, 2)}`);
  out.push("", "By kind: per fight in each arm, and per run paired (HP lost in that kind's fights, fights played):");
  out.push(...table(["", "fights A/B", "deaths A/B", "HP lost A -> B", "turns A -> B", "HP a run B - A", "fights a run B - A"], p.kinds.map((k) => [
    k.tier, `${k.a.fights}/${k.b.fights}`, `${k.a.deaths}/${k.b.deaths}`, `${f1(k.a.hpLost.mean)} -> ${f1(k.b.hpLost.mean)}`, `${f1(k.a.turns.median)} -> ${f1(k.b.turns.median)}`, ci(k.hpPerRun), ci(k.fightsPerRun, 1, 2),
  ])));
  out.push("", "By case: per fight in each arm, and paired over seeds where both played it:");
  out.push(...table(["", "fights A/B", "deaths A/B", "HP lost A -> B", "turns A -> B", "paired", "HP lost B - A", "turns B - A", "deaths B - A (points)"], p.cases.map((c) => [
    c.key, `${c.a.fights}/${c.b.fights}`, `${c.a.deaths}/${c.b.deaths}`, `${f1(c.a.hpLost.mean)} -> ${f1(c.b.hpLost.mean)}`, `${f1(c.a.turns.median)} -> ${f1(c.b.turns.median)}`, String(c.hpLost.n), ci(c.hpLost), ci(c.turns), ci(c.died, 100),
  ])));
  out.push("", "Damage by source, HP per fight, A then B:");
  for (const c of p.cases) if (c.tier !== "normal") out.push(`  ${c.key}:`, `    A ${damageLine(c.a)}`, `    B ${damageLine(c.b)}`);
  return out.join("\n");
}
