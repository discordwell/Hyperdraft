// What stands along the picture's top edge on a phone held sideways (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1,
// 1.2): the corners of his camera's viewfinder (corners.ts, finder.tsx), one row 48 tall (the shell's `PHONE.bar`), so
// every thing in it is a finger's size, on every page of the run. Pure: no React, no DOM.
//
// At its left, from the corner: the red light and REC, the tape's counter with his money, the stack of tapes that is his
// deck; then what the run holds now: the trophies (one chip: the first one's picture and "+N"; a tap lists them all with
// their words), the hard rooms walked past, a forfeit owed, who is watching (a tap says all three counts of
// his channel), the run's deal, and that the browser keeps no save. At its right the battery, which is his health; before
// it the settings, the rules, the map and UNDO, and between fights his cells. How far he is stands on the map itself: it
// has no room here.
// The right side stands at fixed places (`rightCorner`), so the fight's layout knows where UNDO is. The fight's piles
// stand by the hand they feed (phone/fight.tsx).

import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Page, Part, PartKind } from "./rect.tsx";
import { BAR_H, SIDE, TAP, part } from "./rect.tsx";

/**
 * Each thing's width on a phone: its glyph (18), its number in the bar's display digits at 14 px, its padding. The money
 * holds four digits; who is watching four ("1324"); a run's deck counts his free cards too ("22/25", "28 +3": bag.tsx).
 */
export const BAR_ITEM = {
  rec: 52,
  /** The red light alone, its word folded away. */
  light: 14,
  prize: 80,
  deck: 72,
  bag: 90,
  trophies: 60,
  /** The act's video: its thumbnail, its count and its plaques (video-corner.tsx). */
  video: 94,
  behind: 48,
  owed: 56,
  watching: 62,
  likes: 50,
  subscribed: 50,
  variant: TAP,
  unsaved: 104,
  undo: TAP,
  cells: 56,
  map: TAP,
  rules: TAP,
  settings: TAP,
  /** His health: its number and its battery, and that where the row is short of room for the five signs beside it. */
  health: 160,
  healthShort: 138,
} as const;
export const BAR_GAP = 4;
/** Under this width a phone's row is short of room: with a hard room walked past the eye had none beside the five signs. */
const SHORT = 900;

/** What stands there at the moment. */
export type BarNeeds = {
  /** A fight's, or a page's between fights (his cells, a forfeit owed). */
  readonly fight: boolean;
  readonly trophies: number;
  /** The act is shot as a video. Absent: it is not. */
  readonly video?: boolean;
  /** Hard rooms walked past, a forfeit owed, his cells: drawn only while there are some. */
  readonly behind: boolean;
  readonly owed: boolean;
  /** Bars a won dare puts up in the next fight. Absent: none. */
  readonly cells: boolean;
  /** Between fights: UNDO stands (the shell's `undoStands`). Absent: it does not. */
  readonly undo?: boolean;
  readonly map: boolean;
  /** The run's variant's mark (the shell's `VariantMark`). */
  readonly variant: boolean;
  /** The browser keeps no save, which stands there while it does not. Absent: it keeps it. */
  readonly unsaved?: boolean;
};

/**
 * What gives way, in order, while the row is wider than the picture: who subscribed and the likes, which the watchers' own
 * words say then; REC's word (its light stays); who is watching, which changes nothing in a run; the deal's mark; the hard
 * rooms walked past (the map marks each); a forfeit owed, which the next fight says as it opens; and last that the browser
 * keeps no save.
 */
export const FOLDS = ["subscribed", "likes", "rec", "watching", "variant", "behind", "owed", "unsaved"] as const;
export type Fold = (typeof FOLDS)[number];

type Name = keyof typeof BAR_ITEM;
type Item = { readonly name: Name; readonly kind: PartKind };
const item = (name: Name, kind: PartKind = "explain"): Item => ({ name, kind });
/** The width a row of things takes with its gaps. */
const span = (xs: readonly Item[]): number => xs.reduce((a, x) => a + BAR_ITEM[x.name] + BAR_GAP, 0);

