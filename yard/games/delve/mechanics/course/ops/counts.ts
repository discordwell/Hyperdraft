// Family `counts` (A3 r1; part P-counts): what the course counts, and the pool's ops that read a count (synthesis 12.2
// S10 to S14, S15b). Every count is read here and nowhere else (`countOf` in a Work, `fedCount` and `countAtLeaf` outside
// one), so a scaler, a lifter, a guard, the leaf and the words all read one number. The contract seat moved `rise`,
// `onCourse` and `fedCount` here from standing.ts (2026-12-12); P-counts built the rest (2026-12-12):
//   - S10: a light is a thing whose ops hold `light` (or that feeds `light`), counted while it stands on the course or
//     beside it; `feedsAs` counts a thing as that many of the kind it feeds (Heaped Cairn 2);
//   - S12: each `countDouble` standing doubles its kind's count, and a second one doubles it again (Mirror Stone; the
//     referee's finding 9 asked whether it does: it does, so a second copy is never a dead block, R3, L125);
//   - S14: a move with `footing` counts as one of its kind for the Work it is laid in, and so does everything standing on
//     the course that is none of it, for the cards to its right (Set the Foot; 2026-12-22), before the doubling;
//   - `edges` is the edges laid this Work that Temper counts (edges.ts `countedEdges`, as `temperBar` decides; A4 r2,
//     LN456: no card marks an edge), the one rule Temper's and Edge on Edge's counts share;
//   - `oreDug` and `oreBeyond` are the dig family's books (dig.ts `oreDugOf`, `oreBeyondOf`: LN167 R5's ore beyond the
//     seam's own with Mother Lode's second count, and in a Work each ore dug in it once), `oreLeft` the seam's, `marks` the
//     noise's marks, `foes` the foes standing, `dark` those not lit, `statuses` and `cracksFront` the front foe (all
//     through the port), and `kinds` the five kinds of L28 among the cards laid this Work and the things standing;
//   - `hand` is the cards left in the hand (`leftInHand`, 2026-12-22): those not laid this Work, junk among them.
//
// This file value-imports nothing that reads the pack (data.ts, words.ts, scales.ts, value.ts, ops/index.ts): work.ts
// and standing.ts import it first, and a cycle through the registry would read this family before it is defined. The
// leaf's price of a point of health and the measure's words are written out here, and test/pool/counts.test.ts holds
// each equal to its source.

import type { Built, Count, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, InHand, OpOf, Tier } from "../../types.ts";
import { TIER_NAMES } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import type { Settled } from "../tiers.ts";
import { settled, sizeAt, stepsAt } from "../tiers.ts";
import type { Reading } from "../value.ts";
import type { Say } from "../words.ts";
import { is } from "./family.ts";
import type { Family, WorkCtx } from "./family.ts";
import { oreBeyondOf, oreDugOf } from "./dig.ts";
import { countedEdges } from "./edges.ts";

/** The rise of a count (round 5): k(k+1)/2, so 0, 1, 3, 6, 10 for k = 0..4; nothing for a count under one. */
export function rise(k: number): number {
  return k <= 0 ? 0 : (k * (k + 1)) / 2;
}

/** Whether a thing is under no foe's shield, where it would do nothing (2026-12-22, types.ts `Built.under`). */
export const works = (b: Built): boolean => b.under !== true;

/** A thing that stands on the course now: on a block (`at` >= 0), not lying flat, and under no foe's shield. Beside the course is not on it. */
export const onCourse = (b: Built): boolean => b.at >= 0 && !b.flat && works(b);

/** A thing that stands, on the course or beside it (a thing beside the course is never flat). */
const stands = (b: Built): boolean => b.at < 0 || onCourse(b);

/**
 * How many lights a card is at its own metal, `own`: what its `light` op says (absent: one), none for a card without one.
 * One with `fallen` is one more for each foe that has fallen this fight, before it was set too (Glowworm Jar, 2026-12-22).
 */
export const lightsOf = (c: CourseState, d: CourseCardData, own: Tier): number =>
  d.ops.reduce((n, op) => (op.op === "light" ? n + stepsAt(op.n ?? 1, own) + (op.fallen === true ? (c.fallen ?? 0) : 0) : n), 0);

