// Family `counts` (A3 r1; part P-counts): what the course counts, and the pool's ops that read a count (synthesis 12.2
// S10 to S14, S15b). Every count is read here and nowhere else (`countOf` in a Work, `fedCount` and `countAtLeaf` outside
// one), so a scaler, a lifter, a guard, the leaf and the words all read one number. The contract seat moved `rise`,
// `onCourse` and `fedCount` here from standing.ts (2026-12-12); P-counts built the rest (2026-12-12):
//   - S10: a light is a thing whose ops hold `light` (or that feeds `light`), counted while it stands on the course or
//     beside it; `feedsAs` counts a thing as that many of the kind it feeds (Lamp Cairn);
//   - S12: each `countDouble` standing doubles its kind's count, and a second one doubles it again (Mirror Stone; the
//     referee's finding 9 asked whether it does: it does, so a second copy is never a dead block, R3, L125);
//   - `edges` is the edges laid this Work that Temper counts (edges.ts `countedEdges`, as `temperBar` decides; A4 r2,
//     LN456: no card marks an edge), the one rule Temper's and Edge on Edge's counts share;
//   - `oreDug` and `oreBeyond` are the dig family's books (dig.ts `oreCountedOf`, `oreBeyondOf`: LN167 R5's ore beyond the
//     seam's own with Mother Lode's second count, and in a Work each ore dug in it once), `oreLeft` the seam's, `marks` the
//     noise's marks, `foes` the foes standing, `dark` those not lit, `statuses` and `cracksFront` the front foe (all
//     through the port), and `kinds` the five kinds of L28 among the cards laid this Work and the things standing;
//   - `hand` is the cards left in the hand (`leftInHand`, 2026-12-22): those not laid this Work, junk among them.
//
// This file value-imports nothing that reads the pack (data.ts, words.ts, scales.ts, value.ts, ops/index.ts): work.ts
// and standing.ts import it first, and a cycle through the registry would read this family before it is defined. The
// leaf's price of a point of health and the measure's words are written out here: change each with its source.

import type { Built, Count, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, InHand, OpOf, Tier } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import type { Settled } from "../tiers.ts";
import { idleAt, settled, sizeAt, stepsAt } from "../tiers.ts";
import type { Reading } from "../value.ts";
import type { Say } from "../words.ts";
import { levels } from "../who.ts";
import { is, reachedDo } from "./family.ts";
import type { Family, WorkCtx } from "./family.ts";
import { oreBeyondOf, oreCountedOf } from "./dig.ts";
import { countedEdges } from "./edges.ts";

/** How often, in words, as words.ts says it. */
export const timesWord = (k: number): string => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);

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
 * integrator (2026-12-19, LN443, LN448; the A3 r2 true-text C6): Ring Wall wears "Wall 10" and Pen Them In, which
 * counts "each wall standing on the course", left it out.
 */
export const isWall = (d: CourseCardData): boolean => d.feeds === "wall" || d.wall !== undefined;

/**
 * Whether a card is a Cairn: by its own words, or a wall under Cairn Mortar (`alsoCairn`). Every reader of Cairns asks it.
 * Regression (2026-12-24): Landslide read the card's own words, so it neither counted such a wall nor threw it down.
 */
export const isCairn = (d: CourseCardData): boolean => d.feeds === "cairn" || d.alsoCairn === true;

/**
 * What a card is beside the blocks: no wall any more, if a Capstone sent one there that is a Cairn too. The rest it is and
 * does there as on its block (2026-12-26, BRIEF 5.180: a Capstone went on no such wall, though each is a Cairn for every
 * other card).
 */
export function besideBlocks(d: CourseCardData): CourseCardData {
  if (d.wall === undefined) return d;
  const { wall: _wall, feeds, ...rest } = d;
  return feeds === undefined || feeds === "wall" ? rest : { ...rest, feeds };
}

/** Whether a block of the course has nothing standing on it. */
const isFree = (c: CourseState, b: number): boolean => b >= 0 && b < c.len && !c.built.some((x) => x.at >= 0 && x.at <= b && b < x.at + x.width);
/** Whether the block to a thing's left is free, and the one to its right. */
export const freeLeft = (c: CourseState, w: Built): boolean => isFree(c, w.at - 1);
export const freeRight = (c: CourseState, w: Built): boolean => isFree(c, w.at + w.width);
/** The free blocks next to a thing on the course: none, one or two. */
export const freeBeside = (c: CourseState, w: Built): number => Number(freeLeft(c, w)) + Number(freeRight(c, w));