/** Where each thing of the right side stands in a picture `w` wide, whatever the left holds. */
export function rightCorner(w: number): { readonly cells: Rect; readonly undo: Rect; readonly map: Rect; readonly rules: Rect; readonly sound: Rect; readonly settings: Rect; readonly health: Rect } {
  let x = w - SIDE;
  const next = (width: number): Rect => {
    x -= width;
    const r = { x, y: 0, w: width, h: BAR_H };
    x -= BAR_GAP;
    return r;
  };
  const health = next(w < SHORT ? BAR_ITEM.healthShort : BAR_ITEM.health), settings = next(TAP), sound = next(TAP), rules = next(TAP), map = next(TAP), undo = next(BAR_ITEM.undo);
  return { cells: next(BAR_ITEM.cells), undo, map, rules, sound, settings, health };
}

/** The left side's things after `folds`, from the corner on. */
function leftOf(need: BarNeeds, folds: ReadonlySet<Fold>): readonly Item[] {
  const stands = (there: boolean, name: Name & Fold, kind: PartKind = "explain"): Item[] => (there && !folds.has(name) ? [item(name, kind)] : []);
  return [
    item(folds.has("rec") ? "light" : "rec", "picture"),
    item("prize"),
    item(need.fight ? "deck" : "bag", "control"),
    ...(need.trophies > 0 ? [item("trophies")] : []),
    ...(need.video === true ? [item("video")] : []),
    ...stands(need.behind, "behind"),
    ...stands(!need.fight && need.owed, "owed"),
    ...stands(true, "watching"),
    ...stands(true, "likes"),
    ...stands(true, "subscribed"),
    ...stands(need.variant, "variant"),
    ...stands(need.unsaved === true, "unsaved", "words"),
  ];
}

/** The row along the top edge, folded (`FOLDS`) until it stands inside the picture; `folds` names what gave way. */
export function phoneBar(size: Size, need: BarNeeds): Page & { readonly folds: readonly Fold[] } {
  const right = rightCorner(size.w);
  const made = new Set<Fold>();
  const room = (before: Rect): boolean => span(leftOf(need, made)) <= before.x - BAR_GAP - SIDE;
  const fold = (before: Rect): boolean => {
    made.clear();
    for (const f of FOLDS) {
      if (room(before)) break;
      made.add(f);
    }
    return room(before);
  };
  // Whether UNDO stands or not changes nothing else in the row (as asked, 2026-12-24). His cells have a place of their own
  // before it, for which the rest folds; where not even that is room enough they stand in UNDO's while it does not.
  const cells = !need.fight && need.cells, own = cells && fold(right.cells) && !(need.unsaved === true && made.has("unsaved"));
  if (!own) fold(right.undo);
  const parts: Part[] = [part("bar", "area", { x: 0, y: 0, w: size.w, h: BAR_H })];
  const stand = (name: string, kind: PartKind, r: Rect): void => void parts.push(part(name, kind, r, { in: "bar", ...(kind === "picture" ? {} : { px: 13 }) }));
  let x = SIDE;
  for (const it of leftOf(need, made)) {
    stand(it.name === "bag" ? "deck" : it.name === "light" ? "rec" : it.name, it.kind, { x, y: 0, w: BAR_ITEM[it.name], h: BAR_H });
    x += BAR_ITEM[it.name] + BAR_GAP;
  }
  const undo = need.fight || need.undo === true;
  if (own || (cells && !undo)) stand("cells", "explain", own ? right.cells : right.undo);
  if (undo) stand("undo", "control", right.undo);
  if (need.map) stand("map", "control", right.map);
  stand("rules", "control", right.rules);
  stand("sound", "control", right.sound);
  stand("settings", "control", right.settings);
  stand("health", "explain", right.health);
  return { size, parts, folds: FOLDS.filter((f) => made.has(f)) };
}
