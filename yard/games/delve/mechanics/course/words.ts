// The course's words: a card's text at a tier, built from its course data (X4b's `cardText`; DESIGN 6.4), the
// narration's words for the course's events (X4b's `tell`), and the text game's lines for the course's view. Section 3
// of docs/yard/delve/mechanic/synthesis.md is the wording these follow. Owned by the T4 unit "course".

import type { CardDef, Game, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import type { CourseCardData, CourseOp, CourseTuning, Place, Size, Who } from "../types.ts";
import { COURSE, TIER_NAMES } from "../types.ts";
import { cardData, cardWidth } from "./data.ts";
import { courseTuning } from "./tuning.ts";
import { digAt, sizeAt } from "./tiers.ts";

/** A tier's name: bare to roots-metal, then "roots-metal +N" past it. */
export function tierName(tier: number): string {
  return TIER_NAMES[tier] ?? `${TIER_NAMES[TIER_NAMES.length - 1]} +${tier - (TIER_NAMES.length - 1)}`;
}

/** The place's name as the screen says it. */
export const PLACE_NAMES: Readonly<Record<Place, string>> = { fell: "the Fell", salt: "the Salt", hall: "the Noon Hall" };

const WHO_WORDS: Readonly<Record<Who, string>> = { front: "", farthest: "the farthest foe ", every: "every foe ", lit: "every lit foe ", night: "every night thing " };
const whoFor = (who: Who): string => WHO_WORDS[who];
const tiers = (n: number): string => (n === 1 ? "a tier" : `${n} tiers`);
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** One op's sentence at a tier, without its full stop. */
function opText(op: CourseOp, tier: number, t: CourseTuning, spike: boolean): string {
  const n = (s: Size) => sizeAt(t, s, tier);
  switch (op.op) {
    case "hit":
      return `hit ${whoFor(op.who)}${n(op.size)}`;
    case "follow":
      // Each fire counts, not each card (promise 25; T5 r3 looker-rules R6, looker-screen S19).
      return `hit ${whoFor(op.who)}${n(op.size)}, and ${n(op.size)} more for each fire before it this Work, things that stand and second fires included`;
    case "hitPer":
      return op.count === "oreDug"
        ? `hit ${whoFor(op.who)}${op.per === 1 ? "" : `${op.per} `}for ${op.per === 1 ? "" : "each of "}the ore dug this fight`
        : `${op.who === "front" ? "the front foe takes" : `${whoFor(op.who).trim()} takes`} ${op.per} for each point of ${spike ? "its number" : "it"}`;
    case "guard":
      return `Guard ${n(op.size)}`;
    case "tier":
      return op.at === "next" ? `the next card gains ${tiers(op.n)}` : `every card to the right gains ${tiers(op.n)}`;
    case "twice":
      return op.at === "next" ? "the next card fires twice" : "every card to the right fires twice";
    case "widen":
      return `the course gains ${op.n === 1 ? "a block" : `${op.n} blocks`} for this fight`;
    case "muffle":
      return op.at === "next" ? "a dig in the next block makes no noise this Work" : "digs to the right make no noise this Work";
    case "topple":
      return `throw down every drystone wall to the left: hit ${op.who === "front" ? "the front foe" : whoFor(op.who).trim()} for their health. They go to the discard pile and their blocks are free`;
    case "stone":
      return `${whoFor(op.who).trim() || "the front foe"} turns to stone for a turn (it loses its next move) and takes ${n(op.size)}`;
    case "light":
      // The Fell's shy is the light's to say (T5 r3 looker-first-timer F1, looker-screen S18).
      return t.fellShy ? "every foe is lit. On the Fell a night thing in the dark that this light first falls on loses its next move" : "every foe is lit";
    case "edgeTier":
      return `every edge to the right fires ${op.per === 1 ? "that many" : `${op.per} times that many`} tiers higher`;
    case "foldMend":
      return `every wall mends ${op.per} more for each point of its number and hits ${op.who === "front" ? "the front foe" : whoFor(op.who).trim()} for what it mends`;
    case "loose":
      return `${op.n === 1 ? "one ore is" : `${op.n} ore are`} shaken loose into the pack`;
    case "oreHits":
      return `while it stands, every ore dug from the seam also hits ${whoFor(op.who).trim() || "the front foe"} for ${op.per}`;
  }
}

/** Which takes a hit on Wren first, as the tuning's `wallsFirst` sets it (fork walls). */
const wallOrder = (t: CourseTuning): string => (t.wallsFirst ? "Hits on you strike walls first" : "Hits on you meet your Guard first, then walls");

/** A wall at no health, as the tuning's `wallFlat` sets it (fork fell-turn); a spike that is a wall always keeps its block. */
function wallFlat(t: CourseTuning, spike: boolean): string {
  if (spike || t.wallFlat === "keeps") return "At no health it lies flat and keeps its block";
  return t.wallFlat === "leaves" ? "At no health it goes to the discard pile" : "At no health it lies flat, and a card laid over it sends it to the discard pile";
}

/** A card's words at a tier (6.4's `cardText`), from its course data and the tuning's ladder. */
export function courseText(data: CourseCardData, tier: number, t: CourseTuning): string {
  const parts: string[] = [];
  const spike = data.kind === "spike";
  // What happens at every Work it fires, and what holds while it stands (a light, Struck Lode's ore hits).
  const ops = data.ops.filter((o) => o.op !== "oreHits" && o.op !== "light");
  const steady = data.ops.filter((o) => o.op === "light" || o.op === "oreHits");
  if (data.kind === "stands") parts.push("Stands");
  if (spike && data.spike !== undefined) parts.push(`Stands. ${cap([`at each Work its number grows by ${data.spike.grows}, with no top`, ...ops.map((o) => opText(o, tier, t, true))].join("; "))}`);
  if (data.wall !== undefined) parts.push(`When it first fires it stands as a wall with health ${sizeAt(t, data.wall.health, tier)}; each time it fires after that it mends ${sizeAt(t, data.wall.mend, tier)}. ${wallOrder(t)}. ${wallFlat(t, spike)}`);
  if (!spike) for (const o of ops) parts.push(cap(opText(o, tier, t, false)));
  for (const o of steady) parts.push(cap(opText(o, tier, t, spike)));
  // Fork fell-light's lamp-free (T5 r1): a set-down light that is not a spike leaves its block on the Fell.
  if (t.lampFree && data.kind === "stands" && data.wall === undefined && steady.some((o) => o.op === "light")) parts.push("On the Fell it keeps its block only for the Work it is laid, then stands beside the course");
  if (data.digs !== undefined) parts.push(`On the seam's face, dig ${data.digs * digAt(t, tier)} in place of the rest`);
  // What a ring is, on the card (T5 r2 looker-first-timer F4: "Rings." named the bill and said nothing of it).
  if (spike && data.spike !== undefined) parts.push(data.spike.ring === "ore" ? "Its ring is that ore falling: one noise, heard as ore is" : "Rings: one noise at every Work, which the dark hears");
  if (data.usedUp === true) parts.push("Used up");
  return `${parts.join(". ")}.`;
}

/**
 * X4b's `cardText`: the words of a card the course fires, at a tier; null for a card it does not lay. They open with its
 * width, its only cost (rule course.width): no screen showed it (T5 r1 finding F9).
 */
export function cardText(game: Game, card: CardDef, tier: number): string | null {
  // Hard's Rubble is junk: never laid, and on no screen did it say what it does (T5 r3, LN32 (3)).
  if (card.type === "junk") return junkText(game, card);
  const data = cardData(game, card.id);
  if (data === null) return null;
  const t = courseTuning(game);
  return `Width ${cardWidth(card, data, t)}. ${courseText(data, tier, t)}`;
}

/** A junk card's words: it is never laid on the course and takes a place in the hand; Hard's says Hard put it there. */
function junkText(game: Game, card: Extract<CardDef, { type: "junk" }>): string {
  const hard = card.id === game.content.hardJunk ? "Hard puts it in your deck. " : "";
  const leaves = card.leaves === "never" ? "It is never removed." : card.leaves === "act" ? "It leaves your deck when the act's boss falls." : "It leaves your deck when the fight ends.";
  return `${hard}It takes a place in your hand and is never laid. ${leaves}`;
}

/** X4b's `tell`: the narration's words for one of the course's events, or null for another module's. */
export function tell(ev: MechEvent, _words: Words): string | null {
  if (ev.by !== COURSE) return null;
  const n = ev.n;
  switch (ev.ev) {
    case "built":
      return "A card stands on the course.";
    case "dug":
      return `Dug ${n} ore from the seam; the dark heard it.`;
    case "quiet":
      return `${n} ore taken quietly.`;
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
    case "stoned":
      return "A foe turns to stone and loses its next move.";
    case "fired":
      return null;
    case "nothing":
      return "A card's next block is empty: what it does to the next card does nothing.";
    case "snapped":
      return `A foe snaps back at you for ${n}.`;
    default:
      return null;
  }
}

/** What a course event is about, by name (port.ts names the card, its block from 0, and the foe as the screen does). */
export type Named = { readonly card?: string; readonly block?: number; readonly foe?: string };

/**
 * A course event's words when the narration knows what it is about (T5 r3 looker-screen S17, looker-first-timer F9: "A
 * card stands on the course." named no card and no block); null leaves it to `tell`.
 */
export function tellAbout(ev: string, n: number, a: Named): string | null {
  const { card, foe } = a;
  const at = a.block === undefined ? "" : ` on block ${a.block + 1}`;
  if (foe !== undefined) {
    if (ev === "shied") return `${foe} shies from the light and loses its next move.`;
    if (ev === "stoned") return `${foe} turns to stone and loses its next move.`;
    if (ev === "snapped") return `${foe} snaps back at you.`;
    return null;
  }
  if (card === undefined) return null;
  switch (ev) {
    case "built":
      return `${card} stands${at}.`;
    case "dug":
      return `${card} digs ${n} ore from the seam; the dark heard it.`;
    case "quiet":
      return `${card}: ${n} ore taken quietly.`;
    case "rang":
      return `${card}${at} rings: one noise.`;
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
    case "nothing":
      return `${card}${at}: nothing is in the next block for it to change.`;
    default:
      return null;
  }
}

/** A fire's line (port.ts `fired`): the block, the card and the tier it fires at, and whether it fires again. */
export function fireText(card: string, block: number, tier: number, times: number): string {
  return `Block ${block + 1}: ${card} fires${times > 1 ? " again" : ""} at ${tierName(tier)}.`;
}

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
  const prices = price === undefined ? "" : `; the forge raises a card a tier for ${held.map(([m]) => `${price(m)} ${tierName(m)}`).join(" or ")}`;
  return `ore: ${held.map(([m, n]) => `${n} ${tierName(m)}`).join(", ")}${prices}`;
}

