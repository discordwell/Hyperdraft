// Does a deck's score go with wins? Reads whole runs of several ways of drafting on the same seeds and the scores of the
// decks they held as acts 2 and 3 began (deck-score.ts), and says, pair of ways by pair of ways, whether the score puts
// first the one that won more; and within one way, whether the runs scored higher won more often. Intervals are 95%.

import type { FightRead } from "./deck-score.ts";
import { mix, unit } from "./model.ts";

export type RunEnd = { readonly way: string; readonly seed: number; readonly result: string; readonly act: number };
export type ScoreRow = { readonly way: string; readonly seed: number; readonly act: number; readonly hp: number; readonly maxHp: number; readonly through: number; readonly throughFull: number; readonly asks: number | null; readonly fights: readonly FightRead[] };

const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;

/** The mean health a role's trials cost, as a share of the full health; null where the act's set held none. */
export function lostIn(s: Pick<ScoreRow, "maxHp" | "fights">, role: FightRead["role"]): number | null {
  // Case by case first, so a case played on more samples weighs no more than another.
  const cases = s.fights.filter((f) => f.role === role).map((f) => mean(f.lost) / s.maxHp);
  return cases.length === 0 ? null : mean(cases);
}

/** Each reading of a deck, turned so that higher is better. `ready` looks past the act: the last act's boss and the next act's first hard fight. */
export const MEASURES: Readonly<Record<string, (s: ScoreRow) => number | null>> = {
  through: (s) => s.through,
  "through, full": (s) => s.throughFull,
  asks: (s) => (s.asks === null ? null : -s.asks / s.maxHp),
  plain: (s) => neg(lostIn(s, "plain")),
  hard: (s) => neg(lostIn(s, "hard")),
  boss: (s) => neg(lostIn(s, "boss")),
  ready: (s) => neg(lostIn(s, "ready")),
};
const neg = (x: number | null): number | null => (x === null ? null : -x);

/** A mean with its interval over `n` values. */
export type Est = { readonly mean: number; readonly lo: number; readonly hi: number; readonly n: number };

/** The mean of `xs` with a normal 95% interval; null with fewer than two. */
export function est(xs: readonly number[]): Est | null {
  const n = xs.length;
  if (n < 2) return null;
  const m = mean(xs);
  const h = (1.96 * Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1))) / Math.sqrt(n);
  return { mean: m, lo: m - h, hi: m + h, n };
}

/** 1: `e` is clear above 0; -1: clear below; 0: not clear. */
export const clear = (e: Est | null): -1 | 0 | 1 => (e === null ? 0 : e.lo > 0 ? 1 : e.hi < 0 ? -1 : 0);

/**
 * How likely a split at least as uneven as `a` against `b` is between two equals: the exact two-sided paired test, over
 * the seeds that one of two ways won and the other did not. With few such seeds the normal interval of the difference is
 * too narrow: 15 against 6 of 60 is clear of 0 by it, and 0.078 by this.
 */
export function pairedP(a: number, b: number): number {
  const n = a + b;
  let log = -n * Math.LN2;
  let tail = Math.exp(log);
  for (let k = 1; k <= Math.min(a, b); k++) {
    log += Math.log((n - k + 1) / k);
    tail += Math.exp(log);
  }
  return Math.min(1, 2 * tail);
}

export type Pair = {
  readonly a: string;
  readonly b: string;
  /** Wins of a less wins of b, run by run on the seeds both played: 0.1 is 10 runs of 100. */
  readonly wins: Est | null;
  /** The seeds a won and b did not, and the other way round. */
  readonly alone: { readonly a: number; readonly b: number };
  /** By act and measure: the score of a less that of b on the seeds where both came to the act. */
  readonly scores: ReadonlyMap<string, Est | null>;
};

export const scoreKey = (act: number, measure: string): string => `${act} ${measure}`;