/**
 * Whether a card is a light (S10): its ops hold `light`. The one test of a light: every reader of light (the count below,
 * `isLit`, the leaf, the players' records) asks it (A4 r2, LN444).
 */
export const isLight = (d: CourseCardData): boolean => d.ops.some((op) => op.op === "light");

/**
 * Whether a card is a wall: it stands with a wall's health (its face says "Wall"), or it feeds the kind `wall`. A4 r2
 * integrator (2026-12-19, LN443, LN448; the A3 r2 true-text C6): Raise the Fold wears "Wall 10" and Pen Them In, which
 * counts "each wall standing on the course", left it out.
 */
export const isWall = (d: CourseCardData): boolean => d.feeds === "wall" || d.wall !== undefined;

/** The free blocks next to a thing on the course: none, one or two. */
export const freeBeside = (c: CourseState, w: Built): number =>
  [w.at - 1, w.at + w.width].filter((b) => b >= 0 && b < c.len && !c.built.some((x) => x.at >= 0 && x.at <= b && b < x.at + x.width)).length;

/** Whether a card is a wall the Fold counts and Topple throws down: every wall but a Fold. */
export const isOtherWall = (d: CourseCardData): boolean => isWall(d) && !d.ops.some((op) => op.op === "foldMend");

/**
 * How many of `kind` a card counts as at its own metal, `own`, while it stands (S10): the lights it is; its `feedsAs`
 * (absent 1) for the kind it feeds; one for a wall, and one Cairn for a wall under Dovetail Gauge (`alsoCairn`).
 */
export function feedWeight(c: CourseState, d: CourseCardData, kind: FeedKind, own: Tier): number {
  if (kind === "light") return lightsOf(c, d, own);
  if (d.feeds === kind) return stepsAt(d.feedsAs ?? 1, own);
  return (kind === "wall" ? isWall(d) : d.alsoCairn === true) ? 1 : 0;
}

/** Where a thing counts toward `kind`: a Cairn or a wall on the course and not flat; a light there or beside it (S10). */
const countsAt = (b: Built, kind: FeedKind): boolean => (kind === "light" ? stands(b) : onCourse(b));

/**
 * S12: what each thing of `kind` counts as for the doublers standing: two for one `countDouble` of the kind, four for two,
 * and so on. A doubler counts where it stands, on the course or beside it.
 */
export function doubling(c: CourseState, data: (card: string) => CourseCardData, kind: FeedKind): number {
  let m = 1;
  for (const b of c.built) if (stands(b) && data(b.card).ops.some((op) => op.op === "countDouble" && op.count === kind)) m *= 2;
  return m;
}

/** How many lights a thing is while it stands, before the doubling: its own, and the one a wall holds for a Lamp Niche. */
export const lightWeight = (c: CourseState, data: (card: string) => CourseCardData, b: Built): number => feedWeight(c, data(b.card), "light", b.tier) + (b.lamp === true ? 1 : 0);

/**
 * The things of `kind` standing, each by its weight, before the doubling. A fight lit for the fight (`litAlways`: Sun-Stone,
 * a fight the kit's colour lights) holds one light of its own, with no card (A4 r2, LN444: one count for light), and so
 * does each foe that carries a lamp, while it stands (2026-12-22, the Stair Watch).
 */
function standingWeight(c: CourseState, data: (card: string) => CourseCardData, kind: FeedKind): number {
  let n = kind === "light" ? (c.litAlways ? 1 : 0) + Object.values(c.foes ?? {}).filter((f) => f.lamp === true).length : 0;
  for (const b of c.built) if (countsAt(b, kind) && !(kind === "light" && b.dark === true)) n += kind === "light" ? lightWeight(c, data, b) : feedWeight(c, data(b.card), kind, b.tier);
  return n;
}

/**
 * Whether a thing standing is a light: its card is one (`isLight`), or it is a wall that holds a Lamp Niche's light (A4
 * r3, LN468: `Built.lamp`, counted while the wall stands).
 */
