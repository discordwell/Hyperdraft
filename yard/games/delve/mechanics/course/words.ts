// The course's words: a card's text at a tier, built from its course data (X4b's `cardText`; DESIGN 6.4), the
// narration's words for the course's events (X4b's `tell`), and the text game's lines for the course's view. Section 3
// of docs/yard/delve/mechanic/synthesis.md is the wording these follow, in this world's names (its "What round 3
// changed"; the story's section 12): the keys keep the old words, a player reads the new. T4 round 4 says the three
// roads' counts (rounds 5 and 6, LN92) from course/standing.ts, and what stands beside the course. Owned by the T4 unit
// "course".

import type { CardDef, Game, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { starterTier } from "../../../../packages/core/src/index.ts";
import type { BehindView, Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, FoeState, Place, Size, StatusWord, Tier, WallData, Who, Whole } from "../types.ts";
import { COURSE, FROM_HAND, TIER_NAMES } from "../types.ts";
import { noiseNumber, noiseTuning } from "../noise/tuning.ts";
import { cardData, cardWidth } from "./data.ts";
import { isLent, risesWith } from "./deals.ts";
import { FED_WORDS, ORE_BEFORE, countWords, isLight, timesWord } from "./ops/counts.ts";
import { isPoolOp, poolWords } from "./ops/index.ts";
import { REACHED } from "./ops/family.ts";
import { UNBATTERED } from "./ops/walls.ts";
import { driveTimes, foldGives, goesBeside, perCount, temperTiers, toppleHits } from "./standing.ts";
import { courseTuning } from "./tuning.ts";
import { faceTiers, keptData } from "./keepsakes.ts";
import { amountAt, digAt, idleAt, sizeAt } from "./tiers.ts";
import { WHO_WORDS } from "./who.ts";

/** A tier's name: wood to roots-metal, then "roots-metal +N" past it. */
export function tierName(tier: number): string {
  return TIER_NAMES[tier] ?? `${TIER_NAMES[TIER_NAMES.length - 1]} +${tier - (TIER_NAMES.length - 1)}`;
}

/** The place's name as the screen says it, by its key (`fell` is the meadow, `salt` the caves, `hall` the Old Country). */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "the meadow", salt: "the caves", hall: "the Old Country" };

export const tiers = (n: number): string => (n === 1 ? "a tier" : `${n} tiers`);
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const NUMBER_WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;
/** A small count as a person says it ("two"); exported for the rules' sentences, which read the tuning as the cards do. */
export const numberWord = (k: number): string => NUMBER_WORDS[k] ?? String(k);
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
  /** The noise one ring makes in this game (`noiseWords`), so a card that rings says the game's noise (P-noise, open 2). */
  readonly ring?: number;
};

/**
 * One op's words at a tier, without the last full stop: one sentence, or several joined by ". " with each after the
 * first capitalised. T4 round 4 (asks T7-spike-words, T7-wall-mend-words; synthesis section 3, rounds 5 and 6, LN92):
 * whole short sentences a person would say, and each road's count said in its numbers at the card's tier.
 */
