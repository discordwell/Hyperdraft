// What the turns that `play-build.ts --acts` wrote come to: acts done and foes' moves denied by act and kind of fight, for
// two players side by side; what each thing gave, saved, returned and denied a fight; how often a thing shown was taken and
// a thing in the hand was played; and the choices that always went one way.

import type { Did, TurnRow } from "./acts.ts";
import type { KitFight, KitRow } from "./kit-row.ts";
import { wilson } from "../../../harness/jobs/common.ts";

export type ActsRow = KitRow & { readonly acts: NonNullable<KitRow["acts"]> };
export const withActs = (rows: readonly KitRow[]): ActsRow[] => rows.filter((r): r is ActsRow => r.acts !== undefined);

/** A fight with its turns: the two are written apart, in the same order. */
export type Fought = { readonly row: ActsRow; readonly fight: KitFight; readonly turns: readonly TurnRow[] };

export function foughtOf(rows: readonly ActsRow[]): Fought[] {
  return rows.flatMap((row) => {
    const by: TurnRow[][] = [];
    let key = "";
    for (const t of row.acts.turns) {
      const now = `${t.fight.act}/${t.fight.day}/${t.fight.case}`;
      if (now !== key || t.turn <= (by.at(-1)?.at(-1)?.turn ?? 0)) by.push([]);
      by.at(-1)!.push(t);
      key = now;
    }
    return row.fights.flatMap((fight, i) => (by[i] === undefined || by[i]![0]!.fight.case !== fight.case ? [] : [{ row, fight, turns: by[i]! }]));
  });
}

const sum = <T>(xs: readonly T[], f: (x: T) => number): number => xs.reduce((n, x) => n + f(x), 0);
export const mean = (xs: readonly number[]): number => (xs.length === 0 ? NaN : sum(xs, (x) => x) / xs.length);

/** Student's 97.5% point by degrees of freedom, from 1: a mean of six fights is far less sure than 1.96 would have it. */
const STUDENT = [12.71, 4.3, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23];

/**
 * Half the width of a mean's 95% interval. `of` says which run each value came from, where a run gives several: fights of
 * one run are fought with one deck, so what counts is how many runs there are, not how many fights.
 */
export function give(xs: readonly number[], of?: readonly unknown[]): number {
  const m = mean(xs);
  const off = new Map<unknown, number>();
  xs.forEach((x, i) => {
    const run = of === undefined ? i : of[i];
    off.set(run, (off.get(run) ?? 0) + x - m);
  });
  const free = off.size - 1;
  if (free < 1) return NaN;
  return ((STUDENT[free - 1] ?? 1.96 + 2.4 / free) * Math.sqrt((off.size / free) * sum([...off.values()], (d) => d ** 2))) / xs.length;
}

export type Stratum = {
  readonly act: number;
  readonly tier: string;
  readonly fights: number;
  readonly won: number;
  /** A fight: turns, acts done, foes' moves meant and made, health lost to it; each with half its interval. */
  readonly turns: Num;
  readonly acts: Num;
  readonly meant: Num;
  readonly foes: Num;
  readonly lost: Num;
  /** A turn: acts done, what went on by itself, cards come within it, what could still have been done. */
  readonly aTurn: number;
  readonly self: number;
  readonly back: number;
  readonly idle: number;
  readonly energyLeft: number;
  /** Of the moves the foes meant, the share that never came, and how: fallen, held, a blow that found nobody. */
  readonly denied: number;
  readonly how: { readonly dead: number; readonly held: number; readonly other: number };
};
export type Num = { readonly mean: number; readonly give: number };
export function stratum(act: number, tier: string, fs: readonly Fought[]): Stratum {
  const turns = fs.flatMap((f) => f.turns);
  const meant = sum(turns, (t) => t.foes.meant);
  const a = (f: (t: TurnRow) => number): number => sum(turns, f) / Math.max(1, turns.length);
  const of = (n: number): number => (meant === 0 ? 0 : n / meant);
  const num = (f: (x: Fought) => number): Num => ({ mean: mean(fs.map(f)), give: give(fs.map(f), fs.map((x) => x.row)) });
  return {
    act, tier, fights: fs.length, won: fs.filter((f) => f.fight.won).length,
    turns: num((f) => f.turns.length), acts: num((f) => sum(f.turns, (t) => t.done)), meant: num((f) => sum(f.turns, (t) => t.foes.meant)),
    foes: num((f) => sum(f.turns, (t) => t.foes.did)), lost: num((f) => f.fight.hpIn - f.fight.hpOut),
    aTurn: a((t) => t.done), self: a((t) => t.self), back: a((t) => t.back), idle: a((t) => t.idle), energyLeft: a((t) => t.energy.left),
    denied: of(meant - sum(turns, (t) => t.foes.did)),
    how: { dead: of(sum(turns, (t) => t.foes.denied.dead)), held: of(sum(turns, (t) => t.foes.denied.held)), other: of(sum(turns, (t) => t.foes.denied.other)) },
  };
}

