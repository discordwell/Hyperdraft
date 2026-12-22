// The model players the newcomer preset is calibrated to (blind spot 5,
// 2026-12-04). A batch of their runs is read once into a record
// (bin/players-record.ts replays each log on the build it was played on);
// the bots' runs give the same record through the fight log (fight-log.ts).
// profileOf sums either into the lines that decide Act 1, each with its
// standard error over runs, so a candidate is read against the players in
// the players' own units.

import type { Action, CaseTier, FenceCard, FenceStock, Game, PassPay } from "@yard/core";
import { cardsForSale } from "@yard/core";
import type { BoardInput, Features, PickOption, RunPolicy, RunWeights } from "./policy.ts";
import { CARD_FEATURES, SIGNS, boardFeatures, dot, printedShares, rewardFeatures } from "./policy.ts";
import type { FightRunRow } from "./fight-log.ts";

/** What a fight's plays were: cards played and spent, Habits and drink cards played, and the turn each enemy type was first killed. */
export type PlayCounts = {
  readonly plays: number;
  readonly spent: number;
  readonly habits: number;
  readonly drinks: number;
  /** Enemy id -> the turn the first of that type was killed (not fled). */
  readonly kills: Readonly<Record<string, number>>;
};

export type PlayedFight = {
  readonly case: string;
  readonly tier: CaseTier;
  readonly day: number;
  readonly hpStart: number;
  /** HP the moment the fight ended, before the case's heal; 0 on a loss. */
  readonly hpEnd: number;
  readonly result: "won" | "lost";
  readonly turns: number;
  readonly play: PlayCounts;
};

/** A card reward: the deck it would join, the offer, and the pick (an index into `options`, null for a skip). */
export type CardPick = {
  readonly day: number;
  readonly hp: number;
  /** The tier of the case that paid it, or null when no fight came before it. */
  readonly after: string | null;
  readonly deck: readonly (readonly [string, boolean])[];
  readonly options: readonly PickOption[];
  readonly pick: number | null;
  /** What passing it paid (core `passPay`) and the most health the run could have; absent where a pass paid nothing. */
  readonly pass?: { readonly pay: PassPay; readonly maxHp: number };
};

/** A card on sale at a Fence visit: card id, upgraded, price, and "second" for a card on the second shelf (LN538). */
export type VisitCard = readonly [string, boolean, number] | readonly [string, boolean, number, "second"];

export type FenceVisit = {
  readonly day: number;
  readonly gold: number;
  /** Every card on sale, both shelves (`visitCards`). */
  readonly cards: readonly VisitCard[];
  /** Relic id, price. */
  readonly relics: readonly (readonly [string, number])[];
  readonly removalPrice: number;
  /** Card and relic ids bought, card ids removed. */
  readonly bought: string[];
  readonly removed: string[];
};

/**
 * A Fence visit's cards as a record keeps them: every card on sale in the stock, both shelves (core `cardsForSale`;
 * LN538), a second-shelf card marked. `upgraded` reads an offer as the stock's build writes it (players-record.ts
 * replays an older build's engine).
 */
export function visitCards(stock: FenceStock, upgraded: (c: FenceCard) => boolean): VisitCard[] {
  return cardsForSale(stock).map(({ shelf, slot }): VisitCard => {
    const row = [slot.offer.card, upgraded(slot), slot.price] as const;
    return shelf === "first" ? row : [...row, "second"];
  });
}

/** A board day: what the board's scoring reads (policy.ts BoardInput, the deck as card ids), the actions on offer and the one taken. */
export type BoardPick = {
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly deck: readonly (readonly [string, boolean])[];
  readonly relics: readonly string[];
  readonly offDutyLeft: number;
  readonly leads: BoardInput["leads"];
  readonly options: readonly Action[];
  readonly pick: number;
};

/** One run, as the players' record and the bots' fight log both give it. */
export type PlayerRun = {
  readonly run: string;
  readonly seed: number;
  /** False for a run the batch's triage discounted. */
  readonly counted: boolean;
  readonly result: "won" | "lost";
  readonly fights: readonly PlayedFight[];
  readonly offDuty: { readonly rest: number; readonly study: number; readonly fence: number };
  readonly follows: number;
  readonly bossHp: number | null;
  readonly picks: readonly CardPick[];
  readonly fence: readonly FenceVisit[];
  /** Board days (the record's; a bot's run leaves them out). */
  readonly board: readonly BoardPick[];
};

