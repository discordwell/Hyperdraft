// A card title's box (Card.tsx): its sizes in the order tried, and the box its words stand in at each.

import type { CSSProperties } from "react";

/** A size the title is tried at, and whether it may wrap onto a second line. */
export type NameStep = { readonly px: number; readonly wrap: boolean };

/**
 * The title's line box, in ems, and the room inside its box above its first line and below its last, in ems: room for
 * its letters' ink. The title's box clips it; at a line box of 1 and no room, a slab face's capitals stood above it and
 * lost their tops, and no overflow showed it (ask T7-card-name-ink, on the second game's 96 px hand cards at 1024 by
 * 768). Measured in the browser (yard/notes/harness-HG-b.notes.md): Rockwell's capitals rise 0.75 em over an ascent the
 * browser rounds down to as little as 0.64 em, and it floors the half-leading, so a line box of 1.15 alone still cut
 * them by up to 0.11 em at 11 px. The room is what holds them; the line box spaces two lines.
 */
export const NAME_LINE = 1.15;
export const NAME_INK = 0.15;

/**
 * The title's sizes in the order tried: on one line down to 14 px (13 narrow), then a title of two words or more on two
 * lines, then smaller on one line and last on two (the tidy look, 2026-12-06: a title stepped down on one line to 11 px
 * where two lines at 14 read better).
 */
export function nameSteps(narrow: boolean, words: boolean): readonly NameStep[] {
  const one = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: false }));
  const two = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: true }));
  if (narrow) return [...one([16, 15, 14, 13]), ...(words ? two([14, 13]) : []), ...one([12, 11]), ...two([12, 11])];
  return [...one([18, 16, 15, 14]), ...(words ? two([15, 14]) : []), ...one([13, 12, 11]), ...two([13, 12, 11])];
}

/**
 * The title's own box at a step: room for its letters' ink, at most two lines of it. The last step breaks anywhere and
 * takes a third line where two do not hold the words: on a 96 px card "Scaffold Brace" broke into three lines at 11 px
 * and its third was cut away (the stub's Study and Fence; seen once the facts read ink, HG).
 */
export function nameBox(step: NameStep, last: boolean): CSSProperties {
  const room = NAME_INK * step.px;
  const lines = last ? 3 : 2;
  return {
    minWidth: 0,
    whiteSpace: step.wrap ? "normal" : "nowrap",
    overflow: "hidden",
    lineHeight: NAME_LINE,
    paddingTop: room,
    paddingBottom: room,
    // The box is border-box (theme/css.ts): the lines and the room.
    maxHeight: lines * NAME_LINE * step.px + 2 * room,
    overflowWrap: step.wrap && !last ? "normal" : "anywhere",
  };
}
