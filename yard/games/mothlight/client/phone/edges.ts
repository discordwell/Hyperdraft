// The scenery's room on a phone: the whole window, out under a notch and a home bar, while the page's own parts keep to
// the box inside them (the shell's `DesignBox.bleed`). On a desk the box is all there is.

import type { CSSProperties } from "react";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { NO_INSETS } from "../../../../packages/shell/src/layout/screens.ts";

/** The whole window, in the box's px: it begins left of the box and above it where there is a notch. */
export function windowIn({ size, bleed }: DesignBox): Rect {
  const past = { ...NO_INSETS, ...bleed };
  return { x: 0 - past.left, y: 0 - past.top, w: size.w + past.left + past.right, h: size.h + past.top + past.bottom };
}

/** A layer laid over the whole window. */
export const overWindow = (box: DesignBox): CSSProperties => {
  const { x, y, w, h } = windowIn(box);
  return { position: "absolute", left: x, top: y, width: w, height: h };
};