const by = <T>(xs: readonly T[], key: (x: T) => string): Map<string, T[]> => {
  const m = new Map<string, T[]>();
  for (const x of xs) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return m;
};
const waysOf = (runs: readonly RunEnd[]): string[] => [...new Set(runs.map((r) => r.way))];
const actsOf = (scores: readonly ScoreRow[]): number[] => [...new Set(scores.map((s) => s.act))].sort((a, b) => a - b);

/** Every pair of ways, the one with more wins first. */
export function pairsOf(runs: readonly RunEnd[], scores: readonly ScoreRow[]): Pair[] {
  const won = new Map(runs.map((r) => [`${r.way}|${r.seed}`, r.result === "won" ? 1 : 0]));
  const at = new Map(scores.map((s) => [`${s.way}|${s.seed}|${s.act}`, s]));
  const ways = waysOf(runs);
  const seeds = [...new Set(runs.map((r) => r.seed))];
  const out: Pair[] = [];
  for (let i = 0; i < ways.length; i++)
    for (let j = i + 1; j < ways.length; j++) {
      const wins = (a: string, b: string): Est | null => est(seeds.flatMap((s) => (won.has(`${a}|${s}`) && won.has(`${b}|${s}`) ? [won.get(`${a}|${s}`)! - won.get(`${b}|${s}`)!] : [])));
      const alone = (a: string, b: string): number => seeds.filter((s) => won.get(`${a}|${s}`) === 1 && won.get(`${b}|${s}`) === 0).length;
      const first = wins(ways[i]!, ways[j]!);
      const [a, b] = (first?.mean ?? 0) >= 0 ? [ways[i]!, ways[j]!] : [ways[j]!, ways[i]!];
      const diffs = new Map<string, Est | null>();
      for (const act of actsOf(scores))
        for (const [m, f] of Object.entries(MEASURES)) {
          const xs = seeds.flatMap((s) => {
            const [p, q] = [at.get(`${a}|${s}|${act}`), at.get(`${b}|${s}|${act}`)];
            const [x, y] = [p === undefined ? null : f(p), q === undefined ? null : f(q)];
            return x === null || y === null ? [] : [x - y];
          });
          diffs.set(scoreKey(act, m), est(xs));
        }
      out.push({ a, b, wins: wins(a, b), alone: { a: alone(a, b), b: alone(b, a) }, scores: diffs });
    }
  return out;
}

/** Whether a pair's wins are clear of each other, and which way: as `clear`. */
export type WinsClear = (p: Pair) => -1 | 0 | 1;
export const EXACT: WinsClear = ({ alone: { a, b } }) => (pairedP(a, b) >= 0.05 ? 0 : a > b ? 1 : -1);
export const NORMAL: WinsClear = (p) => clear(p.wins);

/** What a measure did over the pairs whose wins are clear of each other. `level`: it gave both ways one number (both never get through, say); `unread`: it has no number for them. */
export type Verdict = { readonly clearPairs: number; readonly same: number; readonly sameClear: number; readonly level: number; readonly against: number; readonly againstClear: number; readonly unread: number };

export function verdictOf(pairs: readonly Pair[], act: number, measure: string, winsClear: WinsClear = EXACT): Verdict {
  const v = { clearPairs: 0, same: 0, sameClear: 0, level: 0, against: 0, againstClear: 0, unread: 0 };
  for (const p of pairs) {
    const w = winsClear(p);
    if (w === 0) continue;
    v.clearPairs++;
    const d = p.scores.get(scoreKey(act, measure)) ?? null;
    if (d === null) v.unread++;
    else if (d.mean === 0) v.level++;
    else if (Math.sign(d.mean) === w) {
      v.same++;
      if (clear(d) === w) v.sameClear++;
    } else {
      v.against++;
      if (clear(d) === -w) v.againstClear++;
    }
  }
  return v;
}

/** How a run went on from an act's start: won or lost whole, or whether it got through that act. Null: cut off with no end. */
export type Goal = (r: RunEnd, act: number) => boolean | null;
const ended = (r: RunEnd): boolean => r.result === "won" || r.result === "lost";
export const WON: Goal = (r) => (ended(r) ? r.result === "won" : null);
export const THROUGH: Goal = (r, act) => (r.result === "won" || r.act > act ? true : ended(r) ? false : null);