function opText(op: CourseOp, tier: number, t: CourseTuning, say: Say): string {
  const { n } = say;
  // A3 r1: a pool op's words are its family's (ops/index.ts).
  if (isPoolOp(op)) return poolWords(op, say);
  switch (op.op) {
    // T5 r9 looker-first-timer F6 ("Hit 5" never said whom: a Pick laid to finish a wolf behind the Tor hit the Tor's
    // Guard): every hit names the foe it lands on.
    case "hit":
      // A3 r1 S38: what a hit deals past its foe's health goes on to the foe behind (Crowbar).
      // A3 r2 (the true-text C8): it carries what is past health and Guard, foe after foe.
      return `hit ${WHO_WORDS[op.who]} for ${n(op.size)}${op.perStatus === undefined ? "" : `, and for ${n(op.perStatus.per)} more for each ${statusName(op.perStatus.status)} it holds`}${op.overflow === undefined ? "" : `. What it deals past that foe's health and Guard hits the next foe${op.overflow === 1 ? "" : ` ${timesWord(op.overflow)} as hard`}, and so on`}${op.refires === true ? `. If that fells it, ${say.name === undefined ? "this card" : `the ${say.name}`} fires again` : ""}`;
    case "hitStanding": {
      // T3 round 5 (promise 25; synthesis 2.4, section 3): its count is the Cairns standing as it fires. A3 r1 B2 and the
      // true-text judge's T5: its hits are separate, so it says one hit's size and how many it makes (1, 2, 4, 7, 11 for
      // 0 to 4); that each lands on the foe as it stands is rule course.hits's.
      const times = (k: number) => {
        const s = standingWith(op.count, k);
        return driveTimes(op, s.c, s.data);
      };
      return `hit ${WHO_WORDS[op.who]} for ${n(op.size)} ${timesWord(times(0))}, or more with ${FED_WORDS[op.count][1]} standing: ${timesWord(times(1))} with one, ${timesWord(times(2))} with two, ${timesWord(times(3))} with three, ${timesWord(times(4))} with four, and more after`;
    }
    case "hitPer": {
      // A3 r1 S15b: `per` may be a Size at the card's tier, and every count but a spike's own is said by ops/counts.ts.
      const per = typeof op.per === "number" ? op.per : n(op.per);
      // A3 r2 (the true-text C3): one hit of the count times its size, said as one hit, since a rider reads each hit.
      // One that climbs says its first three counts, as the Fold and Drive Home do.
      const each = op.climbs === true ? `${perCount(op, 1, per)} with one${op.burns === true ? "" : ` ${countWords(op.count)}`}, ${perCount(op, 2, per)} with two, ${perCount(op, 3, per)} with three, and more after` : `${per} for each ${countWords(op.count)}`;
      if (op.count !== "own") return `${op.after === true ? "after this Work, " : ""}${op.burns === true ? "blow up half its ore: " : ""}hit ${WHO_WORDS[op.who]}${op.climbs === true ? "" : " once,"} for ${each}${op.count === "oreBeyond" ? `. ${ORE_BEFORE}` : ""}`;
      // A spike that grows (Light the Room, Struck Lode): its hit at each fire, as a person counts them (T7-spike-words:
      // "It hits harder every time it fires", not "its number", which no card shows as a thing).
      // A3 r1 (LN159: Struck Lode's words were 58, over the 40 a card holds): its first hit and what each fire adds.
      if (say.spike && say.grows > 0) {
        const a = per * say.grows;
        return `it hits ${WHO_WORDS[op.who]} for ${a}, ${a} more each fire`;
      }
      return `${WHO_WORDS[op.who]} takes ${per} for each point of ${say.spike ? "its number" : "it"}`;
    }
    case "guard":
      return `Guard ${n(op.size)}`;
    case "tier":
      return `${REACHED[op.at]} gains ${tiers(n(op.n))}`;
    case "twice":
      return `${REACHED[op.at]} fires twice`;
    case "widen": {
      const [blocks, cards] = op.n === 1 ? ["a block", "a card"] : [`${op.n} blocks`, `${op.n} cards`];
      // Rocking Stone (2026-12-22): on a card that says a hit, a Cairn and this, the longer words passed the 40 a card holds.
      if (say.laying === true) return `the course gains ${blocks}${t.draw === "over" ? ` and each turn's draw ${cards}` : ""}`;
      // When the block comes, and that a turn's draw grows with the course (T5 r4 looker-first-timer F9 (a), (b)).
      return `after this Work the course gains ${blocks} for the rest of the fight${t.draw === "over" ? `, and you draw ${cards} more each turn` : ""}`;
    }
    case "muffle":
      // 2026-12-22 (LN563): what is shaken loose is no dig, and a face that calls it ore dug left that to be guessed.
      return `${op.at === "next" ? "a dig in the next block makes" : "digs to the right make"} no noise this Work. Ore shaken loose still does`;
    case "topple": {
      // A3 r1 (synthesis 7; the true-text judge's T4): the walls the Fold counts, so not the Fold, which the words name.
      // Whom they hit is the hit's to say before it (Topple's own).
      if (t.toppleWalls === 1) return "the nearest wall to its left but Raise the Fold goes to the discard pile: it hits for its health";
      const last = toppleHits(op, t, 1, say.own);
      return `walls to its left but Raise the Fold go to the discard pile: each hits for their total health${last === 1 ? "" : `, the last ${timesWord(last)}`}`;
    }
    case "stone": {
      // False Dawn (synthesis section 3; T3 round 3): it stops a night thing as dawn would; the op keeps its key. A3 r1
      // (the true-text judge's T15): on any other foes (Cave-In) the words are not False Dawn's, and a hit of 0 is not said.
      const hit = n(op.size);
      const takes = hit > 0 ? ` and takes ${hit}` : "";
      if (op.who === "night") return `${WHO_WORDS[op.who]} stops still, as it would at dawn, for a turn (it loses its next move)${takes}`;
      return `${WHO_WORDS[op.who]} loses its next move${takes}`;
    }
    case "light": {
      // A3 r1 (LN159: a rule every card of its kind follows is the keyword's; Light the Room's words were 67, a light's
      // shy alone 18): the meadow's shy (T5 r3 looker-first-timer F1; ask T7-lamp-words, its condition) is said by the
      // keywords "lit" and "meadow" every light's words show (client/index.tsx), so a light's face says only that it lights.
      // A4 r2 (2026-12-18, LN442, LN444): a light's face says it is one, since the lights lit are one count every lamplight
      // card reads and the fight page shows (the owner could not tell that Light the Room was no light).
      const lights = n(op.n ?? 1);
      const is = `it ${lights === 1 ? "is a light" : `counts as ${numberWord(lights)} lights`}`;
      // 2026-12-22: Glowworm Jar says its count in the words of "every foe is lit", which its last words say ("still lit all
      // fight"): with both, 49 words at bluesilver, over `cards.words`' 40.
      return op.fallen === true ? `${is}, and one more for each foe fallen this fight` : `${is}: every foe is lit`;
    }
    case "edgeTier": {
      // Temper (round 5; LN92 (4)). A3 r1 (bold B1; the true-text judge's T2 and T3; LN159, the card's words were 78 at
      // tier 1 over the 40 a card holds): it names edges, a keyword whose tooltip says which cards they are
      // (client/index.tsx), and says its tiers for the edges to its right (standing.ts `temperTiers`). looker-rules R4:
      // the count has no top, so the words go on past three. That a second Temper's lift adds and that an edge dug on the
      // face counts are rule course.temper-row's. A4 r2 (2026-12-18; LN449, LN456): it counts the edges, not a mark.
      const later = (k: number) => temperTiers(t, k, false);
      // Pass It Down (deals.ts `passedDown`): the next card alone, by the edges it counts as.
      if (op.at === "next") return `if the next card is an edge, it gains ${tiers(later(1))} for each edge it counts as`;
      const counted = t.temperBar === "every" ? "edge" : t.temperBar === "place" ? "edge as hard as the seam" : `edge of ${TIER_NAMES[say.starter + 1] ?? "a metal past the starter's"} or better`;
      const where = say.beside ? ["you lay", "laid"] : ["to its right", "there"];
      // A4 r2 (2026-12-18; LN456): flat steps add the same for each edge, so the card says that one number.
      const line =
        t.temperShape === "flat"
          ? `each edge ${where[0]} gains ${tiers(later(1))} for each ${counted} ${where[1]}`
          : `each edge ${where[0]} gains ${tiers(later(1))} with one ${counted} ${where[1]}, ${later(2)} with two, ${later(3)} with three, and more after`;
      // A1 r1 verifier finding 11: what it does in the Work it is laid in decides where it goes in the row, so an arm
      // that waits says so, short (rule course.temper-row); as decided it waits for nothing and says nothing more.
      const set = t.temperSet === "waits" ? "It lifts nothing in the Work you lay it" : t.temperSet === "fewer" ? "In the Work you lay it, it lifts one step less" : null;
      return set === null ? line : `${line}. ${set}`;
    }
    case "foldMend": {
      // Raise the Fold: times its own M, by the other walls standing (standing.ts `foldGives`). The Fold is not one of the
      // walls it counts (T5 r10 looker-first-timer F3). A second Fold is rule course.fold-strike's.
      // 2026-12-23: the coordinator gave this sentence and its length: "Each card you lay to the left of a wall mends it 8; to
      // the right, that wall hits for 8." It says "just" for "to the", which in this game is every block that side (rule
      // course.next). Few of the 40 words a card holds are left, so they say when it gives more (`from`), and its face says
      // how much (client/table.tsx `opLine`: 5/15/30).
      const s = standingWith(op.count, 0);
      const least = foldGives(op, s.c, s.data, t) * sizeAt(t, { m: 1, plus: 0 }, tier);
      const blow = op.who === null ? "" : `; just right, that wall ${op.who === "front" ? "hits" : `hits ${WHO_WORDS[op.who]}`} for ${least}`;
      const out = [`each card you lay just left of a wall mends it ${least}${blow}`, `More with ${numberWord(op.from)} ${op.from === 1 ? "other" : "others"}`];
      // Fork mason-blow's topple-fold.
      if (t.toppleFold > 0) out.push(`While it stands, Topple hits for the walls' health ${timesWord(t.toppleFold)} more for each wall it throws down`);
      return out.join(". ");
    }
    // A3 r2 (the true-text C5): loose ore rings once a fire while `lodeHeard` holds, and the card says so.
    case "loose":
      return `${say.spike ? `it shakes ${n(op.n)} ore loose each fire` : `shake ${n(op.n)} ore loose`}${t.lodeHeard ? `, which makes ${say.ring ?? 1} noise` : ""}`;
    // A3 r2 (the true-text C3): each dig from the seam makes one hit of its ore times the number.
    case "oreHits":
      return `each dig from the seam hits ${WHO_WORDS[op.who]} once, for ${op.per} an ore`;
  }
}

/**
 * What an op adds to the sentence of the op before it, or null for one that says itself: the tiers a raise gives the next
 * card beside what a lifter does (tiers.ts `LIFT`), and the Guard or the stacks a card gives beside those it counts.
 */
