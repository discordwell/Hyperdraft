// The canvas under every picture of a person or a room: it is drawn a few times a second, and one dot of the picture is
// always a whole number of the screen's own, however the page is scaled, so that no edge is ever blurred.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useDesignBox } from "../../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";

/** The screen's own points in one of the page's. */
export const useSharp = (): number => (useDesignBox()?.scale ?? 1) * (typeof window === "undefined" ? 1 : window.devicePixelRatio);
/** How wide a dot can be, near the `about` that is asked for, in the page's points. */
export const dotOf = (sharp: number, about: number, round = Math.round): number => Math.max(1, round(about * sharp)) / sharp;

/** So many times a second a picture is asked whether it has changed. */
const RATE = 12;
/** The second a picture stands at where nothing on the page may move. */
const STILL = 1;

/** `act`: what is done in it; a new one begins at its second 0. `paint` is told how many seconds have gone by since. */
export function Painted(props: { readonly paint: (canvas: HTMLCanvasElement, t: number) => unknown; readonly act?: string | undefined; readonly style: CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null), paint = useRef(props.paint), began = useRef({ act: props.act, at: 0 });
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const draw = (): unknown => canvas.current !== null && paint.current(canvas.current, still ? STILL : (performance.now() - began.current.at) / 1000);
  useLayoutEffect(() => {
    paint.current = props.paint;
    if (began.current.at === 0 || began.current.act !== props.act) began.current = { act: props.act, at: performance.now() };
    draw();
  });
  useEffect(() => {
    if (still) return;
    let was = 0, next = requestAnimationFrame(function again(now) {
      if (now - was > 1000 / RATE - 4) ((was = now), draw());
      next = requestAnimationFrame(again);
    });
    return () => cancelAnimationFrame(next);
  }, [still]);
  return <canvas ref={canvas} aria-hidden="true" style={{ display: "block", imageRendering: "pixelated", pointerEvents: "none", ...props.style }} />;
}