export type PlayerRecord = {
  readonly version: 1;
  readonly batch: string;
  /** The commit the batch was played on. */
  readonly build: string | null;
  readonly runs: readonly PlayerRun[];
};

// ---------------------------------------------------------------------------
// The lines that decide Act 1

/** A mean with its standard error over `n` values (NaN with fewer than 2), and its median. */
export type Line = { readonly mean: number; readonly se: number; readonly n: number; readonly median: number };

export function lineOf(xs: readonly number[]): Line {
  const n = xs.length;
  if (n === 0) return { mean: NaN, se: NaN, n: 0, median: NaN };
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const sd = n < 2 ? NaN : Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const sorted = [...xs].sort((a, b) => a - b);
  const median = n % 2 === 1 ? sorted[(n - 1) / 2]! : (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2;
  return { mean, se: sd / Math.sqrt(n), n, median };
}

/**
 * Where a fight counts: every normal case together, each elite and boss case by itself (a run's boss case
 * depends on its flags, and the players met only Sorkin's Vault, so the bosses are read case by case).
 */
export function fightGroup(f: Pick<PlayedFight, "case" | "tier">): string {
  return f.tier === "normal" ? "normal" : f.case;
}

/** Each elite and boss group's named enemy: the enemy type a Defeat step of its cases names (Big Sal's back office -> big_sal), read from the cases. */
export function namedEnemies(game: Game): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of Object.values(game.content.cases)) {
    if (c.tier === "normal") continue;
    const group = fightGroup({ case: c.id, tier: c.tier });
    for (const st of c.beats.flatMap((b) => b.steps))
      for (const g of st.goals) if (g.goal === "defeat" && typeof g.enemy === "string" && out[group] === undefined) out[group] = g.enemy;
  }
  return out;
}

/** A run's lines, the fights' by group. Fight lines are per fight; a death counts the HP it started with. */
export type Profile = {
  readonly runs: number;
  /** Each fight group's tier. */
  readonly tiers: Readonly<Record<string, CaseTier>>;
  readonly won: Line;
  readonly hpLost: Readonly<Record<string, Line>>;
  readonly turns: Readonly<Record<string, Line>>;
  readonly deaths: Readonly<Record<string, number>>;
  /** The turn the group's named enemy (the enemy type a Defeat step names) was killed, per fight that killed it. */
  readonly killTurn: Readonly<Record<string, Line>>;
  readonly study: Line;
  readonly rest: Line;
  readonly fence: Line;
  /** Fights a run, and leads followed a run. */
  readonly fights: Line;
  readonly follows: Line;
  readonly bossHp: Line;
  /** Per player turn: cards played, cards spent. Per fight: drink cards played. Per run: Habits played. */
  readonly playsPerTurn: Line;
  readonly spentPerTurn: Line;
  readonly drinksPerFight: Line;
  readonly habitsPerRun: Line;
  /** Card rewards skipped, as a share of card rewards. */
  readonly skip: Line;
};

