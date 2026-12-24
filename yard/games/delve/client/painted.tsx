// A picture as large as its page, made of cells by one of the drawers in skin/ (the last page's dig, the act's map): it is
// drawn in the browser's idle moments, a part at a time, over a bare ground of its own colours, so that the page's words
// and buttons are there before it.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useLively } from "./lively.ts";
import { aliveIn, live } from "./skin/alive.ts";
import { surface } from "./skin/paint.ts";
import type { Raster } from "./skin/voxels.ts";

/** On a page that is never idle the next part comes after so long all the same: for a picture its page waits for, and for one painted ahead of its page, under a replay. The parts drawn at once take so long, and those drawn as a page comes with its picture (`Painted`), a press being answered at once. All in ms. */
const LATE = { asked: 16, ahead: 32 } as const, PART = 8, NOW = 120;

/** The last picture made of each region, for its page come back to. */
const made = new Map<string, { readonly of: string; readonly raster: Raster }>();
/** The picture on its way in each region, a part at a time, who waits for it, and who is told that it was given up; `on` goes on with it now, for so many ms. */
const making = new Map<string, { readonly of: string; late: number; stop: () => void; readonly on: (ms: number) => void; readonly waits: Set<(r: Raster) => void>; readonly gone: Set<() => void> }>();

export type Picture = { readonly region: string; readonly of: string; readonly parts: () => Generator<void, Raster> };

/**
 * All of a picture that its page's first frame takes: its cells, them as a canvas, and what lives in it as it is in the
 * second from now. Regression (2026-12-23): the last two were made as the page came, 60 to 120 ms of it for the act's map.
 */
function* whole(parts: Generator<void, Raster>): Generator<void, Raster> {
  const raster = yield* parts;
  if (typeof HTMLCanvasElement === "undefined") return raster;
  yield;
  surface(raster);
  yield;
  yield* aliveIn(raster).ready(performance.now());
  return raster;
}

/** Draws a picture in idle moments, or goes on with it where it is on its way; one of something else in its region is given up. */
function draw({ region, of, parts }: Picture, late: number) {
  const had = making.get(region);
  if (had?.of === of) {
    had.late = Math.min(had.late, late);
    return had;
  }
  had?.stop();
  had?.gone.forEach((tell) => tell());
  const now = { of, late, stop: () => {}, on: (ms: number) => (now.stop(), parted(performance.now() + ms)), waits: new Set<(r: Raster) => void>(), gone: new Set<() => void>() }, steps = whole(parts());
  const next = () => {
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(work, { timeout: now.late });
      now.stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(work, now.late);
      now.stop = () => clearTimeout(id);
    }
  };
  function work(left?: IdleDeadline) {
    parted(performance.now() + (left === undefined || left.didTimeout ? PART : left.timeRemaining()));
  }
  function parted(until: number) {
    for (;;) {
      const step = steps.next();
      if (step.done) {
        making.delete(region);
        made.set(region, { of, raster: step.value });
        for (const then of now.waits) then(step.value);
        return;
      }
      if (performance.now() >= until) return next();
    }
  }
  making.set(region, now);
  next();
  return now;
}

/** Hands over the picture once it is made; the way to wait for it no more, which gives up one that nobody else waits for. */
function whenMade(p: Picture, then: (r: Raster) => void): () => void {
  const was = made.get(p.region);
  if (was?.of === p.of) {
    then(was.raster);
    return () => {};
  }
  const on = draw(p, LATE.asked);
  on.waits.add(then);
  return () => {
    on.waits.delete(then);
    if (on.waits.size > 0 || making.get(p.region) !== on) return;
    on.stop();
    making.delete(p.region);
  };
}

/** Paints a page's picture before the page: it comes whole with the page, or as far on its way as the time before it let it (2026-12-23, as asked: "a painted scene is whole or is not there"). */
export function paintAhead(p: Picture): void {
  if (made.get(p.region)?.of !== p.of) draw(p, LATE.ahead);
}

/** Whether a page's picture is there to be shown in its first frame. */
export const isPainted = ({ region, of }: Pick<Picture, "region" | "of">): boolean => made.get(region)?.of === of;

/** Comes once a page's picture is there, for the page to come with (index.tsx `needs`), or once another is drawn in its place; null where it is there. It is drawn from the first ask on. */
export function comes(p: Picture): Promise<void> | null {
  if (isPainted(p)) return null;
  const on = draw(p, LATE.asked);
  return new Promise((here) => {
    on.waits.add(() => here());
    on.gone.add(here);
  });
}

/** A picture's rows of cells, about: one cell is a whole number of the screen's own pixels. A cell, in design px. */
export const cellOf = (h: number, px: number, rows: number): number => Math.max(1, Math.round((h * px) / rows)) / px;

/**
 * The picture `parts` draw, `w` by `h` cells of `cell` design px, over the whole of what holds it, its foot on that one's
 * foot. `of`: what it is a picture of; it is drawn again as that changes, and the one before stands until it is. `bare`: the
 * ground until it is there. It comes in from its top down, and one made before its page stands there from the first frame;
 * or with its page, which waits for it (`comes`), and what stands on it too.
 *
 * Regression (a card taken after a fight, filmed 2026-12-23): the act's map came as its bare ground, flat green under a flat
 * sky with the signs already on it, and its rock 250 ms later on a slow machine.
 */
export function Painted(props: { readonly region: string; readonly w: number; readonly h: number; readonly cell: number; readonly of: string; readonly parts: () => Generator<void, Raster>; readonly bare: string; readonly comes: "down" | "with its page"; readonly children?: ReactNode }) {
  const { region, w, h, cell, of } = props, canvas = useRef<HTMLCanvasElement>(null);
  const lively = useLively(), rests = useRef(() => {});
  const [shown, show] = useState(() => {
    if (props.comes === "with its page" && typeof document !== "undefined" && made.get(region)?.of !== of) draw({ region, of, parts: props.parts }, LATE.asked).on(NOW);
    return made.get(region)?.of === of ? of : "";
  });
  useLayoutEffect(
    () =>
      whenMade({ region, of, parts: props.parts }, (raster) => {
        const el = canvas.current;
        if (el === null) return;
        [el.width, el.height] = [raster.w, raster.h];
        rests.current();
        rests.current = live(el.getContext("2d")!, raster, 0, lively);
        show(of);
      }),
    [region, of, lively],
  );
  useLayoutEffect(() => () => rests.current(), []);
  const there = shown === of || (props.comes === "with its page" && shown !== "");
  const comes = props.comes === "down" ? { clipPath: `inset(0 0 ${there ? 0 : 100}% 0)`, transition: "clip-path calc(2 * var(--t-slow)) ease-out" } : { opacity: there ? 1 : 0 };
  return (
    <div aria-hidden="true" data-region={region} data-drawn={there ? "" : undefined} style={{ position: "absolute", inset: 0, overflow: "hidden", background: props.bare }}>
      <canvas ref={canvas} style={{ position: "absolute", left: 0, bottom: 0, width: w * cell, height: h * cell, imageRendering: "pixelated", ...comes }} />
      {there && props.children}
    </div>
  );
}

/** A small picture already drawn, each cell of it `cell` design px, and what lives in it. */
export function Cells(props: { readonly of: Raster; readonly cell: number }) {
  const { of, cell } = props, canvas = useRef<HTMLCanvasElement>(null);
  const lively = useLively();
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, of.w, of.h);
    return live(ctx, of, 0, lively);
  }, [of, lively]);
  return <canvas ref={canvas} width={of.w} height={of.h} style={{ display: "block", width: of.w * cell, height: of.h * cell, imageRendering: "pixelated" }} />;
}