export const lightStands = (b: Built, data: (card: string) => CourseCardData): boolean => stands(b) && b.dark !== true && (isLight(data(b.card)) || b.lamp === true);

/**
 * How many things of kind `kind` stand now (`feeds`; S10, S12): a Cairn built to the left of the card that reads it in
 * the same Work counts (the Work built it first), one laid to its right does not yet, and neither does one lying flat, or
 * a drystone wall at no health (it has left `c.built`). A Cairn or a wall counts on the course; a light on the course or
 * beside it. Each counts by its weight (`feedsAs`), doubled for each doubler of its kind standing. A footing is a Work's
 * and is not here (`countOf`).
 */
export function fedCount(c: CourseState, data: (card: string) => CourseCardData, kind: FeedKind): number {
  return standingWeight(c, data, kind) * doubling(c, data, kind);
}

/**
 * The lights lit (A4 r2, 2026-12-18, LN444, the owner: "we should probably have a single system for light ... how many
 * lights do you have going at any given turn"): the one count of light. Every light on the course or beside it, each by
 * its weight (Moonstone two), the fight's own light (`litAlways`) as one, all doubled for each Mirror Stone. Every card
 * that makes a light or reads lights reads this number (`countOf`, `countAtLeaf`), the foes are lit while it is above
 * nothing (`isLit`), and the fight page shows it on Wren's side (client, LN444 "show this on the left").
 */
export const lightsLit = (c: CourseState, data: (card: string) => CourseCardData): number => fedCount(c, data, "light");

/** Whether every foe is lit (2.11): a light is lit (`lightsLit`). The meadow's front foe in Wren's own lamp is the place's rule, not a light (work.ts `litFoe`). */
export const isLit = (c: CourseState, data: (card: string) => CourseCardData): boolean => lightsLit(c, data) > 0;

/** A road's kind as a person says it (round 5; types.ts `FeedKind`): one, and several. */
// The integrator (2026-12-12; P-mason's join 3, synthesis T4): the Fold and Pen Them In count every wall (Turf Wall,
// Gate Hurdle and Rampart among them), so the counted word is "wall", not the starter's Drystone Wall alone.
export const FED_WORDS: Readonly<Record<FeedKind, readonly [string, string]>> = { cairn: ["Cairn", "Cairns"], wall: ["wall", "walls"], light: ["light", "lights"] };

/** The thing that reads a count in a Work: what it stands as (for `own`) and its last block (a footing counts to its right). */
export type Reader = { readonly built: Built | null; readonly end: number };

/** What a kind's count reads of a Work: the course, the row laid and the cards' data. */
export type Counting = { readonly c: CourseState; readonly row: WorkCtx["row"]; readonly r: Pick<WorkCtx["r"], "data"> };

/** How many of `kind` count for the reader as the Work stands: `fedCount`, and what a footing laid to its left adds (the page reads Drive Home's count by it too). */
export const kindCount = (x: Counting, kind: FeedKind, self?: Pick<Reader, "end">): number => (standingWeight(x.c, x.r.data, kind) + footings(x, kind, self)) * doubling(x.c, x.r.data, kind);

/**
 * S14: what the footings of `kind` laid this Work to the left of the reader (every one laid, when no reader is named) add
 * to the count: one each, and one for each thing standing on the course that counts for none of the kind (Set the Foot;
 * 2026-12-22). A second footing makes nothing count twice.
 */
function footings(x: Counting, kind: FeedKind, self?: Pick<Reader, "end">): number {
  const feet = x.row.filter((l) => l.data.footing === kind && (self === undefined || l.at + l.width - 1 < self.end)).length;
  if (feet === 0) return 0;
  return feet + x.c.built.filter((b) => onCourse(b) && feedWeight(x.c, x.r.data(b.card), kind, b.tier) === 0).length;
}

// ---- L28's kinds: a Cairn, a wall, an edge, a light and a Cracks card ------------------------------------------------

/** The kinds `kinds` counts (Tinker's Kit, L28): a bounded variety count, a limit that stays (the referee's finding 9). */
export const VARIETY = ["cairn", "wall", "edge", "light", "cracks"] as const;
export type Variety = (typeof VARIETY)[number];

