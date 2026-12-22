// Readiness: what a deck, as it stands at the start of an act, loses in trial fights against what comes after the act: the
// last act's boss and the next act's first hard fight (trials.ts, role "ready"). One number: the mean share of the full
// health lost, a lost fight counted as all of it. Lower is better. And the rule by which it was tested as a measure that
// cards could be chosen by (player-agents unit U0-5's second test): whether it puts two ways of drafting in the order
// their wins do, and two runs of one way too.

import type { Game, GameState } from "@yard/core";
import type { DeckScoreJob, FightRead } from "./deck-score.ts";
import { seededSet, unpackState } from "./deck-score.ts";
import { mix, unit } from "./model.ts";
import { applyOverrides } from "./overrides.ts";
import type { Est } from "./score-read.ts";
import { clear, est } from "./score-read.ts";
import { botOptions, loadGame } from "./task.ts";
import type { Pilot } from "./trials.ts";
import { runTrials, t2Pilot, trialsOf } from "./trials.ts";

export type Readiness = { readonly act: number; readonly hp: number; readonly maxHp: number; readonly samples: number; readonly fights: readonly FightRead[] };

/** The readiness trials of the deck `state` holds, on the shuffles of `seed`: the same fights `scoreDeck` plays for its own. */
export function readinessOf(game: Game, state: GameState, pilot: Pilot, samples: number, seed: number): Readiness {
  const set = seededSet(game, state, seed);
  const ready = set.trials.filter((t) => t.role === "ready");
  const trials = trialsOf(game, set, pilot, { cache: null });
  const ends = Array.from({ length: samples }, (_, k) => runTrials(trials, state, null, k, ready));
  return {
    act: state.run.act,
    hp: state.run.hp,
    maxHp: state.run.maxHp,
    samples,
    fights: ready.map((t, i) => {
      const rs = ends.map((e) => e[i]!);
      return {
        role: "ready",
        case: t.caseId,
        lost: rs.map((r) => Math.round(r.hpLost)),
        foes: rs.map((r) => (r.end === "won" ? 0 : r.end === "cut" ? null : Math.round(r.foesLeft * 1000) / 1000)),
        turns: rs.map((r) => r.turns),
      };
    }),
  };
}

/** The job: one kept state (deck-score.ts `playStarts`), and nothing of how its run went on. */
export async function readinessJob(job: DeckScoreJob): Promise<Readiness & { readonly seconds: number }> {
  const from = performance.now();
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const o = botOptions(job.spec);
  const r = readinessOf(game, unpackState(job.state), job.pilot === "own" ? t2Pilot(game, o, {}) : t2Pilot(game, o), job.samples, job.seed);
  return { ...r, seconds: Math.round((performance.now() - from) / 100) / 10 };
}

const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;

/** The score: the mean share of full health lost, each case weighing the same; null where the act has no readiness trials (the last). */
export function lossOf(r: Pick<Readiness, "maxHp" | "fights">): number | null {
  const ready = r.fights.filter((f) => f.role === "ready");
  return ready.length === 0 ? null : mean(ready.map((f) => mean(f.lost) / r.maxHp));
}

// ---------------------------------------------------------------------------
// The test

export type Ended = { readonly way: string; readonly seed: number; readonly won: boolean };
export type Stood = { readonly way: string; readonly seed: number; readonly act: number; readonly loss: number };
/** One game's runs, and the score of every act's start that is read. */
export type Tested = { readonly game: string; readonly runs: readonly Ended[]; readonly starts: readonly Stood[] };

/** The chance that a fair coin splits `a + b` throws at least as unevenly as `a` to `b`. */
export function coin(a: number, b: number): number {
  const n = a + b;
  let term = 0.5 ** n;
  let tail = 0;
  for (let i = 0; i <= Math.min(a, b); i++) {
    tail += term;
    term = (term * (n - i)) / (i + 1);
  }
  return Math.min(1, 2 * tail);
}

/** Two ways at one act's start, the one that won more first. */
export type PairRead = {
  readonly game: string;
  readonly act: number;
  readonly a: string;
  readonly b: string;
  /** Seeds both played; those only `a` won; those only `b` won. */
  readonly seeds: number;
  readonly onlyA: number;
  readonly onlyB: number;
  readonly p: number;
  /** Health `b` lost less what `a` lost, on the seeds where both came to the act: above 0 is the order of the wins. */
  readonly score: Est | null;
};