/** Whether another wall stands next to a thing on the course, with no block between. */
const wallBeside = (c: CourseState, data: (card: string) => CourseCardData, w: Built): boolean => c.built.some((o) => o !== w && onCourse(o) && isWall(data(o.card)) && (o.at + o.width === w.at || w.at + w.width === o.at));

/** Whether a wall gives Wren Guard for the health it gains now: a Rampart, with another wall next to it (`byWall`, 2026-12-23). */
export function guardsNow(c: CourseState, data: (card: string) => CourseCardData, w: Built): boolean {
  const { wall } = data(w.card);
  return wall?.guards === true && (wall.byWall !== true || wallBeside(c, data, w));
}

/** Whether a card is a wall Topple throws down: every wall but a Fold, as its own words say ("Ring Wall stays"). */
export const isOtherWall = (d: CourseCardData): boolean => isWall(d) && !d.ops.some((op) => op.op === "foldMend");

/**
 * How many of `kind` a card counts as at its own metal, `own`, while it stands (S10): the lights it is; its `feedsAs`
 * (absent 1) for the kind it feeds; one for a wall, and one Cairn for a wall under Cairn Mortar (`alsoCairn`).
 */
export function feedWeight(c: CourseState, d: CourseCardData, kind: FeedKind, own: Tier): number {
  if (kind === "light") return lightsOf(c, d, own);
  if (d.feeds === kind) return stepsAt(d.feedsAs ?? 1, own);
  return (kind === "wall" ? isWall(d) : isCairn(d)) ? 1 : 0;
}

/** A Cairn that stands: on the course, or beside it with a Capstone on it (2026-12-24). */
export const cairnStands = (b: Built): boolean => onCourse(b) || b.capped === true;

/** Where a thing counts toward `kind`: a wall on the course and not flat, a Cairn there or under its Capstone, a light there or beside it (S10). */
const countsAt = (b: Built, kind: FeedKind): boolean => (kind === "light" ? stands(b) : kind === "cairn" ? cairnStands(b) : onCourse(b));

/** The cards on a Heaped Cairn, each one Cairn more; 0 for any other thing. */
export const heapOn = (d: CourseCardData, b: Built): number => (d.ops.some((op) => op.op === "heap") ? b.n : 0);

/** What a thing counts as where it stands now, toward Cairns or walls, before the doubling: as its card does, and one Cairn more for each card on a Heaped Cairn (2026-12-24). */
export const countsAs = (c: CourseState, data: (card: string) => CourseCardData, kind: "cairn" | "wall", b: Built): number =>
  countsAt(b, kind) ? feedWeight(c, data(b.card), kind, b.tier) + (kind === "cairn" ? heapOn(data(b.card), b) : 0) : 0;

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
  for (const b of c.built) if (kind !== "light") n += countsAs(c, data, kind, b);
    else if (countsAt(b, kind) && b.dark !== true) n += lightWeight(c, data, b);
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
 * beside it. Each counts by its weight (`feedsAs`), doubled for each doubler of its kind standing.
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
// Swinging Gate and Rampart among them), so the counted word is "wall", not the starter's Drystone Wall alone.
export const FED_WORDS: Readonly<Record<FeedKind, readonly [string, string]>> = { cairn: ["Cairn", "Cairns"], wall: ["wall", "walls"], light: ["light", "lights"] };

/** The thing that reads a count in a Work: what it stands as, for `own`. */
export type Reader = { readonly built: Built | null };

// ---- L28's kinds: a Cairn, a wall, an edge, a light and a Cracks card ------------------------------------------------

/** The kinds an offer reads off a card (offers.ts), so that one that needs a kind comes to a deck that has it. */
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
  if (isCairn(d)) out.push("cairn");
  if (isWall(d)) out.push("wall");
  if (d.kind === "edge") out.push("edge");
  if (isLight(d)) out.push("light");
  if (givesCracks(d)) out.push("cracks");
  return out;
}

/** The family an op does nothing without, of the two a run opens without: a Cairn, or Cracks. Null for an op of use alone. */
function needsFamily(op: CourseOp): "cairn" | "cracks" | null {
  if (op.op === "cairnfall" || (op.op === "tierPer" && op.count === "cairn")) return "cairn";
  // Brittle Ground adds to a foe that has some; Shatter hits for them.
  return (op.op === "hitStatus" || (op.op === "statusOnHits" && (op.from ?? 0) > 0)) && op.status === "cracks" ? "cracks" : null;
}

