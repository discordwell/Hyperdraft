// What each card is worth, counted. Not one card at a time against none, which spends a fight for every card and another
// for the comparison, but some at once: each fight is met with a few cards more, a starter or two less and perhaps a thing
// more, all by a roll, and which of them helped is worked out over all the fights together. Every fight then speaks of
// five things, and the worth of taking, of making better, of throwing out and of an artifact come from the same count.

import type { Board } from "./boards.ts";

/** One fight: which board, what was changed (each name with how many more of it, or fewer), and what it cost. */
export type Trial = { readonly board: number; readonly changed: readonly (readonly [string, number])[]; readonly cost: number };
export type Stage = { readonly act: number; readonly tier: string };
/** The share of a fight's cost that is saved, and half the width of its 95% interval: 0.1 is a tenth of the health the fight would have taken. */
export type Said = { readonly saves: number; readonly give: number };
export type Worths = {
  readonly fights: number;
  readonly by: Readonly<Record<string, { readonly fights: number; readonly all: Said; readonly acts: Readonly<Record<number, Said>>; readonly tiers: Readonly<Record<string, Said>> }>>;
  /** What a fight of each stage costs with the decks as they were met. */
  readonly cost: Readonly<Record<string, number>>;
  /** How far one fight strays from another of the same board, as a share of its cost. */
  readonly stray: Readonly<Record<string, number>>;
  /** How far the cards of this game differ from each other, as a share of a fight's cost: near nothing, and it does not matter which one takes. */
  readonly differ: number;
};

/**
 * How far cards may truly differ from each other, as shares of a fight's cost. Which of these it is in a game is found from
 * its own fights (`differ`): believed too large, every table of a few thousand fights is full of strong cards that are none.
 */
const DIFFERS = [0.01, 0.02, 0.04, 0.07, 0.1, 0.15] as const;
/** How far one card differs from itself between acts, between kinds of fight, and made better, against how far cards differ. */
const WITHIN = { act: 0.6, tier: 0.8, plus: 0.6 } as const;
/** A fight that costs next to nothing is counted as one that costs this much, or a scratch in it would weigh like a wound. */
const LEAST = 10;

/**
 * The worths. A late boss takes ten times what a first fight does, so all is told in shares of what a fight of that act
 * and kind costs, and every fight weighs alike. Each board has its own cost, so a hard fight is no card's fault. A card has a worth, and how far it strays
 * from it in each act and kind of fight; a card made better starts from the worth of the card. All are held near nothing
 * as firmly as the cards of this game differ little and their fights are few.
 */
