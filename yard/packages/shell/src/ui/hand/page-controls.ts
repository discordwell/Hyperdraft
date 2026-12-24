// The page's own controls while a card of the hand is up: the deck, the map, the wiki, the menu, UNDO, a game's own bar, END
// TURN. The open table's place is a button over all of the page, so they are cut out of it (`holesIn`), and a press on one is
// that control's, by whatever hand: the card is laid back and the control does its work (Hand.tsx). A foe, his plate or a laid
// card has buttons and marks of its own too; with a card up a press there is still a press on the place.
//
// Regression (a player's look, 2026-12-24): with a card up, a click on RULES played it.

import type { Rect } from "../../game.ts";
import { designRect } from "../drag.ts";

const CONTROL = "button, a[href], [role=button], input, select, [data-action-key], [data-control]";
/** What stands on the table, by the marks it has (page.ts `ATTR`), and what is no part of the page under the hand. */
const OF_THE_TABLE = "[data-hand], [data-card-uid], [data-figure-of], [data-figure-tip], [data-plate-of], [data-intent-of], [data-marks-of], [data-touched], [data-tip-open]";

/** The page's own control this is a part of, or null. */
export function pageControl(el: Element | null): HTMLElement | null {
  const control = el?.closest<HTMLElement>(CONTROL) ?? null;
  return control === null || control.closest(OF_THE_TABLE) !== null || control.querySelector("[data-card-uid]") !== null ? null : control;
}

/** Where they stand now, in design px. */
export const controlsOnPage = (): readonly Rect[] =>
  [...document.querySelectorAll<HTMLElement>(CONTROL)].flatMap((el) => {
    if (pageControl(el) !== el || el.closest("[inert]") !== null) return [];
    const { visibility, pointerEvents } = getComputedStyle(el), r = designRect(el);
    return visibility === "hidden" || pointerEvents === "none" || r.w <= 0 || r.h <= 0 ? [] : [r];
  });

/** Past a place's edge, for the ring of the keys round it. */
const RINGED = 8;

/** The clip of a place that leaves these boxes of the page free, to the eye and to a press; none where none of them is under it. Pure. */
export function holesIn(place: Rect, boxes: readonly Rect[]): string | undefined {
  const box = (x: number, y: number, w: number, h: number): string => `M${[x, y].map(Math.round)}h${Math.round(w)}v${Math.round(h)}h${-Math.round(w)}z`;
  const under = boxes.filter((b) => b.x < place.x + place.w && place.x < b.x + b.w && b.y < place.y + place.h && place.y < b.y + b.h);
  // One box in another would close the hole again, by the rule that cuts it.
  const outer = under.filter((b, i) => !under.some((o, k) => k !== i && o.x <= b.x && o.y <= b.y && o.x + o.w >= b.x + b.w && o.y + o.h >= b.y + b.h && (k < i || o.w > b.w || o.h > b.h)));
  if (outer.length === 0) return undefined;
  return `path(evenodd, "${box(-RINGED, -RINGED, place.w + 2 * RINGED, place.h + 2 * RINGED)}${outer.map((b) => box(b.x - place.x, b.y - place.y, b.w, b.h)).join("")}")`;
}
