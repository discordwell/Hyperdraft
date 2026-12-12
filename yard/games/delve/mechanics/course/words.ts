// The course's words: a card's text at a tier, built from its course data (X4b's `cardText`; DESIGN 6.4), the
// narration's words for the course's events (X4b's `tell`), and the text game's lines for the course's view. Section 3
// of docs/yard/delve/mechanic/synthesis.md is the wording these follow, in this world's names (its "What round 3
// changed"; the story's section 12): the keys keep the old words, a player reads the new. T4 round 4 says the three
// roads' counts (rounds 5 and 6, LN92) from course/standing.ts, and what stands beside the course. Owned by the T4 unit
// "course".

import type { CardDef, Game, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { starterTier } from "../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, Place, Size, Tier, Who } from "../types.ts";
import { COURSE, TIER_NAMES } from "../types.ts";
import { noiseNumber, noiseTuning } from "../noise/tuning.ts";
import { cardData, cardWidth } from "./data.ts";
import { driveTimes, foldSteps, goesBeside, temperTiers } from "./standing.ts";
import { courseTuning } from "./tuning.ts";
import { digAt, sizeAt } from "./tiers.ts";

/** A tier's name: wood to roots-metal, then "roots-metal +N" past it. */
export function tierName(tier: number): string {
  return TIER_NAMES[tier] ?? `${TIER_NAMES[TIER_NAMES.length - 1]} +${tier - (TIER_NAMES.length - 1)}`;
}

/** The place's name as the screen says it, by its key (`fell` is the meadow, `salt` the caves, `hall` the Old Country). */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "the meadow", salt: "the caves", hall: "the Old Country" };

const WHO_WORDS: Readonly<Record<Who, string>> = { front: "", farthest: "the farthest foe ", every: "every foe ", lit: "every lit foe ", night: "every night thing " };
const whoFor = (who: Who): string => WHO_WORDS[who];
/** The foes a card names, as the object of a sentence ("hits the front foe for ..."). */
const whoObject = (who: Who): string => whoFor(who).trim() || "the front foe";
const tiers = (n: number): string => (n === 1 ? "a tier" : `${n} tiers`);
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const NUMBER_WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;
/** A small count as a person says it ("two"); exported for the rules' sentences, which read the tuning as the cards do. */
export const numberWord = (k: number): string => NUMBER_WORDS[k] ?? String(k);
/** How many times, as a person says it ("twice"). */
export const timesWord = (k: number): string => (k === 1 ? "once" : k === 2 ? "twice" : `${k} times`);

/** The noise one ring and one dug ore make, in noise (not the tuning's units). */
export type NoiseWords = { readonly ring: number; readonly ore: number };
const ONE_NOISE: NoiseWords = { ring: 1, ore: 1 };

/** The noise a ring and an ore make in this game, as the noise's tuning sets them. */
export function noiseWords(game: Game): NoiseWords {
  const n = noiseTuning(game);
  return { ring: n.ring / n.unit, ore: n.ore / n.unit };
}

/** A road's kind as a person says it (round 5; types.ts `FeedKind`): one, and several. */
const FED_WORDS: Readonly<Record<FeedKind, readonly [string, string]>> = { cairn: ["Cairn", "Cairns"], wall: ["drystone wall", "drystone walls"] };

/**
 * A course with `k` things of `kind` standing and nothing else, so a road's words read its count by standing.ts's own
 * functions, the ones the Work fires (`driveTimes`, `foldSteps`), and never by a copy of their sums.
 */
function standingWith(kind: FeedKind, k: number): { readonly c: CourseState; readonly data: (card: string) => CourseCardData } {
  const built: Built[] = Array.from({ length: Math.max(0, k) }, (_, i) => ({ uid: i, card: kind, tier: 0, at: i, width: 1, health: 1, flat: false, n: 0 }));
  return { c: { built } as unknown as CourseState, data: () => ({ kind: "stands", feeds: kind, ops: [] }) };
}

/** The starter's tier when a caller gives none: stone, as the pack's and the fixture's (core `Tuning.starterTier`). `cardText` passes the game's. */
const STONE: Tier = 1;