/**
 * How often, of two runs of one way of which one reached the goal, that one was scored higher (a tie is half): 0.5 says
 * the score knows nothing. Pairs are taken within a way only and pooled over the ways; the interval resamples each way's
 * runs.
 */
export function withinWays(runs: readonly RunEnd[], scores: readonly ScoreRow[], act: number, f: (s: ScoreRow) => number | null, goal: Goal = WON, tries = 1000): { readonly auc: number; readonly lo: number; readonly hi: number; readonly won: number; readonly lost: number } | null {
  const result = new Map(runs.map((r) => [`${r.way}|${r.seed}`, goal(r, act)]));
  const groups = [...by(scores.filter((s) => s.act === act), (s) => s.way).values()].map((g) =>
    g.flatMap((s) => {
      const x = f(s);
      const won = result.get(`${s.way}|${s.seed}`) ?? null;
      return x === null || won === null ? [] : [{ x, won }];
    }),
  );
  const auc = (gs: typeof groups): number | null => {
    let right = 0;
    let all = 0;
    for (const g of gs) {
      const lost = g.filter((r) => !r.won);
      for (const w of g) if (w.won) for (const l of lost) { all++; right += w.x > l.x ? 1 : w.x === l.x ? 0.5 : 0; }
    }
    return all === 0 ? null : right / all;
  };
  const whole = auc(groups);
  if (whole === null) return null;
  const again = Array.from({ length: tries }, (_, t) => auc(groups.map((g, i) => g.map((_, j) => g[Math.floor(unit(mix(t, i, j)) * g.length)]!))))
    .filter((x): x is number => x !== null)
    .sort((a, b) => a - b);
  const q = (p: number): number => again[Math.min(again.length - 1, Math.floor(p * again.length))]!;
  const read = groups.flat();
  return { auc: whole, lo: q(0.025), hi: q(0.975), won: read.filter((r) => r.won).length, lost: read.filter((r) => !r.won).length };
}

const n2 = (x: number): string => (Math.abs(x) < 0.005 ? "0.00" : x.toFixed(2));
const say = (e: Est | null, star = clear(e)): string => (e === null ? "-" : `${e.mean > 0 ? "+" : ""}${n2(e.mean)} [${n2(e.lo)}, ${n2(e.hi)}] ${e.n}${star === 0 ? "" : " *"}`);

