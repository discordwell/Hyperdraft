// Absolute placement from a layout rectangle.

import type { CSSProperties } from "react";
import type { Rect } from "../shared/layout/screens.ts";

export function at(r: Rect, extra?: CSSProperties): CSSProperties {
  return { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, ...extra };
}