/**
 * What a card's words need to know beside its op: whether it is a spike, what its number grows by at each fire,
 * whether it moves beside the course after its Work, the cards an edge is (Temper's word), and the starter's tier, above
 * which an edge is worked (Temper's count).
 */
type Say = { readonly spike: boolean; readonly grows: number; readonly beside: boolean; readonly edges: string; readonly starter: Tier };

/**
 * One op's words at a tier, without the last full stop: one sentence, or several joined by ". " with each after the
 * first capitalised. T4 round 4 (asks T7-spike-words, T7-wall-mend-words; synthesis section 3, rounds 5 and 6, LN92):
 * whole short sentences a person would say, and each road's count said in its numbers at the card's tier.
 */
function opText(op: CourseOp, tier: number, t: CourseTuning, say: Say): string {
  const n = (s: Size) => sizeAt(t, s, tier);
  switch (op.op) {
    // T5 r9 looker-first-timer F6 ("Hit 5" never said whom: a Pick laid to finish a wolf behind the Tor hit the Tor's
    // Guard): every hit names the foe it lands on.
    case "hit":
      return `hit ${whoObject(op.who)} for ${n(op.size)}`;
    case "hitStanding": {
      // T3 round 5 (promise 25; synthesis 2.4, section 3): its count is the Cairns standing as it fires, said at the
      // card's tier as the hits they make (1, 2, 4, 7, 11 sizes for 0 to 4), so the card shows what each Cairn adds.
      const at = (k: number) => {
        const s = standingWith(op.count, k);
        return driveTimes(op, s.c, s.data) * n(op.size);
      };
      return `hit ${whoObject(op.who)} for ${at(0)}, harder with each ${FED_WORDS[op.count][0]} standing on the course: ${at(1)} with one, ${at(2)} with two, ${at(3)} with three, ${at(4)} with four, and more with each one after`;
    }
    case "hitPer": {
      if (op.count === "oreDug") return `for each ore dug this fight, hit ${whoObject(op.who)} for ${op.per}`;
      // A spike that grows (Light the Room, Struck Lode): its hit at each fire, as a person counts them (T7-spike-words:
      // "It hits harder every time it fires", not "its number", which no card shows as a thing).
      if (say.spike && say.grows > 0) {
        const a = op.per * say.grows;
        return `it hits ${whoObject(op.who)} for ${a}, then ${2 * a}, then ${3 * a}, ${a} more each time it fires`;
      }
      return `${op.who === "front" ? "the front foe takes" : `${whoFor(op.who).trim()} takes`} ${op.per} for each point of ${say.spike ? "its number" : "it"}`;
    }
    case "guard":
      return `Guard ${n(op.size)}`;
    case "tier":
      return op.at === "next" ? `the next card gains ${tiers(op.n)}` : `every card to the right gains ${tiers(op.n)}`;
    case "twice":
      return op.at === "next" ? "the next card fires twice" : "every card to the right fires twice";
    case "widen":
      // When the block comes, and that a turn's draw grows with the course (T5 r4 looker-first-timer F9 (a), (b)).
      return `after this Work the course gains ${op.n === 1 ? "a block" : `${op.n} blocks`} for the rest of the fight${t.draw === "over" ? `, and you draw ${op.n === 1 ? "a card" : `${op.n} cards`} more each turn` : ""}`;
    case "muffle":
      return op.at === "next" ? "a dig in the next block makes no noise this Work" : "digs to the right make no noise this Work";
    case "topple":
      return `throw down every drystone wall to the left: hit ${op.who === "front" ? "the front foe" : whoFor(op.who).trim()} for their health. They go to the discard pile and their blocks are free`;
    case "stone":
      // False Dawn (synthesis section 3; T3 round 3): it stops a night thing as dawn would; the op keeps its key.
      return `${whoFor(op.who).trim() || "the front foe"} stops still, as it would at dawn, for a turn (it loses its next move) and takes ${n(op.size)}`;
    case "light":
      // The meadow's shy is the light's to say (T5 r3 looker-first-timer F1, looker-screen S18). "The meadow" is the place
      // the first act's title and every one of its fights name before a card is dealt ("The Long Meadow"), and a keyword
      // on the card (ask T7-lamp-place). Ask T7-lamp-words: its condition, since a foe the splinter already lights loses
      // nothing (work.ts `shy`).
      return t.fellShy ? "every foe is lit. On the meadow, a night thing still in the dark when this light reaches it loses its next move" : "every foe is lit";
    case "edgeTier": {
      // Temper (round 5; LN92 (4)): the edges by name, since no card is called an edge on any screen (T5 r4 looker-screen
      // S31), and a worked edge by its metal (the bar `temperBar`). Its tiers are standing.ts `temperTiers`: 2, 6, 12
      // from beside the course as T5 r8 closed fork temper-step. T5 r9 looker-first-timer F5 (c): the longest card's
      // words, shorter (113 words; the Pick has 14).
      const bar = t.temperBar === "place" ? "as hard as the seam here or harder" : `${tierName(say.starter + 1)} or better`;
      const later = (k: number) => temperTiers(t, k, false);
      const from = say.beside ? "From then on" : "At every Work after this one";
      // T5 r10 looker-first-timer F4: "if one of them is" read as the deck's edges; it is those laid in the same Work.
      // T5 r8 F6 (player-first-timer-b: moving a Pick that dug lost 120 damage): one laid on the face to dig counts too.
      // looker-rules R4: the count has no top (promise 29), so the words go on past three as Drive Home's do. A1 (ask
      // T7-card-words-long: Temper's words were 112): the Work it is laid in and a second Temper are rule
      // course.temper-row's, and the forecast shows each fire's tier.
      // A1 r1 verifier finding 11: what it does in the Work it is laid in decides where it goes in the row, so it is said,
      // short (rule course.temper-row; standing.ts `temperTiers` under `temperSet`). A second Temper is the rule's.
      const set = t.temperSet === "waits" ? "It lifts nothing in the Work you lay it" : t.temperSet === "fewer" ? "In the Work you lay it, it counts and lifts only those to its right, one step fewer" : "In the Work you lay it, it counts and lifts only those to its right";
      return `${from}, each ${say.edges} you lay fires ${later(1)} tiers up if one laid that Work is ${bar}, ${later(2)} if two are, ${later(3)} if three are, and more with each one after, digging on the face counted too. ${set}`;
    }
    case "foldMend": {
      // Raise the Fold (round 5, round 6): its steps are standing.ts `foldSteps` for the drystone walls standing, times its
      // own M, said for the first three walls that pay (two, three and four as decided: the count pays from the second).
      const m = sizeAt(t, { m: 1, plus: 0 }, tier);
      const step = (w: number) => {
        const s = standingWith(op.count, w);
        return foldSteps(op, s.c, s.data, t) * m;
      };
      const ws = [op.from, op.from + 1, op.from + 2];
      const who = whoObject(op.who);
      // T5 r10 looker-first-timer F3: with the Fold and one drystone wall standing a newcomer counted two walls; the Fold
      // is not one of those it counts. looker-rules R4: the count has no top, so the words go on past four.
      // A1 (ask T7-card-words-long: the Fold's words were 140): what it does while it stands, at its numbers, with the
      // walls it counts named as others (T5 r10 looker-first-timer F3: the Fold is not one of them). The strike of a wall
      // built under it and a second Fold are rule course.fold-strike's.
      // A1 r1 verifier finding 11: a wall laid while it stands strikes at once (the tuning's `foldFresh`), which decides the
      // order of a row, so it is said, short (rule course.fold-strike). A second Fold is the rule's.
      const fresh = t.foldFresh === "whole" ? `A ${FED_WORDS[op.count][0]} you lay while it stands hits at once, for what it will gain` : t.foldFresh === "base" ? `A ${FED_WORDS[op.count][0]} you lay while it stands hits at once, for its own gain` : null;
      const out = [
        `while it stands, every wall hits ${who} for the health it gains, and gains ${step(ws[0]!)} more with ${numberWord(ws[0]!)} other ${FED_WORDS[op.count][1]}, ${step(ws[1]!)} with ${numberWord(ws[1]!)}, ${step(ws[2]!)} with ${numberWord(ws[2]!)}, and more with each one after`,
        ...(fresh === null ? [] : [fresh]),
      ];
      // Fork mason-blow's topple-fold.
      if (t.toppleFold > 0) out.push(`While it stands, Topple hits for the walls' health ${timesWord(t.toppleFold)} more for each wall it throws down`);
      return out.join(". ");
    }
    case "loose":
      return `it shakes ${op.n} ore loose each time it fires`;
    case "oreHits":
      return `while it stands, every ore dug from the seam also hits ${whoObject(op.who)} for ${op.per}`;
  }
}