/** The ops a card fires, its `onBuild`, `onFace` and a `spendOre`'s `then` among them. */
export function allOps(d: CourseCardData): CourseOp[] {
  const out: CourseOp[] = [];
  const walk = (ops: readonly CourseOp[]): void => {
    for (const op of ops) {
      out.push(op);
      if (op.op === "spendOre") walk(op.then);
    }
  };
  walk(d.ops);
  walk(d.onBuild ?? []);
  walk(d.onFace ?? []);
  return out;
}

/** Whether a card gives Cracks: an op that puts it on or doubles it, or a wall whose bite is Cracks. */
function givesCracks(d: CourseCardData): boolean {
  if (d.wall?.bites?.status === "cracks") return true;
  return allOps(d).some(
    (op) => (op.op === "status" || op.op === "statusPer" || op.op === "statusOnHits" || op.op === "statusByNext" || op.op === "copyStatus" || op.op === "carryStatus" || op.op === "double") && op.status === "cracks",
  );
}

/** The kinds of L28 a card is. */
export function varietyOf(d: CourseCardData): Variety[] {
  const out: Variety[] = [];
  if (d.feeds === "cairn" || d.footing === "cairn" || d.alsoCairn === true) out.push("cairn");
  if (isWall(d) || d.footing === "wall") out.push("wall");
  if (d.kind === "edge") out.push("edge");
  if (isLight(d) || d.footing === "light") out.push("light");
  if (givesCracks(d)) out.push("cracks");
  return out;
}

/** How many different kinds of L28 the cards hold; `edge`, one of them is an edge this Work, whatever its kind (Draw the Edge). */
const kindsAmong = (ds: readonly CourseCardData[], edge = false): number => new Set([...ds.flatMap(varietyOf), ...(edge ? (["edge"] as const) : [])]).size;

// ---- the count, in a Work and outside one ------------------------------------------------------------------------------

/** The cards left in the hand (2026-12-22), left to right: those not laid this Work (a laid move stays in the hand until the turn's end). */
export const leftInHand = (x: Pick<WorkCtx, "port" | "w">): readonly InHand[] => x.port.hand().filter((h) => !x.w.laidNow.has(h.uid));

/** The front foe's count of something the port reads, or 0 with no foe standing. */
const front = (x: WorkCtx, read: (foe: number) => number): number => {
  const f = x.front();
  return f === undefined ? 0 : read(f);
};

/** A count as the Work reads it now (types.ts `Count`). `self` is the thing that reads it: its number for `own`, its last block for a footing. */
export function countOf(x: WorkCtx, count: Count, self?: Reader): number {
  switch (count) {
    case "cairn":
    case "wall":
    case "light":
      return kindCount(x, count, self);
    case "edges":
      return countedEdges(x);
    case "oreDug":
      return oreDugOf(x.c);
    case "oreBeyond":
      return x.w.ore;
    case "oreLeft":
      return x.c.seam.ore;
    case "marks":
      return x.port.marks();
    case "foes":
      return x.port.foes().length;
    case "dark":
      return x.port.foes().length - x.foes("lit").length;
    case "statuses":
      return front(x, (f) => x.port.statuses(f));
    case "cracksFront":
      return front(x, (f) => x.port.stacks(f, "cracks"));
    case "hand":
      return leftInHand(x).length;
    case "lost":
      return (x.c.lost ?? 0) + (x.c.wallsLost ?? 0);
    case "kinds":
      return kindsAmong([...x.row.map((l) => l.data), ...x.c.built.filter(stands).map((b) => x.r.data(b.card))], x.edges.some((n) => n > 0));
    case "own":
      return self?.built?.n ?? 0;
  }
}

/** What the leaf knows of the fight beside the course (value.ts `Board`): the foes standing. */
export type LeafFight = { readonly foes: number };

/**
 * A count as the leaf reads it on the course as it stands (value.ts `opYield`), `n` the reading thing's own number. No
 * Work is running there, so no footing and no edge laid counts, and the counts the port alone knows (the noise's marks,
 * the foes in the dark, the front foe's statuses and Cracks, the hand, the foes' last turn) read 0: no card that stands reads one (content/pool/skeleton.ts), and one that
 * did would need the leaf's `Reading` to carry it. `foes` reads `fight` when given.
 */
