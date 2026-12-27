// A painted thing of the Site on a page: a canvas the brush (brush.ts) draws on once a size.

import { useLayoutEffect, useRef } from "react";
import { keepPainted } from "../../../../packages/shell/src/stage/graphics.ts";
import type { Brush, Pen } from "./brush.ts";
import { brush, DEEP_CELLS } from "./brush.ts";
import { PRINTED } from "./stock.ts";

/** The most pixels a painted thing has to a CSS pixel: more is not seen, and costs memory. */
const SHARPEST = 2;

/** A picture `w` by `h` painted by `draw`, in CSS pixels, as sharp as the screen. `of` names all it is painted from. */
export function Painted(props: { readonly w: number; readonly h: number; readonly of: string; readonly draw: (b: Brush, pen: Pen) => void }) {
  const el = useRef<HTMLCanvasElement>(null);
  const { w, h, of, draw } = props;
  const k = Math.min(SHARPEST, globalThis.devicePixelRatio || 1);
  useLayoutEffect(() => {
    if (el.current === null) return;
    return keepPainted(el.current, (pen) => {
      pen.setTransform(k, 0, 0, k, 0, 0);
      pen.clearRect(0, 0, w, h);
      draw(brush(pen, DEEP_CELLS), pen);
    });
    // `draw` is new at every render; what it paints is named by the rest.
  }, [w, h, k, of]);
  return <canvas ref={el} width={Math.round(w * k)} height={Math.round(h * k)} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none", filter: PRINTED }} />;
}