/**
 * The first sentence of a card that stands. One that moves beside the course after its Work (standing.ts `goesBeside`:
 * a Lampstone, Temper, Light the Room) says so, and where a light is it still shines (T4 round 4; LN87); any other keeps its block for
 * the fight (LN101). It names no place: a light leaves its block in every place since T3 round 3
 * (LN53; synthesis 16.1 item 3; ask T7-lamp-place).
 */
function standsText(data: CourseCardData, beside: boolean): string {
  if (!beside) return "Stays on its block and fires at every Work";
  // That it leaves its block (LN87: the owner saw Light the Room stay); what standing beside the course is (no block,
  // and it keeps working at every Work) is the keyword's to say.
  const light = data.ops.some((o) => o.op === "light");
  return `After the Work you lay it in, it leaves its block and stands beside the course${light ? ", still shining" : ""}`;
}

/** When a card on the face digs (tiers.ts `reachesSeam`): no more than `digReach` metals softer than the seam. */
function digCondition(t: CourseTuning): string {
  if (t.digReach <= 0) return "if it is as hard as the seam or harder";
  return `if it is no more than ${numberWord(t.digReach)} ${t.digReach === 1 ? "metal" : "metals"} softer than the seam`;
}

/**
 * A spike's noise, on the card (T5 r2 looker-first-timer F4: "Rings." named the bill and said nothing of it). Temper's
 * follows `temperRings`. A ring is said at the noise the noise's tuning gives it, and Struck Lode's ore is said to be
 * heard as dug ore only while the two make the same (T5 r6 F4: under ring-and-a-half every word of a ring said 1).
 */
