// The course's words: a card's text at a tier, built from its course data (X4b's `cardText`; DESIGN 6.4), the
// narration's words for the course's events (X4b's `tell`), and the text game's lines for the course's view. Section 3
// of docs/yard/delve/mechanic/synthesis.md is the wording these follow, in this world's names (its "What round 3
// changed"; the story's section 12): the keys keep the old words, a player reads the new. T4 round 4 says the three
// roads' counts (rounds 5 and 6, LN92) from course/standing.ts, and what stands beside the course. Owned by the T4 unit
// "course".

import type { CardDef, Game, Json, MechEvent, PartView, Words } from "../../../../packages/core/src/index.ts";
import { starterTier } from "../../../../packages/core/src/index.ts";
import type { BehindView, Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, FoeState, JoinView, Place, Size, StatusWord, Tier, WallData, Who, Whole } from "../types.ts";
import { COURSE, FROM_HAND, TIER_NAMES } from "../types.ts";
import type { Counted } from "./forecast.ts";
import { noiseNumber, noiseTuning } from "../noise/tuning.ts";
import { lightsSaid, sidesSaid } from "./cards-now.ts";
import { cardData, cardWidth } from "./data.ts";
import { isLent, risesWith } from "./deals.ts";
import { PIECE } from "./names.ts";
import { FED_WORDS, countNouns, countWords, guardRiseOf, tierPerTiers, timesWord } from "./ops/counts.ts";
import { isPoolOp, poolWords } from "./ops/index.ts";
import { REACHED, reachedDo } from "./ops/family.ts";
import { oneOf } from "./ops/status.ts";
import { driveTimes, foldGives, goesBeside, perCount, temperMore, temperStep, toppleHits } from "./standing.ts";
import type { Tells } from "./tells.ts";
import { courseTuning } from "./tuning.ts";
import { faceTiers, keptData } from "./keepsakes.ts";
import { amountAt, digAt, idleAt, settled, sizeAt } from "./tiers.ts";
import { WHO_WORDS, giveWords, hitWords, levels } from "./who.ts";

/**
 * A card's or a standing thing's tier in words (as asked, 2026-12-23: "one thing, one name"): the noun is "level", the verb
 * "raise", and a metal's name (`tierName`) belongs to the ore alone.
 */
export const levelName = (tier: number): string => `level ${tier}`;

/** What a raise is called: "Raise Pick to level 2". A card whose name begins with the verb says it once: "Ring Wall to level 2". */
export const raiseName = (name: string, to: number): string => `${/^Raise\b/.test(name) ? "" : "Raise "}${name} to ${levelName(to)}`;

const ofEachOre = (t: Pick<CourseTuning, "seamMetal">, first: string, level: (metal: number) => number): string => {
  const said = t.seamMetal.map((m, i) => `${tierName(m)}${i === 0 ? first : ""} level ${level(m)}`);
  return `${said.slice(0, -1).join(", ")} and ${said.at(-1)}`;
};
/** What level digs each ore, and how high each raises a card: a level is a number, so an ore's metal alone does not say it (as asked, 2026-12-23). */
export const digNeeds = (t: Pick<CourseTuning, "seamMetal" | "digReach">): string => ofEachOre(t, " ore takes", (m) => m - t.digReach);
export const oreRaises = (t: Pick<CourseTuning, "seamMetal">): string => ofEachOre(t, " ore raises a card as high as", (m) => m);

/** The name of an ore's metal: wood to roots-metal, then "roots-metal +N" past it. */
export function tierName(tier: number): string {
  return TIER_NAMES[tier] ?? `${TIER_NAMES[TIER_NAMES.length - 1]} +${tier - (TIER_NAMES.length - 1)}`;
}

/** The place's name as the screen says it, by its key (`fell` is the meadow, `salt` the caves, `hall` the King's Country). */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "the meadow", salt: "the caves", hall: "the King's Country" };

export { levels };
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const NUMBER_WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;
/** A small count as a person says it ("two"); exported for the rules' sentences, which read the tuning as the cards do. */
export const numberWord = (k: number): string => NUMBER_WORDS[k] ?? String(k);
/** That a raise is one card's, where the deck holds more just like it, before what the raise costs (2026-12-28, a player by hand: with three of a card and one line for them, she could not tell whether all three rise). */
export const ofAlike = (alike: number): string => (alike > 1 ? `It raises one of your ${numberWord(alike)}. ` : "");
export { timesWord };

/** The noise one ring and one dug ore make, in noise (not the tuning's units). */
export type NoiseWords = { readonly ring: number; readonly ore: number };
const ONE_NOISE: NoiseWords = { ring: 1, ore: 1 };

/** The noise a ring and an ore make in this game, as the noise's tuning sets them. */
export function noiseWords(game: Game): NoiseWords {
  const n = noiseTuning(game);
  return { ring: n.ring / n.unit, ore: n.ore / n.unit };
}

/**
 * A course with `k` things of `kind` standing and nothing else, so a road's words read its count by standing.ts's own
 * functions, the ones the Work fires (`driveTimes`, `foldGives`), and never by a copy of their sums.
 */
function standingWith(kind: FeedKind, k: number): { readonly c: CourseState; readonly data: (card: string) => CourseCardData } {
  const built: Built[] = Array.from({ length: Math.max(0, k) }, (_, i) => ({ uid: i, card: kind, tier: 0, at: i, width: 1, health: 1, flat: false, n: 0 }));
  const data: CourseCardData = kind === "light" ? { kind: "stands", ops: [{ op: "light" }] } : { kind: "stands", feeds: kind, ops: [] };
  return { c: { built } as unknown as CourseState, data: () => data };
}

/** The starter's tier when a caller gives none: stone, as the pack's and the fixture's (core `Tuning.starterTier`). `cardText` passes the game's. */
const STONE: Tier = 1;

/**
 * What a card's words need to know beside its op: whether it is a spike, what its number grows by at each fire,
 * whether it moves beside the course after its Work, the cards an edge is (Temper's word), and the starter's tier, which
 * the edges Temper counts clear under `temperBar` "raised".
 */
export type Say = {
  readonly spike: boolean;
  readonly grows: number;
  readonly beside: boolean;
  readonly edges: string;
  readonly starter: Tier;
  /** A3 r1: the tier the words are said at, the tuning, and a Size at that tier (a family's `words` reads them). */
  readonly tier: Tier;
  /** The card's own metal, which its steps go by. */
  readonly own: Tier;
  readonly t: CourseTuning;
  /** A Size at the tier the words are said at; a whole number or its steps at the card's own metal (tiers.ts `amountAt`). */
  readonly n: (s: Size | Whole) => number;
  /** The card's name, where its words call it by it (the Hatchet). */
  readonly name?: string;
  /** The ops are done once, as the card is laid (`onBuild`), which the words before them say. */
  readonly laying?: true;
  /** What an act of a thing that stands ends on, since it does it at each Work: " each turn"; empty for a card that acts once. */
  readonly each: string;
  /** The noise one ring makes in this game (`noiseWords`), so a card that rings says the game's noise (P-noise, open 2). */
  readonly ring?: number;
};

/**
 * One op's words at a tier, without the last full stop: a verb and its number first, for somebody who knows the genre and
 * nothing of this game (asked for so, 2026-12-23: a stranger pointed at nearly every card, and the words they then found
 * were new too). The rule under a word is its keyword's (wiki/terms.ts).
 */
