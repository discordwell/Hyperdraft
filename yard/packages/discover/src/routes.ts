// Routes: how a pool gets its scaling (BRIEF 5.24). The owner: "you want the player to feel like they're breaking the
// game a little bit but you want them to have more than one way of doing that. And you don't want something where it's
// just 'use it by itself' or like the card that gets more powerful when you just place it at the end."
//
// A scaler (scalers.ts) is read in three decks on the game's own fights, by the lab's pilot:
//   alone     the base (the starter, less every scaler it holds) and the scaler;
//   partners  the same and the cards that feed it best, found by search (a small set, named);
//   filler    the same and as many cards drawn at random from the pool's other cards, read hand by hand over many
//             hands: the hands pooled, and the share of hands that take it over the line by themselves.
// Its reading in each is growth from the start: damage a turn over the late window against the base's damage a turn over
// the early window, on fights read to the late window's last turn with every enemy's health and the player's raised so
// none ends first (the research's measure of a deck that deals, not one that survives); a game whose creatures stay on
// the board reads the base over the late window too (`baseWindow`). The deck's own ratio is printed beside it; it
// cannot see a scaler whose count starts again each turn (cards fired before it), which multiplies from the first turn.
//
// The measure keeps raw readings. What they mean (self-starting, arranged, rides, dead; the routes; their shares of the
// strongest player's wins) is `judge`, a pure function of the readings and the line, so a check reads a result the same
// way the tool printed it and a planted result exercises the same judgement.

import type { Difficulty, Game } from "@yard/core";
import type { ArmOptions, Lab } from "./arms.ts";
import { add } from "./arms.ts";
import type { RunRecord } from "./harvest.ts";
import { startOf } from "./harvest.ts";
import { fightStart } from "./lab.ts";
import type { CountName, Scaler, ScalerCensus } from "./scalers.ts";
import type { Est } from "./stats.ts";
import { estimate, rng } from "./stats.ts";
import { READ_COPIES } from "./stages.ts";
import type { Build, FightOut, Gauntlet, Slot } from "./types.ts";

/** The lab's shape for the measure: windows, stress and sizes. Its numbers are mirrored in `yard/harness/targets.ts` LIMITS `routes.*`. */
export const ROUTE_SHAPE = {
  /** The early and late windows, turns from 1 (the research's reading of DESIGN 5.5's measure for a nine-turn fight). */
  early: [1, 3],
  late: [7, 9],
  /**
   * Every enemy's health, and the health the player enters with, times this: no fight ends before the late window, by a
   * kill or a death, while every hit lands as it does in the game and the pilot weighs it as it does (the cost of
   * arranging is read apart, on the fights as they stand).
   */
  stress: 10,
  /** Fights an arm, and fights an arm in the search's first look. */
  fights: 48,
  quick: 12,
  /** The most partners a route names, and the shortlist the search grows them from. */
  partners: 3,
  shortlist: 6,
  /**
   * Filler: hands of `partners` cards drawn at random from the pool's cards that are not scalers, each read on the quick
   * fights. `hands` at first, and `hands` more while the share of a scaler's hands that clear the line is not shown on
   * one side of the share line (`bold.spike-proved`), up to `handsMost`. The cost of arranging reads `costHands` of them.
   */
  hands: 24,
  handsMost: 96,
  costHands: 4,
} as const;

export type RouteShape = { readonly [K in keyof typeof ROUTE_SHAPE]: (typeof ROUTE_SHAPE)[K] extends readonly [number, number] ? readonly [number, number] : number };

/** Damage a turn of one deck, turn by turn: the mean over the fights still going, and how many were. */
export type Curve = { readonly dealt: readonly number[]; readonly fights: readonly number[] };

export function curveOf(outs: readonly FightOut[]): Curve {
  const sum: number[] = [];
  const n: number[] = [];
  for (const o of outs)
    for (let t = 0; t < o.turns; t++) {
      sum[t] = (sum[t] ?? 0) + (o.dealt[t] ?? 0);
      n[t] = (n[t] ?? 0) + 1;
    }
  return { dealt: sum.map((s, t) => s / Math.max(1, n[t] ?? 0)), fights: n.map((x) => x ?? 0) };
}

/** The mean of a curve over a window of turns (from 1), or NaN where no fight reached it. */
export function windowMean(c: Curve, w: readonly [number, number]): number {
  const xs = c.dealt.slice(w[0] - 1, w[1]);
  return xs.length < w[1] - w[0] + 1 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length;
}

/** One deck's reading: its curve, its late and early windows, and growth from the base's window and its own. */
export type Reading = {
  readonly deck: readonly string[];
  readonly curve: Curve;
  readonly late: number;
  readonly early: number;
  /**
   * Late against the base's damage a turn over its window (the early turns, or the late where `baseWindow` says): the
   * measure's growth.
   */
  readonly growth: number;
  /** Late against its own early: the deck's own ratio (bold.growth-ratio's reading). */
  readonly own: number;
  /** A 90% interval on `growth`, by resampling fights. */
  readonly lo: number;
  readonly hi: number;
};

export function readingOf(deck: readonly string[], outs: readonly FightOut[], baseAt: number, shape: RouteShape, seed = 1): Reading {
  const curve = curveOf(outs);
  const late = windowMean(curve, shape.late);
  const early = windowMean(curve, shape.early);
  const draw = rng(seed);
  const boots: number[] = [];
  for (let b = 0; b < 200; b++) {
    const pick = Array.from({ length: outs.length }, () => outs[Math.floor(draw() * outs.length)]!);
    boots.push(windowMean(curveOf(pick), shape.late) / baseAt);
  }
  boots.sort((a, b) => a - b);
  return { deck, curve, late, early, growth: late / baseAt, own: late / early, lo: boots[10] ?? NaN, hi: boots[189] ?? NaN };
}