function addedTo(before: CourseOp, op: CourseOp, say: Say): string | null {
  if (op.op === "tier" && "at" in before) {
    const n = say.n(op.n);
    if (before.op === "liftEdges") return `. ${cap(REACHED[op.at])} gains ${tiers(n)}, edge or not`;
    // Both reach the same cards: one sentence.
    if (before.at === op.at) {
      if (before.op === "tierPer") return `, and ${n} more`;
      if (before.op === "twice") return ` and gains ${tiers(n)}`;
      if (before.op === "spread") return `, and it gains ${tiers(n)}`;
      if (before.op === "tierKeep") return `, and ${tiers(n)} now`;
    } else if (op.at === "next") {
      if (before.op === "tier") return `, and the next one ${n} more`;
      if (before.op === "tierPer") return `. The next card gains ${n} more`;
      if (before.op === "twice") return `, and the next one gains ${tiers(n)}`;
    }
  }
  // 2026-12-22: Gatepost's walls gain health, and meet every hit; Dig In doubles after it guards.
  if (op.op === "unbatter" && before.op === "mendWalls" && before.at === op.at) return ` and ${UNBATTERED[op.at]}`;
  if (op.op === "doubleGuard" && before.op === "guard") return ", then your Guard doubles";
  // 2026-12-22: Night Eyes, a tier and more for each foe in the dark.
  if (op.op === "tierPer" && op.per !== "rise" && op.from === undefined && before.op === "tier" && before.at === op.at) return `, and ${say.n(op.per)} more for each ${countWords(op.count, say)}`;
  // 2026-12-22: a card that acts on the foe it has just named says "it", and a status it has just named, no more than how many.
  if (before.op === "status" && before.who !== "self") {
    if (op.op === "double" && op.who === before.who && op.status === before.status) return `, then ${opText(op, say.tier, say.t, say)}`;
    if (op.op === "copyStatus" && before.who === op.from && op.status === before.status) return `, then ${op.to === "every" ? "every other foe" : WHO_WORDS[op.to]} gains as many as it holds`;
    if (op.op === "statusByNext" && op.stacks !== "dealt" && op.status === before.status) return `. Each hit of ${REACHED[op.at]} gives the foe it lands on ${say.n(op.stacks)} more`;
    // Spalling Hammer (2026-12-22): its hit is what the foe holds, these with them.
    if (op.op === "hitStatus" && op.who === before.who && op.who === "front" && op.status === before.status && op.per === 1 && !op.clear) return ". Hit it for as many as it holds";
    if (op.op === "hitStatus" && op.who === before.who && op.who === "front" && op.status === before.status && typeof op.per === "object" && "m" in op.per) return `. Hit it once for ${say.n(op.per)} for each ${statusName(op.status)} it holds`;
  }
  if (before.op === "strip" && before.gain === true && op.op === "hit" && op.who === before.who) return `. Then hit it for ${say.n(op.size)}`;
  // Crust of Bread (2026-12-22): the hit is for all the foes' last turn took, her walls' part too, so that a turn she sat out behind them pays.
  if (op.op === "hitPer" && op.count === "lost" && op.per === 1 && before.op === "mend") return `, and hit ${WHO_WORDS[op.who]} for what it took from you and your walls`;
  if (op.op === "exhaustJunk" && before.op === "hitPer" && before.count === "hand") return ". Every Rubble among them leaves the fight";
  if (op.op === "guard" && before.op === "guardPer") return `, and ${say.n(op.size)} more`;
  if (op.op === "status" && before.op === "statusPer" && op.who === before.who && op.status === before.status) return `, and ${say.n(op.stacks)} more`;
  return null;
}

/** A card's ops in sentences, each without its last full stop: one that does nothing at the card's metal is left out, one that adds to the op before it is said in its sentence. */
function sentences(ops: readonly CourseOp[], tier: number, t: CourseTuning, say: Say): string[] {
  const out: string[] = [];
  let before: CourseOp | null = null;
  for (const op of ops) {
    if (idleAt(op, say.own)) continue;
    const added = before === null ? null : addedTo(before, op, say);
    if (added === null) out.push(cap(opText(op, tier, t, say)));
    else out.push(`${out.pop()!}${added}`);
    before = op;
  }
  return out;
}

/** What a card does at a tier, with nothing of where it stands or of its width: what the page says of a thing beside the course. */
export function doesText(data: CourseCardData, tier: number, t: CourseTuning, own: Tier = tier): string {
  const say: Say = { spike: data.kind === "spike", grows: data.spike?.grows ?? 0, beside: goesBeside(data, t), edges: "card that hits", starter: STONE, tier, own, t, n: (s) => amountAt(t, s, tier, own), ring: ONE_NOISE.ring };
  return sentences(data.ops, tier, t, say).map((x) => `${x}.`).join(" ");
}

/**
 * The first sentence of a card that stands. One that moves beside the course after its Work (standing.ts `goesBeside`:
 * a Lampstone, Temper, Light the Room) says so, and where a light is it still shines (T4 round 4; LN87); any other keeps its block for
 * the fight (LN101). It names no place: a light leaves its block in every place since T3 round 3
 * (LN53; synthesis 16.1 item 3; ask T7-lamp-place).
 */
function standsText(beside: boolean, light: boolean): string {
  // A3 r1 (the true-text judge's T1 and T12; LN159): what stays or leaves is a word on the face, and the kind's rule is
  // the keyword's tooltip ("Stays", client/index.tsx: it keeps its block and fires at every Work). The two openings
  // differ, so a card that stays never reads like one that leaves (B5.29-look-alike, LN101).
  if (!beside) return "Stays on its block";
  // That it leaves its block (LN87: the owner saw Light the Room stay); what standing beside the course is (no block,
  // and it fires at every Work) is the keyword's to say.
  // The true-text judge's T1 (LN159): "Leaves its block after its Work" is the keyword's form, whose tooltip says it
  // stands beside the course and keeps working (client/index.tsx).
  // A4 r2 (2026-12-18, LN442: "I think it should create a persistent light if it's going to 'move to the side'"): a
  // light that leaves its block says it stays lit, in the one count of lights lit, for the rest of the fight.
  return `Leaves its block after its Work${light ? ", still lit all fight" : ""}`;
}

/**
 * A spike's noise, on the card (T5 r2 looker-first-timer F4: "Rings." named the bill and said nothing of it). Temper's
 * follows `temperRings`. A ring is said at the noise the noise's tuning gives it, and Struck Lode's ore is said to be
 * heard as dug ore only while the two make the same (T5 r6 F4: under ring-and-a-half every word of a ring said 1).
 */
function ringText(data: CourseCardData, t: CourseTuning, noise: NoiseWords): string | null {
  if (data.kind !== "spike" || data.spike === undefined) return null;
  const ring = noiseNumber(noise.ring);
  // A3 r2 (the true-text C5): the `loose` op's words say the noise its ore makes, so the spike says it no more.
  if (data.spike.ring === "ore") return t.lodeHeard ? null : `Its loose ore makes ${ring} noise`;
  // T5 r9 looker-first-timer F5 (b): "and at each Work it lifts a card" read as a second effect; it is when it rings.
  // A3 r1 (LN159): "noise" is a keyword whose tooltip says what noise does, so the face says how much and when.
  if (data.ops.some((o) => o.op === "edgeTier")) return t.temperRings ? `Noise ${ring} when laid and each Work it lifts` : `Noise ${ring} when laid`;
  // T5 r9 looker-rules R7: a spike rings each time it fires, so a Swing Through before it rings it twice. A3 r1 (the
  // true-text judge's T1, LN159): "Noise N." is the keyword's form, and its tooltip says it is made at each fire.
  return `Noise ${ring}`;
}

/**
 * Which takes a hit on Wren first, said on the card only under fork walls' other arm: as decided, Guard first, then
 * walls, is what Incoming's line says ("after your Guard and walls"), and every wall repeated it (T5 r4 looker-screen S30).
 */
const wallOrder = (t: CourseTuning): string | null => (t.wallsFirst ? "Hits on you strike walls before your Guard" : null);