function opText(op: CourseOp, tier: number, t: CourseTuning, say: Say): string {
  const { n } = say;
  // A3 r1: a pool op's words are its family's (ops/index.ts).
  if (isPoolOp(op)) return poolWords(op, say);
  switch (op.op) {
    // "Hit 5" is a hit on the front foe, as the mark over it shows; every other foe is named (who.ts `hitWords`).
    case "hit":
      return `${hitWords(op.who, n(op.size))}${op.perStatus === undefined ? "" : `, +${n(op.perStatus.per)} per ${oneOf(op.perStatus.status)} on it`}${say.each}${op.overflow === undefined ? "" : `. What is left over hits the next foe${op.overflow === 1 ? "" : ` ${timesWord(op.overflow)} as hard`}, and so on`}${op.refires === true ? ". If it falls, hit again" : ""}`;
    case "hitStanding": {
      // T3 round 5 (promise 25; synthesis 2.4, section 3): its count is the Cairns standing as it fires. A3 r1 B2 and the
      // true-text judge's T5: its hits are separate, so it says one hit's size and how many it makes (1, 2, 4, 7, 11 for
      // 0 to 4); that each lands on the foe as it stands is rule course.hits's.
      const times = (k: number) => {
        const s = standingWith(op.count, k);
        return driveTimes(op, s.c, s.data);
      };
      return `${hitWords(op.who, n(op.size))}, ${times(0) === 1 ? "" : `${timesWord(times(0))}, `}${timesWord(times(1))} with one ${FED_WORDS[op.count][0]}, ${timesWord(times(2))} with two`;
    }
    case "hitPer": {
      // A3 r1 S15b: `per` may be a Size at the card's tier, and every count but a spike's own is said by ops/counts.ts.
      const per = typeof op.per === "number" ? op.per : n(op.per);
      // A3 r2 (the true-text C3): one hit of the count times its size, said as one hit, since a rider reads each hit.
      // One that climbs says its first two counts, as Drive Home does: the row's forecast says the count it has.
      const each = op.climbs === true ? `${perCount(op, 1, per)} with one ${countWords(op.count)}, ${perCount(op, 2, per)} with two` : `${per} per ${countWords(op.count)}`;
      // Burst the Vein: the ore it blows up is what it has just shaken loose, and all the loose ore before it.
      if (op.burns === true) return `blow it up: ${perCount(op, 1, per)} to ${WHO_WORDS[op.who]}, ${perCount(op, 2, per)} with two`;
      if (op.count !== "own") return `${hitWords(op.who, each)}${say.each}`;
      // A spike that grows (Struck Lode): its first hit and what each turn adds.
      if (say.spike && say.grows > 0) return `${hitWords(op.who, per * say.grows)}, +${per * say.grows} each turn`;
      return hitWords(op.who, `${per} per ${countWords(op.count)}`);
    }
    case "guard":
      return `Guard ${n(op.size)}${say.each}`;
    case "tier":
      return reachedDo(op.at, "gain", levels(n(op.n)));
    case "twice":
      return reachedDo(op.at, "activate", "twice");
    case "widen": {
      // When the block comes, and that a turn's draw grows with the course (T5 r4 looker-first-timer F9 (a), (b)).
      const [block, card] = [`+${op.n} ${op.n === 1 ? "block" : "blocks"}`, `+${op.n} ${op.n === 1 ? "card" : "cards"}`];
      // A card that brings it as it is laid says the block alone, and its keyword the card (2026-12-24: 22 words were too many for Rocking Stone).
      return say.laying === true ? block : t.draw === "over" ? `from next turn, ${block} and ${card}` : `from next turn, ${block}`;
    }
    case "muffle":
      return op.at === "next" ? "a dig in the next block is silent" : "digs to its right are silent";
    case "topple": {
      // A3 r1 (synthesis 7; the true-text judge's T4): the walls the Fold counts, so not the Fold. A reader, 2026-12-25: with
      // that left to a keyword, one laid it for a Ring Wall that then stood. What their total is of, the keyword says.
      // Whom they hit is the hit's to say before it (Topple's own).
      if (t.toppleWalls === 1) return "throw down the wall on its left: it hits for its health";
      const last = toppleHits(op, t, 1, say.own);
      return `throw walls to its left, each for their total${last === 1 ? "" : `, the last ${timesWord(last)}`}. Ring Wall stays`;
    }
    case "stone": {
      // False Dawn (synthesis section 3; T3 round 3): it stops a night thing as dawn would; the op keeps its key. A3 r1
      // (the true-text judge's T15): on any other foes (Cave-In) the words are not False Dawn's, and a hit of 0 is not said.
      const hit = n(op.size);
      const takes = hit > 0 ? ` and takes ${hit}` : "";
      return op.who === "night" ? `night things lose their next move${hit > 0 ? ` and take ${hit}` : ""}` : `${WHO_WORDS[op.who]} loses its next move${takes}`;
    }
    case "light": {
      // 2026-12-22 (LN442, LN444): a light says that it is one, since every card that counts lights counts it.
      const lights = n(op.n ?? 1);
      return op.fallen === true ? `${lights === 1 ? "a light" : `${numberWord(lights)} lights`}, and one more per fallen foe` : lights === 1 ? "also a light" : `counts as ${numberWord(lights)} lights`;
    }
    case "edgeTier": {
      // Temper (round 5; LN92 (4)). A3 r1 (bold B1; the true-text judge's T2 and T3; LN159, the card's words were 78 at
      // tier 1 over the 40 a card holds): it names edges, a term whose pop-up says which cards they are
      // (wiki/terms.ts), and says its tiers for the edges to its right (standing.ts `temperTiers`). looker-rules R4:
      // the count has no top, so the words go on past three. That a second Temper's lift adds and that an edge dug on the
      // face counts are rule course.temper-row's. A4 r2 (2026-12-18; LN449, LN456): it counts the edges, not a mark.
      // 2026-12-23 (`temperGrows`): its step in the Work it is laid, and what each Work after adds.
      const step = (k: number) => temperStep(t, k, say.own);
      const same = t.temperShape === "same";
      const more = temperMore(t, 1, say.own);
      const on = more === 0 ? "" : `, and ${more} more each turn`;
      // Pass It Down (deals.ts `passedDown`): the next card alone, by the edges it counts as.
      if (op.at === "next") return `if the next card is a tool, it gains ${levels(step(1))}${same ? "" : " per tool it counts as"}${on}`;
      const counted = t.temperBar === "every" ? "tool" : t.temperBar === "place" ? "tool as hard as the seam" : `tool of ${levelName(say.starter + 1)} or higher`;
      const where = say.beside ? ["you lay", "laid"] : ["to its right", "there"];
      // A4 r2 (2026-12-18; LN456): flat steps add the same for each edge, so the card says that one number.
      const per = same ? "" : t.temperShape === "flat" ? ` per ${counted} ${where[1]}` : ` with one ${counted} ${where[1]}, ${step(2)} with two`;
      const line = `tools ${where[0]} gain ${levels(step(1))}${per}${on}`;
      // A1 r1 verifier finding 11: what it does in the Work it is laid in decides where it goes in the row, so an arm
      // that waits says so, short (rule course.temper-row); as decided it waits for nothing and says nothing more.
      const set = t.temperSet === "waits" ? "It lifts nothing in the turn you lay it" : t.temperSet === "fewer" ? "In the turn you lay it, it lifts one step less" : null;
      return set === null ? line : `${line}. ${set}`;
    }
    case "foldMend": {
      // Ring Wall, with no other wall: what more walls give is the keyword's (wiki/terms.ts `fold`), the row's own line
      // for the walls that stand (client/table.tsx `opLine`), and rule course.fold-strike's.
      const gives = foldGives(op, standingWith(op.count, 0).c, standingWith(op.count, 0).data, t, null) * sizeAt(t, { m: 1, plus: 0 }, tier);
      const out = [`a card left of a wall heals it ${gives}${op.who === null ? "" : `, one right of it hits ${op.who === "front" ? "" : `${WHO_WORDS[op.who]} for `}${gives}`}`];
      // Fork mason-blow's topple-fold.
      if (t.toppleFold > 0) out.push(`While it stands, Topple hits for the walls' health ${timesWord(t.toppleFold)} more for each wall it throws down`);
      return out.join(". ");
    }
    // Loose ore rings once a fire while `lodeHeard` holds: the keyword "ore loose" says so, for every card that shakes some.
    case "loose":
      return `shake ${n(op.n)} ore loose`;
    case "oreHits":
      // One hit for all the ore of a dig, so what is added to a hit is added once (a reader, 2026-12-25).
      return `digs hit for ${op.per} per ore`;
  }
}

/**
 * What an op adds to the sentence of the op before it, or null for one that says itself: the tiers a raise gives the next
 * card beside what a lifter does (tiers.ts `LIFT`), and the Guard or the stacks a card gives beside those it counts.
 */
function addedTo(before: CourseOp, op: CourseOp, say: Say): string | null {
  if (op.op === "tier" && "at" in before) {
    const n = say.n(op.n);
    // Both reach the same cards: one sentence.
    if (before.at === op.at) {
      if (before.op === "tierPer") return `, and ${n} more`;
      if (before.op === "twice") return ` and ${op.at === "next" ? "gains" : "gain"} ${levels(n)}`;
      if (before.op === "spread" || before.op === "repeat") return `. It gains ${levels(n)}`;
      if (before.op === "tierKeep") return `, and ${levels(n)} now`;
    } else if (op.at === "next") {
      if (before.op === "tier" || before.op === "tierPer") return `, the next one ${n} more`;
      if (before.op === "twice") return `, and the next one gains ${levels(n)}`;
    }
  }
  // Light the Room: the next card always, and from so many lights on every card after it, on top of that. Short, since a list and a slab hold every word of a card.
  if (op.op === "tierPer" && op.per === "rise" && before.op === "tier" && before.at === "next") {
    const from = op.from ?? 1, all = (k: number) => `+${tierPerTiers(settled(op, say.own), k)}`;
    return `. With ${numberWord(from)} ${countNouns(op.count, say)[1]}, all ${all(from)}; with ${numberWord(from + 1)}, ${all(from + 1)}`;
  }
  if (op.op === "tierPer" && op.per !== "rise" && op.from === undefined && before.op === "tier") {
    // Read the Stones: every card a level, the next one more for each Cairn. Night Eyes: the next card a level, and more for each foe in the dark.
    if (before.at === "right" && op.at === "next") return `. The next one gains ${say.n(op.per)} more per ${countWords(op.count, say)}`;
    if (before.at === op.at) return `, +${say.n(op.per)} per ${countWords(op.count, say)}`;
  }
  // 2026-12-22: Gatepost's walls gain health, and meet every hit from the front. What is left of one that breaks a wall goes on.
  if (op.op === "unbatter" && before.op === "mendWalls" && before.at === op.at) return op.at === "next" ? ". It takes reaching hits" : ". They take reaching hits";
  if (before.op === "guard") {
    if (op.op === "reachToWalls") return " behind your walls. Spare Guard hits back";
    if (op.op === "guardPer") return `, +${say.n(op.size)} per ${countWords(op.count)}`;
    if (op.op === "guardIfDigs") return `, ${say.n(op.size)} more if ${op.at === "next" ? "the next card" : "a card to its right"} digs`;
  }
  if (before.op === "hit" && before.overflow === undefined && before.perStatus === undefined && before.refires !== true) {
    // A second hit on the same foe (Hammer, Cairn Hammer): "twice", or what it is for.
    if (op.op === "hit" && op.who === before.who && opText(op, say.tier, say.t, say) === opText(before, say.tier, say.t, say)) return op.who === "front" ? " twice" : ", twice";
    if (op.op === "hitPer" && op.who === before.who && op.after !== true && op.climbs !== true && op.count !== "own") return `, then ${typeof op.per === "number" ? op.per : say.n(op.per)} per ${countWords(op.count)}`;
    if (op.op === "status" && op.who === before.who) return ` and give ${op.who === "front" ? "" : "it "}${say.n(op.stacks)} ${statusName(op.status)}`;
    // Cave-In: the foes it has just hit.
    if (op.op === "stone" && op.who === before.who && op.who === "every" && say.n(op.size) === 0) return ". They lose their next move";
  }
  // Heirloom: that it comes back a level higher is said where it comes back (`fieldText`).
  if (op.op === "tierKeep" && op.at === "self") return "";
  // 2026-12-22: a card that acts on the foe it has just named says no more than how much.
  if (before.op === "status" && before.who !== "self") {
    if (op.op === "double" && op.who === before.who && op.status === before.status) return `, then double its ${statusName(op.status)}`;
    if (op.op === "copyStatus" && before.who === op.from && op.status === before.status) return `. ${op.to === "every" ? "Every other foe" : cap(WHO_WORDS[op.to])} gains as many as the front one has`;
    if (op.op === "statusByNext" && op.stacks !== "dealt" && op.status === before.status) return `. Each hit of ${REACHED[op.at]} gives ${say.n(op.stacks)} more`;
    if (op.op === "hitStatus" && op.who === before.who && op.who === "front" && op.status === before.status && !op.clear) return op.per === 1 ? ". Hit for as many as the foe has" : null;
  }
  // Crust of Bread (2026-12-22): the hit is for all last turn took, her walls' part too, so that a turn she sat out behind them pays.
  if (op.op === "hitPer" && op.count === "lost" && op.per === 1 && before.op === "mend") return op.who === "front" ? ". Hit for them" : `. Hit ${WHO_WORDS[op.who]} for them`;
  if (op.op === "sand" && before.op === "thaw") return `, and this block and empty ones give ${levels(say.n(op.n))}`;
  if (op.op === "status" && before.op === "statusPer" && op.who === before.who && op.status === before.status) return `, and ${say.n(op.stacks)} more`;
  return null;
}

/**
 * Two ops, the second a hit, in a sentence that opens on the hit: what a card does first on its face is the number a player
 * looks for (as asked, 2026-12-23). Only where the words still say what happens before the hit. Null for any other two.
 */
function hitFirst(before: CourseOp, op: CourseOp, say: Say): string | null {
  if (before.op === "strip" && op.op === "hit" && op.who === before.who) {
    const [hit, whose] = [hitWords(op.who, say.n(op.size)), WHO_WORDS[op.who]];
    if (before.gain === true) return before.what === "rise" ? `${hit} plus ${whose}'s Rise, which you take` : null;
    return `${hit}. ${cap(whose)} loses its ${cap(before.what)} first`;
  }
  if (before.op === "status" && op.op === "hitStatus" && before.who === "front" && op.who === "front" && op.status === before.status && !op.clear && op.per !== 1)
    return `hit ${say.n(op.per)} per ${oneOf(op.status)}, after giving ${say.n(before.stacks)} more`;
  return null;
}