/** Sums runs into the lines; `named` maps a fight group to the enemy type its Defeat step names (big_sals_back_office -> big_sal). */
export function profileOf(runs: readonly PlayerRun[], named: Readonly<Record<string, string>>): Profile {
  const by = <T>(f: (x: T) => string, xs: readonly T[], v: (x: T) => number | null): Record<string, Line> => {
    const m = new Map<string, number[]>();
    for (const x of xs) {
      const y = v(x);
      if (y === null) continue;
      const k = f(x);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(y);
    }
    return Object.fromEntries([...m].map(([k, ys]) => [k, lineOf(ys)]));
  };
  const fights = runs.flatMap((r) => r.fights);
  const deaths: Record<string, number> = {};
  for (const f of fights) if (f.result === "lost") deaths[fightGroup(f)] = (deaths[fightGroup(f)] ?? 0) + 1;
  const perTurn = (v: (f: PlayedFight) => number) => lineOf(runs.map((r) => r.fights.reduce((a, f) => a + v(f), 0) / Math.max(1, r.fights.reduce((a, f) => a + f.turns, 0))));
  return {
    runs: runs.length,
    tiers: Object.fromEntries(fights.map((f) => [fightGroup(f), f.tier])),
    won: lineOf(runs.map((r) => (r.result === "won" ? 1 : 0))),
    hpLost: by(fightGroup, fights, (f) => Math.max(0, f.hpStart - f.hpEnd)),
    turns: by(fightGroup, fights, (f) => f.turns),
    deaths,
    killTurn: by(fightGroup, fights, (f) => {
      const enemy = named[fightGroup(f)];
      return enemy === undefined ? null : (f.play.kills[enemy] ?? null);
    }),
    study: lineOf(runs.map((r) => r.offDuty.study)),
    rest: lineOf(runs.map((r) => r.offDuty.rest)),
    fence: lineOf(runs.map((r) => r.offDuty.fence)),
    fights: lineOf(runs.map((r) => r.fights.length)),
    follows: lineOf(runs.map((r) => r.follows)),
    bossHp: lineOf(runs.flatMap((r) => (r.bossHp === null ? [] : [r.bossHp]))),
    playsPerTurn: perTurn((f) => f.play.plays),
    spentPerTurn: perTurn((f) => f.play.spent),
    drinksPerFight: lineOf(fights.map((f) => f.play.drinks)),
    habitsPerRun: lineOf(runs.map((r) => r.fights.reduce((a, f) => a + f.play.habits, 0))),
    skip: lineOf(runs.flatMap((r) => r.picks.map((p) => (p.pick === null ? 1 : 0)))),
  };
}

// ---------------------------------------------------------------------------
// The draft: the players' card rewards scored as the run policy scores them

/** A choice as the run policy scores it: one feature vector per option and the option picked. */
export type PickRow = { readonly xs: readonly Features[]; readonly chosen: number };

/** Each card reward of `runs` as policy `p` scores it (in the deck where its table reads the deck): one feature vector per option and the one taken. */
export function pickRows(game: Game, runs: readonly PlayerRun[], p: Pick<RunPolicy, "rates" | "readsDeck">): PickRow[] {
  return runs.flatMap((r) =>
    r.picks.map((pick) => ({ xs: rewardFeatures(game, pick.deck, pick.day, pick.options, p, pick.pass), chosen: pick.pick ?? pick.options.length })),
  );
}

/**
 * How a run policy's weights read the picks: the share where its best option
 * is the one picked, and the mean log-likelihood of the picks when each option
 * is taken with probability proportional to exp(score / temp), temp in the
 * scores' units (HP-equivalents).
 */
export function pickFit(rows: readonly PickRow[], w: RunWeights, temp: number): { readonly agree: number; readonly logLik: number; readonly n: number } {
  const xs = rows.map((r) => pickOne(r, w, temp));
  return { agree: xs.filter((x) => x.agree).length / Math.max(1, rows.length), logLik: xs.reduce((a, x) => a + x.ll, 0) / Math.max(1, rows.length), n: rows.length };
}

/** The weights a draft fit moves: what a card does, and taking one. */
export const DRAFT_FEATURES: readonly string[] = [...CARD_FEATURES.filter((k) => k !== "junk"), "take", "takeDeck", "takeDay"];

/** The weights a board fit moves: following a lead, Rest, Study, the Fence, walking the beat (policy.ts boardFeatures). */
export const BOARD_FEATURES: readonly string[] = [
  "follow", "followHint", "followExpiring", "followSoured", "elite", "eliteDeath", "eliteCost", "eliteDay", "caseHp", "restBase", "rest", "restLow", "study", "studyDay", "fence", "urgency", "walk",
];

/** Each board day of `runs` as the board scores it under policy `p` (Study's and the Fence's worth read with its weights): one feature vector per action and the one taken. */
export function boardRows(game: Game, runs: readonly PlayerRun[], p: RunPolicy): PickRow[] {
  return runs.flatMap((r) =>
    r.board.map((b) => {
      const input: BoardInput = { day: b.day, hp: b.hp, maxHp: b.maxHp, gold: b.gold, deck: b.deck.map(([card, upgraded]) => ({ card, upgraded })), shares: printedShares(game, b.deck), relics: b.relics, offDutyLeft: b.offDutyLeft, leads: b.leads };
      return { xs: boardFeatures(game, input, b.options, p), chosen: b.pick };
    }),
  );
}