/**
 * A wall at no health: its own `fall` (A3 r1 S16: Turf Wall lies flat), else as the tuning's `wallFlat` sets it (fork
 * fell-turn); a spike that is a wall always keeps its block. What stays or leaves is a word on the face (the true-text
 * judge's T1); when a flat wall stands again is the keyword "flat"'s tooltip and rule course.wall-flat's (T5 r8 F5).
 */
function wallFlat(t: CourseTuning, spike: boolean, fall: WallData["fall"]): string {
  if (spike || fall === "flat" || (fall === undefined && t.wallFlat === "keeps")) return "At 0 health it lies flat";
  return fall === "leaves" || t.wallFlat === "leaves" ? "At 0 health it breaks" : "At 0 health it lies flat, and a card laid over it sends it to the discard pile";
}

/** A status as a card's face names it (types.ts `StatusWord`), capitalised: "Blinded". */
const statusName = (st: StatusWord): string => cap(st);

/**
 * A wall's numbers and its own rules (2.5; A3 r1 S16), short, since the wall's kind rule (it takes hits before your
 * health and gains its second number at each fire after the first) is the keyword "wall"'s tooltip (LN159): its health,
 * with what `healthPer` gives it after the Work; its gain; whom it bites; and the Guard it gives (Rampart).
 */
function wallText(wall: WallData, tier: number, t: CourseTuning): string[] {
  const n = (s: Size) => sizeAt(t, s, tier);
  const base = n(wall.health);
  const per = wall.healthPer;
  const gain = n(wall.mend);
  const gains = gain > 0 ? `, +${gain} each fire` : "";
  const later = per === undefined ? "" : `${n(per.per)}${base > 0 ? " more" : ""} for each ${countWords(per.count)}`;
  const out = per !== undefined && base === 0 ? [`After this Work, wall ${later}${gains}`] : [`Wall ${base}${gains}${per === undefined ? "" : `. After this Work, ${later}`}`];
  if (wall.bites !== undefined) out.push(`A foe that hits it gains ${n(wall.bites.stacks)} ${statusName(wall.bites.status)}`);
  if (wall.guards === true) out.push("You gain Guard equal to each gain");
  return out;
}

/**
 * A card's words at a tier (6.4's `cardText`), from its course data and the tuning's ladder. `edges` names the cards
 * Temper raises, as the hand names them; `starter` is the starter's tier (stone when not given; `cardText` passes the game's). T5 r4 (LN35 (1); looker-screen S30, looker-rules R8, looker-first-timer F6):
 * each line is what a person would say, with no term the screen has not shown ("Stands", "no top", "Used up", "in place
 * of the rest"). T4 round 4 (asks T7-spike-words, T7-wall-mend-words): a spike says what it does each time it fires,
 * never "its number"; a wall gains its mend each time it fires after it is built, in the same Work too.
 */
export function courseText(data: CourseCardData, tier: number, t: CourseTuning, edges = "card that hits", starter: Tier = STONE, noise: NoiseWords = ONE_NOISE, name?: string, own: Tier = tier): string {
  const parts: string[] = [];
  const spike = data.kind === "spike";
  const beside = goesBeside(data, t);
  const say: Say = { spike, grows: data.spike?.grows ?? 0, beside, edges, starter, tier, own, t, n: (s) => amountAt(t, s, tier, own), ring: noise.ring, ...(name === undefined ? {} : { name }) };
  // A light first, then what it does at each fire, then what holds while it stands (Struck Lode's ore hits).
  const lights = data.ops.filter((o) => o.op === "light");
  const ops = data.ops.filter((o) => o.op !== "oreHits" && o.op !== "light");
  const steady = data.ops.filter((o) => o.op === "oreHits");
  const light = isLight(data);
  if (data.wall !== undefined) {
    parts.push(...wallText(data.wall, tier, t));
    const as = countsAs(data, say, name);
    if (as !== null) parts.push(as);
    const order = wallOrder(t);
    if (order !== null) parts.push(order);
    parts.push(data.body === undefined ? wallFlat(t, spike, data.wall.fall) : `If foes break it, it gets up with ${risesWith(sizeAt(t, data.wall.health, tier))} health`);
  }
  // Where it stands: first, but a light says what it does before it says where it goes, as the Lampstone's words did
  // ("After this Work it moves off the course and keeps shining beside it", T5 r1).
  const where = data.wall === undefined && (data.kind === "stands" || spike) ? standsText(beside, light) : null;
  if (where !== null && !(beside && light)) parts.push(where);
  parts.push(...sentences([...lights, ...ops, ...steady], tier, t, say));
  if (where !== null && beside && light) parts.push(where);
  // A3 r1: the pool's card fields (types.ts `CourseCardData`; each read by its family) say what they do, so no card's
  // words leave out what the Work does with it (L52): Heaped Cairn's count, Glowworm Jar's draw
  // as it is built, Keld's Heirloom's metal and its rise at the forge.
  parts.push(...fieldText(data, tier, t, say, name));
  // A spike that grows and says no hit of its own (no pack card does): its number, plainly.
  if (spike && say.grows > 0 && !data.ops.some((o) => o.op === "hitPer" && o.count === "own")) parts.push(`It grows by ${say.grows} each time it fires, with no limit`);
  // Ask T7-dig-words: the condition, from the tuning's `digReach` (rule course.face), in the words the face's mark says
  // ("too soft to dig").
  // A3 r1 (LN159): when a card can dig the seam (rule course.face, `digReach`) is the keyword "seam"'s tooltip and the
  // face's mark ("too soft to dig"), a rule every digger follows; S30 and S31: a digger that digs any seam says so, and
  // what it does as it digs.
  // A deal may leave a digger nothing else to do (deals.ts `harmless`).
  if (data.digs !== undefined) parts.push(`On the seam's face it digs ${data.digs * digAt(t, tier)} ore${data.ops.length > 0 ? " instead" : ""}${data.deep === true ? ", from a seam of any metal" : ""}`);
  const onFace = clauses(data.onFace, tier, t, say);
  if (data.digs !== undefined && onFace !== "") parts.push(`As it digs, ${onFace}`);
  const ring = ringText(data, t, noise);
  if (ring !== null) parts.push(ring);
  // A3 r2 (the true-text C11; B5.29-look-alike): what leaves opens the face, so a card used up never opens like one that
  // stays (Cave-In beside Sledge).
  if (data.usedUp === true) parts.unshift("Once it fires, it is gone for the rest of the fight");
  // A3 r2 (the true-text C7): every edge says it is one, since Temper, Keld's Mark, Quarryman's Bar and the rest read the
  // word, and no face said which cards are edges.
  if (data.kind === "edge") parts.unshift("Edge");
  return `${parts.join(". ")}.`;
}

/** Ops said in one sentence after "As you lay it" or "As it digs"; empty for none, or none that does a thing at the card's metal. */
const clauses = (ops: readonly CourseOp[] | undefined, tier: number, t: CourseTuning, say: Say): string =>
  (ops ?? [])
    .filter((o) => !idleAt(o, say.own))
    .map((o) => opText(o, tier, t, say))
    .join(", and ");

/**
 * What a card counts as while it stands (S10): as this many of the kind it feeds; one that is no wall and not the kind's
 * own card says it counts as one (Waymark, Standing Stone and Guide Stone are Cairns), and so does a wall that counts as a
 * Cairn (Through-Stone; every wall under Dovetail Gauge). Null for a card whose name or whose "Wall" says it.
 */