// ---- the text game's lines for the course's view ---------------------------------------------------------------

/** One block as the view shows it (index.ts `observe`). */
export type BlockView = {
  readonly at: number;
  readonly stands: { readonly uid: number; readonly name: string; readonly tier: number; readonly health: number; readonly flat: boolean; readonly n: number; readonly wall: boolean; readonly spike: boolean } | null;
  readonly free: boolean;
  readonly rime: boolean;
  readonly face: boolean;
};

/** The course's view (index.ts `observe`): what the module shows of its state, and what the text game prints. */
export type CourseView = {
  readonly place: Place;
  readonly len: number;
  readonly blocks: readonly BlockView[];
  /** Things that stand beside the course and hold no block (a Lampstone on the Fell under `lampFree`). */
  readonly beside: readonly { readonly uid: number; readonly name: string }[];
  readonly seam: { readonly metal: number; readonly ore: number; readonly start: number };
  readonly dug: number;
  readonly loose: number;
  /** Hand cards that would dig the seam laid on its face: none while the face is covered or under rime. */
  readonly reach: readonly number[];
  /** Hand cards that dig, whatever their metal. */
  readonly diggers: number;
  /** Every foe is lit (a light stands, or the fight is lit). */
  readonly lit: boolean;
  /**
   * Each standing foe front to back: its name, whether it is the front one, lit, a night thing, and what it snaps back
   * for (0 for none). Never its intent: the chassis shows or hides that.
   */
  readonly foes: readonly { readonly uid: number; readonly name: string; readonly front: boolean; readonly lit: boolean; readonly night: boolean; readonly snaps: number }[];
};