/**
 * Fits weights `keys` to the picks: the conditional logit of each pick among
 * its options at temperature `temp`, pulled toward `prior` by a ridge of
 * `ridge` per squared HP-equivalent of a typical option's score (each
 * feature's weight is measured in the score it moves on an option that has
 * the feature, so features of different sizes are pulled alike). Diagonal
 * Newton steps from the prior; a feature no option carries keeps its prior.
 */
export function fitPicks(rows: readonly PickRow[], prior: RunWeights, temp: number, ridge: number, keys0: readonly string[]): Record<string, number> {
  // Each weight keeps its sign (policy.ts SIGNS; bots-check D1, game2-players 2026-12-04): one the picks push past zero
  // is held at zero and the rest fitted again (an active set), so a free benefit never lowers a card's score.
  const held: Record<string, number> = {};
  for (let round = 0; round <= keys0.length; round++) {
    const w = fitPicksFree(rows, { ...prior, ...held }, temp, ridge, keys0.filter((k) => !(k in held)));
    const wrong = keys0.filter((k) => !(k in held) && (SIGNS[k] ?? 0) * (w[k] ?? 0) < 0);
    if (wrong.length === 0) return w;
    for (const k of wrong) held[k] = 0;
  }
  return { ...prior, ...held };
}

function fitPicksFree(rows: readonly PickRow[], prior: RunWeights, temp: number, ridge: number, keys0: readonly string[]): Record<string, number> {
  // A feature no option carries keeps its prior; the rest are measured by the RMS of their value where present.
  const scale = new Map<string, number>();
  for (const k of keys0) {
    let s = 0;
    let n = 0;
    for (const r of rows)
      for (const x of r.xs)
        if (x[k] !== undefined) {
          s += x[k] ** 2;
          n++;
        }
    if (n > 0 && s > 0) scale.set(k, Math.sqrt(s / n));
  }
  const keys = [...scale.keys()];
  const pen = keys.map((k) => ridge * scale.get(k)! ** 2);
  const w: Record<string, number> = { ...prior };
  const at = (v: readonly number[]) => ({ ...w, ...Object.fromEntries(keys.map((k, i) => [k, v[i]!])) });
  /** The penalized log-likelihood at weights v, with its gradient and Hessian in `keys`. */
  const objective = (v: readonly number[], derivs: boolean) => {
    const wv = at(v);
    let f = 0;
    const g = keys.map(() => 0);
    const h = keys.map(() => keys.map(() => 0));
    for (const r of rows) {
      const sc = r.xs.map((x) => dot(wv, x) / temp);
      const top = Math.max(...sc);
      const e = sc.map((u) => Math.exp(u - top));
      const z = e.reduce((a, b) => a + b, 0);
      f += sc[r.chosen]! - top - Math.log(z);
      if (!derivs) continue;
      const p = e.map((u) => u / z);
      const mean = keys.map((k) => r.xs.reduce((a, x, j) => a + p[j]! * (x[k] ?? 0), 0));
      keys.forEach((k, i) => (g[i]! += ((r.xs[r.chosen]![k] ?? 0) - mean[i]!) / temp));
      r.xs.forEach((x, j) => {
        const d = keys.map((k, i) => (x[k] ?? 0) - mean[i]!);
        for (let i = 0; i < keys.length; i++) for (let l = 0; l < keys.length; l++) h[i]![l]! += (p[j]! * d[i]! * d[l]!) / temp ** 2;
      });
    }
    keys.forEach((k, i) => {
      const off = v[i]! - (prior[k] ?? 0);
      f -= (pen[i]! * off * off) / 2;
      g[i]! -= pen[i]! * off;
      h[i]![i]! += pen[i]!;
    });
    return { f, g, h };
  };
  let v = keys.map((k) => prior[k] ?? 0);
  // Newton's method with a halving line search: the objective is concave, so it converges from the prior.
  for (let it = 0; it < 50; it++) {
    const { f, g, h } = objective(v, true);
    const step = solve(h, g);
    let t = 1;
    let next = v.map((x, i) => x + step[i]!);
    while (t > 1e-6 && objective(next, false).f < f) {
      t /= 2;
      next = v.map((x, i) => x + t * step[i]!);
    }
    const moved = Math.max(0, ...step.map((d, i) => Math.abs(t * d) * scale.get(keys[i]!)!));
    v = next;
    if (moved < 1e-6) break;
  }
  return at(v);
}

