// The browser's graphics under a stage's canvas (stage/app.ts, cinema/stage.tsx). A phone takes them away while another
// app is in front and gives them back as the page returns: the renderer asks for them (its own `webglcontextlost`) and
// builds the scene on them again. Where they stay away the stage gives way to one that needs none.

import type { Clock } from "../game.ts";

/** How long a shown page waits for graphics the browser took away, and the most one frame of the wait counts, in ms. */
const AWAY_MS = 4000;
const FRAME_MS = 100;

/** The stages that stand now, each by what draws it again. */
const stages = new Set<() => void>();

/**
 * Paints a canvas that is drawn once, and again each time the browser gives it back empty: a phone takes a canvas's
 * picture away as well while another app is in front (`contextlost`, `contextrestored`). `paint` finds the pen as new
 * each time, its transform too, and paints the whole of it. A stage may have drawn itself from the empty canvas by then, so it is drawn again.
 * Regression (filmed 2026-12-23): a page's lockers went white and then stayed away. Returns what ends it, for a canvas that
 * is drawn from something else next; one that is let go needs none. `read`: the page reads its pixels, so it is painted in
 * the page's own memory and not on the graphics card.
 */
export function keepPainted(canvas: HTMLCanvasElement, paint: (pen: CanvasRenderingContext2D) => void, read = false): () => void {
  const pen = canvas.getContext("2d", { willReadFrequently: read });
  if (pen === null) return () => {};
  const again = (): void => {
    paint(pen);
    for (const draw of [...stages]) draw();
  };
  paint(pen);
  canvas.addEventListener("contextrestored", again);
  return () => canvas.removeEventListener("contextrestored", again);
}

/** The graphics of a canvas whose renderer is made already, so its own listeners hear first. */
export type Graphics = {
  /** Asked once a frame: whether they have stayed away too long. Only frames shown count, never the time behind another app. */
  gone(): boolean;
  stop(): void;
};

/** `back`: they came back, and the canvas is blank until it is drawn again; or what the stage is drawn from has been drawn again (`keepPainted`). */
export function graphicsOf(canvas: Pick<HTMLCanvasElement, "addEventListener" | "removeEventListener">, clock: Pick<Clock, "now">, back: () => void): Graphics {
  let away = -1;
  let seen = clock.now();
  const lost = (): void => {
    away = 0;
  };
  const restored = (): void => {
    away = -1;
    back();
  };
  // One whose own graphics are still away is drawn as they come back.
  const anew = (): void => {
    if (away < 0) back();
  };
  stages.add(anew);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  return {
    gone: () => {
      const now = clock.now();
      if (away >= 0) away += Math.min(now - seen, FRAME_MS);
      seen = now;
      return away > AWAY_MS;
    },
    stop: () => {
      stages.delete(anew);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    },
  };
}
