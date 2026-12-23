// The browser's graphics under a stage's canvas (stage/app.ts, cinema/stage.tsx). A phone takes them away while another
// app is in front and gives them back as the page returns: the renderer asks for them (its own `webglcontextlost`) and
// builds the scene on them again. Where they stay away the stage gives way to one that needs none.

import type { Clock } from "../game.ts";

/** How long a shown page waits for graphics the browser took away, and the most one frame of the wait counts, in ms. */
const AWAY_MS = 4000;
const FRAME_MS = 100;

/** The graphics of a canvas whose renderer is made already, so its own listeners hear first. */
export type Graphics = {
  /** Asked once a frame: whether they have stayed away too long. Only frames shown count, never the time behind another app. */
  gone(): boolean;
  stop(): void;
};

/** `back`: they came back, and the canvas is blank until it is drawn again. */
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
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    },
  };
}