/** One ridge's leave-one-run-out reading: the mean log-likelihood of a pick, its standard error against the best ridge's, and the share where the best option is the pick. */
export type RidgeReading = { readonly ridge: number; readonly logLik: number; readonly se: number; readonly agree: number };

/**
 * Picks a ridge by leave-one-run-out cross-validation: each run's picks are
 * scored by a fit to the other runs, and the ridge kept is the largest whose
 * mean log-likelihood is within one standard error of the best (the
 * one-standard-error rule, as sim:fit picks its lambda), so the fit moves
 * from its prior only as far as the players' picks show.
 */
export function chooseRidge(byRun: readonly (readonly PickRow[])[], prior: RunWeights, temp: number, keys: readonly string[], ridges: readonly number[]): { readonly ridge: number; readonly readings: readonly RidgeReading[] } {
  const per = ridges.map((ridge) =>
    byRun.flatMap((rows, i) => {
      const w = fitPicks(byRun.filter((_, j) => j !== i).flat(), prior, temp, ridge, keys);
      return rows.map((r) => pickOne(r, w, temp));
    }),
  );
  const means = per.map((xs) => xs.reduce((a, x) => a + x.ll, 0) / Math.max(1, xs.length));
  const best = means.indexOf(Math.max(...means));
  const readings = ridges.map((ridge, i) => {
    const d = per[i]!.map((x, j) => per[best]![j]!.ll - x.ll);
    return { ridge, logLik: means[i]!, se: lineOf(d).se || 0, agree: per[i]!.filter((x) => x.agree).length / Math.max(1, per[i]!.length) };
  });
  // Within one standard error: each ridge's paired standard error against the best (0 for the best itself).
  const ok = readings.filter((r) => means[best]! - r.logLik <= r.se);
  return { ridge: Math.max(...ok.map((r) => r.ridge)), readings };
}

/** A pick's log-likelihood and whether the best option is the pick. */
function pickOne(r: PickRow, w: RunWeights, temp: number): { readonly ll: number; readonly agree: boolean } {
  const s = r.xs.map((x) => dot(w, x));
  const top = Math.max(...s);
  const z = s.reduce((a, v) => a + Math.exp((v - top) / temp), 0);
  return { ll: (s[r.chosen]! - top) / temp - Math.log(z), agree: s[r.chosen] === top };
}

/** Solves A x = b for a symmetric positive definite A (Gaussian elimination with partial pivoting). */
function solve(a0: readonly (readonly number[])[], b0: readonly number[]): number[] {
  const n = b0.length;
  const a = a0.map((row, i) => [...row, b0[i]!]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[piv]![c]!)) piv = r;
    [a[c], a[piv]] = [a[piv]!, a[c]!];
    const d = a[c]![c]!;
    if (Math.abs(d) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const m = a[r]![c]! / d;
      if (m !== 0) for (let k = c; k <= n; k++) a[r]![k]! -= m * a[c]![k]!;
    }
  }
  return a.map((row, i) => (Math.abs(row[i]!) < 1e-12 ? 0 : row[n]! / row[i]!));
}

// ---------------------------------------------------------------------------
// A candidate read against the players

/** A bot's fight-log row as a run of the record. */
export function runOfRow(row: FightRunRow, label: string): PlayerRun {
  // A run cut off at a cap, stalled or not, is neither won nor lost: it is kept and not counted.
  return { run: label, seed: row.seed, counted: row.result === "won" || row.result === "lost", result: row.result === "won" ? "won" : "lost", fights: row.fights, offDuty: row.offDuty, follows: row.follows, bossHp: row.bossHp, picks: row.picks, fence: row.fence, board: [] };
}

