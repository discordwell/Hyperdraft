// The shade the bottom band stands on (SPEC §5.9), as pure rows of the screen
// so a test can read it: the Pixi stage paints it as a strip (plate.ts), the
// DOM fallback as a gradient.

import type { Rect } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";

/**
 * The shade the bottom band stands on, as rows of the screen: clear a little above the band, the skin's `shadeAlpha`
 * just below the band's top, then deepening to solid at the picture's bottom edge, so the edge never shows as a line
 * where the hand leaves it bare, and solid below it. Where the picture ends before the band's top is passed (1024 by
 * 768), the first rise goes straight to solid at the edge.
 */
export type ShadeStops = { readonly top: number; readonly full: number; readonly edge: number };

export function shadeStops(s: { readonly bandTop: number; readonly unit: number; readonly picture: Rect }): ShadeStops {
  const edge = s.picture.y + s.picture.h;
  const full = Math.min(s.bandTop + s.unit * 0.04, edge);
  return { top: Math.min(s.bandTop - s.unit * 0.08, full - 1), full, edge };
}

/** It as a gradient, of a box that begins at `st.top`. */
export const shadeCss = (st: ShadeStops): string => `linear-gradient(to bottom, ${[st.top, (st.top + st.full) / 2, st.full, st.edge].map((y) => `color-mix(in srgb, var(--stage-shade) ${Math.round(shadeAt(y, st) * 100)}%, transparent) ${Math.round(y - st.top)}px`).join(", ")})`;

/** The shade's strength at screen row `y`, 0 to 1. */
export function shadeAt(y: number, st: ShadeStops): number {
  const a = st.full < st.edge ? skin.stage.shadeAlpha : 1;
  if (y <= st.top) return 0;
  if (y < st.full) {
    const u = (y - st.top) / (st.full - st.top);
    return a * u * u * (3 - 2 * u);
  }
  if (y < st.edge) return a + (1 - a) * ((y - st.full) / (st.edge - st.full));
  return 1;
}