/**
 * Why a card can or cannot dig the seam this turn, one cause each (T5 r2 looker-first-timer F5): the face covered by a
 * thing built on the last block, the face under rime, no digging card in hand, no digging card of a metal that reaches.
 */
function faceLine(v: CourseView): string {
  const last = v.blocks[v.len - 1];
  if (last?.stands != null) return `the face is covered by ${last.stands.name}: nothing digs while it stands on the last block`;
  if (last?.rime === true) return "the face is under rime this turn: no card can be laid on it";
  if (v.reach.length > 0) return `${v.reach.map((u) => `#${u}`).join(", ")} reach it (block ${v.len}, the face)`;
  return v.diggers === 0 ? "no card in hand digs" : `no digging card in hand is of a metal that reaches ${tierName(v.seam.metal)}`;
}

/** Where an unlit foe stands, by place: the Hall's foes stand in its glare, not in a dark (T5 r3 looker-screen S21). */
const UNLIT: Readonly<Record<Place, string>> = { fell: "in the dark", salt: "in the dark", hall: "in the glare" };

/** A foe as the course sees it: the front one, lit or unlit, a night thing, and its snap. */
function foeLine(f: CourseView["foes"][number], place: Place): string {
  const marks = [f.front ? "front" : null, f.lit ? "lit" : UNLIT[place], f.night ? "night thing" : null, f.snaps > 0 ? `snaps back ${f.snaps} when a card you lay hits it and no wall stands` : null];
  return `${f.name} (${marks.filter((m) => m !== null).join(", ")})`;
}

