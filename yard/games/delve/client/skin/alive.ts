// What lives in a painted room while nobody does anything (2026-12-23, as asked: "The night lives. Lamps flicker, each in its
// own time. Smoke climbs in cubes, stars go out and come back, a tuft bends."). The painting stays one kept picture. Its
// painters say what of it lives (voxels.ts `Raster.living`), and each of those is a few small pictures of its own cells
// (lives.ts), laid over it here. The fight's stage lays them each time it draws (stage.ts); a page's scene is painted again
// only where one of them changed (`live`), by one clock for the whole page, which stops while the page is hidden.
//
// Nothing here is anything that happens: none of it keeps a page from being still, and with motion off it all stands.

import { keepPainted } from "../../../../packages/shell/src/stage/graphics.ts";
import type { Lighting } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import { STEP, thingsOf, type Thing } from "./lives.ts";
import { surface } from "./paint.ts";
import { noise, type Raster } from "./voxels.ts";

/** So often, in steps, does a foe on the stage turn an ear, and one asleep in the rock twitch; and how far it is at each step of that. */
export const EAR = { every: 96, goes: [1, 1, 1, 0, 1, 1, 1, 1] } as const;
export const SLEEPER = { every: 150, goes: [1, 0, 1, 1, 0, 0, 1] } as const;
/** How far a small move of a body is at a step: 0 nearly always, and once in each `every` steps the way it `goes`, no two bodies together. */
export function twitch(seed: number, step: number, { every, goes }: { readonly every: number; readonly goes: readonly number[] }): number {
  const at = step+seed%997, turn = Math.floor(at/every);
  return goes[at-turn*every-noise(turn, seed, 11)%(every-goes.length)] ?? 0;
}
/** A seed of its own for each body, by its name. */
export const seedOf = (who: string): number => [...who].reduce((n, c) => noise(n, c.charCodeAt(0), 13), 7);

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meet = (a: Rect, b: Rect): boolean => a.x < b.x+b.w && b.x < a.x+a.w && a.y < b.y+b.h && b.y < a.y+a.h;

/** A thing's picture at a step, and where its top left lies then. */
type Laid = { readonly r: Raster; readonly x: number; readonly y: number };
function laid(o: Thing, step: number): Laid | null {
  const r = o.at(step), [x, y] = r === null || o.to === undefined ? [0, 0] : o.to(step);
  return r === null ? null : { r, x: o.x+x, y: o.y+y };
}

/** All that lives in a picture, what gives light first and what stands in it over that. */
export class Alive {
  private readonly things: readonly Thing[];
  private readonly light: Lighting;
  constructor(world: Raster, light: Lighting = 0) {
    this.light = light;
    this.things = thingsOf(world);
  }

  /** Lays all of it over the picture at `t` ms, the picture's own top left at (0, y) and each of its cells `unit`; nothing that touches one of `clear`, places on the stage where what moves means something. */
  draw(stamp: Stamp, t: number, unit: number, y: number, clear: readonly Rect[]) {
    const cells = clear.map(o => ({ x: o.x/unit, y: (o.y-y)/unit, w: o.w/unit, h: o.h/unit }));
    for (const o of this.at(Math.floor(t/STEP), cells)) stamp(surface(o.r, this.light), o.x*unit, y+o.y*unit, o.r.w*unit, o.r.h*unit);
  }

  /** What lies over the picture at a step, the lowest first, each by its top left in the picture's cells: as at rest where it touches one of `clear`. */
  at(step: number, clear: readonly Rect[] = []): readonly Laid[] {
    return this.things.flatMap((o) => laid(o, clear.some(c => meet(o, c)) ? 0 : step) ?? []);
  }

  /** Makes the pictures of the second from `t` on, a step at a time: what comes later is mostly one of these again. */
  *ready(t: number): Generator<void, void> {
    for (let step = Math.floor(t/STEP), end = step+12; step < end; step++) {
      for (const o of this.at(step)) surface(o.r, this.light);
      yield;
    }
  }

  /** The way to paint it on a canvas `ctx` that has the picture on the whole of it: only what changed since the last time, whole pixels of the canvas at a time. */
  on(ctx: CanvasRenderingContext2D, picture: HTMLCanvasElement): Paints {
    const { things, light } = this, shown: (Laid | null)[] = things.map(() => null);
    const cx = ctx.canvas.width/picture.width, cy = ctx.canvas.height/picture.height;
    /** The first pixel of the canvas whose middle lies in the cell. */
    const first = (cell: number, size: number) => Math.ceil(cell*size-.5);
    const put = (image: HTMLCanvasElement, left: number, top: number, a: Omit<Thing, "at">) => {
      const x0 = Math.max(first(a.x, cx), first(left, cx), 0), y0 = Math.max(first(a.y, cy), first(top, cy), 0);
      const x1 = Math.min(first(a.x+a.w, cx), first(left+image.width, cx), ctx.canvas.width), y1 = Math.min(first(a.y+a.h, cy), first(top+image.height, cy), ctx.canvas.height);
      if (x1 > x0 && y1 > y0) ctx.drawImage(image, x0/cx-left, y0/cy-top, (x1-x0)/cx, (y1-y0)/cy, x0, y0, x1-x0, y1-y0);
    };
    let aimed = -1, next = 0;
    const ahead = (step: number, until: number) => {
      if (step !== aimed) [aimed, next] = [step, 0];
      while (next < things.length && performance.now() < until) {
        const r = things[next++]!.at(step);
        if (r !== null) surface(r, light);
      }
    };
    return { ahead, step: (step) => {
      const changed = things.filter((o, i) => {
        const now = laid(o, step), was = shown[i]!;
        shown[i] = now;
        return now?.r !== was?.r || now?.x !== was?.x || now?.y !== was?.y;
      });
      if (changed.length === 0) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = false;
      for (const o of changed) {
        put(picture, 0, 0, o);
        things.forEach((b, i) => { const on = shown[i]!; if (on !== null && meet(o, b)) put(surface(on.r, light), on.x, on.y, o); });
      }
    } };
  }
}