function ringText(data: CourseCardData, t: CourseTuning, noise: NoiseWords): string | null {
  if (data.kind !== "spike" || data.spike === undefined) return null;
  const ring = noiseNumber(noise.ring);
  if (data.spike.ring === "ore") return `The ore it shakes loose makes ${ring} noise${noise.ring === noise.ore ? ", as dug ore does" : ""}`;
  // T5 r9 looker-first-timer F5 (b): "and at each Work it lifts a card" read as a second effect; it is when it rings.
  if (data.ops.some((o) => o.op === "edgeTier")) return t.temperRings ? `It makes ${ring} noise as you lay it, and ${ring} more each Work it lifts one` : `It makes ${ring} noise as you lay it`;
  // T5 r9 looker-rules R7: a spike rings each time it fires, so a Swing Through before it rings it twice; "at every Work" said once.
  return `It makes ${ring} noise each time it fires`;
}

/**
 * Which takes a hit on Wren first, said on the card only under fork walls' other arm: as decided, Guard first, then
 * walls, is what Incoming's line says ("after your Guard and walls"), and every wall repeated it (T5 r4 looker-screen S30).
 */
const wallOrder = (t: CourseTuning): string | null => (t.wallsFirst ? "Hits on you strike walls before your Guard" : null);

/** A wall at no health, as the tuning's `wallFlat` sets it (fork fell-turn); a spike that is a wall always keeps its block. */
function wallFlat(t: CourseTuning, spike: boolean): string {
  // T5 r8 F5 (player-model-d: a wall laid left of a flat Fold gained nothing from it that Work): when it stands again is
  // rule course.wall-flat's, said on the card.
  if (spike || t.wallFlat === "keeps") return "At 0 health it lies flat and keeps its block, and stands again only when it next fires";
  return t.wallFlat === "leaves" ? "At 0 health it breaks and goes to the discard pile" : "At 0 health it lies flat, and a card laid over it sends it to the discard pile";
}