export function worths(trials: readonly Trial[], boards: readonly Pick<Board, "act" | "tier">[]): Worths {
  const stageOf = (b: number): string => `${boards[b]!.act}/${boards[b]!.tier}`;
  const costs = new Map<string, number[]>();
  for (const t of trials) void (costs.get(stageOf(t.board))?.push(t.cost) ?? costs.set(stageOf(t.board), [t.cost]));
  const cost = Object.fromEntries([...costs].map(([k, v]) => [k, v.reduce((a, x) => a + x, 0) / v.length]));
  const share_ = trials.map((t) => t.cost / Math.max(LEAST, cost[stageOf(t.board)]!));
  const names = [...new Set(trials.flatMap((t) => t.changed.map(([n]) => n)))].sort();
  const acts = [...new Set(boards.map((b) => b.act))].sort();
  const tiers = [...new Set(boards.map((b) => b.tier))].sort();
  const at = new Map(names.map((n, i) => [n, i]));
  const wide = 1 + acts.length + tiers.length;
  const d = names.length * wide;
  // Which columns a change of one name in one board fills. A better side leans on the plain one's.
  const columns = (name: string, b: number): number[] => {
    const i = at.get(name)! * wide;
    const own = [i, i + 1 + acts.indexOf(boards[b]!.act), i + 1 + acts.length + tiers.indexOf(boards[b]!.tier)];
    const plain = name.endsWith("+") ? at.get(name.slice(0, -1)) : undefined;
    return plain === undefined ? own : [...own, plain * wide, plain * wide + 1 + acts.indexOf(boards[b]!.act), plain * wide + 1 + acts.length + tiers.indexOf(boards[b]!.tier)];
  };
  const rows = trials.map((t) => {
    const x = new Map<number, number>();
    for (const [n, k] of t.changed) for (const c of columns(n, t.board)) x.set(c, (x.get(c) ?? 0) + k);
    return x;
  });
  // A board's own cost is taken out by the mean of its fights.
  const by = new Map<number, number[]>();
  trials.forEach((t, r) => void (by.get(t.board)?.push(r) ?? by.set(t.board, [r])));
  // Fights of one kind stray further than those of another: each weighs by how much its kind tells.
  const strays = new Map<string, { sq: number; n: number }>();
  for (const [b, rs] of by) {
    const at = strays.get(stageOf(b)) ?? strays.set(stageOf(b), { sq: 0, n: 0 }).get(stageOf(b))!;
    const m = rs.reduce((a, r) => a + share_[r]!, 0) / rs.length;
    for (const r of rs) at.sq += (share_[r]! - m) ** 2;
    at.n += rs.length - 1;
  }
  const A = Array.from({ length: d }, () => new Float64Array(d));
  const y = new Float64Array(d);
  const fights = new Float64Array(names.length);
  for (const [b, rs] of by) {
    const kind = strays.get(stageOf(b))!;
    const weighs = 1 / Math.max(1e-6, kind.sq / Math.max(1, kind.n));
    const m = rs.reduce((a, r) => a - share_[r]!, 0) / rs.length;
    const mean = new Map<number, number>();
    for (const r of rs) for (const [c, k] of rows[r]!) mean.set(c, (mean.get(c) ?? 0) + k / rs.length);
    for (const r of rs) {
      const v = -share_[r]! - m;
      const x = [...rows[r]!];
      for (const [c, k] of x) {
        y[c]! += weighs * k * v;
        for (const [c2, k2] of x) if (c2 <= c) A[c]![c2]! += weighs * k * k2;
      }
    }
    const ms = [...mean];
    for (const [c, k] of ms) for (const [c2, k2] of ms) if (c2 <= c) A[c]![c2]! -= weighs * rs.length * k * k2;
  }
  for (const t of trials) for (const [n] of t.changed) fights[at.get(n)!]!++;
  const far = differ(trials, names, by, share_, (b) => strays.get(stageOf(b))!);
  names.forEach((n, i) => {
    A[i * wide]![i * wide]! += 1 / (far * (n.endsWith("+") && at.has(n.slice(0, -1)) ? WITHIN.plus : 1)) ** 2;
    acts.forEach((_, a) => (A[i * wide + 1 + a]![i * wide + 1 + a]! += 1 / (far * WITHIN.act) ** 2));
    tiers.forEach((_, t) => (A[i * wide + 1 + acts.length + t]![i * wide + 1 + acts.length + t]! += 1 / (far * WITHIN.tier) ** 2));
  });
  const L = cholesky(A);
  const w = back(L, forward(L, y));
  /** A sum of columns with its give: the root of what the fit leaves open. */
  const said = (cs: readonly (readonly [number, number])[]): Said => {
    const e = new Float64Array(d);
    let saves = 0;
    for (const [c, k] of cs) {
      e[c]! += k;
      saves += w[c]! * k;
    }
    const z = forward(L, e);
    let v = 0;
    for (let i = 0; i < d; i++) v += z[i]! ** 2;
    return { saves, give: 1.96 * Math.sqrt(v) };
  };
  const share = (of: (b: Pick<Board, "act" | "tier">) => boolean): number => boards.filter(of).length / Math.max(1, boards.length);
  const parts = (n: string): number[] => [at.get(n)! * wide, ...(n.endsWith("+") && at.has(n.slice(0, -1)) ? [at.get(n.slice(0, -1))! * wide] : [])];
  const inAct = (a: number, k: number): [number, number][] => [[1 + acts.indexOf(a), k]];
  const inTier = (t: string, k: number): [number, number][] => [[1 + acts.length + tiers.indexOf(t), k]];
  const over = (n: string, more: readonly (readonly [number, number])[]): Said => said(parts(n).flatMap((i) => [[i, 1] as const, ...more.map(([c, k]) => [i + c, k] as const)]));
  return {
    fights: trials.length,
    differ: far,
    stray: Object.fromEntries([...strays].map(([k, x]) => [k, Math.sqrt(x.sq / Math.max(1, x.n))])),
    cost,
    by: Object.fromEntries(names.map((n, i) => [n, {
      fights: fights[i]!,
      all: over(n, [...acts.flatMap((a) => inAct(a, share((b) => b.act === a))), ...tiers.flatMap((t) => inTier(t, share((b) => b.tier === t)))]),
      acts: Object.fromEntries(acts.map((a) => [a, over(n, [...inAct(a, 1), ...tiers.flatMap((t) => inTier(t, share((b) => b.act === a && b.tier === t) / Math.max(1e-9, share((b) => b.act === a))))])])),
      tiers: Object.fromEntries(tiers.map((t) => [t, over(n, [...inTier(t, 1), ...acts.flatMap((a) => inAct(a, share((b) => b.act === a && b.tier === t) / Math.max(1e-9, share((b) => b.tier === t))))])])),
    }])),
  };
}