export function pairReads(t: Tested): PairRead[] {
  const won = new Map(t.runs.map((r) => [`${r.way}|${r.seed}`, r.won]));
  const at = new Map(t.starts.map((s) => [`${s.way}|${s.seed}|${s.act}`, s.loss]));
  const ways = [...new Set(t.runs.map((r) => r.way))].sort();
  const seeds = [...new Set(t.runs.map((r) => r.seed))];
  const acts = [...new Set(t.starts.map((s) => s.act))].sort((x, y) => x - y);
  return acts.flatMap((act) =>
    ways.flatMap((x, i) =>
      ways.slice(i + 1).map((y): PairRead => {
        const both = seeds.filter((s) => won.has(`${x}|${s}`) && won.has(`${y}|${s}`));
        const only = (p: string, q: string): number => both.filter((s) => won.get(`${p}|${s}`)! && !won.get(`${q}|${s}`)!).length;
        const [a, b] = only(x, y) >= only(y, x) ? [x, y] : [y, x];
        const diffs = both.flatMap((s) => {
          const [p, q] = [at.get(`${a}|${s}|${act}`), at.get(`${b}|${s}|${act}`)];
          return p === undefined || q === undefined ? [] : [q - p];
        });
        return { game: t.game, act, a, b, seeds: both.length, onlyA: only(a, b), onlyB: only(b, a), p: coin(only(a, b), only(b, a)), score: est(diffs) };
      }),
    ),
  );
}

/** Of two runs of one way that stood at one act of one game, one won and one not, how often the winner had lost less (a tie is half). */
export type Within = { readonly share: number; readonly lo: number; readonly hi: number; readonly pairs: number; readonly won: number; readonly lost: number };

/** Every game's pairs in one pool; the interval draws the seeds of each game again, a seed's starts together. */
export function within(ts: readonly Tested[], way: string, tries = 2000): Within | null {
  const games = ts.map((t) => {
    const won = new Map(t.runs.filter((r) => r.way === way).map((r) => [r.seed, r.won]));
    const seeds = [...won.keys()];
    return { seeds, stood: seeds.map((s) => t.starts.filter((x) => x.way === way && x.seed === s).map((x) => ({ act: x.act, loss: x.loss, won: won.get(s)! }))) };
  });
  const count = (drawn: readonly (readonly { readonly act: number; readonly loss: number; readonly won: boolean }[])[][]): { right: number; pairs: number; won: number; lost: number } => {
    const c = { right: 0, pairs: 0, won: 0, lost: 0 };
    for (const stood of drawn) {
      const all = stood.flat();
      for (const act of new Set(all.map((x) => x.act))) {
        const here = all.filter((x) => x.act === act);
        const [w, l] = [here.filter((x) => x.won), here.filter((x) => !x.won)];
        c.won += w.length;
        c.lost += l.length;
        for (const x of w) for (const y of l) { c.pairs++; c.right += x.loss < y.loss ? 1 : x.loss === y.loss ? 0.5 : 0; }
      }
    }
    return c;
  };
  const whole = count(games.map((g) => g.stood));
  if (whole.pairs === 0) return null;
  const again = Array.from({ length: tries }, (_, t) => count(games.map((g, i) => g.stood.map((_, j) => g.stood[Math.floor(unit(mix(t, i, j)) * g.stood.length)]!))))
    .flatMap((c) => (c.pairs === 0 ? [] : [c.right / c.pairs]))
    .sort((x, y) => x - y);
  const q = (p: number): number => again[Math.min(again.length - 1, Math.floor(p * again.length))]!;
  return { share: whole.right / whole.pairs, lo: q(0.025), hi: q(0.975), pairs: whole.pairs, won: whole.won, lost: whole.lost };
}

const CLEAR = 0.05;

/** The rule, written before the runs were played. `pairs`: every reading; the verdict looks at the clear ones. */
export type Ruling = {
  readonly pairs: readonly PairRead[];
  readonly clear: number;
  /** Different pairs of ways among them: a game read at two starts has each pair twice, with the same wins. */
  readonly different: number;
  readonly ordered: number;
  readonly reversed: number;
  /** Reversed with the score's own interval clear of 0. */
  readonly reversedClear: number;
  readonly within: Within | null;
  readonly yes: boolean;
  readonly fails: readonly string[];
};