/**
 * A card's words at a tier (6.4's `cardText`), from its course data and the tuning's ladder. `edges` names the cards
 * Temper raises, as the hand names them; `starter` is the starter's tier, above which an edge is worked (stone when not
 * given; `cardText` passes the game's). T5 r4 (LN35 (1); looker-screen S30, looker-rules R8, looker-first-timer F6):
 * each line is what a person would say, with no term the screen has not shown ("Stands", "no top", "Used up", "in place
 * of the rest"). T4 round 4 (asks T7-spike-words, T7-wall-mend-words): a spike says what it does each time it fires,
 * never "its number"; a wall gains its mend each time it fires after it is built, in the same Work too.
 */
export function courseText(data: CourseCardData, tier: number, t: CourseTuning, edges = "card that hits", starter: Tier = STONE, noise: NoiseWords = ONE_NOISE): string {
  const parts: string[] = [];
  const spike = data.kind === "spike";
  const beside = goesBeside(data, t);
  const say: Say = { spike, grows: data.spike?.grows ?? 0, beside, edges, starter };
  // A light first, then what it does at each fire, then what holds while it stands (Struck Lode's ore hits).
  const lights = data.ops.filter((o) => o.op === "light");
  const ops = data.ops.filter((o) => o.op !== "oreHits" && o.op !== "light");
  const steady = data.ops.filter((o) => o.op === "oreHits");
  const sentence = (o: CourseOp) => cap(opText(o, tier, t, say));
  if (data.wall !== undefined) {
    parts.push(`A wall with ${sizeAt(t, data.wall.health, tier)} health that gains ${sizeAt(t, data.wall.mend, tier)} each time it fires after it is built`);
    const order = wallOrder(t);
    if (order !== null) parts.push(order);
    parts.push(wallFlat(t, spike));
  }
  // Where it stands: first, but a light says what it does before it says where it goes, as the Lampstone's words did
  // ("After this Work it moves off the course and keeps shining beside it", T5 r1).
  const where = data.wall === undefined && (data.kind === "stands" || spike) ? standsText(data, beside) : null;
  if (where !== null && !(beside && lights.length > 0)) parts.push(where);
  for (const o of [...lights, ...ops, ...steady]) parts.push(sentence(o));
  if (where !== null && beside && lights.length > 0) parts.push(where);
  // A spike that grows and says no hit of its own (no pack card does): its number, plainly.
  if (spike && say.grows > 0 && !data.ops.some((o) => o.op === "hitPer" && o.count === "own")) parts.push(`It grows by ${say.grows} each time it fires, with no limit`);
  // Ask T7-dig-words: the condition, from the tuning's `digReach` (rule course.face), in the words the face's mark says
  // ("too soft to dig").
  if (data.digs !== undefined) parts.push(`Laid on the seam's face, it digs ${data.digs * digAt(t, tier)} ore instead ${digCondition(t)}`);
  const ring = ringText(data, t, noise);
  if (ring !== null) parts.push(ring);
  if (data.usedUp === true) parts.push("Once it fires, it is gone for the rest of the fight");
  return `${parts.join(". ")}.`;
}

/** Whether a card's numbers change with its tier: its words differ a tier up (forge.ts `raisable` reads the same). */
export const tiered = (data: CourseCardData, t: CourseTuning): boolean => courseText(data, 1, t) !== courseText(data, 0, t);

/** The cards an edge is, by name, as Temper's words say them ("Pick, Mattock, Sledge or Chisel"; Drive Home is a move from T3 round 4). */
export function edgeNames(game: Game): string {
  const names = Object.values(game.content.cards)
    .filter((d) => d.type !== "junk" && cardData(game, d.id)?.kind === "edge")
    .map((d) => d.name);
  return names.length <= 1 ? (names[0] ?? "card that hits") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;
}