const TIERS = ["normal", "elite", "boss"] as const;

export function strata(rows: readonly ActsRow[]): Stratum[] {
  const fs = foughtOf(rows);
  const acts = [...new Set(fs.map((f) => f.fight.act))].sort((x, y) => x - y);
  return acts.flatMap((act) => TIERS.flatMap((tier) => {
    const here = fs.filter((f) => f.fight.act === act && f.fight.tier === tier);
    return here.length === 0 ? [] : [stratum(act, tier, here)];
  }));
}

/**
 * How much of the gap in health lost a fight is that the foes act less often, and how much that each of their moves costs
 * less, over the kinds of fight both players had at least `LEAST` of: the first player's mix of fights for both.
 */
export type Gap = { readonly fights: number; readonly lost: readonly [number, number]; readonly foes: readonly [number, number]; readonly turns: readonly [number, number]; readonly acts: readonly [number, number]; /** Of the gap in health, the share by fewer moves of the foes (by logarithms); null where there is no gap to share. */ readonly byMoves: number | null };
const LEAST = 8;

export function gap(best: readonly Stratum[], simple: readonly Stratum[]): Gap | null {
  const both = best.flatMap((b) => {
    const s = simple.find((x) => x.act === b.act && x.tier === b.tier);
    return s === undefined || s.fights < LEAST || b.fights < LEAST ? [] : [[b, s] as const];
  });
  const fights = sum(both, ([b]) => b.fights);
  if (fights === 0) return null;
  const of = (f: (s: Stratum) => number): readonly [number, number] => [sum(both, ([b]) => b.fights * f(b)) / fights, sum(both, ([b, s]) => b.fights * f(s)) / fights];
  const [lost, foes] = [of((s) => s.lost.mean), of((s) => s.foes.mean)];
  const byMoves = lost[0] > 0 && lost[1] > lost[0] && foes[0] > 0 ? Math.log(foes[1] / foes[0]) / Math.log(lost[1] / lost[0]) : null;
  return { fights, lost, foes, turns: of((s) => s.turns.mean), acts: [of((s) => s.acts.mean)[0], of((s) => s.acts.mean)[1]], byMoves };
}

// ---- by thing -------------------------------------------------------------------------------------------------------

export type ThingSum = {
  readonly key: string;
  /** Fights begun with it in the deck, and those it was played in or did something in. */
  readonly fights: number;
  readonly used: number;
  /** A fight it was held in: plays, energy and cards given, turns it did something by itself, cards returned, foes' moves denied. */
  readonly plays: number;
  readonly energy: number;
  readonly cards: number;
  readonly self: number;
  readonly back: number;
  readonly dead: number;
  readonly held: number;
  readonly other: number;
  /** The four together, and that for each fight it was used in. */
  readonly all: number;
  readonly allUsed: number;
  /** Runs that ended with it, and those of them won. */
  readonly runs: number;
  readonly won: number;
  /** Turns it lay in the hand, those it could be played in, and those it was. */
  readonly inHand: number;
  readonly could: number;
  readonly did: number;
  /** Times it was shown as a card to take after a fight or as a relic, and times it was taken. */
  readonly shown: number;
  readonly taken: number;
};

const plain = (c: string): string => c.replace(/\++$/, "");
const total = (d: Did): number => (d.energy ?? 0) + (d.cards ?? 0) + (d.self ?? 0) + (d.back ?? 0) + (d.dead ?? 0) + (d.held ?? 0) + (d.other ?? 0);