/** The ops a card opens on whatever its data's order, and the ones it ends on: what it does to a foe or for her is read before what else it does (as asked, 2026-12-23: what it does first comes first), its noise last. */
const PLACE: { readonly [K in CourseOp["op"]]?: number } = { guard: -1, hits: -1, noise: 1 };
const inOrder = (ops: readonly CourseOp[]): readonly CourseOp[] => [...ops].sort((a, b) => (PLACE[a.op] ?? 0) - (PLACE[b.op] ?? 0));

/** A card's ops in sentences, each without its last full stop: one that does nothing at the card's metal is left out, one that adds to the op before it is said in its sentence. */
function sentences(ops: readonly CourseOp[], tier: number, t: CourseTuning, say: Say): string[] {
  const out: string[] = [];
  let before: CourseOp | null = null;
  // Whether the last sentence is the op before's alone.
  let alone = false;
  for (const op of inOrder(ops)) {
    if (idleAt(op, say.own)) continue;
    const turned: string | null = before === null || !alone ? null : hitFirst(before, op, say);
    const added: string | null = before === null || turned !== null ? null : addedTo(before, op, say);
    if (turned !== null) out.splice(-1, 1, cap(turned));
    else if (added === null) out.push(cap(opText(op, tier, t, say)));
    else out.push(`${out.pop()!}${added}`);
    alone = turned === null && added === null;
    before = op;
  }
  return out;
}

/** How a thing that stands says that it does so at every Work. */
const EACH = " each turn";

/** What a card does at a tier, with nothing of where it stands or of its width: what the page says of a thing beside the course. */
export function doesText(data: CourseCardData, tier: number, t: CourseTuning, own: Tier = tier): string {
  const say: Say = { spike: data.kind === "spike", grows: data.spike?.grows ?? 0, beside: goesBeside(data, t), edges: "card that hits", starter: STONE, tier, own, t, n: (s) => amountAt(t, s, tier, own), each: EACH, ring: ONE_NOISE.ring };
  return sentences(data.ops, tier, t, say).map((x) => `${x}.`).join(" ");
}

/**
 * A spike's noise, on the card. Temper's follows `temperRings`. A ring is said at the noise the noise's tuning gives it,
 * Struck Lode's falling ore too, which rings (T5 r6 F4).
 */
function ringText(data: CourseCardData, t: CourseTuning, noise: NoiseWords): string | null {
  if (data.kind !== "spike" || data.spike === undefined) return null;
  const ring = noiseNumber(noise.ring);
  // T5 r9 looker-first-timer F5 (b): "and at each Work it lifts a card" read as a second effect; it is when it rings. The
  // words are as asked, 2026-12-23: "Noise 1 when it lifts."
  if (data.ops.some((o) => o.op === "edgeTier")) return t.temperRings ? `Noise ${ring} when it lifts` : `Noise ${ring} when laid`;
  return `Noise ${ring}`;
}

/**
 * Which takes a hit on Wren first, said on the card only under fork walls' other arm: as decided, Guard first, then
 * walls, is what Incoming's line says ("after your Guard and walls"), and every wall repeated it (T5 r4 looker-screen S30).
 */
const wallOrder = (t: CourseTuning): string | null => (t.wallsFirst ? "Hits on you strike walls before your Guard" : null);

/** A status as a card's face names it (types.ts `StatusWord`), capitalised: "Blinded". */
const statusName = (st: StatusWord): string => cap(st);

/**
 * A wall's numbers and its own rules (2.5; A3 r1 S16), short, since the wall's kind rule (it takes hits before your
 * health, and breaks at none) is the keyword "wall"'s (LN159): its health, with what `healthPer` gives it after the Work;
 * its gain; whom it bites; where it sends him; the Guard it gives (Rampart); and whether it stands up again. That Ring Wall does is said
 * by the word "Wall" alone (wiki/terms.ts `wall`): its card is full.
 */
function wallText(wall: WallData, tier: number, t: CourseTuning, spike: boolean): string[] {
  const n = (s: Size) => sizeAt(t, s, tier);
  const base = n(wall.health);
  const per = wall.healthPer;
  const gain = n(wall.mend);
  const gains = gain > 0 ? `, +${gain}${EACH}` : "";
  const out = [per === undefined ? `Wall ${base}${gains}` : `Wall ${base > 0 ? `${base}, +` : ""}${n(per.per)} per ${countWords(per.count)}${gains}`];
  if (wall.bites !== undefined) out.push(wall.bites.status === "blinded" ? `Blinds attackers${n(wall.bites.stacks) === 1 ? "" : ` ${timesWord(n(wall.bites.stacks))}`}` : `A foe that hits it gains ${n(wall.bites.stacks)} ${statusName(wall.bites.status)}`);
  if (wall.turns === true) out.push("A foe that hits it goes to the end of the line");
  // Its gains and not its health (a reader, 2026-12-25): it gains nothing in the Work it is laid.
  if (wall.guards === true) out.push(`${wall.byWall === true ? "Beside another wall, what" : "What"} it gains is your Guard too`);
  if (spike) return out;
  // 21 letters with its stop, one line on a phone's card: a letter more and Turf Wall has no room for its picture (2026-12-24).
  if (wall.fall === "flat" || (wall.fall === undefined && t.wallFlat === "keeps")) out.push("Stands up again if broken");
  else if (wall.fall !== "leaves" && t.wallFlat !== "leaves") out.push("Stands up again if broken, unless a card is laid over it");
  return out;
}

/**
 * A card's words at a tier (6.4's `cardText`), from its course data and the tuning's ladder. `edges` names the cards
 * Temper raises, as the hand names them; `starter` is the starter's tier (stone when not given; `cardText` passes the game's).
 * What the card does comes first, a verb and its number, then what it is counted as, when it leaves the fight, and its noise
 * (asked for so, 2026-12-23). A thing that stands says "each turn" of what it does at every Work, and no card says that it stays
 * or where: it is seen standing there.
 */
export function courseText(data: CourseCardData, tier: number, t: CourseTuning, edges = "card that hits", starter: Tier = STONE, noise: NoiseWords = ONE_NOISE, name?: string, own: Tier = tier): string {
  return `${saidOf(data, tier, t, edges, starter, noise, name, own).join(". ")}.`;
}

/** A card's sentences, each without its last full stop. */
function saidOf(data: CourseCardData, tier: number, t: CourseTuning, edges: string, starter: Tier, noise: NoiseWords, name: string | undefined, own: Tier): string[] {
  const parts: string[] = [];
  const spike = data.kind === "spike";
  const stands = spike || data.kind === "stands";
  const beside = goesBeside(data, t);
  const say: Say = { spike, grows: data.spike?.grows ?? 0, beside, edges, starter, tier, own, t, n: (s) => amountAt(t, s, tier, own), each: stands ? EACH : "", ring: noise.ring, ...(name === undefined ? {} : { name }) };
  if (data.wall !== undefined) {
    parts.push(...wallText(data.wall, tier, t, spike));
    const order = wallOrder(t);
    if (order !== null) parts.push(order);
    if (data.body !== undefined) parts.push(`If foes break it, it gets up with ${risesWith(sizeAt(t, data.wall.health, tier))} health`);
  }
  // What holds while it stands (Struck Lode's ore hits) after what it does; that it is a light among what it counts as. The
  // ore a spike shakes loose is its keyword's to say (wiki/terms.ts `struck`), and its noise its own.
  const lights = data.ops.filter((o) => o.op === "light");
  const steady = data.ops.filter((o) => o.op === "oreHits");
  const does = data.ops.filter((o) => o.op !== "oreHits" && o.op !== "light" && !(spike && o.op === "loose"));
  // S34: ops that fire once, as the thing is built.
  const built = sentences(data.onBuild ?? [], tier, t, { ...say, laying: true, each: "" });
  const only = data.wall === undefined && does.length === 0 && steady.length === 0;
  const grown = lights.some((o) => o.op === "light" && o.fallen === true);
  if (only && grown) parts.push(...sentences(lights, tier, t, say));
  else if (only && lights.length > 0 && data.feeds === undefined) parts.push("Light every foe, all fight", "You see their next moves");
  const acts = sentences([...does, ...steady], tier, t, say);
  parts.push(...(data.beside === true ? [...built, ...acts] : [...acts, ...built]));
  if (data.digs !== undefined) digText(parts, data, tier, t, say);
  if (data.edgesAs !== undefined) parts.push(`Counts as ${numberWord(data.edgesAs)} tools`);
  // Heirloom: back in the hand, and a level higher for each time it did its work.
  if (data.comesBack === true) {
    const up = data.ops.find((o) => o.op === "tierKeep" && o.at === "self");
    parts.push(`Returns next turn${up?.op === "tierKeep" ? `, ${levels(say.n(up.n))} higher` : ""}`);
  }
  const as = countsAs(data, say, name);
  if (only && data.feeds !== undefined && lights.length > 0) {
    // A thing that is a Cairn and a light and does nothing more (Lamp Cairn).
    const [c, l] = [say.n(data.feedsAs ?? 1), say.n((lights[0] as Extract<CourseOp, { op: "light" }>).n ?? 1)];
    parts.push(cap(`${c === 1 ? `a ${FED_WORDS[data.feeds][0]}` : `${numberWord(c)} ${FED_WORDS[data.feeds][1]}`} and ${l === 1 ? "a light" : `${numberWord(l)} lights`}`));
  } else {
    // Bit of Everything (2026-12-24): one sentence for both.
    const lit = only ? [] : sentences(lights, tier, t, say);
    if (as !== null) parts.push(as === "Also a Cairn" && lit[0] === "Also a light" ? "Also a Cairn and a light" : as);
    if (as !== "Also a Cairn" || lit[0] !== "Also a light") parts.push(...lit);
  }
  // A spike that grows and says no hit of its own (no pack card does): its number, plainly.
  if (spike && say.grows > 0 && !data.ops.some((o) => o.op === "hitPer" && o.count === "own")) parts.push(`It grows by ${say.grows}${EACH}, with no limit`);
  if (data.usedUp === true) parts.push("Once a fight");
  // The clause's words as asked, 2026-12-24.
  if (data.firstHand === true) parts.push("In your first hand");
  const ring = ringText(data, t, noise);
  if (ring !== null) parts.push(ring);
  // A card's own noise ends it, after what it counts as and when it leaves.
  const loud = parts.filter((x) => /^Noise \S+$/.test(x));
  return [...parts.filter((x) => !loud.includes(x)), ...loud];
}

/**
 * What a card that digs does on the last block in place of the rest of its words, said with the hit it is in place of: "Hit 5
 * or dig 2" (as asked, 2026-12-23: two sentences would promise both). What it does as it digs, and that it digs any ore, with it.
 */
function digText(parts: string[], data: CourseCardData, tier: number, t: CourseTuning, say: Say): void {
  const onFace = sentences(data.onFace ?? [], tier, t, say).map((x) => x.charAt(0).toLowerCase() + x.slice(1));
  const digs = `dig ${data.digs! * digAt(t, tier)}${data.deep === true ? " of any ore" : ""}${onFace.length === 0 ? "" : ` and ${onFace.join(" and ")}`}`;
  const at = parts.findIndex((x) => x.startsWith("Hit "));
  if (at === -1) parts.push(cap(digs));
  else parts[at] = `${parts[at]!}${/^Hit \d+$/.test(parts[at]!) && digs === `dig ${data.digs! * digAt(t, tier)}` ? "" : ","} or ${digs}`;
}