/** The whole reading, as text. */
export function report(runs: readonly RunEnd[], scores: readonly ScoreRow[]): string {
  const out: string[] = [];
  const ways = waysOf(runs).map((way) => {
    const rs = runs.filter((r) => r.way === way);
    const won = rs.filter((r) => r.result === "won").length;
    return { way, n: rs.length, won, act2: rs.filter((r) => r.act >= 2 || r.result === "won").length, act3: rs.filter((r) => r.act >= 3 || r.result === "won").length };
  });
  ways.sort((a, b) => b.won / b.n - a.won / a.n);
  out.push("way: won of runs (share); came to act 2, act 3");
  for (const w of ways) out.push(`  ${w.way}: ${w.won} of ${w.n} (${((100 * w.won) / w.n).toFixed(0)}%); ${w.act2}, ${w.act3}`);
  const measures = Object.entries(MEASURES);
  for (const act of actsOf(scores)) {
    out.push("", `act ${act}, the mean of each way's scores (higher is better; lost health and asks are shares of full health, below 0)`);
    const end = new Map(runs.map((r) => [`${r.way}|${r.seed}`, THROUGH(r, act)]));
    for (const { way } of ways) {
      const mine = scores.filter((s) => s.way === way && s.act === act);
      out.push(`  ${way}: the chain says ${say(est(mine.map((s) => s.through)))} get through, and of these runs ${say(est(mine.flatMap((s) => { const e = end.get(`${way}|${s.seed}`) ?? null; return e === null ? [] : [e ? 1 : 0]; })))} did`);
    }
    for (const { way } of ways) out.push(`  ${way}: ${measures.map(([m, f]) => `${m} ${say(est(scores.filter((s) => s.way === way && s.act === act).flatMap((s) => f(s) ?? [])))}`).join("; ")}`);
  }
  const pairs = pairsOf(runs, scores);
  out.push("", "pairs, the one with more wins first: difference in wins, then in each score on the seeds where both came to the act (* clear of 0; wins: by the exact paired test, p below 0.05)");
  for (const p of pairs) {
    out.push(`  ${p.a} over ${p.b}: wins ${say(p.wins, EXACT(p))}; ${p.alone.a} seeds against ${p.alone.b}, p = ${pairedP(p.alone.a, p.alone.b).toFixed(3)}`);
    for (const act of actsOf(scores)) out.push(`    act ${act}: ${measures.map(([m]) => `${m} ${say(p.scores.get(scoreKey(act, m)) ?? null)}`).join("; ")}`);
  }
  out.push("", "over the pairs whose wins are clear of each other by the exact test: ordered as the wins are (of them clear of 0), against them (clear of 0), level; then the same over those clear by the normal interval");
  for (const act of actsOf(scores))
    for (const [m] of measures) {
      const [exact, normal] = [EXACT, NORMAL].map((c) => {
        const v = verdictOf(pairs, act, m, c);
        return `${v.same} of ${v.clearPairs} (${v.sameClear}), ${v.against} (${v.againstClear}), ${v.level}${v.unread === 0 ? "" : `, ${v.unread} not read`}`;
      });
      out.push(`  act ${act}, ${m}: ${exact}; normal ${normal}`);
    }
  out.push("", "within one way: of two runs, one that won (that got through the act) and one that did not, how often the first scored higher (0.5 knows nothing)");
  const plain: readonly (readonly [string, (s: ScoreRow) => number | null])[] = [...measures, ["health held, no trial at all", (s) => s.hp / s.maxHp]];
  for (const act of actsOf(scores))
    for (const [m, f] of plain) {
      const [w, t] = [withinWays(runs, scores, act, f), withinWays(runs, scores, act, f, THROUGH)].map((w) => (w === null ? "-" : `${n2(w.auc)} [${n2(w.lo)}, ${n2(w.hi)}] ${w.won} against ${w.lost}`));
      out.push(`  act ${act}, ${m}: ${w} (${t})`);
    }
  return out.join("\n");
}

/**
 * The two pilots side by side: on the states both scored, the chance to get through by the trials of each, and how many
 * of these runs did. Where the two agree, what the chain gets wrong is not the pilot's doing.
 */
export function pilotsReport(runs: readonly RunEnd[], cheap: readonly ScoreRow[], own: readonly ScoreRow[]): string {
  const key = (s: ScoreRow): string => `${s.way}|${s.seed}|${s.act}`;
  const quick = new Map(cheap.map((s) => [key(s), s.through]));
  const end = new Map(runs.map((r) => [`${r.way}|${r.seed}`, r]));
  const out = ["the two pilots on the states both scored: the chain's chance to get through by the quick pilot's trials, by the player's own search, the second less the first; and of these runs so many did"];
  for (const [where, all] of by([...own].sort((a, b) => (a.way < b.way ? -1 : a.way > b.way ? 1 : a.act - b.act)), (s) => `${s.way}, act ${s.act}`)) {
    const both = all.filter((s) => quick.has(key(s)));
    const did = both.flatMap((s) => { const r = end.get(`${s.way}|${s.seed}`); const t = r === undefined ? null : THROUGH(r, s.act); return t === null ? [] : [t ? 1 : 0]; });
    const alone = all.length - both.length;
    out.push(`  ${where}: ${say(est(both.map((s) => quick.get(key(s))!)))}; ${say(est(both.map((s) => s.through)))}; ${say(est(both.map((s) => s.through - quick.get(key(s))!)))}; ${say(est(did))}${alone === 0 ? "" : `; ${alone} more scored by the own search alone`}`);
  }
  return out.join("\n");
}