/** The family a card of the metal `own` can do nothing without (Landslide and Capstone a Cairn, Shatter and Brittle Ground Cracks), or null. */
export function onlyReads(d: CourseCardData, own: Tier): "cairn" | "cracks" | null {
  if (d.on === "cairn") return "cairn";
  const [first, ...more] = new Set(d.ops.filter((op) => !idleAt(op, own)).map(needsFamily));
  return first === undefined || more.length > 0 || d.feeds !== undefined ? null : first;
}

// ---- the count, in a Work and outside one ------------------------------------------------------------------------------

/** The cards left in the hand (2026-12-22), left to right: those not laid this Work (a laid move stays in the hand until the turn's end). */
export const leftInHand = (x: Pick<WorkCtx, "port" | "w">): readonly InHand[] => x.port.hand().filter((h) => !x.w.laidNow.has(h.uid));

/** The front foe's count of something the port reads, or 0 with no foe standing. */
const front = (x: WorkCtx, read: (foe: number) => number): number => {
  const f = x.front();
  return f === undefined ? 0 : read(f);
};

/** A count as the Work reads it now (types.ts `Count`). `self` is the thing that reads it: its number for `own`. */
export function countOf(x: WorkCtx, count: Count, self?: Reader): number {
  switch (count) {
    case "cairn":
    case "wall":
    case "light":
      return fedCount(x.c, x.r.data, count);
    case "edges":
      return countedEdges(x);
    case "oreDug":
      return oreCountedOf(x.c);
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
    case "own":
      return self?.built?.n ?? 0;
  }
}

/** What the leaf knows of the fight beside the course (value.ts `Board`): the foes standing. */
export type LeafFight = { readonly foes: number };

/**
 * A count as the leaf reads it on the course as it stands (value.ts `opYield`), `n` the reading thing's own number. No
 * Work is running there, so no edge laid counts, and the counts the port alone knows (the noise's marks,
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
      return oreCountedOf(c);
    case "oreBeyond":
      return oreBeyondOf(c);
    case "oreLeft":
      return c.seam.ore;
    case "own":
      return n;
    case "foes":
      return fight?.foes ?? 0;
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

/** What the words of a count need from the card's words (words.ts `Say`): the cards an edge is, and the bar an edge Temper counts clears. */
export type CountSay = Pick<Say, "edges" | "starter" | "t">;

/** The bar an edge clears to count, as a card says it (standing.ts `counted` under `temperBar`); none under "every". */
const barWords = (t: CourseTuning, starter: Tier): string => (t.temperBar === "place" ? "as hard as the seam here or harder" : `level ${starter + 1} or higher`);

/**
 * A count as a person says it, one and several: "Cairn" and "Cairns". The one is said after "per" (words.ts `hitPer`),
 * the several after a number ("with two lights").
 * Each count's words are its own, so the plan's `scalesSaid` tells them apart; `say` names the edges and the bar.
 */
export function countNouns(count: Count, say?: CountSay): readonly [string, string] {
  switch (count) {
    case "cairn":
    case "wall":
    case "light":
      // Which count (standing on the course; the lights lit there or beside it) is the keyword's of each to say, once for
      // every card that counts them.
      return FED_WORDS[count];
    case "edges": {
      if (say === undefined || say.t.temperBar === "every") return ["tool you lay this turn", "tools you lay this turn"];
      const bar = barWords(say.t, say.starter);
      return [`${say.edges} you lay this turn that is ${bar}`, `${say.edges} you lay this turn that are ${bar}`];
    }
    case "oreDug":
      // It says both, for ore shaken loose is no dig (LN563; 2026-12-26, BRIEF 5.180).
      return ["ore dug or shaken loose this fight", "ore dug or shaken loose this fight"];
    // What it counts from before the Work is the keyword "beyond the seam"'s to say.
    case "oreBeyond":
      return ["loose ore", "loose ore"];
    case "oreLeft":
      return ["ore left in the seam", "ore left in the seam"];
    case "marks":
      return ["time the dark has heard you", "times the dark has heard you"];
    case "foes":
      return ["foe", "foes"];
    case "dark":
      return ["foe in the dark", "foes in the dark"];
    case "statuses":
      return ["different status on the foe", "different statuses on the foe"];
    case "cracksFront":
      return ["Crack on the front foe", "Cracks on the front foe"];
    case "lost":
      return ["health last turn took from you and your walls", "health last turn took from you and your walls"];
    case "hand":
      return ["card left in hand", "cards left in hand"];
    case "own":
      return ["turn it has stood", "turns it has stood"];
  }
}