/** What arranging costs, on the game's fights as they stand (no stress): the route's deck against a deck of filler of its size. */
export type Cost = {
  /** The first turn from which the route's deck deals at least the filler deck's damage a turn to the end of the late window, or null. */
  readonly pays: number | null;
  /** Damage a turn the route's deck gives up against the filler deck before it pays, as a share of the filler deck's. */
  readonly gives: number;
  /** Fights won, as they stand, by the route's deck and by the filler deck. */
  readonly won: number;
  readonly wonFiller: number;
};

/** One scaler, measured. */
export type ScalerRead = {
  readonly scaler: Scaler;
  /** The starter and the scaler: at `copies` added, the most of the lab's copies read (one, or more while under the line). */
  readonly alone: Reading;
  readonly copies?: number;
  /** For a card that clears the line alone or among filler, the same two decks with its counts held at nothing; null otherwise. */
  readonly flat?: { readonly alone: Reading; readonly filler: Reading } | null;
  /**
   * Among filler: the hands read (`draws`), the decks pooled with it and without it, and each hand's growth with it and
   * without it in draw order (`hands`), so the share of hands that take it over any line is read again by the judgement.
   */
  readonly filler: { readonly draws: readonly (readonly string[])[]; readonly with: Reading; readonly without: Reading; readonly hands: readonly HandRead[] };
  /**
   * Its partners, found by search: for a self-starting scaler among every card (what multiplies it most), for any other
   * among the cards that are not self-starting scalers (a route of its own). `with` is the base, the scaler and the
   * partners; `without` the base and the partners.
   */
  readonly partners: { readonly cards: readonly string[]; readonly with: Reading; readonly without: Reading; readonly candidates: number; readonly among: "every card" | "not self-starting" };
  /** For a scaler that does not start by itself: the self-starting scaler it lifts most, its growth beside it, and the lift beyond the two apart. */
  readonly multiplies: { readonly id: string; readonly growth: number; readonly gain: number; readonly lo: number } | null;
  /** What arranging costs, read for a scaler whose partners take it over the line; null otherwise. */
  readonly cost: Cost | null;
};

/** A winning (or, failing wins, a furthest-reaching) deck of the strongest player, as the cards it added to the starter. */
export type RunDeck = { readonly seed: number; readonly won: boolean; readonly act: number; readonly cards: readonly string[]; readonly added: readonly string[] };

export type RunsRead = {
  /** The strongest of the players read, by wins, and the others' wins beside it. */
  readonly player: string;
  readonly players: readonly { readonly name: string; readonly runs: number; readonly wins: number }[];
  readonly runs: number;
  readonly wins: number;
  readonly decks: readonly RunDeck[];
};

/** The measure's raw result: what a check reads. */
export type RoutesMeasured = {
  readonly tool: "discover:routes";
  readonly game: string;
  /** The line the search was run at: which scalers were self-starting decided where partners were looked for. */
  readonly line: number;
  readonly contentHash: string;
  readonly difficulty: Difficulty;
  readonly shape: RouteShape;
  readonly pilot: string;
  readonly fights: readonly string[];
  readonly census: ScalerCensus;
  readonly starter: readonly string[];
  readonly base: Reading;
  readonly reads: readonly ScalerRead[];
  readonly runs: RunsRead | null;
  /**
   * How the measure made its fights last (shape.ts `shaped`): "health", every foe's health times the stress; "refill",
   * for a game whose foes stay at 0 until its module takes them, each foe's own health and the room filled again as it
   * is cleared; "named", for a game whose lesser foes must die in a fight, only the foes its `fellToWin` names times the
   * stress. Absent: "health" (a result written before the other ways were). With `sized`, each deck was read against a
   * base of its own size (its hand grows with it, ask T3-routes-size).
   */
  readonly stressBy?: "health" | "refill" | "named";
  readonly sized?: true;
  /** The window the base was read over (`MeasureInput.baseWindow`): absent, the early one; "late", the late one. */
  readonly baseWindow?: "late";
  /**
   * The tier the decks were read at (`--tier`; asks delve T3-routes-tier, A3-scaler-as-run-plays): the starter raised to
   * it and every card added at it, and where it came from (the tiers the strongest player's runs reach by the act's
   * boss, or a tier given). Absent: the starter's own tier.
   */
  readonly tier?: { readonly tier: number; readonly from: string };
};

// ---------------------------------------------------------------------------------------------------------------------
// The judgement: pure.

/**
 * `strong`: it clears the line by its size, as much with its counts held at nothing: a card, not a route. `pool-fed`: the
 * pool's own cards start it, a share of the hands of three drawn from it that is not shown under the share line: its
 * partners are any cards, so a deck need arrange nothing.
 */
export type RouteVerdict = "self-starting" | "pool-fed" | "arranged" | "rides" | "strong" | "dead";

/** One filler hand's growth: the starter with the scaler and the hand, and the same less the scaler. */
export type HandRead = { readonly with: number; readonly without: number };

/** How many of a scaler's filler hands take it over the line, and the share's 90% Wilson interval. */
export type HandShare = { readonly started: number; readonly read: number; readonly share: number; readonly lo: number; readonly hi: number };

/**
 * The share of hands that take the scaler over `line`: the deck with it clears the line and the same deck without it
 * does not (so a hand that starts another of the starter's scalers is not counted to this one), with its 90% Wilson
 * interval (z = 1.645).
 */