/** The words a face sets largest are at most this many letters. */
const FIRST = 10;
/** A sentence's opening as a face sets it largest, by what it opens on: the first thing said, and what is left of the sentence. */
const OPENS: readonly { readonly on: RegExp; readonly first: (m: RegExpExecArray) => readonly [string, string] }[] = [
  { on: /^(Hit|Guard|Wall|Dig) (\d+)(?:, | |$)(.*)$/, first: (m) => [`${m[1]} ${m[2]}`, m[3]!] },
  { on: /^Hit ((?:every|the last)[a-z ]*?) for (\d+)(.*)$/, first: (m) => [`Hit ${m[2]}`, `${m[1]}${m[3]}`] },
  { on: /^Give (\d+ [A-Z][a-z]+)(?:, | |$)(.*)$/, first: (m) => [m[1]!, m[2]!] },
  { on: /^Give (every[a-z ]*?|the last foe) (\d+ [A-Z][a-z]+)(.*)$/, first: (m) => [m[2]!, `${m[1]}${m[3]}`] },
  { on: /^(The next card|Cards to its right|Tools to its right) gains? (a|\d+) (levels?)(.*)$/, first: (m) => [`+${m[2] === "a" ? 1 : m[2]} ${m[3]}`, `${m[1]!.toLowerCase()}${m[4]}`] },
  { on: /^((?:The next card|Cards to its right) activates?) twice(.*)$/, first: (m) => ["Twice", `${m[1]!.toLowerCase()}${m[2]}`] },
  { on: /^Light (every foe.*)$/, first: (m) => ["Light", m[1]!] },
  // 2026-12-24: the cards that ask where they lie.
  { on: /^Hit for (\S+?)( times| of)? (the health .*)$/, first: (m) => [`Hit ${m[1]}${m[2] === " times" ? "×" : ""}`, `${m[2] === " of" ? "of " : ""}${m[3]}`] },
  { on: /^Guard hits (.*)$/, first: (m) => ["Guard hits", m[1]!] },
  { on: /^Level up (.*)$/, first: (m) => ["Level up", m[1]!] },
  { on: /^What lies on block (\d+) (.*)$/, first: (m) => [`Block ${m[1]}`, `what lies there ${m[2]}`] },
  { on: /^Keep (\d+ cards?) (.*)$/, first: (m) => [`Keep ${/\d+/.exec(m[1]!)![0]}`, `${m[1]!.replace(/^\d+ /, "")} ${m[2]}`] },
];

/** A card's words as its face sets them (client/card.tsx): the first thing it does, a verb and its number, and what is left, a sentence a line. */
export type FaceWords = { readonly first: string; readonly rest: readonly string[] };

/**
 * A card's face: its own words (`courseText`), the opening of the first sentence apart, so that a hand is read by those (as
 * asked, 2026-12-23). `first` is empty for a card that opens on neither a number nor one of the few words a player looks for.
 */
export function faceOf(said: string): FaceWords {
  const lines = said.replace(/\.$/, "").split(/\. /);
  const [open, ...more] = lines as [string, ...string[]];
  for (const o of OPENS) {
    const m = o.on.exec(open);
    if (m === null) continue;
    const [first, left] = o.first(m);
    if (first.length > FIRST) break;
    return { first, rest: [...(left === "" ? [] : [left]), ...more].map((x) => `${x}.`) };
  }
  return { first: "", rest: lines.map((x) => `${x}.`) };
}

/**
 * A card's face while it digs: the ore it takes in this Work, the largest, then what it does as it digs, and what of its own
 * words holds either way. 2026-12-23, as asked: "Dig 2" largest, "and nothing of a hit it will not make".
 */
export function digFace(name: string, { digs: _, onFace = [], ...data }: CourseCardData, took: number, tier: number, t: CourseTuning, own: Tier = tier): FaceWords {
  const does = sentences(onFace, tier, t, { spike: false, grows: 0, beside: false, edges: "", starter: STONE, tier, own, t, n: (s) => amountAt(t, s, tier, own), each: "", ring: ONE_NOISE.ring });
  return { first: `Dig ${took}`, rest: [...does, ...saidOf({ ...data, ops: [] }, tier, t, "", STONE, ONE_NOISE, name, own)].map((x) => `${x}.`) };
}

/** What a card's counts come to in the turn as it stands (client/table.tsx `LaidCounts`): each count it reads, the hits of a card whose hits climb (`times`), and what Wren's Rise adds to a hit that is one count's worth. */
type CountsNow = Counted & { readonly times?: number; readonly rise?: number };

/**
 * A card's face at a tier (client/card.tsx): the first thing it does, and the rest. With `now`, `first` of a card that opens on a
 * count is the number as it stands ("Hit 15"), and the line under it stays the rule ("5 per Cairn."). `name` is asked for, since
 * what a card counts as goes by it (`countsAs`). Regression (2026-12-24): a face said none, and Cairn Wall, a wall that is
 * also a Cairn, read as the Drystone Wall does.
 */
export function faceWords(name: string, data: CourseCardData, tier: number, t: CourseTuning, own: Tier = tier, now?: CountsNow): FaceWords {
  const said = courseText(data, tier, t, undefined, undefined, undefined, name, own);
  const first = now === undefined ? null : firstNow(data, tier, t, own, now);
  if (first === null || first.length > FIRST) return faceOf(said);
  // Whom it is on, then what one count gives: "every foe, 5 per light", for the number before it is the turn's own.
  const ruled = (x: string) => x.replace(/^(?:Hit|Guard|Give|Wall) /, "").replace(/^((?:every|the last)[a-z ]*?)(?: for)? (\d+)(?: [A-Z][a-z]+)? per /, "$1, $2 per ");
  return { first, rest: said.replace(/\.$/, "").split(/\. /).map((x, i) => `${i === 0 ? ruled(x) : x}.`) };
}

/** What the first op of a card comes to as its counts stand, in the words a face sets largest; null for one that counts nothing. */
function firstNow(data: CourseCardData, tier: number, t: CourseTuning, own: Tier, now: CountsNow): string | null {
  const n = (s: Size | Whole): number => amountAt(t, s, tier, own);
  const wall = data.wall?.healthPer;
  if (wall !== undefined) return now[wall.count] === undefined ? null : `Wall ${n(data.wall!.health) + n(wall.per) * now[wall.count]!}`;
  const [op, next] = inOrder(data.ops).filter((o) => !idleAt(o, own) && o.op !== "light" && o.op !== "oreHits" && o.op !== "reveal");
  if (op === undefined) return null;
  const k = "count" in op ? now[op.count as keyof Counted] : undefined;
  switch (op.op) {
    case "hitStanding":
      return now.times === undefined ? null : `Hit ${n(op.size)}${now.times === 1 ? "" : `×${now.times}`}`;
    case "hitPer":
      return k === undefined || op.count === "own" ? null : `Hit ${perCount(op, k, n(op.per)) + (k > 0 ? (now.rise ?? 0) : 0)}`;
    case "guardPer":
      return k === undefined ? null : `Guard ${n(op.size) * k}`;
    case "guardRise":
      return k === undefined ? null : `Guard ${guardRiseOf(op, n(op.size), k)}`;
    case "guard": {
      const more = next?.op === "guardPer" ? now[next.count] : undefined;
      return next?.op !== "guardPer" || more === undefined ? null : `Guard ${n(op.size) + n(next.size) * more}`;
    }
    case "statusPer":
      return k === undefined ? null : `${n(op.per) * k} ${statusName(op.status)}`;
    case "tier":
    case "tierPer": {
      // Light the Room: what it gives every card after it, once enough is lit; until then its words, the next card's level.
      if (op.op === "tier" && next?.op === "tierPer" && next.per === "rise" && next.at !== op.at) {
        const all = tierPerTiers(settled(next, own), now[next.count] ?? 0);
        return all === 0 ? null : `+${all} ${all === 1 ? "level" : "levels"}`;
      }
      const same = [op, next].filter((o) => o !== undefined && (o.op === "tier" || o.op === "tierPer") && o.at === op.at);
      if (!same.some((o) => o!.op === "tierPer" && now[o.count] !== undefined)) return null;
      const up = same.reduce((sum, o) => sum + (o!.op === "tier" ? n(o!.n) : o!.op === "tierPer" ? tierPerTiers(settled(o!, own), now[o!.count] ?? 0) : 0), 0);
      return `+${up} ${up === 1 ? "level" : "levels"}`;
    }
    default:
      return null;
  }
}

/**
 * What a card counts as beside what it does (S10): "Also a Cairn", "Counts as two Cairns". Null for a card whose name or
 * whose "Wall" says it.
 */
function countsAs(data: CourseCardData, say: Say, name?: string): string | null {
  const n = say.n(data.feedsAs ?? 1);
  const kind = data.feeds === "wall" && data.wall !== undefined && n === 1 ? undefined : data.feeds;
  if (kind !== undefined && n !== 1) return `Counts as ${numberWord(n)} ${FED_WORDS[kind][1]}`;
  if (kind !== undefined && name !== undefined && name !== FED_WORDS[kind][0]) return `Also a ${FED_WORDS[kind][0]}`;
  return data.alsoCairn === true ? `Also a ${FED_WORDS.cairn[0]}` : null;
}

/** Whether a card's numbers change with the tier it fires at, its own metal the same: a card lifted a tier says other words. */
export const tiered = (data: CourseCardData, t: CourseTuning): boolean => courseText(data, 1, t, undefined, undefined, undefined, undefined, 0) !== courseText(data, 0, t);

/** How much of a card of the metal `own` the row changes by firing it at `tier`: each of its numbers, some of them (its counts go by its metal), or none. */
export type Grows = "all" | "some" | "none";
export function growsTo(data: CourseCardData, own: Tier, tier: Tier, t: CourseTuning): Grows {
  const said = courseText(data, tier, t, undefined, undefined, undefined, undefined, own);
  return said === courseText(data, own, t) ? "none" : said === courseText(data, tier, t) ? "all" : "some";
}

/** Whether a raise from `tier` changes the card's words, and so one of its numbers: the forge makes no other. */
export const raiseTells = (data: CourseCardData, tier: number, t: CourseTuning): boolean => courseText(data, tier + 1, t) !== courseText(data, tier, t);

const toldOf = new WeakMap<Game, Map<string, boolean>>();
/** `raiseTells` for a card of the game, worked out once a card and tier: the forge asks it of the whole deck at every menu. */
export function raiseTold(game: Game, card: string, tier: number): boolean {
  let known = toldOf.get(game);
  if (known === undefined) toldOf.set(game, (known = new Map()));
  const key = `${card}@${tier}`;
  let told = known.get(key);
  if (told === undefined) {
    const data = cardData(game, card);
    known.set(key, (told = data !== null && raiseTells(data, tier, courseTuning(game))));
  }
  return told;
}