const alive = new WeakMap<Raster, Map<Lighting, Alive>>();
/**
 * The pictures whose living things were asked for last, that one at the end. The things of no other are kept: what she comes
 * back to is one of these, and a picture is kept for longer than she sees it (grounds.ts). Regression (2026-12-24, over a whole
 * run on a phone): each of them kept all its things' small pictures, 24 MB more than before anything lived. A page and the
 * fight it comes from show up to five, so with four the map's were made again as she came back to it.
 */
const lately: WeakRef<Raster>[] = [];
const LATELY = 6;
function seen(world: Raster) {
  if (lately.at(-1)?.deref() === world) return;
  const at = lately.findIndex((o) => o.deref() === world);
  lately.push(...(at < 0 ? [new WeakRef(world)] : lately.splice(at, 1)));
  if (lately.length <= LATELY) return;
  const old = lately.shift()!.deref();
  if (old !== undefined) alive.delete(old);
}
/** What lives in a picture under a light, read from it once. */
export function aliveIn(world: Raster, light: Lighting = 0): Alive {
  seen(world);
  const had = alive.get(world) ?? new Map<Lighting, Alive>(), was = had.get(light), now = was ?? new Alive(world, light);
  if (was === undefined) alive.set(world, had.set(light, now));
  return now;
}

/** What is alive on a canvas or of an element: how it is seen at a step, and what of the next step can be made before it, until so many ms on the page's clock. */
type Paints = { readonly step: (step: number) => void; readonly ahead?: (step: number, until: number) => void };
/** Everything on the page that is alive: a canvas with a picture on it, and who sleeps in the rock. */
const all = new Set<Paints>();
/** The pictures of a step are made in the frames before it, so long in each, in ms: at a map's first steps one frame in five took up to 28 (2026-12-23). */
const AHEAD = 1;
let frame = 0, last = -1;
function tick(t: number) {
  frame = all.size > 0 ? requestAnimationFrame(tick) : 0;
  if (document.hidden) return;
  const step = Math.floor(t/STEP);
  if (step !== last) for (const o of all) o.step(step);
  else {
    const until = performance.now()+AHEAD;
    for (const o of all) o.ahead?.(step+1, until);
  }
  last = step;
}

/** Goes on with `paints` until it is told to stop by what this gives back. */
export function goOn(paints: Paints): () => void {
  all.add(paints);
  if (frame === 0) frame = requestAnimationFrame(tick);
  return () => void all.delete(paints);
}

/** One asleep in the rock, drawn as `el` in cells `cell` px large: now and then he twitches, by one cell. */
export function sleeps(el: HTMLElement, who: string, cell: number): () => void {
  const seed = seedOf(who), over = goOn({ step: (step) => {
    const to = twitch(seed, step, SLEEPER) === 0 ? "" : `translateX(${cell}px)`;
    if (el.style.transform !== to) el.style.transform = to;
  } });
  return () => {
    over();
    el.style.transform = "";
  };
}

/** An element that has a thing's pictures side by side, each `wide` px, behind an opening as wide as one: `which` says at each step the one that is seen, the first where nothing moves. */
export function turns(el: HTMLElement, wide: number, which: (step: number) => number): () => void {
  let was = 0;
  const over = goOn({ step: (step) => {
    const now = which(step);
    if (now !== was) el.style.transform = `translateX(${-wide*now}px)`;
    was = now;
  } });
  return () => {
    over();
    el.style.transform = "";
  };
}

/**
 * Paints a picture on the whole of a canvas with what lives in it; `lively`: and goes on with that, until it is told to stop by
 * what this gives back. A phone may take the picture away while another app is in front, and the whole of it is painted again then.
 */
export function live(canvas: HTMLCanvasElement, world: Raster, light: Lighting, lively: boolean): () => void {
  let rests = () => {};
  const over = keepPainted(canvas, (pen) => {
    rests();
    rests = paintLive(pen, world, light, lively);
  });
  return () => {
    over();
    rests();
  };
}

function paintLive(ctx: CanvasRenderingContext2D, world: Raster, light: Lighting, lively: boolean): () => void {
  const picture = surface(world, light);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(picture, 0, 0, ctx.canvas.width, ctx.canvas.height);
  if (world.living.length === 0) return () => {};
  const paints = aliveIn(world, light).on(ctx, picture);
  paints.step(lively ? Math.floor(performance.now()/STEP) : 0);
  return lively ? goOn(paints) : () => {};
}