function countsAs(data: CourseCardData, say: Say, name?: string): string | null {
  const n = say.n(data.feedsAs ?? 1);
  const kind = data.feeds === "wall" && data.wall !== undefined && n === 1 ? undefined : data.feeds;
  if (kind !== undefined && n !== 1) return `It counts as ${numberWord(n)} ${FED_WORDS[kind][1]}`;
  if (kind !== undefined && name !== undefined && name !== FED_WORDS[kind][0]) return `It counts as a ${FED_WORDS[kind][0]}`;
  return data.alsoCairn === true ? `It counts as a ${FED_WORDS.cairn[0]}` : null;
}

/**
 * The words of a card's pool fields (A3 r1; types.ts `CourseCardData`): what each makes the Work do with the card, one
 * sentence each, after its ops.
 */
function fieldText(data: CourseCardData, tier: number, t: CourseTuning, say: Say, name?: string): string[] {
  const out: string[] = [];
  // A wall says what it counts as beside its health (`courseText`).
  const as = data.wall === undefined ? countsAs(data, say, name) : null;
  if (as !== null) out.push(as);
  // S34: ops that fire once, as the thing is built.
  const onBuild = clauses(data.onBuild, tier, t, { ...say, laying: true });
  if (onBuild !== "") out.push(`As you lay it, ${onBuild}`);
  // 2026-12-22 (Sledge): an edge that counts as more than one.
  if (data.edgesAs !== undefined) out.push(`It counts as ${numberWord(data.edgesAs)} edges`);
  // 2026-12-22 (Keld's Heirloom): dug on the face or not, so it is said of the card and not of its hit.
  if (data.comesBack === true) out.push("It comes back to your hand next turn");
  // S45: the forge raises it more tiers a raise.
  if (data.forgeStep !== undefined && data.forgeStep > 1) out.push(`The forge raises it ${numberWord(data.forgeStep)} tiers a time`);
  return out;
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

/** What the card of such a card says (2026-12-22: a fresh player found it in no list of the forge, and nothing said why). */
export const NEVER_RAISED = "No forge raises it.";

/** The edges' names, worked out once a content's cards (data.ts `cardData`, the same): every card's words ask for them, and read over the whole pool each time they took a third of an observation. */
const edgesOf = new WeakMap<object, string>();

/** The cards an edge is, by name, as Temper's words say them ("Pick, Mattock, Sledge or Chisel"; Drive Home is a move from T3 round 4). */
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

/** What a card the King lent says of itself (deals.ts `isLent`); the client's keyword says what it means. */
export const ON_LOAN = "On loan.";

/**
 * X4b's `cardText`: the words of a card the course fires, at a tier; null for a card it does not lay. They open on what
 * the card does and what stays or leaves, and end on its width, its only cost (rule course.width; LN28 keeps it in its
 * words, T5 r1 finding F9): every card opened "Width N." and read alike (ask T7-width-opening), and the face draws the
 * width first. `own` is the card's own metal where the row lifts it to `tier` (tiers.ts `amountAt`).
 */
export function cardText(game: Game, card: CardDef, tier: number, held: readonly string[] = [], own: Tier = tier): string | null {
  // Hard's Rubble is junk: never laid, and on no screen did it say what it does (T5 r3, LN32 (3)).
  if (card.type === "junk") return junkText(game, card);
  const printed = cardData(game, card.id);
  if (printed === null) return null;
  // The card as the Work reads it under the keepsakes held (A3 r2 fixer, the referee's F8; L52).
  const data = keptData(held, printed, card.id);
  const t = courseTuning(game);
  // A4 r2 (LN456): a card says the numbers of the tier it fires at under the keepsakes held (keepsakes.ts `faceTiers`).
  return `${courseText(data, tier + faceTiers(held, card.id, data), t, edgeNames(game), starterTier(game), noiseWords(game), card.name, own)}${unseenKind(game, data)}${neverRaised(game, card.id) ? ` ${NEVER_RAISED}` : ""}${isLent(game, card.id) ? ` ${ON_LOAN}` : ""} Width ${cardWidth(card, data, t)}.`;
}

/**
 * Where a road's kind comes from, for a scaler that counts a kind the starter holds none of (T5 r10 looker-first-timer
 * F5: Drive Home was offered before any Cairn had been shown, and "Each Cairn standing" named a card a newcomer had never
 * seen). The Fold counts the starter's own drystone wall, so it says nothing more.
 */
function unseenKind(game: Game, data: CourseCardData): string {
  const op = data.ops.find((o): o is Extract<CourseOp, { readonly op: "hitStanding" }> => o.op === "hitStanding");
  if (op === undefined) return "";
  const shown = game.content.starterDeck.some((id) => cardData(game, id)?.feeds === op.count);
  return shown ? "" : ` You find ${FED_WORDS[op.count][1]} among the rewards.`;
}

/**
 * A junk card's words: it takes a place in the hand, and when it leaves; Hard's says Hard put it there. That it is never
 * laid is the hand's mark beside it ("cannot play: Rubble is never laid"), not said twice (T5 r4 looker-rules R8).
 */
function junkText(game: Game, card: Extract<CardDef, { type: "junk" }>): string {
  const hard = card.id === game.content.hardJunk ? "Hard adds it to your deck. " : "";
  // A3 r2 (the true-text C9): Clear the Rubble takes it out of a fight, so "never" is said of the deck.
  const leaves = card.leaves === "never" ? "nothing removes it from your deck" : card.leaves === "act" ? "it leaves your deck when the act's boss falls" : "it leaves your deck when the fight ends";
  return `${hard}It takes up a place in your hand, and ${leaves}.`;
}

/** X4b's `tell`: the narration's words for one of the course's events, or null for another module's. */
export function tell(ev: MechEvent, _words: Words): string | null {
  if (ev.by !== COURSE) return null;
  const n = ev.n;
  switch (ev.ev) {
    case "built":
      return "A card stands on the course.";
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
      return "A wall lies flat.";
    case "broke":
      return "A wall breaks and goes to the discard pile; its block is free.";
    case "stood":
      return `A flat wall stands again with health ${n}.`;
    case "mended":
      return `A wall mends ${n}.`;
    case "robbed":
      return `A wall loses ${n}.`;
    case "wallHits":
      return "A wall hits a foe.";
    case "toppled":
      return n === 1 ? "A wall is thrown down." : `${n} walls are thrown down.`;
    case "cleared":
      return "A thing that stood is laid over and goes to the discard pile.";
    case "widened":
      return n === 1 ? "The course gains a block." : `The course gains ${n} blocks.`;
    case "shied":
      return "A night thing shies from the light and loses its next move.";
    // T4 round 4 (LN87: the owner saw Light the Room not go away): a thing that leaves its block is said to go.
    case "beside":
      return "A card moves off the course and stands beside it.";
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
      return `The fight is over, so ${n === 1 ? "the card to the right does not fire" : `the ${n} cards to the right do not fire`}.`;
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
      return n === 1 ? "A card keeps a tier for the rest of the fight." : `A card keeps ${n} tiers for the rest of the fight.`;
    case "honed":
      return n === 1 ? "A card gains a tier each time it fires, for the rest of the fight." : `A card gains ${n} tiers each time it fires, for the rest of the fight.`;
    case "edgesUp":
      return `Your edges fire ${n === 1 ? "a tier" : `${n} tiers`} higher for the rest of the fight.`;
    case "rebuilt":
      return `A thing that fell comes back to your hand next turn, ${tiers(n)} higher for the rest of the fight.`;
    case "counted":
      return `The last card counted fires ${timesWord(n)}.`;
    case "barred":
      return "The door is braced for this turn.";
    case "thrown":
      return n === 1 ? "A Cairn is thrown down." : `${n} Cairns are thrown down.`;
    case "seamed":
      return `The seam gains ${n} ore.`;
    case "thawed":
      return n === 1 ? "A frozen block thaws." : `${n} frozen blocks thaw.`;
    case "sanded":
      return n === 1 ? "A block is sanded for next turn." : `${n} blocks are sanded for next turn.`;
    case "gapped":
      return n === 1 ? "A card counts an empty block to its right." : `A card counts ${n} empty blocks to its right.`;
    case "stayed":
      return n === 1 ? "A card stays in your hand for next turn." : `${n} cards stay in your hand for next turn.`;
    case "drew":
      return n === 1 ? "You draw a card more next turn." : `You draw ${n} cards more next turn.`;
    case "spent":
      return `${n} ore is spent.`;
    case "short":
      return `Your pack holds ${n} ore, too little to spend: the card does nothing.`;
    case "healed":
      return `You mend ${n}.`;
    case "revealed":
      return "Every foe's next move shows.";
    // A4 r3 (LN468): the walls beside a Lamp Niche take its light.
    case "lamped":
      return n === 1 ? "A wall holds a light now, for as long as it stands." : `${n} walls hold a light now, for as long as they stand.`;
    case "again":
      return "Everything standing fires once more.";
    case "hushed":
      return `The noise falls by ${n}.`;
    case "raised":
      return "A card gains a tier for good.";
    case "returned":
      return n === 1 ? "A card goes back to the King." : `${n} cards go back to the King.`;
    case "landed":
      return `A foe you felled joins your deck: a wall of ${n}.`;
    case "rose":
      return `A wall breaks and gets up with ${n} health.`;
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
 * for the words that need them: the cards an edge is (Temper's) and the noise one ring makes.
 */
export type Named = { readonly card?: string; readonly block?: number; readonly foe?: string; readonly edges?: string; readonly ring?: number };

/**
 * A course event's words when the narration knows what it is about (T5 r3 looker-screen S17, looker-first-timer F9: "A
 * card stands on the course." named no card and no block); null leaves it to `tell`.
 */
export function tellAbout(ev: string, n: number, a: Named): string | null {
  const { card, foe } = a;
  const at = a.block === undefined ? "" : ` on block ${a.block + 1}`;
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
    if (ev === "packed") return `The ${n} ore ${foe} carried ${n === 1 ? "is" : "are"} yours.`;
    return null;
  }
  if (card === undefined) return null;
  switch (ev) {
    case "built":
      return `${card} stands${at}.`;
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
    // The noise a ring makes as the noise's tuning sets it (T5 r6 F4: under ring-and-a-half it said 1).
    case "rang":
      return `${card}${at} rings: ${noiseNumber(a.ring ?? 1)} noise.`;
    case "walled":
      return `${card}${at} takes ${n}.`;
    case "flat":
      return `${card}${at} lies flat.`;
    case "broke":
      return `${card}${at} breaks and goes to the discard pile; its block is free.`;
    case "stood":
      return `${card}${at} stands again with health ${n}.`;
    case "mended":
      return `${card}${at} mends ${n}.`;
    case "robbed":
      return `${card}${at} loses ${n}.`;
    case "toppled":
      return `${card} throws down ${n === 1 ? "a wall" : `${n} walls`}.`;
    // A3 r1's events, named.
    case "thrown":
      return `${card} throws down ${n === 1 ? "a Cairn" : `${n} Cairns`}.`;
    case "rebuilt":
      return `${card} comes back to your hand next turn, ${tiers(n)} higher for the rest of the fight.`;
    case "raised":
      return `${card} gains a tier for good.`;
    // You Broke It, You Keep It (2026-12-22).
    case "landed":
      return a.block === undefined ? `${card} joins your deck: a wall of ${n}.` : `${card} joins your deck, and lies on block ${a.block + 1}: a wall of ${n}.`;
    case "rose":
      return `${card}${at} breaks and gets up with ${n} health; its block is free.`;
    case "counted":
      return `${card}${at} has counted its last card: that one fires ${timesWord(n)}.`;
    case "barred":
      return `${card}: the door is braced for this turn.`;
    case "kept":
      return `${card}${at} keeps ${n === 1 ? "a tier" : `${n} tiers`} for the rest of the fight.`;
    case "honed":
      return `${card}${at} gains ${n === 1 ? "a tier" : `${n} tiers`} each time it fires, for the rest of the fight.`;
    case "edgesUp":
      return `${card}${at}: your edges fire ${n === 1 ? "a tier" : `${n} tiers`} higher for the rest of the fight.`;
    case "lamped":
      return n === 1 ? `${card}${at} puts a light in a wall beside it, for as long as the wall stands.` : `${card}${at} puts a light in the ${n} walls beside it, for as long as they stand.`;
    case "cleared":
      return `${card}${at} is laid over and goes to the discard pile.`;
    // Where it went (LN87, ask T4-beside): its block is free from the next Work.
    case "beside":
      return a.block === undefined ? `${card} moves off the course and stands beside it.` : `${card} leaves block ${a.block + 1} and stands beside the course.`;
    // Leave a Gap (2026-12-22): the blocks it counts, and what they give.
    case "gapped":
      return `${card}${at} counts ${n === 1 ? "an empty block" : `${n} empty blocks`} to its right: the card past ${n === 1 ? "it" : "them"} fires ${n === 1 ? "once" : n === 2 ? "twice" : `${n} times`} more.`;
    case "nothing":
      return `${card}${at}: nothing is in the next block for it to change.`;
    case "short":
      return `${card}${at} does nothing: your pack holds ${n} ore, too little for it to spend. Ore dug this fight reaches your pack once you win.`;
    // A card that changes the cards to its right, with none there (T5 r4 looker-screen S27); a Temper with cards to its
    // right and no edge among them names the edges (T5 r6 F3: it said nothing was there); Read the Grain with one card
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
  const where = block === FROM_HAND ? "From your hand" : block < 0 ? "Beside the course" : `Block ${block + 1}`;
  if (!byTier) return `${where}: ${card} fires${again}.`;
  const up = tier - own;
  return `${where}: ${card} fires${again}${up > 0 ? ` ${tiers(up)} up,` : ""} at ${tierName(tier)}.`;
}

/** The line of what a card does after this Work (port.ts `acts`): the block, the card, and the tier it fired at where its numbers come from it. */
export const actText = (card: string, block: number, tier: number, byTier: boolean): string =>
  `After this Work, ${block === FROM_HAND ? "from your hand" : block < 0 ? "beside the course" : `block ${block + 1}`}: ${card}${byTier ? `, at ${tierName(tier)}` : ""}.`;

/**
 * The ladder, said once on the fight's screen: the word a fire's line ends on (T5 r4 looker-rules R6), and the cards in
 * the hand or on the course whose numbers do not grow with it. T5 r6 (F5): it said every card's numbers grow, and False
 * Dawn's, Temper's and Struck Lode's never do, so a Cairn laid before them did nothing the line led players to expect.
 */
export function ladderLine(fixed: readonly string[]): string {
  const names = fixed.map((n) => `${n}'s`);
  const but = names.length === 0 ? "" : `, but ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`} do not`;
  // T5 r9 looker-first-timer F5 (a): a Work fired a card "at roots-metal +4", and this line named five tiers and no more.
  return `Tiers, low to high: ${TIER_NAMES.join(", ")}, then ${TIER_NAMES.at(-1)} +1 and on. A card's numbers grow with its tier${but}.`;
}

/** Whether a card's words hold a number that stays the same at every tier: what the ladder line names (`fixed`). */
export const fixedNumbers = (data: CourseCardData, t: CourseTuning): boolean => !tiered(data, t) && /\d/.test(courseText(data, 0, t));

/**
 * The pack's ore by metal, as the run line says it beside the gold, with what the forge asks for a raise in each metal
 * ("ore: 2 bluesilver; the forge raises a card a tier for 3 bluesilver"), or null with none. Below the price the forge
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
  const prices = price === undefined ? "" : `; the forge raises a card one tier, as high as the ore's own metal, for ${held.map(([m]) => `${price(m)} ${tierName(m)}`).join(" or ")}`;
  return `ore: ${held.map(([m, n]) => `${n} ${tierName(m)}`).join(", ")}${prices}`;
}

// ---- the text game's lines for the course's view ---------------------------------------------------------------

/**
 * One block as the view shows it (index.ts `observe`). `grows` is what a spike's number grows by at each fire, 0 for a
 * thing that does not grow (Raise the Fold and Temper read a count from round 5, and their `n` says nothing then).
 */
export type BlockView = {
  readonly at: number;
  /** A4 r3 (LN468, LN450): `lamp`, a wall that holds a Lamp Niche's light, shown on it. 2026-12-22: `dark`, its light is with a foe. 2026-12-22: `edgesUp`, the tiers Keld's Mark has given the edges, on its stone; `of`, the cards a Counting Stones counts to; `lift`, the tiers above its metal a thing that adds to every dig stands at. 2026-12-22: `under`, it lies under a foe's shield. */
  readonly stands: { readonly uid: number; readonly name: string; readonly tier: number; readonly health: number; readonly flat: boolean; readonly n: number; readonly wall: boolean; readonly spike: boolean; readonly grows: number; readonly lamp?: true; readonly dark?: true; readonly under?: "shield" | "man"; readonly edgesUp?: number; readonly of?: number; readonly lift?: number } | null;
  readonly free: boolean;
  readonly rime: boolean;
  /** 2026-12-22: the foe that holds it shut this turn, by name (foes/index.ts `shutBy`: the King's Miner's pick lies on it). */
  readonly shut?: string;
  readonly face: boolean;
  /** 2026-12-22 (Sand the Blocks): the tiers the card laid there this turn gains, on a sanded block. */
  readonly sand?: number;
  /** 2026-12-22: a stone a foe left on it (course/foes/stones.ts). It may still be laid on. */
  readonly stone?: true;
};

/** The course's view (index.ts `observe`): what the module shows of its state, and what the text game prints. */
export type CourseView = {
  readonly place: Place;
  readonly len: number;
  readonly blocks: readonly BlockView[];
  /**
   * Things that stand beside the course and hold no block (standing.ts `goesBeside`: a Lampstone, Temper and Light the
   * Room after the Work each is set), with a spike's number and what it grows by, as on a block; `lights` the lights a
   * thing is whose count grows (Glowworm Jar).
   */
  readonly beside: readonly { readonly uid: number; readonly name: string; readonly n: number; readonly grows: number; readonly lights?: number; readonly lift?: number }[];
  readonly seam: { readonly metal: number; readonly ore: number; readonly start: number };
  readonly dug: number;
  readonly loose: number;
  /** 2026-12-22: ore put in the pack beside what was dug (Ore Cart, Lucky Find), paid with it once the fight is won. Absent: none. */
  readonly extra?: number;
  /** 2026-12-22: ore dug that went up in Burst the Vein's blast, paid no more. Absent: none. */
  readonly burnt?: number;
  /** 2026-12-22 (Crust of Bread): the health the foes' last turn took from Wren, not yet mended. */
  readonly lost: number;
  /** The health it took from her walls. */
  readonly wallsLost: number;
  /**
   * A3 r1 (LN167 R5): ore dug this fight beyond the seam's own (`CourseState.beyond`), what Burst the Vein counts. The
   * view's builder (course/index.ts, P-rules's) gives it; absent, the page says no count of it.
   */
  readonly beyond?: number;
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
   * The tiers each card of the deck keeps for the rest of the fight, by uid (ops/edges.ts `keptTiers`: Hone, Keld's
   * Heirloom, and Keld's Mark's on every edge): its face in the hand shows the tier it fires at with them (A4 r2 fixer, 2026-12-19; LN449, LN450). A card
   * that keeps none is absent.
   */
  readonly kept: Readonly<Record<number, number>>;
  /**
   * 2026-12-22: the tiers the keepsakes held fire each card of the deck higher now, by uid (keepsakes.ts `faceTiers`), so
   * the hand's face says the tier it will fire at. A card they do not lift is absent.
   */
  readonly lifts: Readonly<Record<number, number>>;
  /** The tiers a card came back higher for the rest of the fight, by uid (Rebuild): its own metal is that much higher. */
  readonly raised: Readonly<Record<number, number>>;
  /** 2026-12-22: the tiers each honed card gains at each fire, by uid (Hone), which its face says while it lasts. */
  readonly honed: Readonly<Record<number, number>>;
  /**
   * Each standing foe front to back: its name, whether it is the front one, lit, a night thing, and what it snaps back
   * for (0 for none). Never its intent: the chassis shows or hides that. `says` (2026-12-22): the question it asks, in
   * one sentence; absent for a foe that asks none. `snapsPast`: its snap goes past any wall. `counts`: its move, or the number of it, is read from her row.
   */
  readonly foes: readonly ({ readonly uid: number; readonly name: string; readonly front: boolean; readonly lit: boolean; readonly night: boolean; readonly snaps: number; readonly snapsPast?: true; readonly says?: string; readonly has?: string; readonly counts?: true } & Partial<Omit<FoeState, "own">>)[];
  /** A row of the hand as the text game types one, cards named as the actions name them; null when nothing can be laid. */
  readonly example: string | null;
  /** 2026-12-23: the hole behind Wren, in a fight where blows come from it (behind.ts). */
  readonly behind?: BehindView;
};

/**
 * Why a card can or cannot dig the seam this turn, one cause each (T5 r2 looker-first-timer F5): the face covered by a
 * thing built on the last block, the face frozen, no digging card in hand, no digging card of a metal that reaches. The
 * cards that can dig by name and the block each is laid on (T5 r4 looker-rules R5, looker-screen S32: "#3, #1, #2 reach
 * it (block 4, the face)" named no card, and a Mattock laid on block 4 was refused).
 */
function faceLine(v: CourseView): string {
  const last = v.blocks[v.len - 1];
  if (last?.stands != null) return `${last.stands.name} on the last block covers the face, so nothing can dig`;
  if (last?.rime === true) return "the face is frozen this turn, so nothing can be laid on it";
  if (last?.shut !== undefined) return `${last.shut} holds the face this turn, so nothing can be laid on it`;
  if (v.reach.length > 0) {
    const way = (r: CourseView["reach"][number]) => `${r.name} on block ${r.at + 1}${r.after === undefined ? "" : ` once ${r.after.join(" and ")} ${r.after.length > 1 ? "are" : "is"} laid to its left`}`;
    return `dig it with ${[...new Set(v.reach.map(way))].join(" or ")}`;
  }
  if (v.diggers === 0) return "no card in your hand digs";
  // A digger with no room is said to need its blocks, never to be too low a tier (T5 r6 F2: a stone Mattock behind a wall
  // was called too low for bluesilver).
  const room = [...new Set(v.blocked.map((b) => `${b.name} needs ${blockSpan(b.from, b.to)} free to reach the face`))];
  const low = `no ${room.length > 0 ? "other " : ""}digging card in your hand is a high enough tier for ${tierName(v.seam.metal)}`;
  if (room.length === 0) return low;
  return v.blocked.length < v.diggers ? `${room.join("; ")}; ${low}` : room.join("; ");
}

/** Blocks from 0 as a person counts them from 1: "block 4", "blocks 3 and 4", "blocks 2 to 4". */
function blockSpan(from: number, to: number): string {
  if (from === to) return `block ${from + 1}`;
  return to - from === 1 ? `blocks ${from + 1} and ${to + 1}` : `blocks ${from + 1} to ${to + 1}`;
}

/**
 * Where an unlit foe stands, by place: the Old Country's foes stand in starlight too dim to read a move by (2.11; the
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
function foeLine(f: CourseView["foes"][number], place: Place, numbered: boolean): string {
  // 2026-12-22: the block a foe's question stands on, and the one it goes to.
  const at = f.at === undefined ? null : `${f.hangs === true ? "over" : "at"} block ${f.at + 1}${f.next === undefined ? "" : `, block ${f.next + 1} next`}`;
  const n = f.ask === undefined || f.n === undefined ? null : (N_SAID[f.as ?? f.ask]?.(f.n) ?? null);
  const marks = [f.front ? "front" : null, f.lit ? "lit" : UNLIT[place], f.night ? "night thing" : null, at, n];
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
const firedLine = (n: number, grows: number): string | null => (grows > 0 && n > 0 ? `fired ${timesWord(Math.round(n / grows))}` : null);

/** A block as the course line shows it: frozen is the one word for rime on the screen (T5 r4 looker-first-timer F4). */
function blockLine(b: BlockView): string {
  const face = b.face ? " (the face)" : "";
  if (b.stands === null) return `${b.at + 1} ${b.rime ? "frozen" : b.shut !== undefined ? `held by ${b.shut} (no card can be laid here this turn)` : b.stone === true ? "a stone (a card that digs breaks it and fires, any other is spent on it)" : "free"}${b.sand === undefined ? "" : `, sanded (a card laid here gains ${tiers(b.sand)})`}${face}`;
  const s = b.stands;
  const what = s.wall ? (s.flat ? `${s.name}, flat` : `${s.name}, health ${s.health}`) : s.name;
  const fired =
    s.of !== undefined ? `${s.n} of ${s.of} cards counted` : s.edgesUp !== undefined && s.edgesUp > 0 ? `your edges fire ${s.edgesUp === 1 ? "a tier" : `${s.edgesUp} tiers`} higher by it` : firedLine(s.n, s.grows);
  // On a full course a card may be laid over it (rule course.full).
  return `${b.at + 1} ${what}${fired === null ? "" : `, ${fired}`}${b.free ? ", may be laid over" : ""}`;
}

/**
 * Each place's dark, in a person's words (T5 r4 looker-screen S32, looker-first-timer F8: "their intents are unread"
 * beside the Enemies list's "intent hidden", and a line that needed a second reading).
 */
const DARK: Readonly<Record<Place, string>> = {
  // Ask T7-lamp-words: the condition the lights' words say, here too.
  fell: "The foes behind the front are in the dark. You can't see what they will do, and their hits get past your Guard, though walls still stop them. A light you set down lights them all, and a night thing still in the dark when the light reaches it loses its next move.",
  // A light settles them: it ends Ravenous and nothing more (2.11; ask T7-sleep-words: "back to sleep" read as a foe
  // that does nothing).
  salt: "Night things in the dark are Ravenous: their hits deal more. A light you set down settles them, so they are no longer Ravenous.",
  hall: "The starlight here is too dim to see what any foe will do, until a light stands.",
};

/** The text game's lines for the course (6.1's `narrate`). */
export function courseLines(view: Json): string[] {
  const v = view as unknown as CourseView;
  const lines = [`Course (${PLACE_NAMES[v.place]}, ${v.len} blocks): ${v.blocks.map(blockLine).join(" | ")}`, `  ${ladderLine(v.fixed)}`];
  if (v.beside.length > 0)
    lines.push(
      `  Beside the course: ${v.beside
        .map((b) => {
          const fired = b.lights === undefined ? firedLine(b.n, b.grows) : b.lights === 1 ? "1 light" : `${b.lights} lights`;
          return fired === null ? b.name : `${b.name} (${fired})`;
        })
        .join(", ")}`,
    );
  // The course full of what stands and rime (rule course.full): said, with the way out (T5 r3 looker-screen S1).
  // Plain words, no rule id (LN34; docs/yard/harness/WORDS.md 7).
  if (v.blocks.some((b) => b.free && b.stands !== null)) lines.push("  The course is full. You may lay a card over a thing that stands, and that thing goes to the discard pile.");
  const seam = v.seam.ore > 0 ? `${v.seam.ore} ${tierName(v.seam.metal)} ore left` : "dug out";
  // T5 r9 looker-first-timer F8 (b): the run line's ore stays as it was until the fight is won, so the seam says when.
  const dug = v.dug + v.loose;
  const found = v.extra ?? 0, burnt = v.burnt ?? 0;
  lines.push(`  Seam: ${seam}; ${dug} dug this fight${found > 0 ? ` and ${found} more found` : ""}${burnt > 0 ? `, ${burnt} of it blown up` : ""}${dug + found - burnt > 0 ? `, ${burnt > 0 ? "the rest " : ""}yours when the fight is won` : ""}; ${v.seam.ore > 0 ? faceLine(v) : "nothing left to take"}.`);
  // F8 (c): on the meadow the front foe stands in Wren's lamp, so with no foe behind it the dark says nothing (LN34).
  const dark = v.lit ? "Every foe is lit." : v.place === "fell" && !v.foes.some((f) => !f.front) ? null : DARK[v.place];
  if (dark !== null) lines.push(`  ${dark}`);
  if (v.behind !== undefined) lines.push(`  ${v.behind.says}`);
  if (v.foes.length > 0) {
    const numbered = (f: CourseView["foes"][number]) => v.foes.filter((g) => g.name === f.name).length > 1;
    lines.push(`  Foes, front first: ${v.foes.map((f) => foeLine(f, v.place, numbered(f))).join("; ")}.`);
    for (const l of snapLines(v.foes)) lines.push(`  ${l}`);
    // What each kind of foe asks (2026-12-22, course/foes), once a kind.
    for (const f of v.foes.filter((x, i) => x.says !== undefined && v.foes.findIndex((y) => y.ask === x.ask) === i)) lines.push(`  ${f.name}: ${f.says}`);
    for (const f of v.foes) if (f.has !== undefined) lines.push(`  ${f.name}${numbered(f) ? ` ${f.uid}` : ""}: ${f.has}`);
  }
  // A row typed as the actions name its cards (T5 r1 finding F6), with an example from this hand: a fixed one named
  // cards the hand did not hold, and was refused (T5 r4 looker-rules R5, looker-first-timer F8).
  if (v.example !== null) lines.push(`  To lay several cards, type them left to right with their blocks, counted from 1: "${v.example}".`);
  return lines;
}