const neverOf = new WeakMap<object, Map<string, boolean>>();
/** Whether no raise changes the card at any tier (Struck Lode, Temper), worked out once a content's card. */
export function neverRaised(game: Game, card: string): boolean {
  let known = neverOf.get(game.content);
  if (known === undefined) neverOf.set(game.content, (known = new Map()));
  let never = known.get(card);
  if (never === undefined) {
    const data = cardData(game, card);
    const t = courseTuning(game);
    never = data !== null && !Array.from({ length: game.content.tuning.topTier ?? 1 }, (_, tier) => tier).some((tier) => raiseTells(data, tier, t));
    known.set(card, never);
  }
  return never;
}

/** Why such a card stands dim in the forge's list (client/bunk.tsx). 2026-12-23: these words as asked. Its own words do not say it: its right-click shows no raised face. */
export const NEVER_RAISED = "The forge can't raise it.";

/** The edges' names, worked out once a content's cards (data.ts `cardData`, the same): every card's words ask for them, and read over the whole pool each time they took a third of an observation. */
const edgesOf = new WeakMap<object, string>();

/** The cards an edge is, by name, as Temper's words say them ("Pick, Mattock, Sledgehammer or Chisel"; Drive Home is a move from T3 round 4). */
export function edgeNames(game: Game): string {
  const known = edgesOf.get(game.content.cards);
  if (known !== undefined) return known;
  const names = Object.values(game.content.cards)
    .filter((d) => d.type !== "junk" && cardData(game, d.id)?.kind === "edge")
    .map((d) => d.name);
  const said = names.length <= 1 ? (names[0] ?? "card that hits") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;
  edgesOf.set(game.content.cards, said);
  return said;
}

/** The place beside the hand where the cards that stay lie, her coat's pocket (BRIEF 5.182, 2026-12-26). */
export const POCKET_NAME = "Coat pocket";
/** What it says of itself where it `holds` so many cards and `lie` lie in it. */
export const pocketWords = (holds: number, lie: number): string =>
  lie === 0
    ? "A card you leave in here stays in your hand as the turn ends."
    : holds === 1
      ? "The card in here stays in your hand as the turn ends. Drag another card here to keep that one."
      : "The cards in here stay in your hand as the turn ends. Drag a card here to keep it.";

/** What a card the King lent says of itself (deals.ts `isLent`); its term says what it means (wiki/terms.ts `loan`). */
export const ON_LOAN = "On loan.";

/** What a wide card's words end on where no picture shows its width. A card's face says none: it is as wide as its blocks. */
export const takesBlocks = (width: number): string => `Takes ${width} blocks.`;

/**
 * X4b's `cardText`: the words of a card the course fires, at a tier; null for a card it does not lay. A wide card's end on
 * the blocks it takes, its only cost (rule course.width). `own` is the card's own metal where the row lifts it to `tier` (tiers.ts `amountAt`).
 */
export function cardText(game: Game, card: CardDef, tier: number, held: readonly string[] = [], own: Tier = tier): string | null {
  // Hard's Rubble is junk, and on no screen did it say what it does (T5 r3, LN32 (3)).
  if (card.type === "junk") return junkText(game, card);
  const printed = cardData(game, card.id);
  if (printed === null) return null;
  // The card as the Work reads it under the keepsakes held (A3 r2 fixer, the referee's F8; L52).
  const data = keptData(held, printed, card.id);
  const t = courseTuning(game);
  // A4 r2 (LN456): a card says the numbers of the tier it fires at under the keepsakes held (keepsakes.ts `faceTiers`).
  const width = cardWidth(card, data, t);
  return `${courseText(data, tier + faceTiers(held, card.id, data), t, edgeNames(game), starterTier(game), noiseWords(game), card.name, own)}${isLent(game, card.id) ? ` ${ON_LOAN}` : ""}${width > 1 ? ` ${takesBlocks(width)}` : ""}`;
}

/** A junk card's words: that it does nothing and goes once it is laid, and how long it stays. */
function junkText(_game: Game, card: Extract<CardDef, { type: "junk" }>): string {
  // A3 r2 (the true-text C9): Clear the Rubble takes it out of a fight, so what stays is the deck's.
  const leaves = card.leaves === "never" ? "It stays in your deck for good" : card.leaves === "act" ? "It leaves your deck when the act's boss falls" : "It leaves your deck when the fight ends";
  return `Does nothing. Once a fight. ${leaves}.`;
}

/** X4b's `tell`: the narration's words for one of the course's events, or null for another module's. */
export function tell(ev: MechEvent, _words: Words): string | null {
  if (ev.by !== COURSE) return null;
  const n = ev.n;
  switch (ev.ev) {
    case "built":
      return "A card stands on its block.";
    case "dug":
      return `Dug ${n} ore from the seam.`;
    case "quiet":
      return `${n} ore taken quietly.`;
    case "loosed":
      return `${n} ore is shaken loose.`;
    case "packed":
      return `${n} more ore is yours when you win.`;
    case "burnt":
      return `${n} ore goes up in the blast.`;
    case "rang":
      return "A spike rings.";
    case "walled":
      return `A wall took ${n}.`;
    case "flat":
      return "A wall falls. It stands up again.";
    case "broke":
      return "A wall breaks and goes to the discard pile; its block is free.";
    case "stood":
      return `A fallen wall stands up again with ${n} health.`;
    case "mended":
      return `A wall heals ${n}.`;
    case "robbed":
      return `A wall loses ${n}.`;
    case "wallHits":
      return "A wall hits a foe.";
    case "toppled":
      return n === 1 ? "A wall is thrown down." : `${n} walls are thrown down.`;
    case "cleared":
      return "A thing that stood is laid over and goes to the discard pile.";
    case "wentOut":
      return "The flaw in a block is gone.";
    case "downed":
      return "A thing that stood is thrown down, and goes to the discard pile.";
    case "heaped":
      return "The card laid on a Heaped Cairn is gone for the fight. The Cairn counts as one more.";
    case "reworked":
      return `The tool laid on the Anvil returns next turn, ${levels(n)} higher for the fight.`;
    case "gone":
      return "A burnt block is gone for the fight.";
    case "bridged":
      return `A hit of ${n} falls into the gap.`;
    case "dropped":
      return `A foe drops down the hole, to stand in your next fight with ${n} health.`;
    case "rolled":
      return "A thing that stands rolls on.";
    case "rolledOff":
      return `A thing that stood rolls off the end and hits every foe for ${n}.`;
    case "widened":
      return n === 1 ? "You gain a block." : `You gain ${n} blocks.`;
    case "shied":
      return "A night thing shies from the light and loses its next move.";
    // T4 round 4 (LN87: the owner saw Light the Room not go away): a thing that leaves its block is said to go.
    case "beside":
      return "A card leaves its block and stands beside the blocks.";
    case "stoned":
      return "A foe stops still and loses its next move.";
    case "fired":
    case "acted":
      return null;
    case "dugOn":
      return `You dig on for ${n} ore.`;
    // The close says it with the metal (index.ts `run.close`); this is the event with no words of its own.
    case "paid":
      return `The fight pays ${n} ore.`;
    case "nothing":
      return "A card's next block is empty: what it does to the next card does nothing.";
    case "alone":
      return n === 0 ? "Nothing is to a card's right: what it does to the cards on its right does nothing." : "No card to a card's right is one it changes, so what it does to them does nothing.";
    case "unfired":
      return `The fight is over, so ${n === 1 ? "the card to the right does not activate" : `the ${n} cards to the right do not activate`}.`;
    case "snapped":
      return `A foe snaps back at you for ${n}.`;
    case "passedOn":
      return `The ${n} Cracks of what fell go on to another foe.`;
    // A3 r1's events (types.ts COURSE_EVENTS), in plain words; `tellAbout` names what each is about.
    case "statused":
      return `${n} more of a status goes on.`;
    case "ticked":
      return `A status deals ${n} now.`;
    case "stripped":
      return `${n} is taken off.`;
    case "kept":
      return n === 1 ? "A card keeps a level for the rest of the fight." : `A card keeps ${n} levels for the rest of the fight.`;
    case "honed":
      return `A card gains ${levels(n)} each time it activates, for the rest of the fight.`;
    case "rebuilt":
      return `A thing that fell comes back to your hand next turn, ${levels(n)} higher for the rest of the fight.`;
    case "counted":
      return `What lies on one block activates ${timesWord(n)}.`;
    case "hunkered":
      return `A card does not activate: it gives Guard ${n}.`;
    case "sentBack":
      return "A foe goes to the end of the line.";
    case "barred":
      return "The door is braced for this turn.";
    case "thrown":
      return n === 1 ? "A Cairn is thrown down." : `${n} Cairns are thrown down.`;
    case "seamed":
      return `The seam gains ${n} ore.`;
    case "putBack":
      return `${n} ore goes back in the seam.`;
    case "thawed":
      return n === 1 ? "A frozen block thaws." : `${n} frozen blocks thaw.`;
    case "froze":
      return n === 1 ? "A block left empty freezes." : `${n} blocks left empty freeze.`;
    case "sanded":
      return n === 1 ? "A block is sanded for next turn." : `${n} blocks are sanded for next turn.`;
    case "drilled":
      return `A block is drilled: each hit from it also gives ${n} Cracks, all fight.`;
    case "gapped":
      return n === 1 ? "A card counts an empty block to its right." : `A card counts ${n} empty blocks to its right.`;
    case "tilts":
      return "A card that hits as the middle card is not the middle one, so it hits nobody.";
    case "stayed":
      return n === 1 ? "A card stays in your hand for next turn." : `${n} cards stay in your hand for next turn.`;
    case "drew":
      return n === 1 ? "You draw a card more next turn." : `You draw ${n} cards more next turn.`;
    case "spent":
      return `${n} ore is spent.`;
    case "short":
      return `Your pack holds ${n} ore, too little to spend: the card does nothing.`;
    case "healed":
      return `You heal ${n}.`;
    case "revealed":
      return "Every foe's next move shows.";
    // A4 r3 (LN468): the walls beside a Lamp Niche take its light.
    case "lamped":
      return n === 1 ? "A wall holds a light now, for as long as it stands." : `${n} walls hold a light now, for as long as they stand.`;
    case "again":
      return "Everything standing activates once more.";
    case "hushed":
      return `The noise falls by ${n}.`;
    case "raised":
      return "A card gains a level for good.";
    case "returned":
      return n === 1 ? "A card goes back to the King." : `${n} cards go back to the King.`;
    case "landed":
      return `A foe you felled joins your deck: a wall of ${n}.`;
    case "rose":
      return `A wall breaks and gets up with ${n} health.`;
    case "strewn":
      return `An empty block gives ${n} Guard.`;
    case "carried":
      return `What is left of the hit, ${n}, hits the next foe.`;
    case "fed":
      return n === 1 ? "The card still waiting heals you." : `The ${n} cards still waiting heal you.`;
    case "guardKept":
      return `${n} Guard stays from last turn.`;
    case "swung":
      return "A block breaks, and something hears it.";
    case "stirred":
      return n === 1 ? "A sleeper opens an eye." : `${n} sleepers open an eye.`;
    case "woke":
      return "A sleeper wakes.";
    case "fell":
      return n === 1 ? "A loose stone falls on you." : `${n} loose stones fall on you.`;
    case "climbed":
      return `The climb out is heard: ${n} noise.`;
    default:
      return null;
  }
}

