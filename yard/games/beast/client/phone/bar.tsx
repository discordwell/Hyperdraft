// The run bar on a phone held sideways (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1, 1.2): one row 48 tall (the
// shell's `PHONE.bar`), so every item in it is a finger's size, on every page of the run. Pure: no React, no DOM.
//
// What the desk's bar holds (views.tsx `Bar`, fight.tsx `Fight`, dress.tsx `DRESS.bar`) and where each goes here:
//   the dress: his face, the eye and who is watching, the thumb and the likes, the bell and the subscribed, the act as
//     the video's chapter, the Route line under the bar. On a phone the Route line is not drawn under the bar (its 22 px
//     are the stage's): its parts and its word stand at the head of the map drawer and in the channel's popout. The
//     chapter (the place's name) stands in the middle while the row has room, else in those two places too. Where the
//     row is short the face, the eye, the thumb and the bell fold into one chip, the channel: the face and who is
//     watching, a tap opens a popout with all three counts and their words, the chapter and the Route;
//   health, prize money, the trophies (one chip: the first one's picture and "+N"; a tap lists them all with their
//     words), the deck, his cells, the hard rooms walked past, a forfeit owed, the map, the settings;
//   in a fight, beast's piles and UNDO come up into the bar, as the shell's own phone bench puts them (test/bench/phone
//     on the shell-box branch): the draw pile and the discard pile (each opens its drawer), the cards out this turn and
//     the cards used up (each a count; folded into the discard pile's drawer where the row is short), and UNDO.
// The fight's right-hand items stand at fixed places (`fightBarSlots`), so the fight's layout knows where its piles and
// UNDO are without knowing what the left side holds.

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Page, Part, PartKind } from "./rect.tsx";
import { BAR_H, SIDE, TAP, part } from "./rect.tsx";

/**
 * Each item's width on a phone: its glyph (18), its number in the bar's display digits at 14 px, its padding; a finger's
 * width at least. Health holds "100/100", prize money four digits, the counts two. The channel is his face and who is
 * watching ("1324"); the subscribed carries its one word. The chapter is the place alone ("The Deep Cells").
 */
export const BAR_ITEM = {
  face: 36,
  watching: 74,
  liked: 56,
  subscribed: 152,
  channel: 96,
  chapter: 150,
  health: 100,
  prize: 74,
  trophies: 60,
  deck: 56,
  /** Between fights the deck's item counts his free cards too ("22/25", "28 +3": bag.tsx `bagCount`). */
  bag: 72,
  cells: 56,
  behind: 48,
  owed: 56,
  ahead: 56,
  map: TAP,
  variant: 52,
  draw: 56,
  discard: 56,
  out: 48,
  used: 56,
  undo: 60,
  settings: TAP,
} as const;
export const BAR_GAP = 4;

/** What the bar holds at the moment. */
export type BarNeeds = {
  /** The fight's bar (its piles and UNDO), or a page's between fights (health, his cells, a forfeit owed). */
  readonly fight: boolean;
  readonly trophies: number;
  /** Hard rooms walked past, a forfeit owed, his cells: drawn only while there are some. */
  readonly behind: boolean;
  readonly owed: boolean;
  /** Bars a won dare puts up in the next fight. Absent: none. */
  readonly ahead?: boolean;
  readonly cells: boolean;
  readonly map: boolean;
  /** In a fight: cards out this turn, cards used up. */
  readonly out: boolean;
  readonly used: boolean;
  /** The run's variant's mark (the shell's `VariantMark`). */
  readonly variant: boolean;
  /** Whether the place's name stands in the bar: a page of the run in the dress. */
  readonly chapter: boolean;
};

/**
 * The folds the bar makes, in order, while its row is wider than the box: the chapter goes (to the map drawer's head
 * and the channel's popout); the dress folds into the channel; the cards out and used up fold into the discard pile's
 * drawer; the hard rooms walked past become a mark on the map's item (said at the head of the map drawer); a forfeit
 * owed becomes a mark on health (said in its popout); the variant's mark goes into the channel's popout.
 */
export const FOLDS = ["chapter", "dress", "piles", "behind", "owed", "variant"] as const;
export type Fold = (typeof FOLDS)[number];

type Item = { readonly name: string; readonly w: number; readonly kind: PartKind; readonly px?: number };

const item = (name: keyof typeof BAR_ITEM, kind: PartKind = "explain"): Item => ({ name, w: BAR_ITEM[name], kind, px: 13 });

/** The fight's right-hand items, from the bar's right edge: settings, map, deck, UNDO, the discard pile, the draw pile. */
const FIGHT_RIGHT: readonly Item[] = [item("draw", "control"), item("discard", "control"), item("undo", "control"), item("deck", "control"), item("map", "control"), item("settings", "control")];

/** The width a row of items takes with its gaps. */
const span = (xs: readonly Item[]): number => xs.reduce((a, x) => a + x.w, 0) + Math.max(0, xs.length - 1) * BAR_GAP;