export function things(rows: readonly ActsRow[]): ThingSum[] {
  type Sum = { -readonly [K in keyof Omit<ThingSum, "key" | "all" | "allUsed">]: number };
  const by = new Map<string, Sum>();
  const at = (key: string): Sum => {
    let s = by.get(key);
    if (s === undefined) by.set(key, (s = { fights: 0, used: 0, plays: 0, energy: 0, cards: 0, self: 0, back: 0, dead: 0, held: 0, other: 0, runs: 0, won: 0, inHand: 0, could: 0, did: 0, shown: 0, taken: 0 }));
    return s;
  };
  for (const { fight, turns } of foughtOf(rows)) {
    const held = new Set([...(fight.held?.deck ?? []).map((c) => `card:${plain(c)}`), ...(fight.held?.relics ?? []).map((r) => `relic:${r}`)]);
    const used = new Set<string>();
    for (const t of turns) {
      for (const [key, d] of Object.entries(t.by ?? {})) {
        const s = at(key);
        used.add(key);
        for (const k of ["energy", "cards", "self", "back", "dead", "held", "other"] as const) s[k] += d[k] ?? 0;
      }
      for (const c of t.did) {
        const key = c.startsWith("act:") ? c : `card:${plain(c)}`;
        at(key).plays++;
        used.add(key);
      }
      const of = (xs: readonly string[] | undefined): Set<string> => new Set((xs ?? []).map((c) => `card:${plain(c)}`));
      const [played, could, never] = [of(t.did), of([...(t.could ?? []), ...(t.might ?? []), ...(t.aside ?? [])]), of(t.never)];
      for (const key of new Set([...played, ...could, ...never])) {
        // A copy made within the fight is not the thing taken.
        if (!held.has(key) && !(t.aside ?? []).some((c) => `card:${plain(c)}` === key)) continue;
        const s = at(key);
        s.inHand++;
        if (played.has(key) || could.has(key)) s.could++;
        if (played.has(key)) s.did++;
      }
    }
    for (const key of new Set([...held, ...used])) at(key).fights++;
    for (const key of used) at(key).used++;
  }
  for (const r of rows) {
    for (const key of new Set([...r.deck.map((c) => `card:${plain(c)}`), ...r.relics.map((x) => `relic:${x}`)])) {
      const s = at(key);
      s.runs++;
      if (r.result === "won") s.won++;
    }
    for (const c of r.acts.chose) {
      for (const o of c.open) if (o.startsWith("take ")) at(o.slice(5)).shown++;
      if (c.took.startsWith("take ")) at(c.took.slice(5)).taken++;
    }
  }
  return [...by].map(([key, s]) => {
    const all = s.energy + s.cards + s.self + s.back + s.dead + s.held + s.other;
    const a = (n: number): number => n / Math.max(1, s.fights);
    return { key, ...s, plays: a(s.plays), energy: a(s.energy), cards: a(s.cards), self: a(s.self), back: a(s.back), dead: a(s.dead), held: a(s.held), other: a(s.other), all: a(all), allUsed: all / Math.max(1, s.used) };
  }).sort((x, y) => y.all - x.all);
}

export const didOf = total;

// ---- what always goes one way ---------------------------------------------------------------------------------------

export type Always = { readonly what: string; readonly at: string; readonly open: number; readonly took: number; readonly share: number; readonly from: number; readonly to: number };

/** The least times a choice was open, and the share of them it went one way, to be worth the question. */
export const ALWAYS = { open: 30, share: 0.95 } as const;

const always = (counts: ReadonlyMap<string, { open: number; took: number }>): Always[] =>
  [...counts].flatMap(([name, { open, took }]) => {
    const share = took / open;
    if (open < ALWAYS.open || (share <= ALWAYS.share && share >= 1 - ALWAYS.share)) return [];
    const [at, what] = name.split("\t") as [string, string];
    const [from, to] = wilson(took, open);
    return [{ what, at, open, took, share, from: from / 100, to: to / 100 }];
  }).sort((x, y) => y.open - x.open);

/** Every choice, in a fight (a card that could be played this turn, a button) and between fights, that went one way in more than 95 of 100. */
export function oneWay(rows: readonly ActsRow[]): { readonly between: Always[]; readonly within: Always[] } {
  const [between, within] = [new Map<string, { open: number; took: number }>(), new Map<string, { open: number; took: number }>()];
  const note = (m: typeof between, name: string, took: boolean): void => {
    const c = m.get(name) ?? { open: 0, took: 0 };
    m.set(name, { open: c.open + 1, took: c.took + (took ? 1 : 0) });
  };
  for (const r of rows) {
    for (const c of r.acts.chose) {
      for (const o of c.open) note(between, `${c.at}\t${o}`, o === c.took);
      // And whether anything at all was taken where taking nothing was open.
      const none = c.open.find((o) => o === "skipCard" || o === "leaveRelic");
      if (none !== undefined) note(between, `${c.at}\tsomething`, c.took !== none);
    }
    for (const t of r.acts.turns) {
      const did = new Set(t.did.map(plain));
      for (const k of new Set([...did, ...[...(t.could ?? []), ...(t.might ?? []), ...(t.aside ?? [])].map(plain), ...(t.buttons ?? [])])) note(within, `turn\t${k}`, did.has(k));
    }
  }
  return { between: always(between), within: always(within) };
}
