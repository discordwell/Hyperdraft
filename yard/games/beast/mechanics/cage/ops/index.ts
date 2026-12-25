// The registry of the pool's families (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md): every
// family in the order the cage calls them, which family builds each pool word, each family's fight state, and each point
// of the cage's rules folded through every family. The contract's file: no part writes it (ops/family.ts says how a
// family reaches each reader). test/pool/contract.test.ts holds the registry whole: every pool word has one family, and
// it is the family `POOL_WORDS` names.

import type { CountDef, EncSim, Game, RunState } from "../../../../../packages/core/src/index.ts";
import type { CagePort, CageState, FamStates, PoolCardEv, RuleCtx, ScalesCount, ThingView, Trophies, TrophyKey } from "../../types.ts";
import { POOL_CARD_EVS } from "../../types.ts";
import { dares } from "../../dare/cage-side.ts";
import { foes } from "../foes/index.ts";
import { plain } from "../plain.ts";
import { trophies } from "../trophies.ts";
import { aims } from "./aims.ts";
import { build } from "./build.ts";
import { clean } from "./clean.ts";
import { crowd } from "./crowd.ts";
import { dread } from "./dread.ts";
import type { Family, FoldCtx, PointCtx, Points, TrophyRule } from "./family.ts";
import { giveaway } from "./giveaway.ts";
import { marks } from "./marks.ts";
import { picks } from "./picks.ts";
import { show } from "./show.ts";
import { turn } from "./turn.ts";
import { volume } from "./volume.ts";

// The registry is read when it is first used, never as it loads: a family imports it (famOf, at, acts), so where a reader
// imports a family first, this file loads while that family is still loading, and a list made here then would hold
// nothing in that family's place (test/pool/contract.test.ts, "the registry's load order").
let all: readonly Family[] | undefined;
let byWord: ReadonlyMap<string, Family> | undefined;

/** Every family, in the order the cage calls their points: the word families (the turn's first, for the Block it keeps), then the trophies and their plain uses, the dares' cage side, and what the things do themselves. */
export function families(): readonly Family[] {
  if (all !== undefined) return all;
  // `clean` stands before `build`: a thing There, There settled pushes half, and Cage Match takes its bars' push off that.
  const got = [turn, marks, show, volume, dread, crowd, clean, build, giveaway, aims, picks, trophies, plain, dares, foes];
  if (got.some((f) => f === undefined)) throw new Error("the pool's registry was read while a family was still loading: a family reads it only inside a function (ops/family.ts)");
  return (all = got);
}

/** Whether a word is one of the pool's (its family builds it), not the probe's. */
export const isPoolWord = (ev: string): ev is PoolCardEv => (POOL_CARD_EVS as readonly string[]).includes(ev);

/** The family that builds a pool word, or undefined for a word that is not the pool's. */
export const familyOf = (ev: string): Family | undefined => (byWord ??= new Map(families().flatMap((f) => f.words.map((w) => [w as string, f] as const)))).get(ev);

/** A family's fight state, made fresh where the fight (or a save made before the pool) has none. */
export function famOf<K extends keyof FamStates>(s: CageState, k: K): FamStates[K] {
  const fam = (s.fam ??= {});
  const have = fam[k];
  if (have !== undefined) return have;
  const fresh = families().find((f) => f.id === k)!.fresh() as FamStates[K];
  fam[k] = fresh;
  return fresh;
}

/** The families' states of a fight an earlier build saved: what a family keeps now and did not then, as it starts a fight. */
export function famsFilled(fam: Partial<FamStates>): Partial<FamStates> {
  const kept = Object.entries(fam) as [keyof FamStates, FamStates[keyof FamStates]][];
  return Object.fromEntries(kept.map(([k, had]) => [k, { ...(families().find((f) => f.id === k)?.fresh() as object | undefined), ...had }]));
}

// ---- the points, folded through every family -------------------------------------------------------------------------

const points = new Map<keyof Points, readonly unknown[]>();
/** Each family's point `k`, those that have one, in order: found once, for a page comes to them hundreds of times (2026-12-23). */
function each<K extends keyof Points>(k: K): readonly NonNullable<Points[K]>[] {
  let of = points.get(k);
  if (of === undefined) points.set(k, (of = families().flatMap((f) => (f.at[k] === undefined ? [] : [f.at[k]!]))));
  return of as readonly NonNullable<Points[K]>[];
}

/** A point that changes the fight: every family's, in order. */
const run =
  <K extends keyof Points>(k: K) =>
  (p: Parameters<NonNullable<Points[K]>>[0]): void => {
    for (const h of each(k)) (h as (p: unknown) => void)(p);
  };

/** A point that folds a number (`field` is the number each family is given and returns): every family's, in order. */
const fold =
  <K extends keyof Points, F extends string>(k: K, field: F) =>
  (p: Omit<Parameters<NonNullable<Points[K]>>[0], F>, start: number): number =>
    each(k).reduce((n, h) => (h as (p: unknown) => number)({ ...p, [field]: n }), start);

const lift = fold("loud", "n");
const hush = fold("hush", "n");