function blockLine(b: BlockView): string {
  const face = b.face ? " (the face)" : "";
  if (b.stands === null) return `${b.at + 1} ${b.rime ? "rime" : "free"}${face}`;
  const s = b.stands;
  const what = s.wall ? (s.flat ? `${s.name}, flat` : `${s.name}, health ${s.health}`) : s.name;
  // On a full course a card may be laid over it (rule course.full).
  return `${b.at + 1} ${what}${s.spike ? `, number ${s.n}` : ""}${b.free ? ", may be laid over" : ""}`;
}

const DARK: Readonly<Record<Place, string>> = {
  // The hit past Guard is the Fell's dark; the line said only "unread" (T5 r2 looker-first-timer F1, looker-rules F5).
  fell: "the foes behind the front stand in the dark: their intents are unread, and their hits pass your Guard (not your walls). A night thing in the dark loses its next move when a light you set down first falls on it",
  salt: "the night things in the dark are Ravenous",
  hall: "the glare hides every intent",
};

/** The text game's lines for the course (6.1's `narrate`). */
export function courseLines(view: Json): string[] {
  const v = view as unknown as CourseView;
  const lines = [`Course (${PLACE_NAMES[v.place]}, ${v.len} blocks): ${v.blocks.map(blockLine).join(" | ")}`];
  if (v.beside.length > 0) lines.push(`  Beside the course: ${v.beside.map((b) => b.name).join(", ")}`);
  // The course full of what stands and rime (rule course.full): said, with the way out (T5 r3 looker-screen S1).
  // Plain words, no rule id (LN34; docs/yard/harness/WORDS.md 7).
  if (v.blocks.some((b) => b.free && b.stands !== null)) lines.push("  The course is full. You may lay a card over a thing that stands, and that thing goes to the discard pile.");
  const seam = v.seam.ore > 0 ? `${v.seam.ore} ore of ${tierName(v.seam.metal)} left` : "dug out";
  lines.push(`  Seam: ${seam}; ${v.dug + v.loose} ore dug this fight; ${v.seam.ore > 0 ? faceLine(v) : "nothing left to take"}`);
  lines.push(`  ${v.lit ? "Every foe is lit" : `Dark: ${DARK[v.place]}`}`);
  if (v.foes.length > 0) lines.push(`  Foes, front first: ${v.foes.map((f) => foeLine(f, v.place)).join("; ")}`);
  // Typed as the actions name a row, several cards joined (T5 r1 finding F6: only the key form, from block 0, was read).
  lines.push('  Work: type a row as the actions name one, its cards joined by commas, blocks from 1 ("Work: Pick #1 on 1, Chisel #4 on 2")');
  return lines;
}