/**
 * What a course event is about, by name (port.ts names the card, its block from 0, and the foe as the screen does), and
 * for the words that need them: the cards an edge is (Temper's), the noise one ring makes and the cards on a card's right.
 */
export type Named = { readonly card?: string; readonly block?: number; readonly foe?: string; readonly edges?: string; readonly ring?: number; readonly right?: number; /** The keepsake that did it. */ readonly relic?: string };

/**
 * A course event's words when the narration knows what it is about (T5 r3 looker-screen S17, looker-first-timer F9: "A
 * card stands on the course." named no card and no block); null leaves it to `tell`.
 */
export function tellAbout(ev: string, n: number, a: Named): string | null {
  const { card, foe } = a;
  const at = a.block === undefined ? "" : ` on block ${a.block + 1}`;
  // A piece of the King's house is no card of hers, and is gone (port.ts `toppled`). Regression (2026-12-26): the log sent it to the discard pile.
  const discarded = card === PIECE ? "" : " and goes to the discard pile";
  // What a keepsake does in the row, by its name (28 December 2026).
  if (a.relic !== undefined) {
    if (ev === "carried") return `${a.relic}: what is left of the hit, ${n}, hits ${foe ?? "the next foe"}.`;
    if (ev === "strewn") return `${a.relic}: ${a.block === undefined ? "an empty block" : `block ${a.block + 1} is empty, and`} gives ${n} Guard.`;
    if (ev === "fed") return `${a.relic}: ${n === 1 ? "the card still waiting heals" : `the ${n} cards still waiting heal`} you.`;
    if (ev === "guardKept") return `${a.relic}: ${n} Guard stays from last turn.`;
  }
  if (foe !== undefined) {
    // A3 r1: a status put on a foe, or dealt by one, names the foe.
    if (ev === "statused") return `${foe} gains ${n}${card === undefined ? "" : ` from ${card}`}.`;
    if (ev === "ticked") return `${foe} takes ${n}${card === undefined ? "" : ` from ${card}`}.`;
    if (ev === "stripped") return `${foe} loses ${n}.`;
    if (ev === "shied") return `${foe} shies from the light and loses its next move.`;
    if (ev === "stoned") return `${foe} stops still and loses its next move.`;
    if (ev === "snapped") return `${foe} snaps back at you.`;
    if (ev === "passedOn") return `The ${n} Cracks of what fell go on to ${foe}.`;
    if (ev === "behind") return `${n} of ${foe}'s blow comes from behind you.`;
    if (ev === "wallHits") return `${card ?? "A wall"}${at} hits ${foe}.`;
    if (ev === "sentBack") return `${foe} goes to the end of the line${card === undefined ? "" : `, sent there by ${card}`}.`;
    if (ev === "dropped") return `${foe} drops down the hole, to stand in your next fight with ${n} health.`;
    if (ev === "turnsOn") return `${foe} turns on the front foe.`;
    if (ev === "bridged") return `${foe}'s hit of ${n} falls into the gap${a.block === undefined ? "" : ` at block ${a.block + 1}`}.`;
    if (ev === "packed") return `The ${n} ore ${foe} carried ${n === 1 ? "is" : "are"} yours.`;
    return null;
  }
  if (card === undefined) return null;
  switch (ev) {
    case "built":
      return `${card} stands${at}.`;
    case "rolled":
      return `${card} rolls on${a.block === undefined ? "" : ` to block ${a.block + 1}`}.`;
    case "rolledOff":
      return `${card} rolls off the end and hits every foe for ${n}.`;
    // The noise line says what the dark heard; the dig said it too (T5 r4 looker-first-timer F3).
    case "dug":
      return `${card} digs ${n} ore from the seam.`;
    case "quiet":
      return `${card} takes ${n} ore quietly.`;
    case "loosed":
      return `${card}${at} shakes ${n} ore loose.`;
    case "packed":
      return `${card}${at} finds ${n} more ore, yours when you win.`;
    case "burnt":
      return `${card}${at} blows up ${n} ore.`;
    case "putBack":
      return `${card}${at} puts ${n} ore back in the seam.`;
    case "gone":
      return `${a.block === undefined ? "A block" : `Block ${a.block + 1}`} has burnt, and is gone for the fight.`;
    // The noise a ring makes as the noise's tuning sets it (T5 r6 F4: under ring-and-a-half it said 1).
    case "rang":
      return `${card}${at} rings: ${noiseNumber(a.ring ?? 1)} noise.`;
    case "walled":
      return `${card}${at} takes ${n}.`;
    case "flat":
      return `${card}${at} falls. It stands up again.`;
    case "broke":
      return `${card}${at} breaks${discarded}; its block is free.`;
    case "stood":
      return `${card}${at} stands up again with ${n} health.`;
    case "mended":
      return `${card}${at} heals ${n}.`;
    case "robbed":
      return `${card}${at} loses ${n}.`;
    case "toppled":
      return `${card} throws down ${n === 1 ? "a wall" : `${n} walls`}.`;
    // A3 r1's events, named.
    case "thrown":
      return `${card} throws down ${n === 1 ? "a Cairn" : `${n} Cairns`}.`;
    case "rebuilt":
      return `${card} comes back to your hand next turn, ${levels(n)} higher for the rest of the fight.`;
    case "raised":
      return `${card} gains a level for good.`;
    // You Broke It, You Keep It (2026-12-22).
    case "landed":
      return a.block === undefined ? `${card} joins your deck: a wall of ${n}.` : `${card} joins your deck, and lies on block ${a.block + 1}: a wall of ${n}.`;
    case "rose":
      return `${card}${at} breaks and gets up with ${n} health; its block is free.`;
    case "counted":
      return `${card}${at}: what lies on the block it names activates ${timesWord(n)}.`;
    case "hunkered":
      return `${a.block === undefined ? "" : `Block ${a.block + 1}: `}${card} does not activate: it gives Guard ${n}.`;
    case "barred":
      return `${card}: the door is braced for this turn.`;
    case "kept":
      return `${card}${at} keeps ${levels(n)} for the rest of the fight.`;
    case "honed":
      return `${card}${at} gains ${levels(n)} each time it activates, for the rest of the fight.`;
    case "lamped":
      return n === 1 ? `${card}${at} puts a light in a wall beside it, for as long as the wall stands.` : `${card}${at} puts a light in the ${n} walls beside it, for as long as they stand.`;
    case "cleared":
      return `${card}${at} is laid over${discarded}.`;
    case "wentOut":
      return `The flaw${a.block === undefined ? "" : ` in block ${a.block + 1}`} is gone, and ${card} goes to the discard pile.`;
    case "downed":
      return `${card}${at} is thrown down${discarded}; its block is free.`;
    case "heaped":
      return `${card} goes on the heap${at} for the rest of the fight: it counts as one Cairn more.`;
    case "reworked":
      return `${card}, laid on the Anvil${at}, returns next turn, ${levels(n)} higher for the rest of the fight.`;
    // Where it went (LN87, ask T4-beside): its block is free from the next Work.
    case "beside":
      return a.block === undefined ? `${card} leaves its block and stands beside the blocks.` : `${card} leaves block ${a.block + 1} and stands beside the blocks.`;
    // Leave a Gap (2026-12-22): the blocks it counts, and what they give.
    case "gapped":
      return `${card}${at} counts ${n === 1 ? "an empty block" : `${n} empty blocks`} to its right: the card past ${n === 1 ? "it" : "them"} activates ${n === 1 ? "once" : n === 2 ? "twice" : `${n} times`} more.`;
    case "nothing":
      return `${card}${at}: nothing is in the next block for it to change.`;
    case "tilts":
      return `${card}${at}: ${((said) => said.charAt(0).toLowerCase() + said.slice(1))(sidesSaid(n, a.right ?? 0))}`;
    case "short":
      return `${card}${at} does nothing: your pack holds ${n} ore, too little for it to spend. Ore dug this fight reaches your pack once you win.`;
    // A card that changes the cards to its right, with none there (T5 r4 looker-screen S27); a Temper with cards to its
    // right and no edge among them names the edges (T5 r6 F3: it said nothing was there); Staircase with one card
    // there and no tier for it (2026-12-22).
    case "alone":
      return n === 0 ? `${card}${at}: nothing is to its right for it to change.` : a.edges === undefined ? `${card}${at}: it changes nothing with ${n === 1 ? "one card" : `${n} cards`} to its right.` : `${card}${at}: no ${a.edges} is to its right for it to change.`;
    default:
      return null;
  }
}

/**
 * A fire's line (port.ts `fired`): the block, the card, whether it fires again, and, for a card whose numbers come from
 * its tier, the tier it fires at and how many it gained this Work. A Cairn named a metal that changed nothing, and no
 * line said what a gained tier was (T5 r4 looker-rules R6, looker-first-timer F2).
 */
export function fireText(card: string, block: number, tier: number, times: number, own: number, byTier: boolean): string {
  const again = times > 1 ? " again" : "";
  // A thing beside the course fires as the Work starts, from no block (T4 round 4: Temper; WorkPort `fired` at -1).
  const where = block === FROM_HAND ? "From your hand" : block < 0 ? "Beside the blocks" : `Block ${block + 1}`;
  if (!byTier) return `${where}: ${card} activates${again}.`;
  const up = tier - own;
  return `${where}: ${card} activates${again}${up > 0 ? `, ${levels(up)} higher` : ""}, at ${levelName(tier)}.`;
}

/** The line of what a card does after this Work (port.ts `acts`): the block, the card, and the tier it fired at where its numbers come from it. */
export const actText = (card: string, block: number, tier: number, byTier: boolean): string =>
  `After this Work, ${block === FROM_HAND ? "from your hand" : block < 0 ? "beside the blocks" : `block ${block + 1}`}: ${card}${byTier ? `, at ${levelName(tier)}` : ""}.`;

/** The line of a card that dug and does what it does elsewhere too, by a card in the hand (port.ts `acts`). */
export const stillText = (card: string, block: number, by: string): string => `Block ${block + 1}: ${card} still hits, by ${by}.`;

/**
 * The ladder, said once on the fight's screen: the word a fire's line ends on (T5 r4 looker-rules R6), and the cards in
 * the hand or on the course whose numbers do not grow with it. T5 r6 (F5): it said every card's numbers grow, and False
 * Dawn's, Temper's and Struck Lode's never do, so a Cairn laid before them did nothing the line led players to expect.
 */
export function ladderLine(fixed: readonly string[]): string {
  const names = fixed.map((n) => `${n}'s`);
  const but = names.length === 0 ? "" : `, but ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`} do not`;
  // T5 r9 looker-first-timer F5 (a): a Work fired a card "at roots-metal +4", and this line named five tiers and no more.
  return `A card's numbers grow with its level${but}.`;
}

/** Whether a card's words hold a number that stays the same at every tier: what the ladder line names (`fixed`). */
export const fixedNumbers = (data: CourseCardData, t: CourseTuning): boolean => !tiered(data, t) && /\d/.test(courseText(data, 0, t));