/** One line of the match: the players' value, the candidate's on the players' seeds and on the dev pool, and z = (candidate - players) over both standard errors. */
export type MatchLine = { readonly name: string; readonly players: Line; readonly cand: Line; readonly dev: Line | null; readonly z: number };

/** The lines that decide Act 1, by name, from a profile; the group names come from the players' fights. */
export function matchLines(players: Profile, cand: Profile, dev: Profile | null): MatchLine[] {
  const rank = { normal: 0, elite: 1, boss: 2 } as const;
  const groups = Object.keys(players.hpLost).sort((a, b) => rank[players.tiers[a] ?? "normal"] - rank[players.tiers[b] ?? "normal"] || a.localeCompare(b));
  const pick: [string, (p: Profile) => Line | undefined][] = [
    ["won", (p) => p.won],
    ...groups.map((g): [string, (p: Profile) => Line | undefined] => [`HP lost: ${g}`, (p) => p.hpLost[g]]),
    ...groups.map((g): [string, (p: Profile) => Line | undefined] => [`turns: ${g}`, (p) => p.turns[g]]),
    ...groups.filter((g) => players.killTurn[g] !== undefined).map((g): [string, (p: Profile) => Line | undefined] => [`kill turn: ${g}`, (p) => p.killTurn[g]]),
    ...groups.filter((g) => g !== "normal").map((g): [string, (p: Profile) => Line | undefined] => [`fought a run: ${g}`, (p) => lineOfCount(p.hpLost[g]?.n ?? 0, p.runs)]),
    ["Study a run", (p) => p.study],
    ["Rest a run", (p) => p.rest],
    ["Fence a run", (p) => p.fence],
    ["fights a run", (p) => p.fights],
    ["leads followed a run", (p) => p.follows],
    ["HP as the boss starts", (p) => p.bossHp],
    ["cards played a turn", (p) => p.playsPerTurn],
    ["cards spent a turn", (p) => p.spentPerTurn],
    ["drink cards a fight", (p) => p.drinksPerFight],
    ["Habits played a run", (p) => p.habitsPerRun],
    ["card rewards skipped", (p) => p.skip],
  ];
  const nan: Line = { mean: NaN, se: NaN, n: 0, median: NaN };
  return pick.map(([name, f]) => {
    const a = f(players) ?? nan;
    const b = f(cand) ?? nan;
    const se = Math.sqrt((Number.isFinite(a.se) ? a.se ** 2 : 0) + (Number.isFinite(b.se) ? b.se ** 2 : 0));
    return { name, players: a, cand: b, dev: dev === null ? null : (f(dev) ?? nan), z: se > 0 ? (b.mean - a.mean) / se : NaN };
  });
}

/** A per-run count as a line: `n` events over `runs` runs, its standard error as a Poisson count's. */
function lineOfCount(n: number, runs: number): Line {
  return { mean: n / Math.max(1, runs), se: Math.sqrt(n) / Math.max(1, runs), n: runs, median: NaN };
}

/** Each card's offers and takes over the runs' card rewards. */
export function takeRates(runs: readonly PlayerRun[]): Map<string, { offered: number; taken: number }> {
  const m = new Map<string, { offered: number; taken: number }>();
  for (const r of runs)
    for (const p of r.picks)
      p.options.forEach(([card, , partner], i) => {
        for (const c of partner === undefined ? [card] : [card, partner]) {
          const s = m.get(c) ?? { offered: 0, taken: 0 };
          s.offered++;
          if (p.pick === i) s.taken++;
          m.set(c, s);
        }
      });
  return m;
}

export function formatMatch(lines: readonly MatchLine[], candLabel: string): string {
  const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : "-");
  const out = [`| line | players (mean +- SE, n) | ${candLabel}, players' seeds | z | dev |`, "|---|---|---|---|---|"];
  for (const l of lines) out.push(`| ${l.name} | ${f(l.players.mean)} +- ${f(l.players.se)} (${l.players.n}) | ${f(l.cand.mean)} +- ${f(l.cand.se)} (${l.cand.n}) | ${f(l.z, 1)} | ${l.dev === null ? "" : `${f(l.dev.mean)} (${l.dev.n})`} |`);
  return out.join("\n");
}
