// What a position is worth to a player: a sum over what stands. Nobody writes a game's sum: a player that has never met
// the game reads health and the foes' health alone, and one that has fought a while has found out, from how its own fights
// ended, what each number that stands is worth (`learn`).

import type { Over } from "./bout.ts";
import type { Stands } from "./stands.ts";
import { FOES, Place } from "./stands.ts";

/** In points of health. A number counts by itself, and by itself times the share of the foes' health still to go: Might is worth nothing in the last turn. */
export type Sum = { readonly base: number; readonly by: ReadonlyMap<string, readonly [number, number]> };
/** How a player weighs what stands; `acts`: in an act it has got to know, where that differs. */
export type Worth = Sum & { readonly acts?: ReadonlyMap<number, Sum> };

/** Health, and the foes' health at half its price: all a newcomer sees. */
export const NEWCOMER: Worth = { base: 0, by: new Map([["health", [1, 0]], ["foes", [-0.5, 0]], ["standing", [-3, 0]]]) };

/** What losing costs, over the health that went: the run is over. */
export const LOSS = 40;

/** The share of the foes' health still to go, of what they came with. */
const leftOf = (foes: number, foesAtFirst: number): number => Math.min(1, foes / foesAtFirst);

/** A sum ready for use: what is asked thousands of times a fight, by the numbers of places and not by their names. */
export class Eye {
  private readonly w: Sum;
  private flat = new Float64Array(0);
  private rising = new Float64Array(0);
  constructor(w: Sum) {
    this.w = w;
  }

  worth(s: Stands, foesAtFirst: number): number {
    if (this.flat.length < Place.all.length) this.look();
    const left = leftOf(s.get(FOES), foesAtFirst);
    let sum = this.w.base;
    const { flat, rising } = this;
    for (let i = 0; i < s.n; i++) {
      const at = s.on[i]!;
      sum += s.at(at) * (flat[at]! + rising[at]! * left);
    }
    return sum;
  }

  /** Places have come that it had not seen. */
  private look(): void {
    const by = Place.all.map((p) => this.w.by.get(p.name) ?? ([0, 0] as const));
    this.flat = Float64Array.from(by, ([f]) => f);
    this.rising = Float64Array.from(by, ([, r]) => r);
  }
}

/** What a fight that is over is worth: the health left, or the loss, less bad the less the foes had left. */
export const ended = (over: Exclude<Over, null>, health: number, foesLeft: number, foesAtFirst: number): number => (over === "won" ? health + 4 : -LOSS - 20 * Math.min(1, foesLeft / foesAtFirst));

/** A fight played: what stood as each of its turns ended, and what it came to. */
export type Lesson = { readonly act: number; readonly foesAtFirst: number; readonly stood: readonly ReadonlyMap<string, number>[]; readonly came: number };

/** How firmly a player clings to what it believed, as shares of what it has seen. */
export const HOLDS = [0.05, 0.4] as const;
/** The most numbers it weighs, those that stand most often: the working out grows with their square. */
const MOST = 150;
/** How far back what a turn brought is carried to the turns before it: 1 would go by the end of the fight alone, 0 by the next turn alone. */
const BACK = 0.7;

/**
 * What each number that stands is worth, found from fights: the worth as a turn ends should be the worth as the next one
 * ends, and at the last what the fight came to (least-squares temporal differences). A turn is judged mostly by the turn
 * after it, so the luck of the rest of the fight blurs little. What was believed before is held to, more or less firmly:
 * one answer for each of `holds`. Which is best shows in play and not in the sums: a sum that tells how a fight goes on
 * very well can still be played by badly.
 */
export function learn(lessons: readonly Lesson[], before: Sum, holds: readonly number[] = HOLDS): Sum[] {
  const names = new Map<string, number>();
  let n = 0;
  for (const { stood } of lessons) for (const s of stood) {
    n++;
    for (const [k] of s) names.set(k, (names.get(k) ?? 0) + 1);
  }
  const keep = [...names].filter(([, m]) => m >= Math.max(30, n * 0.02)).sort(([, a], [, b]) => b - a).slice(0, MOST).map(([k]) => k);
  const rest = [...before.by].filter(([k]) => !keep.includes(k));
  const d = 1 + 2 * keep.length;
  const size = new Float64Array(d);
  const rows = lessons.map(({ stood, foesAtFirst }) => stood.map((s) => {
    const x = new Float64Array(d);
    const left = leftOf(s.get("foes") ?? 0, foesAtFirst);
    x[0] = 1;
    keep.forEach((k, i) => {
      const v = s.get(k) ?? 0;
      x[1 + 2 * i] = v;
      x[2 + 2 * i] = v * left;
    });
    for (let j = 0; j < d; j++) size[j]! += x[j]! ** 2 / n;
    return x;
  }));
  for (let j = 0; j < d; j++) size[j] = Math.sqrt(size[j]!) || 1;
  const prior = new Float64Array(d);
  prior[0] = before.base;
  keep.forEach((k, i) => {
    const b = before.by.get(k);
    if (b !== undefined) [prior[1 + 2 * i], prior[2 + 2 * i]] = b;
  });
  // In each column's own size, so that a hold weighs a count of 1 and one of 60 alike.
  for (let j = 0; j < d; j++) prior[j]! *= size[j]!;
  for (const f of rows) for (const x of f) for (let j = 0; j < d; j++) x[j]! /= size[j]!;
  const dot = (a: Float64Array, b: Float64Array): number => {
    let t = 0;
    for (let j = 0; j < d; j++) t += a[j]! * b[j]!;
    return t;
  };
  const none = new Float64Array(d);
  const A = Array.from({ length: d }, () => new Float64Array(d));
  const b = new Float64Array(d);
  rows.forEach((f, r) => {
    const z = new Float64Array(d);
    f.forEach((x, t) => {
      const next = f[t + 1] ?? none;
      const step = new Float64Array(d);
      for (let j = 0; j < d; j++) {
        z[j] = z[j]! * BACK + x[j]!;
        step[j] = x[j]! - next[j]!;
      }
      const rest = (t === f.length - 1 ? lessons[r]!.came : 0) - dot(step, prior);
      for (let j = 0; j < d; j++) {
        const zj = z[j]!;
        if (zj === 0) continue;
        b[j]! += zj * rest;
        const row = A[j]!;
        for (let k = 0; k < d; k++) row[k]! += zj * step[k]!;
      }
    });
  });
  return holds.map((hold) => {
    const w = solve(A.map((row, j) => row.map((v, k) => (j === k ? v + hold * n : v))), b.slice());
    const at = (j: number): number => (prior[j]! + w[j]!) / size[j]!;
    return { base: at(0), by: new Map([...rest, ...keep.map((k, i) => [k, [at(1 + 2 * i), at(2 + 2 * i)]] as const)]) };
  });
}

/** Gauss with pivots: two hundred unknowns take a few milliseconds. */
export function solve(A: Float64Array[], b: Float64Array): Float64Array {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r]![i]!) > Math.abs(A[p]![i]!)) p = r;
    [A[i], A[p]] = [A[p]!, A[i]!];
    [b[i], b[p]] = [b[p]!, b[i]!];
    const d = A[i]![i]! || 1e-9;
    for (let r = i + 1; r < n; r++) {
      const f = A[r]![i]! / d;
      if (f === 0) continue;
      for (let c = i; c < n; c++) A[r]![c]! -= f * A[i]![c]!;
      b[r]! -= f * b[i]!;
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]!;
    for (let c = i + 1; c < n; c++) s -= A[i]![c]! * x[c]!;
    x[i] = s / (A[i]![i]! || 1e-9);
  }
  return x;
}
