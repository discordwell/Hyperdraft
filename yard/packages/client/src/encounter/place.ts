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
 * A plate's place: at its rect, at least its height, growing down as its statuses wrap. On a phone it stands on the
 * rect's foot and grows up over the figure's legs instead: grown down, a plate whose statuses took a second line lay
 * over the hand's tabs and the spend clip under it (verify r1: the Peacoat's covered Spend 1 and a tab).
 */
export function plateAt(l: { readonly phone?: true; readonly backdrop: Rect }, r: Rect, extra?: CSSProperties): CSSProperties {
  if (l.phone === true) return atFoot(r, l.backdrop.h, { maxHeight: undefined, minHeight: r.h, ...extra });
  return at(r, { height: undefined, minHeight: r.h, ...extra });
}
