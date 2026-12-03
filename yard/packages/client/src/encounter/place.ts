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