/**
 * The pack's ore by metal, as the run line says it beside the gold, with what the forge asks for a raise in each metal
 * ("ore: 2 bluesilver; the forge raises a card one level, as high as the ore's own metal, for 3 bluesilver"), or null with none. Below the price the forge
 * offered nothing and no line said why (T5 r3 looker-screen S23).
 */
export function oreText(ore: Readonly<Record<number, number>>, price?: (metal: number) => number): string | null {
  const held = Object.entries(ore)
    .map(([m, n]) => [Number(m), n] as const)
    .filter(([, n]) => n > 0)
    .sort(([a], [b]) => a - b);
  if (held.length === 0) return null;
  // T5 r9 looker-first-timer F8 (a): a raised Mattock left the forge's list with no word; ore raises a card only as high
  // as its own metal (forge.ts `payWith`).
  const prices = price === undefined ? "" : `; the forge raises a card one level, for ${held.map(([m]) => `${price(m)} ${tierName(m)} up to ${levelName(m)}`).join(" or ")}`;
  return `ore: ${held.map(([m, n]) => `${n} ${tierName(m)}`).join(", ")}${prices}`;
}

// ---- the text game's lines for the course's view ---------------------------------------------------------------

/**
 * One block as the view shows it (index.ts `observe`). `grows` is what a spike's number grows by at each fire, 0 for a
 * thing that does not grow (Ring Wall and Temper read a count from round 5, and their `n` says nothing then).
 */
export type BlockView = {
  readonly at: number;
  /** A4 r3 (LN468, LN450): `lamp`, a wall that holds a Lamp Niche's light, shown on it. 2026-12-22: `dark`, its light is with a foe. `lift`, the tiers above its metal a thing that adds to every dig stands at. 2026-12-22: `under`, it lies under a foe's shield. */
  readonly stands: { readonly uid: number; readonly name: string; readonly tier: number; readonly health: number; readonly flat: boolean; readonly n: number; readonly wall: boolean; readonly spike: boolean; readonly grows: number; /** 2026-12-24: the Cairns a Heaped Cairn with cards on it counts as. */ readonly cairns?: number; readonly lamp?: true; readonly dark?: true; readonly under?: "shield" | "man"; /** Which piece of the King's house it is, from 0 (course/foes/kinghouse.ts). */ readonly piece?: number; readonly lift?: number } | null;
  readonly free: boolean;
  readonly rime: boolean;
  /** 2026-12-22: the foe that holds it shut this turn, by name (foes/index.ts `shutBy`: the King's Miner's pick lies on it). */
  readonly shut?: string;
  readonly face: boolean;
  /** 2026-12-22 (Salt the Ice): the tiers the card laid there this turn gains, on a sanded block. */
  readonly sand?: number;
  /** 2026-12-22: a stone a foe left on it (course/foes/stones.ts). It may still be laid on. */
  readonly stone?: true;
  /** 2026-12-24: the marks her tools have left on it, the Cracks each hit from it gives beside its own, the hits this turn's flaw in it is there for, and the Cracks its ice gives every foe as it thaws (lies.ts). */
  readonly marks?: number;
  readonly hole?: number;
  readonly shines?: number;
  readonly thaws?: number;
};

/** What of a block's view lies on it (lies.ts). */
export type OnBlock = Pick<BlockView, "rime" | "thaws" | "sand" | "stone" | "marks" | "hole" | "shines">;

/** The course's view (index.ts `observe`): what the module shows of its state, and what the text game prints. */
export type CourseView = {
  readonly place: Place;
  readonly len: number;
  readonly blocks: readonly BlockView[];
  /**
   * Things that stand beside the course and hold no block (standing.ts `goesBeside`: a Lampstone, Temper and Light the
   * Room after the Work each is set), with a spike's number and what it grows by, as on a block; `lights` the lights a
   * thing is whose count grows (Glowworm Jar); `cairns` the Cairns a thing under a Capstone counts as there.
   */
  readonly beside: readonly { readonly uid: number; readonly name: string; readonly n: number; readonly grows: number; readonly lights?: number; readonly cairns?: number; readonly lift?: number }[];
  /** `all`: it is dug from any block, and none is its face (the Geode, 2026-12-24). */
  readonly seam: { readonly metal: number; readonly ore: number; readonly start: number; readonly all?: true };
  readonly dug: number;
  readonly loose: number;
  /** 2026-12-22: ore put in the pack beside what was dug (Ore Cart, Lucky Find), paid with it once the fight is won. Absent: none. */
  readonly extra?: number;
  /** 2026-12-22: ore dug that went up in Burst the Vein's blast, paid no more. Absent: none. */
  readonly burnt?: number;
  /** 2026-12-24: ore dug that lies in the seam again (Put It Back), paid no more. Absent: none. */
  readonly putBack?: number;
  /** 2026-12-22 (Crust of Bread): the health Wren lost last turn, not yet mended. */
  readonly lost: number;
  /** The health it took from her walls. */
  readonly wallsLost: number;
  /**
   * A3 r1 (LN167 R5): ore dug this fight beyond the seam's own (`CourseState.beyond`), what Burst the Vein counts. The
   * view's builder (course/index.ts, P-rules's) gives it; absent, the page says no count of it.
   */
  readonly beyond?: number;
  /** 2026-12-24: how often her cards count the ore dug beyond its own once (`CourseState.again`, Mother Lode). Absent: never. */
  readonly again?: number;
  /**
   * Hand cards that would dig the seam, by name, and the block each is laid on to reach the face (a 2-wide Mattock from
   * the block before it): none while the face is covered or frozen. A card digs at the tier it would fire at on the face,
   * with what stands to its left or beside the course raising it (T5 r6 F1). `after`: the hand's cards that must be laid
   * to its left in the same Work to lift it that far, by name, when it does not dig alone (T5 r8 F3).
   */
  readonly reach: readonly { readonly uid: number; readonly name: string; readonly at: number; readonly after?: readonly string[] }[];
  /** Hand cards that dig and have no room to reach the face: the blocks, from 0, each needs free (T5 r6 F2). */
  readonly blocked: readonly { readonly name: string; readonly from: number; readonly to: number }[];
  /** The cards in the hand or on the course whose words hold a number that does not grow with the tier, by name (T5 r6 F5). */
  readonly fixed: readonly string[];
  /** Hand cards that dig, whatever their metal. */
  readonly diggers: number;
  /** Every foe is lit (a light stands, or the fight is lit). */
  readonly lit: boolean;
  /**
   * The lights lit (ops/counts.ts `lightsLit`): the one count of light every card that makes or reads a light uses, which
   * the fight page shows on Wren's plate (A4 r2, 2026-12-18, LN444: "the fight screen shows the count on its left").
   */
  readonly lights: number;
  /**
   * The tiers each card of the deck keeps for the rest of the fight, by uid (ops/edges.ts `keptTiers`: Hone,
   * Heirloom): its face in the hand shows the tier it fires at with them (A4 r2 fixer, 2026-12-19; LN449, LN450). A card
   * that keeps none is absent.
   */
  readonly kept: Readonly<Record<number, number>>;
  /**
   * 2026-12-22: the tiers the keepsakes held fire each card of the deck higher now, by uid (keepsakes.ts `faceTiers`), so
   * the hand's face says the tier it will fire at. A card they do not lift is absent.
   */
  readonly lifts: Readonly<Record<number, number>>;
  /** 2026-12-23: what the keepsakes held add to each of her hits now (keepsakes.ts `hitsMore`), for the hand's faces. Absent: nothing. */
  readonly hitsMore?: number;
  /** The tiers a card came back higher for the rest of the fight, by uid (Rebuild): its own metal is that much higher. */
  readonly raised: Readonly<Record<number, number>>;
  /** 2026-12-22: the tiers each honed card gains at each fire, by uid (Hone), which its face says while it lasts. */
  readonly honed: Readonly<Record<number, number>>;
  /**
   * Each standing foe front to back: its name, whether it is the front one, lit, a night thing, and what it snaps back
   * for (0 for none). Never its intent: the chassis shows or hides that. `says` (2026-12-22): the question it asks, in
   * one sentence; absent for a foe that asks none. `brief`: the same in one sentence where `says` is more. `moves`: what each move of its order does as the game stands, in
   * that order; absent while the dark hides its move. `snapsPast`: its snap goes past any wall. `counts`: its move, or the number of it, is read from her row.
   * `beside`: what its blow beside its move lands for now (course/foes `beside`).
   */
  readonly foes: readonly ({ readonly uid: number; readonly name: string; readonly front: boolean; readonly lit: boolean; readonly night: boolean; readonly snaps: number; readonly snapsPast?: true; readonly says?: string; readonly brief?: string; readonly has?: string; readonly moves?: readonly (readonly PartView[])[]; readonly counts?: true; readonly beside?: number } & Partial<Omit<FoeState, "own">>)[];
  /** A row of the hand as the text game types one, cards named as the actions name them; null when nothing can be laid. */
  readonly example: string | null;
  /** 2026-12-23: the hole behind Wren, in a fight where blows come from it (behind.ts). */
  readonly behind?: BehindView;
  /** 2026-12-23: who joins this fight on Hard and is still to come (joins.ts). Absent: nobody. */
  readonly joins?: readonly JoinView[];
  /** What the page has only where something is pointed at, for the text (tells.ts). Absent: while a step runs or a choice is open. */
  readonly tells?: Tells;
};

/**
 * Why a card can or cannot dig the seam this turn, one cause each (T5 r2 looker-first-timer F5): the face covered by a
 * thing built on the last block, the face frozen, no digging card in hand, no digging card of a metal that reaches. The
 * cards that can dig by name and the block each is laid on (T5 r4 looker-rules R5, looker-screen S32: "#3, #1, #2 reach
 * it (block 4, the face)" named no card, and a Mattock laid on block 4 was refused).
 */
function faceLine(v: CourseView): string {
  if (v.seam.all === true) return stoneLine(v);
  const last = v.blocks[v.len - 1];
  if (last?.stands != null) return `${last.stands.name} stands on the last block, so nothing can dig`;
  if (last?.rime === true) return "the last block is frozen this turn, so nothing can be laid on it";
  if (last?.shut !== undefined) return `${last.shut} holds the last block this turn, so nothing can be laid on it`;
  if (v.reach.length > 0) {
    const way = (r: CourseView["reach"][number]) => `${r.name} on block ${r.at + 1}${r.after === undefined ? "" : ` once ${r.after.join(" and ")} ${r.after.length > 1 ? "are" : "is"} laid to its left`}`;
    return `dig it with ${[...new Set(v.reach.map(way))].join(" or ")}`;
  }
  if (v.diggers === 0) return "no card in your hand digs";
  // A digger with no room is said to need its blocks, never to be too low a tier (T5 r6 F2: a stone Mattock behind a wall
  // was called too low for bluesilver).
  const room = [...new Set(v.blocked.map((b) => `${b.name} needs ${blockSpan(b.from, b.to)} free to reach the last block`))];
  const low = `no ${room.length > 0 ? "other " : ""}digging card in your hand is a high enough level for ${tierName(v.seam.metal)} ore`;
  if (room.length === 0) return low;
  return v.blocked.length < v.diggers ? `${room.join("; ")}; ${low}` : room.join("; ");
}