/** The cage's points, as rules.ts and index.ts call them: each family's in `families()`' order. */
export const at = {
  init: run("init"),
  newTurn: run("newTurn"),
  turnStart: run("turnStart"),
  afterDraw: run("afterDraw"),
  echoed: run("echoed"),
  beforeLoud: run("beforeLoud"),
  lifted: run("lifted"),
  afterNoise: run("afterNoise"),
  ranIn: run("ranIn"),
  played: run("played"),
  acted: run("acted"),
  aim: run("aim"),
  again: run("again"),
  frightened: run("frightened"),
  ran: run("ran"),
  door: run("door"),
  out: run("out"),
  burst: run("burst"),
  burstOver: run("burstOver"),
  held: run("held"),
  turnEnd: run("turnEnd"),
  overnight: run("overnight"),
  calmed: run("calmed"),
  dared: run("dared"),
  prized: run("prized"),
  hyped: run("hyped"),
  /** A card's Loud with every family's lift (`loud`) and nothing that hushes it, and what every hush (`hush`) leaves of it. */
  full: lift,
  hush,
  /** A card's Loud: every family's lift (`loud`), then every hush (`hush`), so a hush holds against every lift. */
  loud: (p: Omit<Parameters<NonNullable<Points["loud"]>>[0], "n">, start: number): number => hush(p, lift(p, start)),
  room: fold("room", "room"),
  hears: fold("hears", "n"),
  noisePanic: fold("noisePanic", "rough"),
  push: fold("push", "push"),
  heads: fold("heads", "heads"),
  headsRead: fold("headsRead", "n"),
  barsLeft: fold("barsLeft", "left"),
  holdPrice: fold("holdPrice", "price"),
  hypeRead: fold("hypeRead", "hype"),
  barsPut: fold("barsPut", "n"),
  hypeGiven: fold("hypeGiven", "n"),
  /** Prize money more to pay as the fight closes, every family's added. */
  close: (p: Parameters<NonNullable<Points["close"]>>[0]): number => each("close").reduce((n, h) => n + h(p), 0),
};

/** Whether any family acts at a point (a fold with none returns its start); `loud` acts where a family only hushes. */
export const acts = (k: keyof Points): boolean => each(k).length > 0 || (k === "loud" && each("hush").length > 0);

export type { FoldCtx, PointCtx };

// ---- what the families give the cage's readers -----------------------------------------------------------------------

/** What every pool word that grows grows with, by word (scales.ts joins it to the probe's `GROWS_WITH`). */
export function poolGrows(): Readonly<Record<string, ScalesCount | readonly ScalesCount[]>> {
  return Object.fromEntries(families().flatMap((f) => Object.entries(f.grows))) as Record<string, ScalesCount | readonly ScalesCount[]>;
}

/** Every family's counts on a fight's screen, in order (counts.ts joins them to the cage's). */
export const poolCounts = (): readonly CountDef[] => families().flatMap((f) => f.counts());

/** Every family's state's worth at a leaf, added (value.ts `cageValue`). */
export const poolValue = (es: EncSim, s: CageState, ctx: RuleCtx): number => families().reduce((v, f) => v + f.value(es, s, ctx), 0);

/** A family's event's line ("dread:ticked"), or null for an event no family words. */
export function poolLine(ev: string, n: number, names: readonly string[]): string | null {
  const id = ev.split(":")[0];
  const f = families().find((x) => x.id === id);
  return f === undefined ? null : f.line(ev, n, names);
}

/** The family that builds a trophy's rule, with the rule, or undefined for a trophy no family builds (the probe's, P-rules' and the dare's). */
export function trophyRule(k: TrophyKey): (TrophyRule & { readonly by: Family }) | undefined {
  for (const f of families()) {
    const r = f.trophies[k];
    if (r !== undefined) return { ...r, by: f };
  }
  return undefined;
}

/** A trophy's words from a family's data, or null where no family words it. */
export const poolRelicText = (game: Game, k: TrophyKey, run?: RunState): string | null => trophyRule(k)?.text(game, run) ?? null;

/** Why a card carrying pool word `ev` cannot be played now (its family's `refuse`), or null where it can. */
export function poolRefusal(ev: string, p: { readonly s: CageState; readonly port: CagePort; readonly ctx: RuleCtx; readonly n: number; readonly more: boolean }): string | null {
  const f = familyOf(ev);
  return f?.refuse === undefined ? null : f.refuse(ev as PoolCardEv, p);
}

/** What the families have down on the fight's screen, each family's in order. */
export function poolShown(s: CageState, ctx: RuleCtx, say: (ev: PoolCardEv, n: number) => string): { readonly fight: readonly string[]; readonly turn: readonly string[] } {
  const got = families().flatMap((f) => (f.shown === undefined ? [] : [f.shown(s, ctx, say)]));
  return { fight: got.flatMap((g) => g.fight), turn: got.flatMap((g) => g.turn) };
}

/** Every status and mark the families put on a thing, by name, in order (TT-0.4): rules.ts joins them to its `STATUS_LIST`. */
export const poolMarkNames = (): readonly string[] => families().flatMap((f) => f.marks?.names ?? []);

/** The families' statuses and marks on a thing now, by name. */
export const poolMarksOn = (s: CageState, th: ThingView): readonly string[] => families().flatMap((f) => f.marks?.on(s, th) ?? []);

/** The hover's words for n stacks of the families' mark kept as the foe count `count`, or null where no family words it. */
export function poolMarkTip(count: string, n: number, r: Trophies): string | null {
  for (const f of families()) {
    const tip = f.marks?.tips?.[count];
    if (tip !== undefined) return tip(n, r);
  }
  return null;
}

/** What a point of Hype is worth to pool word `ev` on a card of the fight's deck (its family's `hypeWorth`), 0 for a word that reads none. */
export const poolHypeWorth = (ev: string, n: number, loose: number): number => {
  const f = familyOf(ev);
  return f?.hypeWorth === undefined ? 0 : f.hypeWorth(ev as PoolCardEv, n, loose);
};