export function countAtLeaf(c: CourseState, data: (card: string) => CourseCardData, count: Count, n: number, fight?: LeafFight): number {
  switch (count) {
    case "cairn":
    case "wall":
    case "light":
      return fedCount(c, data, count);
    case "oreDug":
      return oreDugOf(c);
    case "oreBeyond":
      return oreBeyondOf(c);
    case "oreLeft":
      return c.seam.ore;
    case "own":
      return n;
    case "foes":
      return fight?.foes ?? 0;
    case "kinds":
      return kindsAmong(c.built.filter(stands).map((b) => data(b.card)));
    case "edges":
    case "marks":
    case "dark":
    case "statuses":
    case "cracksFront":
    case "hand":
    case "lost":
      return 0;
  }
}

// ---- the words ---------------------------------------------------------------------------------------------------------

const NUMBER_WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;
/** A small count as a person says it (words.ts `numberWord`, written out: a value import of words.ts closes a cycle). */
const numberWord = (k: number): string => NUMBER_WORDS[k] ?? String(k);
const tiersWord = (n: number): string => (n === 1 ? "a tier" : `${n} tiers`);

/** What the words of a count need from the card's words (words.ts `Say`): the cards an edge is, and the bar an edge Temper counts clears. */
export type CountSay = Pick<Say, "edges" | "starter" | "t">;

/** The bar an edge clears to count, as a card says it (standing.ts `counted` under `temperBar`); none under "every". */
const barWords = (t: CourseTuning, starter: Tier): string => (t.temperBar === "place" ? "as hard as the seam here or harder" : `${TIER_NAMES[starter + 1] ?? "past the starter's metal"} or better`);

/**
 * A count as a person says it, one and several: "Cairn standing on the course" and "Cairns standing on the course". The
 * one is said after "for each" (words.ts `hitPer`), the several after a number ("with two lights set this fight").
 * Each count's words are its own, so the plan's `scalesSaid` tells them apart; `say` names the edges and the bar.
 */
export function countNouns(count: Count, say?: CountSay): readonly [string, string] {
  switch (count) {
    case "cairn":
    case "wall":
      return [`${FED_WORDS[count][0]} standing on the course`, `${FED_WORDS[count][1]} standing on the course`];
    case "light":
      // A3 r2 (the true-text C10): it reads the lights now, on the course or beside it, not a tally of those set. A4 r2
      // (2026-12-18, LN444): the one count of light is said by one name, "lights lit", on every card and on the screen.
      return ["light lit", "lights lit"];
    case "edges": {
      if (say === undefined || say.t.temperBar === "every") return ["edge you lay this Work", "edges you lay this Work"];
      const bar = barWords(say.t, say.starter);
      return [`${say.edges} you lay this Work that is ${bar}`, `${say.edges} you lay this Work that are ${bar}`];
    }
    case "oreDug":
      return ["ore dug this fight", "ore dug this fight"];
    // What it counts from before the Work is a sentence of its own (`ORE_BEFORE`).
    case "oreBeyond":
      return ["ore this Work", "ore this Work"];
    case "oreLeft":
      return ["ore left in the seam", "ore left in the seam"];
    case "marks":
      return ["time the dark has heard you this fight", "times the dark has heard you this fight"];
    case "foes":
      return ["foe standing", "foes standing"];
    case "dark":
      return ["foe in the dark", "foes in the dark"];
    case "statuses":
      return ["different status on the front foe", "different statuses on the front foe"];
    case "kinds": {
      // The integrator (2026-12-12; LN159, `cards.words`): "an edge", the keyword whose tooltip names the edges, in place
      // of every edge by name (Tinker's Kit said itself in 48 words).
      const list = "a Cairn, a wall, a light, an edge, a card giving Cracks";
      return [`kind laid or standing this Work (${list})`, `kinds laid or standing this Work (${list})`];
    }
    case "cracksFront":
      return ["Cracks on the front foe", "Cracks on the front foe"];
    case "lost":
      return ["health the foes' last turn took from you and your walls", "health the foes' last turn took from you and your walls"];
    case "hand":
      return ["card left in your hand", "cards left in your hand"];
    case "own":
      return ["time it has fired this fight", "times it has fired this fight"];
  }
}