export function rule(ts: readonly Tested[], drafter: string): Ruling {
  const pairs = ts.flatMap(pairReads);
  const sure = pairs.filter((p) => p.p < CLEAR);
  const ordered = sure.filter((p) => (p.score?.mean ?? 0) > 0).length;
  const reversed = sure.filter((p) => (p.score?.mean ?? 0) < 0).length;
  const reversedClear = sure.filter((p) => clear(p.score) === -1).length;
  const different = new Set(sure.map((p) => `${p.game}|${p.a}|${p.b}`)).size;
  const w = within(ts, drafter);
  const fails = [
    ...(sure.length < 8 ? [`${sure.length} clear readings, and it needs 8`] : []),
    ...(ordered < 0.9 * sure.length ? [`it orders ${ordered} of ${sure.length} clear readings, fewer than nine in ten`] : []),
    ...(reversedClear > 0 ? [`it reverses ${reversedClear} with an interval clear of 0`] : []),
    ...(w === null ? [`${drafter} has no two runs to compare`] : w.share < 0.6 ? [`within ${drafter} it is right in ${(100 * w.share).toFixed(0)} of 100 pairs, fewer than 60`] : w.lo <= 0.5 ? [`within ${drafter} its interval reaches ${(100 * w.lo).toFixed(0)}, not above 50`] : []),
  ];
  return { pairs, clear: sure.length, different, ordered, reversed, reversedClear, within: w, yes: fails.length === 0, fails };
}

const n2 = (x: number): string => (Math.abs(x) < 0.005 ? "0.00" : x.toFixed(2));
const sayWithin = (w: Within | null): string => (w === null ? "none to compare" : `${(100 * w.share).toFixed(0)} of 100 [${(100 * w.lo).toFixed(0)}, ${(100 * w.hi).toFixed(0)}], ${w.pairs} pairs (${w.won} starts of won runs, ${w.lost} of lost)`);

export function sayRuling(ts: readonly Tested[], drafter: string): string {
  const r = rule(ts, drafter);
  const out: string[] = [];
  for (const t of ts) {
    out.push(`${t.game}: won of runs; at each start the mean health lost in the readiness trials, as a share of full health`);
    for (const way of [...new Set(t.runs.map((x) => x.way))].sort()) {
      const mine = t.runs.filter((x) => x.way === way);
      const acts = [...new Set(t.starts.map((s) => s.act))].sort((x, y) => x - y);
      out.push(`  ${way}: ${mine.filter((x) => x.won).length} of ${mine.length}; ${acts.map((act) => { const xs = t.starts.filter((s) => s.way === way && s.act === act).map((s) => s.loss); return `act ${act}: ${xs.length === 0 ? "none came" : `${n2(mean(xs))} (${xs.length})`}`; }).join(", ")}`);
    }
  }
  out.push("", "pairs, the way that won more first: seeds only it won against seeds only the other won, p by a fair coin; the health it lost less, where both came to the act");
  for (const p of r.pairs) {
    const verdict = p.p >= CLEAR ? "not clear" : p.score === null ? "CLEAR, no score" : `CLEAR, ${p.score.mean > 0 ? "ordered" : p.score.mean < 0 ? "REVERSED" : "level"}${clear(p.score) === 0 ? "" : " *"}`;
    out.push(`  ${p.game} act ${p.act}, ${p.a} over ${p.b}: ${p.onlyA} to ${p.onlyB} of ${p.seeds}, p ${p.p < 0.001 ? "< 0.001" : p.p.toFixed(3)}; ${p.score === null ? "-" : `${n2(p.score.mean)} [${n2(p.score.lo)}, ${n2(p.score.hi)}] on ${p.score.n}`}; ${verdict}`);
  }
  out.push("", `clear readings: ${r.clear}, of ${r.different} different pairs. Ordered as the wins are ${r.ordered}, reversed ${r.reversed} (${r.reversedClear} with an interval clear of 0)`);
  out.push(`within ${drafter}: of a won and a lost run at one act, the won one had lost less in ${sayWithin(r.within)}`);
  for (const t of ts) for (const act of [...new Set(t.starts.map((s) => s.act))].sort((x, y) => x - y)) out.push(`  ${t.game} act ${act}: ${sayWithin(within([{ ...t, starts: t.starts.filter((s) => s.act === act) }], drafter))}`);
  out.push("", r.yes ? "YES by the rule" : `NO by the rule: ${r.fails.join("; ")}`);
  return out.join("\n");
}