export function handShare(hands: readonly HandRead[], line: number): HandShare {
  const n = hands.length;
  const k = hands.filter((h) => Number.isFinite(h.with) && h.with >= line && !(h.without >= line)).length;
  if (n === 0) return { started: 0, read: 0, share: 0, lo: 0, hi: 1 };
  const z = 1.645;
  const p = k / n;
  const den = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return { started: k, read: n, share: p, lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

/** Whether a scaler's hands are shown under the share line: even the interval's high end is under it. */
export const shownUnder = (h: HandShare, startsShare: number): boolean => h.hi < startsShare;

export type ScalerVerdict = {
  readonly id: string;
  readonly reads: readonly CountName[];
  readonly verdict: RouteVerdict;
  readonly partners: readonly string[];
  /** Of the lift its partners give it, the share filler gives: near 1, it asks nothing of the deck around it. */
  readonly filler: number;
  readonly growth: { readonly alone: number; readonly partners: number; readonly filler: number; readonly without: number };
  /** The self-starting scaler whose route it rides, where it rides one. */
  readonly rides: string | null;
  /** Not self-starting by its readings, but alone or among filler its interval reaches the line: read it again on more fights. */
  readonly near: boolean;
  /** Of its filler hands, how many clear the line by themselves, and the share. */
  readonly hands: HandShare;
  readonly why: string;
};

export type Route = {
  /** Named by its scalers, joined. */
  readonly id: string;
  readonly scalers: readonly string[];
  readonly partners: readonly string[];
  /** Self-starting when any of its scalers is; else arranged. */
  readonly kind: "self-starting" | "arranged";
  /** Its scalers that start by themselves: a deck rides a self-starting route when it holds one. */
  readonly starts: readonly string[];
  /** Of the strongest player's read decks, the share that ride it (null with no runs read). */
  readonly share: number | null;
};

export type RoutesJudged = {
  readonly line: number;
  readonly scalers: readonly ScalerVerdict[];
  readonly routes: readonly Route[];
  /** Separate arranged routes that clear the line. */
  readonly separate: number;
  readonly selfStarting: readonly string[];
  /** Scalers the pool's own cards start (`pool-fed`). */
  readonly poolFed: readonly string[];
  readonly largest: { readonly route: string; readonly share: number } | null;
  /** Pairs of read decks, and the mean likeness of two decks' added cards (0 apart, 1 the same). */
  readonly sameness: { readonly pairs: number; readonly mean: number; readonly alike: number } | null;
  /** Why no share is read, where none is. */
  readonly unshared: string | null;
};

const clears = (r: Reading, line: number): boolean => Number.isFinite(r.growth) && r.growth >= line;

/**
 * Whether a scaler reaches the line with nothing arranged because of what it reads: alone or among filler it clears the
 * line, and that deck does not clear it with the scaler's counts held at nothing.
 */
export function startsAlone(x: { readonly alone: Reading; readonly filler: Reading; readonly flat?: ScalerRead["flat"] }, line: number): boolean {
  const byCount = (r: Reading, held: Reading | undefined): boolean => clears(r, line) && (held === undefined || !clears(held, line));
  return byCount(x.alone, x.flat?.alone ?? undefined) || byCount(x.filler, x.flat?.filler ?? undefined);
}

/**
 * One scaler's verdict at a line, and at the share of filler hands that may start it (`startsShare`, the target
 * `bold.spike-proved`): a scaler is shown to need what it names only when even the high end of that share's interval
 * is under it.
 */
export function verdictOf(x: ScalerRead, line: number, startsShare: number): ScalerVerdict {
  const lift = (w: Reading, wo: Reading): number => w.late - wo.late;
  const fromPartners = lift(x.partners.with, x.partners.without);
  const fromFiller = lift(x.filler.with, x.filler.without);
  const share = fromPartners > 0 ? Math.max(0, fromFiller) / fromPartners : fromFiller > 0 ? 1 : 0;
  const growth = { alone: x.alone.growth, partners: x.partners.with.growth, filler: x.filler.with.growth, without: x.partners.without.growth };
  const near = x.alone.growth < line && x.filler.with.growth < line && (x.alone.hi >= line || x.filler.with.hi >= line);
  const hands = handShare(x.filler.hands, line);
  const base = { id: x.scaler.id, reads: x.scaler.reads, partners: x.partners.cards, filler: share, growth, rides: null, near, hands };
  const f = (n: number) => n.toFixed(2);
  const pc = (n: number) => `${Math.round(n * 100)}%`;
  // By itself: the starter and it clear the line, by what it counts.
  const byCount = (r: Reading, held: Reading | undefined): boolean => clears(r, line) && (held === undefined || !clears(held, line));
  if (byCount(x.alone, x.flat?.alone ?? undefined))
    return { ...base, verdict: "self-starting", why: `clears the line with nothing arranged: alone ${f(growth.alone)}${(x.copies ?? 1) > 1 ? ` (${x.copies} copies added)` : ""}, among filler ${f(growth.filler)}, against ${f(line)}` };
  if (clears(x.alone, line) || (clears(x.filler.with, line) && !byCount(x.filler.with, x.flat?.filler ?? undefined)))
    return { ...base, verdict: "strong", why: `clears the line as well with its counts held at nothing (alone ${f(x.flat?.alone.growth ?? NaN)}, among filler ${f(x.flat?.filler.growth ?? NaN)}): its size, not a count, carries it; no route` };
  // Not by itself but by any cards: the pool's hands pooled take it over the line (they do not clear it without it), or
  // too many of them do one by one.
  if (clears(x.filler.with, line) && !clears(x.filler.without, line))
    return { ...base, verdict: "pool-fed", why: `its partners are any of the pool's cards: hands of three drawn at random from the pool take it over the line pooled (${f(growth.filler)}, against ${f(line)}), and ${hands.started} of ${hands.read} hands do by themselves (${pc(hands.share)}); alone ${f(growth.alone)}` };
  if (!shownUnder(hands, startsShare))
    return {
      ...base,
      verdict: "pool-fed",
      why: `its partners are the pool's own cards: ${hands.started} of ${hands.read} hands of three drawn at random from the pool take it over the line by themselves (${pc(hands.share)}, interval ${pc(hands.lo)} to ${pc(hands.hi)}${hands.lo >= startsShare ? "" : ", not shown under"} against ${pc(startsShare)}), so a deck need arrange nothing; pooled, the hands read ${f(growth.filler)}`,
    };
  if (clears(x.partners.with, line) && !clears(x.partners.without, line))
    return { ...base, verdict: "arranged", why: `clears the line only with ${x.partners.cards.join(", ")}: ${f(growth.partners)}, among filler ${f(growth.filler)}, its partners without it ${f(growth.without)}` };
  const m = x.multiplies;
  if (m !== null && m.lo > 0 && m.growth >= line)
    return { ...base, verdict: "rides", rides: m.id, why: `no route of its own (with ${x.partners.cards.length === 0 ? "no partner" : x.partners.cards.join(", ")}: ${f(growth.partners)}); beside ${m.id}, which starts by itself, it reads ${f(m.growth)}` };
  if (clears(x.partners.with, line)) return { ...base, verdict: "rides", why: `its partners clear the line without it (${f(growth.without)})` };
  return { ...base, verdict: "dead", why: `does not clear the line with its best partners: ${f(growth.partners)} against ${f(line)}` };
}

/** Likeness of two decks' added cards: shared cards over the larger, counting copies. */
export function likeness(a: readonly string[], b: readonly string[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  const left = new Map<string, number>();
  for (const c of a) left.set(c, (left.get(c) ?? 0) + 1);
  let shared = 0;
  for (const c of b) {
    const k = left.get(c) ?? 0;
    if (k > 0) {
      shared++;
      left.set(c, k - 1);
    }
  }
  return shared / Math.max(a.length, b.length);
}

/** Two decks look alike above this likeness: more than half their added cards are the same. */
export const ALIKE = 0.5;

/** Two partner sets this alike (shared over all) are "the same partners". */
export const SAME_PARTNERS = 0.5;

const jaccard = (a: readonly string[], b: readonly string[]): number => {
  const u = new Set([...a, ...b]);
  return u.size === 0 ? 0 : a.filter((x) => b.includes(x)).length / u.size;
};

/**
 * Routes from verdicts. Every self-starting or arranged scaler is a route with its partners. Two are one route when one
 * names the other a partner (a scaler with what feeds it), or when they need the same partners ("two routes that need
 * the same partners are one"): their partner sets, each without the other, at least `SAME_PARTNERS` alike. A scaler
 * that rides a self-starting one joins that one's route; a scaler with no route of its own is in none.
 */
export function routesOf(verdicts: readonly ScalerVerdict[]): { readonly scalers: string[]; readonly partners: string[]; readonly selfStarting: boolean }[] {
  const live = verdicts.filter((v) => v.verdict === "self-starting" || v.verdict === "pool-fed" || v.verdict === "arranged");
  const parent = new Map<string, string>(live.map((v) => [v.id, v.id]));
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  const join = (a: string, b: string): void => void parent.set(find(a), find(b));
  for (let i = 0; i < live.length; i++)
    for (let k = i + 1; k < live.length; k++) {
      const a = live[i]!;
      const b = live[k]!;
      const feeds = a.partners.includes(b.id) || b.partners.includes(a.id);
      const pa = a.partners.filter((p) => p !== b.id);
      const pb = b.partners.filter((p) => p !== a.id);
      if (feeds || (pa.length > 0 && pb.length > 0 && jaccard(pa, pb) >= SAME_PARTNERS)) join(a.id, b.id);
    }
  const groups = new Map<string, string[]>();
  for (const v of live) groups.set(find(v.id), [...(groups.get(find(v.id)) ?? []), v.id]);
  for (const v of verdicts) if (v.verdict === "rides" && v.rides !== null && parent.has(v.rides)) groups.get(find(v.rides))!.push(v.id);
  const byId = new Map(verdicts.map((v) => [v.id, v]));
  return [...groups.values()].map((ids) => {
    const members = ids.map((id) => byId.get(id)!);
    return {
      scalers: [...ids].sort(),
      partners: [...new Set(members.filter((v) => v.verdict !== "rides").flatMap((v) => v.partners))].filter((p) => !ids.includes(p)).sort(),
      // A route the pool's own cards start asks nothing of the player either.
      selfStarting: members.some((v) => v.verdict === "self-starting" || v.verdict === "pool-fed"),
    };
  });
}

/**
 * Whether a deck rides a route: a self-starting route when it holds a scaler that starts by itself; an arranged one when
 * it holds a scaler and a partner beyond the copies the starter deals (`added`, where the deck says what it took): a
 * partner every deck is dealt is no arrangement (the second game's ask T3-rides-by-damage: its starter holds Drive Home
 * and a Cairn, so every deck rode the cairn road and the band failed by construction, whatever won).
 */
export function rides(cards: readonly string[], r: Pick<Route, "scalers" | "partners" | "kind" | "starts">, added: readonly string[] = cards): boolean {
  if (r.kind === "self-starting") return r.starts.some((s) => cards.includes(s));
  const held = r.scalers.filter((s) => cards.includes(s));
  return held.length > 1 || (held.length === 1 && (r.partners.length === 0 || r.partners.some((p) => added.includes(p))));
}

/** The judgement at a line and a share of filler hands (`startsShare`); a share of wins is read on at least `least` decks. */
export function judge(m: RoutesMeasured, line: number, least: number, startsShare: number): RoutesJudged {
  const scalers = m.reads.map((x) => verdictOf(x, line, startsShare));
  const read = m.runs?.decks ?? [];
  // A player that took no card says nothing about which route wins: every deck it read is the starter.
  const unshared =
    m.runs === null
      ? "no whole runs were read"
      : read.length === 0
        ? `no run of ${m.runs.player} gave a deck to read`
        : read.every((d) => d.added.length === 0)
        ? `${m.runs.player} took no card in any read run`
        : read.length < least
          ? `${read.length} decks read, under the ${least} a share needs (${m.runs.players.map((p) => `${p.name} won ${p.wins} of ${p.runs}`).join("; ")})`
          : null;
  const decks = unshared === null ? read : [];
  const routes: Route[] = routesOf(scalers).map((r) => {
    const starts = r.scalers.filter((id) => ["self-starting", "pool-fed"].includes(scalers.find((v) => v.id === id)?.verdict ?? ""));
    const route = { scalers: r.scalers, partners: r.partners, kind: r.selfStarting ? ("self-starting" as const) : ("arranged" as const), starts };
    const share = decks.length === 0 ? null : decks.filter((d) => rides(d.cards, route, d.added)).length / decks.length;
    return { id: r.scalers.join(" + "), ...route, share };
  });
  const separate = routes.filter((r) => r.kind === "arranged").length;
  const shared = routes.filter((r) => r.share !== null).sort((a, b) => b.share! - a.share!);
  let sameness: RoutesJudged["sameness"] = null;
  if (decks.length >= 2) {
    const xs: number[] = [];
    for (let i = 0; i < decks.length; i++) for (let k = i + 1; k < decks.length; k++) xs.push(likeness(decks[i]!.added, decks[k]!.added));
    sameness = { pairs: xs.length, mean: xs.reduce((a, b) => a + b, 0) / xs.length, alike: xs.filter((x) => x > ALIKE).length / xs.length };
  }
  return {
    line,
    scalers,
    routes,
    separate,
    selfStarting: scalers.filter((v) => v.verdict === "self-starting").map((v) => v.id),
    poolFed: scalers.filter((v) => v.verdict === "pool-fed").map((v) => v.id),
    largest: shared.length === 0 ? null : { route: shared[0]!.id, share: shared[0]!.share! },
    sameness,
    unshared,
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// The measure: in the lab.

/** A deck as a build: the base's slots and these cards, each at the starter's tier, or at tier `at` where given. */
export function deckOf(base: Build, cards: readonly string[], tier: boolean, at?: number): Build {
  return at === undefined ? cards.reduce((b, c) => add(b, c, 1, tier), base) : { ...base, deck: [...base.deck, ...cards.map((c): Slot => [c, false, at])] };
}

export const cardsOf = (b: Build): string[] => b.deck.map(([c]) => c);

export type MeasureInput = {
  readonly game: Game;
  readonly gameId: string;
  readonly contentHash: string;
  readonly difficulty: Difficulty;
  /** The lab on the stressed fights read to the late window's end, and on the fights as they stand. */
  readonly stressed: Lab;
  readonly plain: Lab;
  /** The quick and full stressed gauntlets (the search's first look reads the quick one). */
  readonly quick: Gauntlet;
  readonly starter: Build;
  /** Whether the starter's cards sit at a tier above the bare one (a card added is added at it). */
  readonly tier: boolean;
  /** The tier every card added is read at, the starter raised to it (`--tier`); absent, the starter's own. */
  readonly at?: number;
  readonly census: ScalerCensus;
  /** Cards a reward offers: partners and filler come from these. */
  readonly pool: readonly string[];
  /** For each scaler, the cards its search starts from; for a module's scaler, empty means the whole pool. */
  readonly candidates: (s: Scaler) => readonly string[];
  readonly shape: RouteShape;
  /** The line: which scalers start by themselves decides where partners are searched. */
  readonly line: number;
  /** The share of filler hands that may start a scaler (`bold.spike-proved`): more hands are read while it is undecided. */
  readonly startsShare: number;
  readonly seed: number;
  readonly log: (line: string) => void;
  /**
   * The game's hand grows with its deck (`drawGrowsWithDeck`; ask T3-routes-size: the third game draws half its deck):
   * each deck's growth is read against a base of its own size, the starter's plain cards in the added cards' slots.
   */
  readonly drawGrows: boolean;
  /**
   * The window the base is read over (ask T3-routes-board-growth): absent, the early one; "late", the late one, as every
   * deck is, for a game whose creatures stay on the board, where the board filling up clears the line against the early
   * turns whatever the deck holds (the defining module's `measures.baseWindow`).
   */
  readonly baseWindow?: "late";
};

/**
 * Whether the game's hand grows with its deck (ask T3-routes-size): the first hand of a fight with the starter, and with
 * six more of the starter's first card. The third game draws half its deck, so every card found makes a hand larger, and
 * a larger deck read against the starter's early turns reads its size as growth.
 */
export function drawGrowsWithDeck(game: Game, difficulty: Difficulty): boolean {
  const start = startOf(game, difficulty);
  const kase = Object.values(game.content.cases).filter((c) => c.enemies.length > 0).sort((a, b) => a.id.localeCompare(b.id))[0];
  const first = start.build.deck[0];
  if (kase === undefined || first === undefined) return false;
  const hand = (deck: Build["deck"]): number => {
    const s = fightStart(game, { deck, relics: [] }, { case: kase.id, difficulty, hp: start.hp }, 1);
    return s.screen.screen === "encounter" ? s.screen.enc.piles.hand.length : 0;
  };
  return hand([...start.build.deck, ...Array.from({ length: 6 }, () => first)]) > hand(start.build.deck);
}

/**
 * How far apart the seeds of the fights of two reads are kept: a filler hand's own quick fights (each hand on fights of
 * its own, so the share of hands counts every fight's luck once: the quick fights shared by every hand moved one
 * scaler's share from 63% to 24% between two seeds, HP's check), and the fights a partner's gain is held on again.
 */
const HAND_FIGHTS = 100_000;
const CONFIRM_FIGHTS = 50_000;

/** Removes one copy of each scaler the starter holds: the base every scaler is read on. */
export function baseOf(starter: Build, scalers: ReadonlySet<string>): Build {
  const deck = [...starter.deck];
  for (const id of scalers) {
    const at = deck.findIndex(([c]) => c === id);
    if (at >= 0) deck.splice(at, 1);
  }
  return { ...starter, deck };
}

/** Each fight's mean damage a turn over the late window (NaN for a fight that ended before it). */
export function lateByFight(outs: readonly FightOut[], w: readonly [number, number]): number[] {
  return outs.map((o) => (o.turns < w[1] ? NaN : o.dealt.slice(w[0] - 1, w[1]).reduce((a, b) => a + b, 0) / (w[1] - w[0] + 1)));
}

/** What `c` adds to a scaler's late damage beyond what it adds without it, fight by fight: (s+c) - (c) - ((s) - (none)). */
export function gainOf(sc: readonly number[], c: readonly number[], s: readonly number[], none: readonly number[]): Est {
  const xs: number[] = [];
  for (let i = 0; i < sc.length; i++) {
    const v = sc[i]! - c[i]! - (s[i]! - none[i]!);
    if (Number.isFinite(v)) xs.push(v);
  }
  return estimate(xs);
}

export async function measureScalers(x: MeasureInput): Promise<{ base: Reading; reads: ScalerRead[] }> {
  const ids = new Set(x.census.scalers.map((s) => s.id));
  const base = baseOf(x.starter, ids);
  const baseOuts = await x.stressed.outs(base);
  // Ask T3-routes-board-growth: a game whose creatures stay on the board reads its base over the late window, as a deck.
  const baseWindow = x.baseWindow === "late" ? x.shape.late : x.shape.early;
  const baseAt = windowMean(curveOf(baseOuts), baseWindow);
  // Ask T3-routes-size: where the hand grows with the deck, a deck's base is the base with as many of its plain card
  // added as the deck holds cards beyond it, read on the base's own fights.
  const plainCard = base.deck[0] ?? null;
  const sized = new Map<number, Promise<number>>([[0, Promise.resolve(baseAt)]]);
  const baseFor = (b: Build): Promise<number> => {
    const k = x.drawGrows && plainCard !== null ? Math.max(0, b.deck.length - base.deck.length) : 0;
    let e = sized.get(k);
    if (e === undefined) sized.set(k, (e = x.stressed.outs({ ...base, deck: [...base.deck, ...Array.from({ length: k }, () => plainCard!)] }).then((o) => windowMean(curveOf(o), baseWindow))));
    return e;
  };
  /** The starter as dealt, less every copy of `drop`, with `cards` and `relics` added. */
  const build = (cards: readonly string[], relics: readonly string[] = [], drop: string | null = null): Build => {
    const from = drop === null ? x.starter : { ...x.starter, deck: x.starter.deck.filter(([c]) => c !== drop) };
    return { ...deckOf(from, cards, x.tier, x.at), relics: [...x.starter.relics, ...relics.filter((r) => r !== drop)] };
  };
  const read = async (b: Build): Promise<Reading> => readingOf(cardsOf(b), await x.stressed.outs(b), await baseFor(b), x.shape, x.seed);
  const lates = async (b: Build, g?: Gauntlet): Promise<number[]> => lateByFight(await x.stressed.outs(b, g === undefined ? {} : { gauntlet: g }), x.shape.late);
  const baseReading = readingOf(cardsOf(base), baseOuts, baseAt, x.shape, x.seed);
  const filler = x.pool.filter((c) => !ids.has(c));
  const draw = rng(x.seed * 7919 + 17);
  // The hands, one stream every scaler reads from the first: each as many cards as a route names at most (ROUTE_SHAPE),
  // whatever the search's own bound this run; drawn as a scaler first needs them.
  const draws: string[][] = [];
  const handsTo = (n: number): readonly (readonly string[])[] => {
    while (draws.length < n) draws.push(Array.from({ length: ROUTE_SHAPE.partners }, () => filler[Math.floor(draw() * filler.length)]!));
    return draws.slice(0, n);
  };
  x.log(`routes: base ${describeCards(cardsOf(base))}: early ${baseReading.early.toFixed(1)} a turn, late ${baseReading.late.toFixed(1)} (own ${baseReading.own.toFixed(2)}); ${x.census.scalers.length} scalers; filler: ${x.shape.hands} hands of ${ROUTE_SHAPE.partners} at first, up to ${x.shape.handsMost}, from ${filler.length} cards`);
  /** A scaler's deck with `extra` (the starter, the scaler, the extra), and the same deck with every copy of the scaler out. */
  const decks = (s: Scaler, extra: readonly string[], extraRelics: readonly string[] = []): { with: Build; without: Build } => ({
    with: s.kind === "card" ? build([s.id, ...extra], extraRelics) : build(extra, [s.id, ...extraRelics]),
    without: build(extra, extraRelics, s.id),
  });

  // First: each scaler alone and among filler. Each hand is read on quick fights of its own (the same for it with the
  // scaler and without it); its growth says whether it takes the scaler over the line by itself, and the hands pooled,
  // fight by fight, are its reading among filler. Hands are added while the share that clear the line is not shown on
  // one side of the share line.
  const handFights = (i: number): Gauntlet => ({ ...x.quick, seedBase: x.quick.seedBase + HAND_FIGHTS * (i + 1) });
  const handOuts = (s: Scaler, d: readonly string[], i: number, withIt: boolean, o: ArmOptions = {}): Promise<FightOut[]> => x.stressed.outs(withIt ? decks(s, d).with : decks(s, d).without, { ...o, gauntlet: handFights(i) });
  const fillerOf = async (s: Scaler): Promise<{ readonly hands: readonly (readonly string[])[]; readonly growths: readonly HandRead[] }> => {
    let n = Math.min(x.shape.hands, x.shape.handsMost);
    const growths: HandRead[] = [];
    const growth = async (b: Build, outs: readonly FightOut[]): Promise<number> => readingOf(cardsOf(b), outs, await baseFor(b), x.shape, x.seed).growth;
    for (;;) {
      const hands = handsTo(n);
      // A batch of hands at once, so its fights spread over the workers; each with the scaler and without it.
      const from = growths.length;
      const fresh = hands.slice(from);
      const outs = await Promise.all(fresh.flatMap((d, i) => [handOuts(s, d, from + i, true), handOuts(s, d, from + i, false)]));
      for (const [i, d] of fresh.entries()) growths.push({ with: await growth(decks(s, d).with, outs[2 * i]!), without: await growth(decks(s, d).without, outs[2 * i + 1]!) });
      const h = handShare(growths, x.line);
      if (n >= x.shape.handsMost || shownUnder(h, x.startsShare) || h.lo >= x.startsShare) return { hands, growths };
      n = Math.min(x.shape.handsMost, n + x.shape.hands);
    }
  };
  const pooled = async (s: Scaler, hands: readonly (readonly string[])[], withIt: boolean, o: ArmOptions = {}): Promise<Reading> => {
    const outs = (await Promise.all(hands.map((d, i) => handOuts(s, d, i, withIt, o)))).flat();
    const sample = hands[0] === undefined ? decks(s, []).with : withIt ? decks(s, hands[0]).with : decks(s, hands[0]).without;
    return readingOf(cardsOf(decks(s, []).with), outs, await baseFor(sample), x.shape, x.seed);
  };
  /** The scaler's card with every count it reads held at nothing (shape.ts `flat`): what its height owes to its size. */
  const held = (s: Scaler): ArmOptions => ({ masks: [{ card: s.id, mode: "flat" }] });
  // Alone is read at one card more than the starter holds, and at more copies up to the lab's own reading of a card
  // (READ_COPIES) while it stays under the line: another copy of the same card is no arrangement (the second game's
  // Drive Home cleared the line at three copies, the starter's and two taken, with nothing beside them).
  const aloneOf = async (s: Scaler): Promise<{ reading: Reading; copies: number }> => {
    let best = { reading: await read(decks(s, []).with), copies: 1 };
    for (let k = 2; s.kind === "card" && k <= READ_COPIES && best.reading.growth < x.line; k++) {
      const r = await read(decks(s, Array.from({ length: k - 1 }, () => s.id)).with);
      if (r.growth > best.reading.growth) best = { reading: r, copies: k };
    }
    return best;
  };
  type First = { alone: Reading; copies: number; filler: Reading; fillerWithout: Reading; hands: readonly (readonly string[])[]; growths: readonly HandRead[]; flat: { readonly alone: Reading; readonly filler: Reading } | null };
  const first = new Map<string, First>();
  for (const s of x.census.scalers) {
    const a = await aloneOf(s);
    const fh = await fillerOf(s);
    const f: First = { alone: a.reading, copies: a.copies, filler: await pooled(s, fh.hands, true), fillerWithout: await pooled(s, fh.hands, false), hands: fh.hands, growths: fh.growths, flat: null };
    // A card read from core's operations that clears the line is read again with its counts held at nothing: if it
    // clears as well so, its height is its size, not a count. A module's card cannot be held so here (its data is the
    // module's), and keeps its reading.
    if (s.kind === "card" && s.by === "ops" && (f.alone.growth >= x.line || f.filler.growth >= x.line)) {
      const deck = decks(s, Array.from({ length: a.copies - 1 }, () => s.id)).with;
      f.flat = { alone: readingOf(cardsOf(deck), await x.stressed.outs(deck, held(s)), await baseFor(deck), x.shape, x.seed), filler: await pooled(s, fh.hands, true, held(s)) };
    }
    first.set(s.id, f);
  }
  const starts = new Set(x.census.scalers.filter((s) => startsAlone(first.get(s.id)!, x.line)).map((s) => s.id));
  x.log(`routes: alone and among filler read; starting by themselves at the line ${x.line}: ${[...starts].join(", ") || "none"}`);

  // Then partners. A self-starting scaler's are searched among every card (what multiplies it); any other's among the
  // cards that are not self-starting scalers (a route of its own). Each candidate first on the quick fights, then the
  // shortlist on the full ones, grown a card at a time while one adds beyond its own worth with an interval above zero.
  const reads: ScalerRead[] = [];
  for (const s of x.census.scalers) {
    const free = starts.has(s.id);
    const named = x.candidates(s);
    const cands = (s.by === "module" && named.length === 0 ? x.pool : named).filter((c) => c !== s.id && (free || !starts.has(c)));
    const gain = async (chosen: readonly string[], c: string, g?: Gauntlet): Promise<Est> => {
      const now = decks(s, chosen);
      const next = decks(s, [...chosen, c]);
      return gainOf(await lates(next.with, g), await lates(next.without, g), await lates(now.with, g), await lates(now.without, g));
    };
    const quick = await Promise.all(cands.map(async (c) => ({ c, gain: (await gain([], c, x.quick)).mean })));
    const shortlist = quick.filter((q) => q.gain > 0).sort((a, b) => b.gain - a.gain).slice(0, x.shape.shortlist).map((q) => q.c);
    // A partner is taken only once its gain holds on fights it was not picked on: the best of several noisy gains,
    // picked and judged on the same fights, padded a route with a partner that adds nothing at about half of seeds
    // (HP's check). A partner may be taken again, its next copy on the same terms: a scaler that counts copies of a kind
    // the player builds is arranged by the count rising (the second game's ask T4-routes-copies: Drive Home counts the
    // Cairns standing and read 3.99 with one where 17.75 with three).
    const again: Gauntlet = { ...x.stressed.gauntlet, seedBase: x.stressed.gauntlet.seedBase + CONFIRM_FIGHTS };
    let chosen: string[] = [];
    for (let step = 0; step < x.shape.partners; step++) {
      let best: { c: string; gain: Est } | null = null;
      for (const c of shortlist) {
        const g = await gain(chosen, c);
        if (g.lo > 0 && (best === null || g.mean > best.gain.mean)) best = { c, gain: g };
      }
      if (best === null || (await gain(chosen, best.c, again)).lo <= 0) break;
      chosen = [...chosen, best.c];
    }
    const pd = decks(s, chosen);
    const withP = await read(pd.with);
    const withoutP = await read(pd.without);
    // What it does beside each self-starting scaler, the one it lifts most: read only for a scaler with no route of its
    // own, which may ride one.
    let multiplies: ScalerRead["multiplies"] = null;
    if (!free && !(withP.growth >= x.line && withoutP.growth < x.line))
      for (const t of x.census.scalers.filter((y) => starts.has(y.id) && y.id !== s.id)) {
        const g = t.kind === "card" ? await gain([], t.id) : null;
        if (g !== null && (multiplies === null || g.mean > multiplies.gain)) multiplies = { id: t.id, growth: (await read(decks(s, [t.id]).with)).growth, gain: g.mean, lo: g.lo };
      }
    const f = first.get(s.id)!;
    // What arranging costs, for a scaler that is a route (it clears the line with its partners or with none).
    const cost = withP.growth >= x.line ? await costOf(x, decks(s, chosen).with, (d) => build(d, [], s.id), 1 + chosen.length, handsTo(x.shape.costHands)) : null;
    reads.push({ scaler: s, alone: f.alone, copies: f.copies, flat: f.flat, filler: { draws: f.hands, with: f.filler, without: f.fillerWithout, hands: f.growths }, partners: { cards: chosen, with: withP, without: withoutP, candidates: cands.length, among: free ? "every card" : "not self-starting" }, multiplies, cost });
    const h = handShare(f.growths, x.line);
    x.log(
      `routes: ${s.id} (${s.reads.join(", ")}): alone ${f.alone.growth.toFixed(2)}, filler ${f.filler.growth.toFixed(2)} (${h.started} of ${h.read} hands clear the line), partners [${chosen.join(", ")}] ${withP.growth.toFixed(2)} (without it ${withoutP.growth.toFixed(2)})${multiplies === null ? "" : `, beside ${multiplies.id} ${multiplies.growth.toFixed(2)}`}; ${cost === null ? "" : `pays turn ${cost.pays ?? "never"}`}`,
    );
  }
  return { base: baseReading, reads };
}

/**
 * The route's deck against filler decks of its size (the scaler and its partners replaced by cards drawn at random), on
 * the game's fights as they stand (no stress, whole fights) for what each wins, and on the stressed fights for when the
 * route's damage a turn catches up.
 */
async function costOf(x: MeasureInput, route: Build, fillerDeck: (cards: readonly string[]) => Build, size: number, draws: readonly (readonly string[])[]): Promise<Cost> {
  const fillerDecks = draws.map((d) => fillerDeck(Array.from({ length: size }, (_, i) => d[i % d.length]!)));
  const routeOuts = await x.plain.outs(route);
  const fillerOuts = (await Promise.all(fillerDecks.map((b) => x.plain.outs(b)))).flat();
  const a = curveOf(await x.stressed.outs(route));
  const fb = curveOf((await Promise.all(fillerDecks.map((b) => x.stressed.outs(b)))).flat());
  const last = x.shape.late[1];
  let pays: number | null = null;
  for (let t = last; t >= 1; t--) {
    if ((a.dealt[t - 1] ?? 0) >= (fb.dealt[t - 1] ?? 0)) pays = t;
    else break;
  }
  let lost = 0;
  let had = 0;
  for (let t = 1; t < (pays ?? last + 1); t++) {
    lost += Math.max(0, (fb.dealt[t - 1] ?? 0) - (a.dealt[t - 1] ?? 0));
    had += fb.dealt[t - 1] ?? 0;
  }
  // Of the fights that ended: one cut at the cap is neither won nor lost (HT's "not built" 5).
  const wonShare = (outs: readonly FightOut[]): number => outs.filter((o) => o.won).length / Math.max(1, outs.filter((o) => o.cut === undefined).length);
  return { pays, gives: had > 0 ? lost / had : 0, won: wonShare(routeOuts), wonFiller: wonShare(fillerOuts) };
}

/** The read decks of the strongest of several players' whole runs: its wins, or with fewer than `least` wins its runs that reached the furthest act. */
export function runsRead(players: readonly { readonly name: string; readonly records: readonly RunRecord[] }[], starter: readonly string[], least: number): RunsRead | null {
  if (players.length === 0) return null;
  const wins = (rs: readonly RunRecord[]) => rs.filter((r) => r.survived).length;
  const reach = (rs: readonly RunRecord[]) => rs.reduce((a, r) => a + r.fights.length, 0);
  const best = [...players].sort((a, b) => wins(b.records) - wins(a.records) || reach(b.records) - reach(a.records))[0]!;
  const won = best.records.filter((r) => r.survived);
  const far = Math.max(0, ...best.records.map((r) => r.fights.at(-1)?.act ?? 0));
  const read = won.length >= least ? won : best.records.filter((r) => r.survived || (r.fights.at(-1)?.act ?? 0) === far);
  const added = (cards: readonly string[]): string[] => {
    const left = new Map<string, number>();
    for (const c of starter) left.set(c, (left.get(c) ?? 0) + 1);
    const out: string[] = [];
    for (const c of cards) {
      const k = left.get(c) ?? 0;
      if (k > 0) left.set(c, k - 1);
      else out.push(c);
    }
    return out.sort();
  };
  return {
    player: best.name,
    players: players.map((p) => ({ name: p.name, runs: p.records.length, wins: wins(p.records) })),
    runs: best.records.length,
    wins: won.length,
    decks: read.map((r) => {
      const cards = r.build.deck.map(([c]) => c);
      return { seed: r.seed, won: r.survived, act: r.fights.at(-1)?.act ?? 0, cards: [...cards, ...r.build.relics].sort(), added: [...added(cards), ...r.build.relics] };
    }),
  };
}

export function describeCards(cards: readonly string[]): string {
  const n = new Map<string, number>();
  for (const c of cards) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n].sort().map(([c, k]) => (k > 1 ? `${k}x ${c}` : c)).join(", ");
}
