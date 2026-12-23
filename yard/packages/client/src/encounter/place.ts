// Absolute placement from a layout rectangle.

import type { CSSProperties } from "react";
import type { Rect } from "../shared/layout/screens.ts";

export function at(r: Rect, extra?: CSSProperties): CSSProperties {
  return { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, ...extra };
}

/** Absolute placement in a rectangle's width, standing on its foot and growing up to its height (in a box `boxH` tall). */
export function atFoot(r: Rect, boxH: number, extra?: CSSProperties): CSSProperties {
  return { position: "absolute", left: r.x, bottom: boxH - (r.y + r.h), width: r.w, maxHeight: r.h, ...extra };
}

/**
 * A plate's place: at its rect, at least its height, on the rect's foot, so that one whose marks take a second line grows
 * up over the figure's shoes: grown down, it lay on the hand under it and hid what the cards cost.
 */
export function plateAt(l: { readonly backdrop: Rect }, r: Rect, extra?: CSSProperties): CSSProperties {
  return atFoot(r, l.backdrop.h, { maxHeight: undefined, minHeight: r.h, ...extra });
}

/** The width a man's marks may take: his plate's and on past it, up to the next man's or the screen's edge, the least of all of theirs. */
export function marksRoom(plates: readonly Rect[], screenW: number, u: number): number {
  const row = [...plates].sort((a, b) => a.x - b.x);
  return Math.min(...row.map((r, i) => (row[i + 1] === undefined ? screenW - 8 : row[i + 1]!.x - 6 * u) - r.x));
}