/** What the count `oreBeyond` takes from before this Work, after the words of the hit that reads it (Burst the Vein). */
export const ORE_BEFORE = "Earlier ore counts if beyond the seam's own";

/** The words a count is said in after "for each" (words.ts reads them for `hitPer`): "ore dug this fight". */
export function countWords(count: Count, say?: CountSay): string {
  return countNouns(count, say)[0];
}

/** `k` of a count, as a person says it: "one Cairn standing on the course", "two lights set this fight". */
const countedWords = (k: number, nouns: readonly [string, string]): string => `${numberWord(k)} ${k === 1 ? nouns[0] : nouns[1]}`;

// ---- the ops -----------------------------------------------------------------------------------------------------------

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
const FOE_HP = 0.6;

/** The measure's word for each count (scales.ts `SCALES`), written out; test/pool/counts.test.ts holds each to its source. */
export const SCALE_OF: Readonly<Record<Exclude<Count, "own">, ScaleWord>> = {
  cairn: "course:Cairns standing on the course",
  wall: "course:drystone walls standing on the course",
  light: "course:lights lit",
  edges: "course:edges laid this Work",
  oreDug: "course:ore dug this fight",
  oreBeyond: "course:ore dug beyond the seam's own this fight",
  oreLeft: "course:ore left in the seam",
  marks: "course:times the dark has heard you this fight",
  foes: "course:foes standing",
  dark: "course:foes in the dark",
  statuses: "course:different statuses on the front foe",
  kinds: "course:kinds laid or standing this Work",
  cracksFront: "course:Cracks on the front foe",
  hand: "course:cards left in the hand",
  lost: "course:health the foes' last turn took from you and your walls",
};

/** What an op that reads `count` grows with: its count's word; a thing's own number is the spike's `turns`, not the op's. */
const scaleOf = (count: Count): readonly ScaleWord[] => (count === "own" ? [] : [SCALE_OF[count]]);

/** S11: the tiers `tierPer` (its steps read, tiers.ts `settled`) gives for a count of `k`, counting from the `from`th: `per` a step, or rise of the steps. */
export function tierPerTiers(op: Settled<OpOf<"tierPer">>, k: number): number {
  const steps = Math.max(0, k - ((op.from ?? 1) - 1));
  return op.per === "rise" ? rise(steps) : op.per * steps;
}

/** S13: the Guard `guardRise` gives for a count of `k`, `m` its size at the card's tier: m times (base + rise(k)). */
export const guardRiseOf = (op: OpOf<"guardRise">, m: number, k: number): number => m * (op.base + rise(k));

/** The blocks a word reaches from a thing standing, at the leaf: next is the block after its last, if any; from beside the course, next none and right every block. */
export function reachedAtLeaf(at: "next" | "right", thing: Built, len: number): number {
  // The integrator (2026-12-12; P-lamplight's join 4): from beside the course "right" reaches every block (work.ts `reach`).
  if (thing.at < 0) return at === "right" ? len : 0;
  const after = Math.max(0, len - (thing.at + thing.width));
  return at === "next" ? Math.min(1, after) : after;
}

/** A count at the leaf as one of this family's ops reads it. */
const leafCount = (count: Count, n: number, r: Reading): number => countAtLeaf(r.c, r.data, count, n, r.b);

