// A picture as large as its page, made of cells by one of the drawers in skin/ (the last page's dig, the act's map): it is
// drawn in the browser's idle moments, a part at a time, over a bare ground of its own colours, so that the page's words
// and buttons are there before it.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { surface } from "./skin/paint.ts";
import type { Raster } from "./skin/voxels.ts";

/** On a page that is never idle the next part comes after so long all the same, and the parts drawn take so long, in ms. */
const LATE = 16, PART = 8;

/** Draws `parts` in idle moments and hands over what they make; the way to stop it. */
function inParts(parts: Generator<void, Raster>, done: (r: Raster) => void): () => void {
  let stop = () => {};
  const next = () => {
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(work, { timeout: LATE });
      stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(work, LATE);
      stop = () => clearTimeout(id);
    }
  };
  function work(left?: IdleDeadline) {
    const until = performance.now() + (left === undefined || left.didTimeout ? PART : left.timeRemaining());
    for (;;) {
      const step = parts.next();
      if (step.done) return done(step.value);
      if (performance.now() >= until) return next();
    }
  }
  next();
  return () => stop();
}

/** The last picture made of each region, for its page come back to. */
const made = new Map<string, { readonly of: string; readonly raster: Raster }>();

/** A picture's rows of cells, about: one cell is a whole number of the screen's own pixels. A cell, in design px. */
export const cellOf = (h: number, px: number, rows: number): number => Math.max(1, Math.round((h * px) / rows)) / px;

/**
 * The picture `parts` draw, `w` by `h` cells of `cell` design px, over the whole of what holds it, its foot on that one's
 * foot. `of`: what it is a picture of; it is drawn again as that changes. `bare`: the ground until it is there. It comes
 * in from its top down, or at once, and what stands on it with it.
 */
export function Painted(props: { readonly region: string; readonly w: number; readonly h: number; readonly cell: number; readonly of: string; readonly parts: () => Generator<void, Raster>; readonly bare: string; readonly comes: "down" | "at once"; readonly children?: ReactNode }) {
  const { region, w, h, cell, of } = props, canvas = useRef<HTMLCanvasElement>(null);
  const [shown, show] = useState("");
  useEffect(() => {
    const paint = (raster: Raster) => {
      const el = canvas.current;
      made.set(region, { of, raster });
      if (el === null) return;
      [el.width, el.height] = [raster.w, raster.h];
      el.getContext("2d")!.drawImage(surface(raster), 0, 0);
      show(of);
    };
    const was = made.get(region);
    if (was?.of === of) return paint(was.raster);
    return inParts(props.parts(), paint);
  }, [region, of]);
  const there = shown === of;
  const comes = props.comes === "down" ? { clipPath: `inset(0 0 ${there ? 0 : 100}% 0)`, transition: "clip-path calc(2 * var(--t-slow)) ease-out" } : { opacity: there ? 1 : 0 };
  return (
    <div aria-hidden="true" data-region={region} data-drawn={there ? "" : undefined} style={{ position: "absolute", inset: 0, overflow: "hidden", background: props.bare }}>
      <canvas ref={canvas} style={{ position: "absolute", left: 0, bottom: 0, width: w * cell, height: h * cell, imageRendering: "pixelated", ...comes }} />
      {there && props.children}
    </div>
  );
}

/** A small picture already drawn, each cell of it `cell` design px. */
export function Cells(props: { readonly of: Raster; readonly cell: number; readonly flip?: boolean }) {
  const { of, cell } = props, canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    canvas.current?.getContext("2d")?.drawImage(surface(of), 0, 0);
  }, [of]);
  return <canvas ref={canvas} width={of.w} height={of.h} style={{ display: "block", width: of.w * cell, height: of.h * cell, imageRendering: "pixelated", transform: props.flip ? "scaleX(-1)" : undefined }} />;
}