/** The words a count is said in after "per" (words.ts reads them for `hitPer`): "Cairn". */
export function countWords(count: Count, say?: CountSay): string {
  return countNouns(count, say)[0];
}

/** `k` of a count, as a person says it: "one Cairn", "two lights". */
const countedWords = (k: number, nouns: readonly [string, string]): string => `${numberWord(k)} ${k === 1 ? nouns[0] : nouns[1]}`;

// ---- the ops -----------------------------------------------------------------------------------------------------------

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
const FOE_HP = 0.6;

/** The measure's word for each count (scales.ts `SCALES`), written out: change each with its source. */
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
  cracksFront: "course:Cracks on the front foe",
  hand: "course:cards left in the hand",
  lost: "course:health last turn took from you and your walls",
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
  // S11 (Capstone, Read the Stones, Light the Room, Bit of Everything): the cards it reaches fire higher by its count as it
  // fires, as `tier` lifts them, for this Work.
  tierPer: {
    part: "P-counts",
    fields: { at: is.where, count: is.counted, per: is.or(is.whole, is.word("rise")), from: is.opt(is.count) },
    fire: (op, x) => {
      const tiers = tierPerTiers(settled(op, x.s.tier), x.count(op.count, { built: x.self }));
      if (tiers <= 0) return;
      for (const b of x.reach(op.at, x.end)) x.w.gain[b]! += tiers;
    },
    words: (raw, s) => {
      const op = settled(raw, s.own);
      // The integrator (2026-12-12; LN167 R2): a thing that goes beside the course after its Work lifts every card after
      // it in the order the Work fires, to its right in its first Work and every card laid from beside (work.ts `reach`). 2026-12-23: Light the Room's words as asked.
      const nouns = countNouns(op.count, s);
      const from = op.from ?? 1;
      if (op.per === "rise") {
        const at = (j: number) => tierPerTiers(op, from - 1 + j);
        return `with ${countedWords(from, nouns)}, ${op.at === "next" ? "the next card gains" : s.beside ? "cards after it gain" : "cards to its right gain"} ${levels(at(1))}; with ${numberWord(from + 1)}, ${at(2)}`;
      }
      const past = from <= 1 ? "" : ` past ${numberWord(from - 1)}`;
      return `${reachedDo(op.at, "gain", levels(op.per))} per ${nouns[0]}${past}`;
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
    holds: true,
    words: (op) => `every ${FED_WORDS[op.count][0]} counts twice`,
    // Its worth is in what its partners read: every count of its kind at the leaf is doubled while it stands (`fedCount`),
    // so the things standing that read the kind (Light the Room) are priced higher, and pricing it again would count it twice.
    worth: () => 0,
    // It grows with nothing of its own: it doubles the count another card grows with.
    scales: () => [],
  },
  // S13 (Crumbling Blows, Brace the Door, Behind the Ore): Guard of its size for each of its count.
  guardPer: {
    part: "P-counts",
    fields: { count: is.counted, size: is.size },
    fire: (op, x) => {
      const amount = sizeAt(x.r.t, op.size, x.tier) * x.count(op.count, { built: x.self });
      if (amount > 0) x.port.guard(amount);
    },
    words: (op, s) => `Guard ${sizeAt(s.t, op.size, s.tier)} per ${countWords(op.count, s)}${s.each}`,
    // As `guard` is priced at the leaf: what it gives, at most the foes' hits a turn.
    worth: (op, n, thing, r) => Math.min(sizeAt(r.t, op.size, thing.tier) * leafCount(op.count, n, r), r.b.threat),
    scales: (op) => scaleOf(op.count),
  },
  // S13 (Behind the Cairns): Guard of its size times (base + rise(count)), the count Drive Home's hits rise by.
  guardRise: {
    part: "P-counts",
    fields: { count: is.counted, size: is.size, base: is.nat },
    fire: (op, x) => {
      const amount = guardRiseOf(op, sizeAt(x.r.t, op.size, x.tier), x.count(op.count, { built: x.self }));
      if (amount > 0) x.port.guard(amount);
    },
    words: (op, s) => {
      const nouns = countNouns(op.count, s);
      const at = (k: number) => guardRiseOf(op, s.n(op.size), k);
      return `Guard ${op.base > 0 ? `${at(0)}, ` : ""}${at(1)} with one ${nouns[0]}, ${at(2)} with two`;
    },
    worth: (op, n, thing, r) => Math.min(guardRiseOf(op, sizeAt(r.t, op.size, thing.tier), leafCount(op.count, n, r)), r.b.threat),
    scales: (op) => scaleOf(op.count),
  },
};