/**
 * X4b's `cardText`: the words of a card the course fires, at a tier; null for a card it does not lay. They open on what
 * the card does and what stays or leaves, and end on its width, its only cost (rule course.width; LN28 keeps it in its
 * words, T5 r1 finding F9): every card opened "Width N." and read alike (ask T7-width-opening), and the face draws the
 * width first.
 */
export function cardText(game: Game, card: CardDef, tier: number): string | null {
  // Hard's Rubble is junk: never laid, and on no screen did it say what it does (T5 r3, LN32 (3)).
  if (card.type === "junk") return junkText(game, card);
  const data = cardData(game, card.id);
  if (data === null) return null;
  const t = courseTuning(game);
  return `${courseText(data, tier, t, edgeNames(game), starterTier(game), noiseWords(game))}${unseenKind(game, data)} Width ${cardWidth(card, data, t)}.`;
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
  const leaves = card.leaves === "never" ? "nothing removes it" : card.leaves === "act" ? "it leaves your deck when the act's boss falls" : "it leaves your deck when the fight ends";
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
    case "toppled":
      return n === 1 ? "A wall is thrown down." : `${n} walls are thrown down.`;
    case "cleared":
      return "A thing that stood is laid over and goes to the discard pile.";
    case "widened":
      return n === 1 ? "The course gains a block." : `The course gains ${n} blocks.`;
    case "rimed":
      return n === 1 ? "A block of the course freezes." : `${n} blocks of the course freeze.`;
    case "shied":
      return "A night thing shies from the light and loses its next move.";
    // T4 round 4 (LN87: the owner saw Light the Room not go away): a thing that leaves its block is said to go.
    case "beside":
      return "A card moves off the course and stands beside it.";
    case "stoned":
      return "A foe stops still and loses its next move.";
    case "fired":
      return null;
    // LN117: the close says it with the metal (index.ts `run.close`); this is the event with no words of its own.
    case "harder":
      return `The harder fight pays ${n} ore.`;
    case "nothing":
      return "A card's next block is empty: what it does to the next card does nothing.";
    case "alone":
      return n === 0 ? "Nothing is to a card's right: what it does to the cards on its right does nothing." : "No card to a card's right is one it changes, so what it does to them does nothing.";
    case "unfired":
      return `The fight is over, so ${n === 1 ? "the card to the right does not fire" : `the ${n} cards to the right do not fire`}.`;
    case "snapped":
      return `A foe snaps back at you for ${n}.`;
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
    if (ev === "shied") return `${foe} shies from the light and loses its next move.`;
    if (ev === "stoned") return `${foe} stops still and loses its next move.`;
    if (ev === "snapped") return `${foe} snaps back at you.`;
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
    case "toppled":
      return `${card} throws down ${n === 1 ? "a wall" : `${n} walls`}.`;
    case "cleared":
      return `${card}${at} is laid over and goes to the discard pile.`;
    // Where it went (LN87, ask T4-beside): its block is free from the next Work.
    case "beside":
      return a.block === undefined ? `${card} moves off the course and stands beside it.` : `${card} leaves block ${a.block + 1} and stands beside the course.`;
    case "nothing":
      return `${card}${at}: nothing is in the next block for it to change.`;
    // A card that changes the cards to its right, with none there (T5 r4 looker-screen S27); a Temper with cards to its
    // right and no edge among them names the edges (T5 r6 F3: it said nothing was there).
    case "alone":
      return n === 0 || a.edges === undefined ? `${card}${at}: nothing is to its right for it to change.` : `${card}${at}: no ${a.edges} is to its right for it to change.`;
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
  const where = block < 0 ? "Beside the course" : `Block ${block + 1}`;
  if (!byTier) return `${where}: ${card} fires${again}.`;
  const up = tier - own;
  return `${where}: ${card} fires${again}${up > 0 ? ` ${tiers(up)} up,` : ""} at ${tierName(tier)}.`;
}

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
  readonly stands: { readonly uid: number; readonly name: string; readonly tier: number; readonly health: number; readonly flat: boolean; readonly n: number; readonly wall: boolean; readonly spike: boolean; readonly grows: number } | null;
  readonly free: boolean;
  readonly rime: boolean;
  readonly face: boolean;
};

