// The build's value (tune-fights, 2026-12-06): what the STAND-IN bench (bench.ts) would score a build, read off the
// build without playing it, so a refit's labels can see what a decision leaves for later acts at no cost a rollout.
//
// Why: labels that value Act 1 alone draft defence and never take an elite (tune-fit, 2026-12-05: the refit's builds
// scored 6.6 a bench fight worse; an elite's relic pays in later acts, which Act 1's labels never see), and the bench
// played inside every rollout costs about 14 worker-seconds a build, 40 times a label. The model is fitted to builds the
// expert's T2 played on the bench, so it is the T2 bench's judgement, not a guess:
//
//   value(build) = intercept + w . (the sum of the run policy's card features over the deck, and the upgrades)
//                  + the sum over its relics of each relic's measured gain
//
// A relic's gain is the paired bench gain of adding it to builds the expert leaves Act 1 with (measured, not fitted
// here); a relic with no measurement counts 0.

import type { Game, Sym } from "@yard/core";
import { faceSymbols } from "@yard/core";
import type { BenchBuild } from "./bench.ts";
import { benchMean } from "./bench.ts";
import type { Features, PlayRates } from "./policy.ts";
import { cardFeatures, weightOf } from "./policy.ts";

export type BuildModel = {
  readonly version: 1;
  readonly about: string;
  readonly intercept: number;
  /** Weights on the deck's summed card features (cardFeatures) and `upgraded`, the number of upgraded cards. */
  readonly weights: Readonly<Record<string, number>>;
  /** Each relic's measured gain a bench fight. */
  readonly relics: Readonly<Record<string, number>>;
  /** The play rates the card features were read with (the run policy's table's at the fit). */
  readonly rates: PlayRates;
};

const SYMS: readonly Sym[] = ["boot", "lens", "lips", "key", "book"];

/** The deck's symbol shares, as deckShares reads an observation's deck. */
function sharesOf(game: Game, build: BenchBuild): Record<Sym, number> {
  const n: Record<Sym, number> = { boot: 0, lens: 0, lips: 0, key: 0, book: 0 };
  let all = 0;
  for (const [card, upgraded] of build.deck) {
    const def = game.content.cards[card as keyof typeof game.content.cards];
    if (def === undefined) continue;
    for (const s of faceSymbols(def, upgraded ? 1 : 0)) if (s !== "wild") {
      n[s]++;
      all++;
    }
  }
  for (const s of SYMS) n[s] = all === 0 ? 0 : n[s] / all;
  return n;
}

/** The deck's features: the sum of its cards' run-policy features, and its upgraded cards. */
export function buildFeatures(game: Game, build: BenchBuild, rates: PlayRates): Features {
  const shares = sharesOf(game, build);
  const x: Features = { upgraded: 0 };
  for (const [card, upgraded] of build.deck) {
    for (const [k, v] of Object.entries(cardFeatures(game, card, upgraded, rates, shares))) x[k] = (x[k] ?? 0) + v;
    if (upgraded) x["upgraded"]! += 1;
  }
  return x;
}

/** The model's reading of a build (a bench fight's mean value, as benchMean scores one); a dead run's is every fight lost (benchMean's). */
export function buildValue(game: Game, model: BuildModel, build: BenchBuild | null): number {
  if (build === null) return benchMean(null);
  const x = buildFeatures(game, build, model.rates);
  let v = model.intercept;
  for (const k in x) v += weightOf(model.weights, k) * x[k]!;
  for (const r of build.relics) v += model.relics[r] ?? 0;
  return v;
}

/** Solves A w = b by Gaussian elimination with partial pivoting (A symmetric positive definite). */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[piv]![c]!)) piv = r;
    [M[c], M[piv]] = [M[piv]!, M[c]!];
    const d = M[c]![c]!;
    if (Math.abs(d) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r]![c]! / d;
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r]![k]! -= f * M[c]![k]!;
    }
  }
  return M.map((row, i) => (Math.abs(row[i]!) < 1e-12 ? 0 : row[n]! / row[i]!));
}

export type BuildRow = { readonly build: BenchBuild; readonly value: number };

/**
 * Ridge regression of each build's bench value, less its relics' measured gains, on its deck's features: features
 * standardized, `lambda` times the squared standardized weight added, the intercept unshrunk.
 */
export function fitBuildModel(game: Game, rows: readonly BuildRow[], rates: PlayRates, relics: Readonly<Record<string, number>>, lambda: number, about: string): BuildModel {
  const xs = rows.map((r) => buildFeatures(game, r.build, rates));
  const ys = rows.map((r) => r.value - r.build.relics.reduce((a, rel) => a + (relics[rel] ?? 0), 0));
  const names = [...new Set(xs.flatMap((x) => Object.keys(x)))].filter((k) => xs.some((x) => (x[k] ?? 0) !== xs[0]![k]));
  const mean = names.map((k) => xs.reduce((a, x) => a + (x[k] ?? 0), 0) / xs.length);
  const sd = names.map((k, j) => Math.sqrt(xs.reduce((a, x) => a + ((x[k] ?? 0) - mean[j]!) ** 2, 0) / xs.length) || 1);
  const ym = ys.reduce((a, y) => a + y, 0) / ys.length;
  const z = xs.map((x) => names.map((k, j) => ((x[k] ?? 0) - mean[j]!) / sd[j]!));
  const n = names.length;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? lambda : 0)));
  const b = new Array<number>(n).fill(0);
  z.forEach((zi, r) => {
    const y = ys[r]! - ym;
    for (let i = 0; i < n; i++) {
      b[i]! += zi[i]! * y;
      for (let j = 0; j < n; j++) A[i]![j]! += zi[i]! * zi[j]!;
    }
  });
  const w = solve(A, b);
  const weights: Record<string, number> = {};
  let intercept = ym;
  names.forEach((k, j) => {
    weights[k] = w[j]! / sd[j]!;
    intercept -= (w[j]! * mean[j]!) / sd[j]!;
  });
  return { version: 1, about, intercept, weights, relics: { ...relics }, rates };
}
