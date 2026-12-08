// The shade the bottom band (a hand, a bench) stands on, as pure rows of the stage so a test can read it: the Pixi
// stage paints it as a strip (backdrop.ts), the DOM fallback as a gradient. Its colour is the skin's `stage.shade`.

/** The shade's strength just below the band's top (0 to 1); it deepens to solid at the stage's bottom edge. */
export const SHADE_ALPHA = 0.6;

/**
 * The shade's rows, in the stage's pixels: clear a little above the band, `SHADE_ALPHA` just below the band's top, then
 * deepening to solid at the bottom edge, so the edge never shows as a line where the band leaves it bare.
 */
export type ShadeStops = { readonly top: number; readonly full: number; readonly edge: number };

/** `unit`: the stage's height, which the rise above and below the band's top is a share of. */
export function shadeStops(s: { readonly bandTop: number; readonly unit: number; readonly edge: number }): ShadeStops {
  const full = Math.min(s.bandTop + s.unit * 0.04, s.edge);
  return { top: Math.min(s.bandTop - s.unit * 0.08, full - 1), full, edge: s.edge };
}

/** The shade's strength at row `y`, 0 to 1. */
export function shadeAt(y: number, st: ShadeStops): number {
  const a = st.full < st.edge ? SHADE_ALPHA : 1;
  if (y <= st.top) return 0;
  if (y < st.full) {
    const u = (y - st.top) / (st.full - st.top);
    return a * u * u * (3 - 2 * u);
  }
  if (y < st.edge) return a + (1 - a) * ((y - st.full) / (st.edge - st.full));
  return 1;
}