/** Where each of the fight's right-hand items stands in a bar `w` wide: the same whatever the left side holds. */
export function fightBarSlots(w: number): { readonly draw: Rect; readonly discard: Rect; readonly undo: Rect; readonly deck: Rect; readonly map: Rect; readonly settings: Rect } {
  let x = w - SIDE - span(FIGHT_RIGHT);
  const at: Record<string, Rect> = {};
  for (const it of FIGHT_RIGHT) {
    at[it.name] = { x, y: 0, w: it.w, h: BAR_H };
    x += it.w + BAR_GAP;
  }
  return { draw: at["draw"]!, discard: at["discard"]!, undo: at["undo"]!, deck: at["deck"]!, map: at["map"]!, settings: at["settings"]! };
}

/** The items of the bar's two sides before any fold, the dress first, as the desk orders them. */
function itemsOf(need: BarNeeds, folds: ReadonlySet<Fold>): { readonly left: readonly Item[]; readonly middle: Item | null; readonly right: readonly Item[] } {
  const left: Item[] = folds.has("dress") ? [item("channel")] : [{ name: "face", w: BAR_ITEM.face, kind: "picture" }, item("watching"), item("liked"), item("subscribed")];
  if (!need.fight) left.push(item("health"));
  left.push(item("prize"));
  if (need.trophies > 0) left.push(item("trophies"));
  if (need.behind && !folds.has("behind")) left.push(item("behind"));
  if (need.fight && need.out && !folds.has("piles")) left.push(item("out"));
  if (need.fight && need.used && !folds.has("piles")) left.push(item("used"));
  if (!need.fight && need.owed && !folds.has("owed")) left.push(item("owed"));
  if (!need.fight && need.ahead === true && !folds.has("owed")) left.push(item("ahead"));
  if (need.variant && !folds.has("variant")) left.push(item("variant"));
  const middle = need.chapter && !folds.has("chapter") ? { name: "chapter", w: BAR_ITEM.chapter, kind: "words" as const, px: 13 } : null;
  const right: Item[] = need.fight ? [...FIGHT_RIGHT] : [...(need.cells ? [item("cells")] : []), { ...item("bag", "control"), name: "deck" }, ...(need.map ? [item("map", "control")] : []), item("settings", "control")];
  if (need.fight && !need.map) right.splice(right.findIndex((x) => x.name === "map"), 1);
  return { left, middle, right };
}

/**
 * The run bar on a phone: its items left and right as the desk's bar orders them, the chapter between, folded (`FOLDS`)
 * until the row stands inside the box. `folds` names the folds made. A fight's right-hand items stand where
 * `fightBarSlots` puts them (a fight without the map keeps its slot empty, so nothing moves when it comes).
 */
export function phoneBar(size: Size, need: BarNeeds): Page & { readonly folds: readonly Fold[] } {
  const room = size.w - 2 * SIDE;
  const made = new Set<Fold>();
  const fits = (): boolean => {
    const { left, middle, right } = itemsOf(need, made);
    const all = [...left, ...(middle === null ? [] : [middle]), ...(need.fight ? FIGHT_RIGHT : right)];
    return span(all) + 2 * BAR_GAP <= room;
  };
  for (const f of FOLDS) {
    if (fits()) break;
    made.add(f);
  }
  const { left, middle, right } = itemsOf(need, made);
  const parts: Part[] = [part("bar", "area", { x: 0, y: 0, w: size.w, h: BAR_H })];
  let x = SIDE;
  for (const it of left) {
    parts.push(part(it.name, it.kind, { x, y: 0, w: it.w, h: BAR_H }, { in: "bar", ...(it.px === undefined ? {} : { px: it.px }) }));
    x += it.w + BAR_GAP;
  }
  const leftEnd = x;
  if (need.fight) {
    const at = fightBarSlots(size.w);
    for (const it of right) parts.push(part(it.name, it.kind, at[it.name as keyof typeof at], { in: "bar", px: 13 }));
  } else {
    x = size.w - SIDE - span(right);
    for (const it of right) {
      parts.push(part(it.name, it.kind, { x, y: 0, w: it.w, h: BAR_H }, { in: "bar", ...(it.px === undefined ? {} : { px: it.px }) }));
      x += it.w + BAR_GAP;
    }
  }
  if (middle !== null) {
    const rightStart = Math.min(...parts.filter((p) => p.in === "bar" && p.r.x >= leftEnd).map((p) => p.r.x));
    const w = Math.min(middle.w + 40, rightStart - BAR_GAP - leftEnd);
    parts.push(part("chapter", "words", { x: leftEnd + Math.max(0, (rightStart - BAR_GAP - leftEnd - w) / 2), y: 0, w, h: BAR_H }, { in: "bar", px: 13 }));
  }
  return { size, parts, folds: FOLDS.filter((f) => made.has(f)) };
}