/** The same of ore dug from any block. */
function stoneLine(v: CourseView): string {
  const way = (r: CourseView["reach"][number]) => `${r.name}${r.after === undefined ? "" : ` once ${r.after.join(" and ")} ${r.after.length > 1 ? "are" : "is"} laid to its left`}`;
  if (v.reach.length > 0) return `dig it from any block with ${[...new Set(v.reach.map(way))].join(" or ")}`;
  if (v.diggers === 0) return "no card in your hand digs";
  return v.blocked.length === v.diggers ? "no card that digs has room" : `no digging card in your hand is a high enough level for ${tierName(v.seam.metal)} ore`;
}

/** Blocks from 0 as a person counts them from 1: "block 4", "blocks 3 and 4", "blocks 2 to 4". */
function blockSpan(from: number, to: number): string {
  if (from === to) return `block ${from + 1}`;
  return to - from === 1 ? `blocks ${from + 1} and ${to + 1}` : `blocks ${from + 1} to ${to + 1}`;
}

/**
 * Where an unlit foe stands, by place: the King's Country's foes stand in starlight too dim to read a move by (2.11; the
 * story's 5.3), not in a dark of their own (T5 r3 looker-screen S21 found a place's light called a dark).
 */
const UNLIT: Readonly<Record<Place, string>> = { fell: "in the dark", salt: "in the dark", hall: "in the dim starlight" };

/** What a foe's own number is, for the foes whose number no sign says. */
const N_SAID: { readonly [ask: string]: ((n: number) => string) | undefined } = { foreman: (n) => `calls ${n}`, serpent: (n) => `coils of ${n}`, veined: (n) => `${n} ore in it` };

/**
 * A foe as the course sees it: the front one, lit or unlit, a night thing. Named with its number where two share a name,
 * as the Enemies list names them; its snap is said once for its kind (T5 r4 looker-screen S32: the clause was repeated
 * for each of three wolves, and the foes had no numbers).
 */
function foeLine(f: CourseView["foes"][number], place: Place, numbered: boolean, tells: readonly string[] = []): string {
  // 2026-12-22: the block a foe's question stands on, and the one it goes to.
  // Where the feet of The King's house come down is said whole in what he `has`.
  const at = f.at === undefined || f.ask === "kinghouse" ? null : `${f.hangs === true ? "over" : "at"} block ${f.at + 1}${f.next === undefined ? "" : `, block ${f.next + 1} next`}`;
  const n = f.ask === undefined || f.n === undefined ? null : (N_SAID[f.as ?? f.ask]?.(f.n) ?? null);
  const pieces = f.pieces === undefined ? null : `its pieces from block 1 on: ${f.pieces.map((h) => (h === 0 ? "fallen" : `${h} health`)).join(", ")}`;
  const marks = [f.front ? "front" : null, f.lit ? "lit" : UNLIT[place], f.night ? "night thing" : null, at, n, pieces, ...tells.map((t) => t.charAt(0).toLowerCase() + t.slice(1))];
  return `${f.name}${numbered ? ` ${f.uid}` : ""} (${marks.filter((m) => m !== null).join(", ")})`;
}

/** Each kind that snaps, once: what it snaps back for, and when it does not (T5 r4 looker-first-timer F8). */
function snapLines(foes: CourseView["foes"]): string[] {
  const out: string[] = [];
  for (const f of foes) {
    // One that snaps past any wall says so in its own sentence.
    if (f.snaps <= 0 || f.snapsPast === true || out.some((l) => l.includes(`${f.name} snaps`))) continue;
    const each = foes.filter((g) => g.name === f.name).length > 1 ? "Each " : "";
    out.push(`${each}${f.name} snaps back ${f.snaps} when a card you lay hits it and no wall stands, unless that hit fells it or stops it still.`);
  }
  return out;
}

/**
 * How many times a spike that grows has fired, as its card counts its hits ("5, then 10, then 15"): its number over what
 * it grows by. A spike that reads a count says nothing here (T4 round 4; ask T7-spike-words: no card shows "its number").
 */
const firedLine = (n: number, grows: number): string | null => (grows > 0 && n > 0 ? `activated ${timesWord(Math.round(n / grows))}` : null);

/** What lies on a block that the block's own word does not say: ice and a stone are said in its place (`blockLine`). */
const liesLine = (b: BlockView): string =>
  [
    ...(b.thaws === undefined ? [] : [`gives every foe ${b.thaws} Cracks as it thaws`]),
    ...(b.sand === undefined ? [] : [`sanded (a card laid here gains ${levels(b.sand)})`]),
    ...(b.marks === undefined ? [] : [`marked (a tool laid here gains ${levels(b.marks)})`]),
    ...(b.hole === undefined ? [] : [`drilled (each hit from here gives ${b.hole} Cracks too)`]),
    ...(b.shines === undefined ? [] : [`shows a flaw (${b.shines === 1 ? "the first hit from here gives" : `the first ${b.shines} hits from here give`} as many Cracks as the health taken, and the flaw is gone)`]),
  ].map((l) => `, ${l}`).join("");

/** A block as the course line shows it: frozen is the one word for rime on the screen (T5 r4 looker-first-timer F4). */
function blockLine(b: BlockView): string {
  const face = b.face ? " (the last block, where ore is dug)" : "";
  if (b.stands === null) return `${b.at + 1} ${b.rime ? "frozen" : b.shut !== undefined ? `held by ${b.shut} (no card can be laid here this turn)` : b.stone === true ? "a stone (a card that digs breaks it and activates, any other is spent on it)" : "free"}${liesLine(b)}${face}`;
  const s = b.stands;
  const what = s.wall ? (s.flat ? `${s.name}, fallen` : `${s.name}, health ${s.health}`) : s.name;
  const fired = firedLine(s.n, s.grows), lamp = s.lamp === true ? ", holds a light" : "";
  // On a full course a card may be laid over it (rule course.full).
  return `${b.at + 1} ${what}${fired === null ? "" : `, ${fired}`}${lamp}${b.free ? ", may be laid over" : ""}${liesLine(b)}`;
}

/**
 * Each place's dark, in a person's words (T5 r4 looker-screen S32, looker-first-timer F8: "their intents are unread"
 * beside the Enemies list's "intent hidden", and a line that needed a second reading).
 */
const DARK: Readonly<Record<Place, string>> = {
  // Ask T7-lamp-words: the condition the lights' words say, here too.
  fell: "The foes behind the front are in the dark. You can't see what they will do. A light you set down lights them all, and a night thing still in the dark when the light reaches it loses its next move.",
  // A light settles them: it ends Ravenous and nothing more (2.11; ask T7-sleep-words: "back to sleep" read as a foe
  // that does nothing).
  salt: "Night things in the dark are Ravenous: their hits deal more. A light you set down settles them, so they are no longer Ravenous.",
  hall: "The starlight here is too dim to see what any foe will do, until a light stands.",
};

/** The text game's lines for the course (6.1's `narrate`). */
export function courseLines(view: Json): string[] {
  const v = view as unknown as CourseView;
  const lines = [`Blocks (${PLACE_NAMES[v.place]}, ${v.len}): ${v.blocks.map(blockLine).join(" | ")}`, `  ${ladderLine(v.fixed)}`];
  if (v.beside.length > 0)
    lines.push(
      `  Beside the blocks: ${v.beside
        .map((b) => {
          const fired = b.lights === undefined ? firedLine(b.n, b.grows) : b.lights === 1 ? "1 light" : `${b.lights} lights`;
          const said = [fired, b.cairns === undefined ? null : `counts as ${b.cairns === 1 ? "a Cairn" : `${b.cairns} Cairns`}`].filter((x) => x !== null);
          return said.length === 0 ? b.name : `${b.name} (${said.join(", ")})`;
        })
        .join(", ")}`,
    );
  // The course full of what stands and rime (rule course.full): said, with the way out (T5 r3 looker-screen S1).
  // Plain words, no rule id (LN34; docs/yard/harness/WORDS.md 7).
  if (v.blocks.some((b) => b.free && b.stands !== null)) lines.push("  Every block is taken. You may lay a card over a thing that stands, and that thing goes to the discard pile.");
  const seam = v.seam.ore > 0 ? `${v.seam.ore} ${tierName(v.seam.metal)} ore left` : "dug out";
  // T5 r9 looker-first-timer F8 (b): the run line's ore stays as it was until the fight is won, so the seam says when.
  const dug = v.dug + v.loose;
  const found = v.extra ?? 0, burnt = v.burnt ?? 0, back = v.putBack ?? 0;
  const more = [...(v.loose > 0 ? [`${v.loose} shaken loose`] : []), ...(found > 0 ? [`${found} more found`] : [])];
  lines.push(`  ${v.seam.all === true ? "Ore in the stone" : "Seam"}: ${seam}; ${v.dug} dug this fight${more.length > 1 ? `, ${more[0]!}` : ""}${more.length > 0 ? ` and ${more.at(-1)!}` : ""}${burnt > 0 ? `, ${burnt} of it blown up` : ""}${back > 0 ? `, ${back} of it put back` : ""}${dug + found - burnt - back > 0 ? `, ${burnt + back > 0 ? "the rest " : ""}yours when the fight is won` : ""}; ${v.seam.ore > 0 ? faceLine(v) : "nothing left to take"}.`);
  // F8 (c): on the meadow the front foe stands in Wren's lamp, so with no foe behind it the dark says nothing (LN34).
  const dark = v.lit ? (v.lights > 0 ? lightsSaid(v.lights) : "Every foe is lit.") : v.place === "fell" && !v.foes.some((f) => !f.front) ? null : DARK[v.place];
  if (dark !== null) lines.push(`  ${dark}`);
  if (v.behind !== undefined) lines.push(`  ${v.behind.says}`);
  if (v.foes.length > 0) {
    const numbered = (f: CourseView["foes"][number]) => v.foes.filter((g) => g.name === f.name).length > 1;
    lines.push(`  Foes, front first: ${v.foes.map((f) => foeLine(f, v.place, numbered(f), v.tells?.foes[f.uid])).join("; ")}.`);
    for (const l of snapLines(v.foes)) lines.push(`  ${l}`);
    // What each kind of foe asks (2026-12-22, course/foes), once a kind.
    for (const f of v.foes.filter((x, i) => x.says !== undefined && v.foes.findIndex((y) => y.ask === x.ask) === i)) lines.push(`  ${f.name}: ${f.says}${f.ask === "kinggold" ? ` The number is ${f.n} now.` : ""}`);
    for (const f of v.foes) if (f.has !== undefined) lines.push(`  ${f.name}${numbered(f) ? ` ${f.uid}` : ""}: ${f.has}`);
  }
  lines.push(...(v.tells?.lines ?? []).map((l) => `  ${l}`));
  // A row typed as the actions name its cards (T5 r1 finding F6), with an example from this hand: a fixed one named
  // cards the hand did not hold, and was refused (T5 r4 looker-rules R5, looker-first-timer F8).
  if (v.example !== null) lines.push(`  To lay several cards, type them left to right with their blocks, counted from 1: "${v.example}".`);
  return lines;
}