export const COUNT_OPS: Family<"tierPer" | "countDouble" | "guardPer" | "guardRise"> = {
  // S11 (Capstone, Read the Stones, Light the Room, Tinker's Kit): the cards it reaches fire higher by its count as it
  // fires, as `tier` lifts them, for this Work.
  tierPer: {
    part: "P-counts",
    fields: { at: is.where, count: is.counted, per: is.or(is.whole, is.word("rise")), from: is.opt(is.count) },
    fire: (op, x) => {
      const tiers = tierPerTiers(settled(op, x.s.tier), x.count(op.count, { built: x.self, end: x.end }));
      if (tiers <= 0) return;
      for (const b of x.reach(op.at, x.end)) x.w.gain[b]! += tiers;
    },
    words: (raw, s) => {
      const op = settled(raw, s.own);
      // The integrator (2026-12-12; LN167 R2): a thing that goes beside the course after its Work lifts every card after
      // it in the order the Work fires, to its right in its first Work and every card laid from beside (work.ts `reach`).
      const who = op.at === "next" ? "the next card" : s.beside ? "every card after it" : "every card to the right";
      const nouns = countNouns(op.count, s);
      const from = op.from ?? 1;
      if (op.per === "rise") {
        const at = (j: number) => tierPerTiers(op, from - 1 + j);
        return `${who} gains ${tiersWord(at(1))} with ${countedWords(from, nouns)}, ${at(2)} with ${numberWord(from + 1)}, ${at(3)} with ${numberWord(from + 2)}, and so on`;
      }
      const after = from <= 1 ? "" : from === 2 ? " after the first" : ` after the first ${numberWord(from - 1)}`;
      return `${who} gains ${tiersWord(op.per)} for each ${nouns[0]}${after}`;
    },
    // As `tier` is priced at the leaf (value.ts `opYield`): its tiers on each block it reaches, at one Work.
    worth: (op, n, thing, r) => FOE_HP * tierPerTiers(settled(op, thing.tier), leafCount(op.count, n, r)) * r.b.step * reachedAtLeaf(op.at, thing, r.c.len),
    scales: (op) => scaleOf(op.count),
  },
  // S12 (Mirror Stone): read while it stands, by every count of its kind (`doubling`); its fire does nothing more.
  countDouble: {
    part: "P-counts",
    fields: { count: is.feed },
    fire: () => undefined,
    words: (op) => `while it stands, every ${FED_WORDS[op.count][0]} counts twice. With two of these standing, four times, and so on`,
    // Its worth is in what its partners read: every count of its kind at the leaf is doubled while it stands (`fedCount`),
    // so the things standing that read the kind (Light the Room) are priced higher, and pricing it again would count it twice.
    worth: () => 0,
    // It grows with nothing of its own: it doubles the count another card grows with.
    scales: () => [],
  },
  // S13 (Hold the Split, Brace the Door, Dowsing): Guard of its size for each of its count.
  guardPer: {
    part: "P-counts",
    fields: { count: is.counted, size: is.size },
    fire: (op, x) => {
      const amount = sizeAt(x.r.t, op.size, x.tier) * x.count(op.count, { built: x.self, end: x.end });
      if (amount > 0) x.port.guard(amount);
    },
    words: (op, s) => `Guard ${sizeAt(s.t, op.size, s.tier)} for each ${countWords(op.count, s)}`,
    // As `guard` is priced at the leaf: what it gives, at most the foes' hits a turn.
    worth: (op, n, thing, r) => Math.min(sizeAt(r.t, op.size, thing.tier) * leafCount(op.count, n, r), r.b.threat),
    scales: (op) => scaleOf(op.count),
  },
  // S13 (Stand Behind the Stones): Guard of its size times (base + rise(count)), the count Drive Home's hits rise by.
  guardRise: {
    part: "P-counts",
    fields: { count: is.counted, size: is.size, base: is.nat },
    fire: (op, x) => {
      const amount = guardRiseOf(op, sizeAt(x.r.t, op.size, x.tier), x.count(op.count, { built: x.self, end: x.end }));
      if (amount > 0) x.port.guard(amount);
    },
    words: (op, s) => {
      const nouns = countNouns(op.count, s);
      const at = (k: number) => guardRiseOf(op, s.n(op.size), k);
      const steps = `${at(1)} with one, ${at(2)} with two, ${at(3)} with three, and so on`;
      return op.base > 0 ? `Guard ${at(0)}, more with each ${nouns[0]}: ${steps}` : `Guard for each ${nouns[0]}: ${steps}`;
    },
    worth: (op, n, thing, r) => Math.min(guardRiseOf(op, sizeAt(r.t, op.size, thing.tier), leafCount(op.count, n, r)), r.b.threat),
    scales: (op) => scaleOf(op.count),
  },
};