/** How far cards differ: the one of `DIFFERS` by which the fights of some boards are best told from those of the others. */
function differ(trials: readonly Trial[], names: readonly string[], by: ReadonlyMap<number, readonly number[]>, share: readonly number[], strayOf: (board: number) => { readonly sq: number; readonly n: number }): number {
  const at = new Map(names.map((n, i) => [n, i]));
  const boards = [...by.keys()];
  /** The rows of one board, each number against the board's own mean and in the size of its stray. */
  const rows = new Map(boards.map((b) => {
    const rs = by.get(b)!;
    const { sq, n } = strayOf(b);
    const size = Math.sqrt(Math.max(1e-6, sq / Math.max(1, n)));
    const m = rs.reduce((a, r) => a - share[r]!, 0) / rs.length;
    const mean = new Map<number, number>();
    for (const r of rs) for (const [name, k] of trials[r]!.changed) mean.set(at.get(name)!, (mean.get(at.get(name)!) ?? 0) + k / rs.length);
    return [b, rs.map((r) => {
      const x = new Map([...mean].map(([c, k]) => [c, -k / size]));
      for (const [name, k] of trials[r]!.changed) x.set(at.get(name)!, x.get(at.get(name)!)! + k / size);
      return { x: [...x], y: (-share[r]! - m) / size };
    })] as const;
  }));
  const off = DIFFERS.map(() => 0);
  const PARTS = 3;
  for (let part = 0; part < PARTS; part++) {
    const A = names.map(() => new Float64Array(names.length));
    const y = new Float64Array(names.length);
    boards.forEach((b, i) => {
      if (i % PARTS !== part) for (const r of rows.get(b)!) for (const [c, k] of r.x) {
        y[c]! += k * r.y;
        for (const [c2, k2] of r.x) if (c2 <= c) A[c]![c2]! += k * k2;
      }
    });
    DIFFERS.forEach((far, d) => {
      const L = cholesky(A.map((row, i) => row.map((v, j) => (i === j ? v + 1 / far ** 2 : v))));
      const w = back(L, forward(L, y));
      boards.forEach((b, i) => {
        if (i % PARTS === part) for (const r of rows.get(b)!) off[d]! += (r.y - r.x.reduce((a, [c, k]) => a + w[c]! * k, 0)) ** 2;
      });
    });
  }
  return DIFFERS[off.indexOf(Math.min(...off))]!;
}

/** The lower half of a symmetric matrix split into a triangle times itself; `A` is written over. */
function cholesky(A: Float64Array[]): Float64Array[] {
  const n = A.length;
  for (let j = 0; j < n; j++) {
    const Lj = A[j]!;
    let v = Lj[j]!;
    for (let k = 0; k < j; k++) v -= Lj[k]! ** 2;
    const s = Math.sqrt(Math.max(v, 1e-9));
    Lj[j] = s;
    for (let i = j + 1; i < n; i++) {
      const Li = A[i]!;
      let t = Li[j]!;
      for (let k = 0; k < j; k++) t -= Li[k]! * Lj[k]!;
      Li[j] = t / s;
    }
  }
  return A;
}
function forward(L: readonly Float64Array[], b: Float64Array): Float64Array {
  const x = new Float64Array(b.length);
  for (let i = 0; i < x.length; i++) {
    const Li = L[i]!;
    let t = b[i]!;
    for (let k = 0; k < i; k++) t -= Li[k]! * x[k]!;
    x[i] = t / Li[i]!;
  }
  return x;
}
function back(L: readonly Float64Array[], b: Float64Array): Float64Array {
  const x = Float64Array.from(b);
  for (let i = x.length - 1; i >= 0; i--) {
    x[i]! /= L[i]![i]!;
    const v = x[i]!;
    const Li = L[i]!;
    for (let k = 0; k < i; k++) x[k]! -= Li[k]! * v;
  }
  return x;
}