/** The course's view (index.ts `observe`): what the module shows of its state, and what the text game prints. */
export type CourseView = {
  readonly place: Place;
  readonly len: number;
  readonly blocks: readonly BlockView[];
  /**
   * Things that stand beside the course and hold no block (standing.ts `goesBeside`: a Lampstone, Temper and Light the
   * Room after the Work each is set), with a spike's number and what it grows by, as on a block.
   */
  readonly beside: readonly { readonly uid: number; readonly name: string; readonly n: number; readonly grows: number }[];
  readonly seam: { readonly metal: number; readonly ore: number; readonly start: number };
  readonly dug: number;
  readonly loose: number;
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
   * Each standing foe front to back: its name, whether it is the front one, lit, a night thing, and what it snaps back
   * for (0 for none). Never its intent: the chassis shows or hides that.
   */
  readonly foes: readonly { readonly uid: number; readonly name: string; readonly front: boolean; readonly lit: boolean; readonly night: boolean; readonly snaps: number }[];
  /** A row of the hand as the text game types one, cards named as the actions name them; null when nothing can be laid. */
  readonly example: string | null;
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

/**
 * A foe as the course sees it: the front one, lit or unlit, a night thing. Named with its number where two share a name,
 * as the Enemies list names them; its snap is said once for its kind (T5 r4 looker-screen S32: the clause was repeated
 * for each of three wolves, and the foes had no numbers).
 */
function foeLine(f: CourseView["foes"][number], place: Place, numbered: boolean): string {
  const marks = [f.front ? "front" : null, f.lit ? "lit" : UNLIT[place], f.night ? "night thing" : null];
  return `${f.name}${numbered ? ` ${f.uid}` : ""} (${marks.filter((m) => m !== null).join(", ")})`;
}

/** Each kind that snaps, once: what it snaps back for, and when it does not (T5 r4 looker-first-timer F8). */
function snapLines(foes: CourseView["foes"]): string[] {
  const out: string[] = [];
  for (const f of foes) {
    if (f.snaps <= 0 || out.some((l) => l.includes(`${f.name} snaps`))) continue;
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
  if (b.stands === null) return `${b.at + 1} ${b.rime ? "frozen" : "free"}${face}`;
  const s = b.stands;
  const what = s.wall ? (s.flat ? `${s.name}, flat` : `${s.name}, health ${s.health}`) : s.name;
  const fired = firedLine(s.n, s.grows);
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
          const fired = firedLine(b.n, b.grows);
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
  lines.push(`  Seam: ${seam}; ${dug} dug this fight${dug > 0 ? ", yours when the fight is won" : ""}; ${v.seam.ore > 0 ? faceLine(v) : "nothing left to take"}.`);
  // F8 (c): on the meadow the front foe stands in Wren's lamp, so with no foe behind it the dark says nothing (LN34).
  const dark = v.lit ? "Every foe is lit." : v.place === "fell" && !v.foes.some((f) => !f.front) ? null : DARK[v.place];
  if (dark !== null) lines.push(`  ${dark}`);
  if (v.foes.length > 0) {
    const numbered = (f: CourseView["foes"][number]) => v.foes.filter((g) => g.name === f.name).length > 1;
    lines.push(`  Foes, front first: ${v.foes.map((f) => foeLine(f, v.place, numbered(f))).join("; ")}.`);
    for (const l of snapLines(v.foes)) lines.push(`  ${l}`);
  }
  // A row typed as the actions name its cards (T5 r1 finding F6), with an example from this hand: a fixed one named
  // cards the hand did not hold, and was refused (T5 r4 looker-rules R5, looker-first-timer F8).
  if (v.example !== null) lines.push(`  To lay several cards, type them left to right with their blocks, counted from 1: "${v.example}".`);
  return lines;
}
