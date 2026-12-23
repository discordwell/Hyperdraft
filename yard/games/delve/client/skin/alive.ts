// What lives in a painted room while nobody does anything (2026-12-23, as asked: "The night lives. Lamps flicker, each in its
// own time. Smoke climbs in cubes, stars go out and come back, a tuft bends."). The painting stays one kept picture. Its
// painters say what of it lives (voxels.ts `Raster.living`), and here each of those is a few small pictures of its own
// cells, laid over it. The fight's stage lays them each time it draws (stage.ts); a page's scene is painted again only
// where one of them changed (`live`), by one clock for the whole page, which stops while the page is hidden.
//
// Nothing here is anything that happens: none of it keeps a page from being still, and with motion off it all stands.

import { INK as I, ramp, tone, type Lighting } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import { surface } from "./paint.ts";
import { Raster, noise, type Lives } from "./voxels.ts";

/** One step of it all, in ms: twelve in a second. */
export const STEP = 1000/12;

/** A thing's cells in the picture, one empty all round, and its picture over them at a step; null where it is as it was painted. */
type Thing = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly at: (step: number) => Raster | null };

const inkOf = (r: Raster, x: number, y: number): string => (x < 0 || y < 0 || x >= r.w || y >= r.h ? "" : r.pixels[y*r.w+x]!);
const steps = (...inks: readonly string[]): ReadonlySet<string> => new Set(inks.flatMap(ramp));

/** A picture over the cells of `at`: `ink` for each, "" where it leaves what is there. */
function over(at: Omit<Thing, "at">, ink: (x: number, y: number) => string): Raster {
  const r = new Raster(at.w, at.h);
  for (let j = 1; j < at.h-1; j++) for (let i = 1; i < at.w-1; i++) r.pixels[j*at.w+i] = ink(at.x+i, at.y+j);
  return r;
}
/** Each picture made as it is first shown. */
function kept<K>(make: (key: K) => Raster): (key: K) => Raster {
  const had = new Map<K, Raster>();
  return (key) => {
    const was = had.get(key), r = was ?? make(key);
    if (was === undefined) had.set(key, r);
    return r;
  };
}

/** How bright a flame behind glass is at a step, against how it was painted: it sways, and about every fourth second it gutters. */
export function flicker(seed: number, step: number): -2 | -1 | 0 | 1 {
  const at = step+seed%997;
  if (noise(Math.floor(at/12), seed, 3)%4 === 0) return ([-2, -1, -1, 0, 0, 1] as const)[noise(Math.floor(at/2), seed, 5)%6]!;
  return noise(Math.floor(at/6), seed, 7)%3 === 0 ? 1 : 0;
}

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

/** How far a lamp's light and a fire's reach over what is round them, in cells past their own. */
const REACH = { lamp: 9, fire: 12 } as const;

/** What burns at `box`, its cells `burning`, and the light round it, brighter and darker together. */
function glow(world: Raster, box: Lives, reach: number, burning: ReadonlySet<string>, own: boolean, seed: number): Thing {
  const at = { x: box.x-reach-1, y: box.y-reach-1, w: box.w+2*reach+2, h: box.h+2*reach+2 };
  const [mx, my, rx, ry] = [box.x+box.w/2, box.y+box.h/2, box.w/2+reach, box.h/2+reach];
  const shown = kept((by: number) => over(at, (x, y) => {
    const ink = inkOf(world, x, y);
    if (ink === "") return "";
    if (burning.has(ink)) return own ? tone(ink, by*2) : "";
    // It falls on things and not on the open sky, and its edge is broken up, so that no ring is seen.
    const far = Math.hypot((x+.5-mx)/rx, (y+.5-my)/ry)+(noise(x >> 1, y >> 1, seed)%40)/100;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inkOf(world, x+a!, y+b!) === ink);
    return far > 1.1 || open ? "" : tone(ink, by < -1 && far < .7 ? -2 : Math.sign(by));
  }));
  return { ...at, at: (step) => { const by = flicker(seed, step); return by === 0 ? null : shown(by); } };
}

/** The lamp behind a window, seen from outside: only its panes, and seldom. */
function pane(world: Raster, box: Lives, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-1, w: box.w+2, h: box.h+2 }, lit = steps(I.lamp);
  const dim = kept((_: "dim") => over(at, (x, y) => { const ink = inkOf(world, x, y); return lit.has(ink) ? tone(ink, -2) : ""; }));
  return { ...at, at: (step) => noise(Math.floor((step+seed%997)/5), seed, 7)%6 === 0 ? dim("dim") : null };
}

/** How many shapes a fire has, each of them two steps long. */
const SHAPES = 5;
/** Flames: each two cells of them reach a little higher or less high from one shape to the next. */
function flames(world: Raster, box: Lives, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-4, w: box.w+2, h: box.h+5 }, hot = steps(I.amber, I.flame);
  /** The highest cell that burns in each column. */
  const tops = new Map<number, number>();
  for (let x = box.x; x < box.x+box.w; x++) for (let y = box.y; y < box.y+box.h; y++) if (hot.has(inkOf(world, x, y))) {
    tops.set(x, y);
    break;
  }
  const shape = kept((k: number) => over(at, (x, y) => {
    const top = tops.get(x);
    if (top === undefined) return "";
    const by = noise(x >> 1, k, seed)%5-2;
    if (y < top) return top-y <= by ? inkOf(world, x, top) : "";
    if (y < top-by) return inkOf(world, x, top-1);
    // Inside, the white of it runs up.
    const ink = inkOf(world, x, y);
    return hot.has(ink) && noise(x >> 1, y-k*2, seed)%7 === 0 ? tone(ink, 2) : "";
  }));
  return { ...at, at: (step) => shape(noise(step >> 1, seed, 9)%SHAPES) };
}

/**
 * So many cubes of smoke are over a chimney at once, and each climbs this long, in steps. They are of two kinds by turns,
 * so that the whole is the same again once two have come out: each picture of it is made and sent to the stage once.
 */
const SMOKE = { cubes: 6, climbs: 72, again: 24 } as const;
/** Smoke out of a chimney `box`: cubes that come out small, grow, go off with the wind and are gone. */
function smoke(world: Raster, box: Lives, seed: number): Thing {
  const k = Math.min(1, box.w/9), rises = Math.round(34*k)+6, goes = Math.round(18*k)+4;
  const foot = { x: Math.round(box.x+box.w*.3), y: box.y+Math.round(box.h*.4) };
  const at = { x: foot.x-3, y: foot.y-rises-9, w: goes+14, h: rises+10 };
  const shown = kept((step: number) => {
    const r = new Raster(at.w, at.h, { x: 2, y: 1, cell: 0 });
    for (let i = 0; i < SMOKE.cubes; i++) {
      const u = (step/SMOKE.climbs+i/SMOKE.cubes)%1, kind = i%2;
      const n = Math.max(1, Math.round((1.5+(4.5-kind)*Math.sin(Math.PI*u**.6))*k)), sway = Math.sin(u*6+kind*2.5)*1.4*k;
      r.box(Math.round(goes*u**1.4+sway), Math.round(rises*u+goes*u**1.4/4), 0, n, n, n, I.mist, "rock", -3-Math.round(u*3), kind);
    }
    // Where the picture has nothing there is no smoke either, nor before what stands nearer.
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (inkOf(world, at.x+i, at.y+j) === "" || box.open?.(at.x+i, at.y+j) === false) r.pixels[j*r.w+i] = "";
    return r;
  });
  return { ...at, at: (step) => shown((step+seed)%SMOKE.again) };
}

/** A star goes out now and then, over a step each way, and comes back. */
function star(world: Raster, box: Lives, seed: number): Thing | null {
  const { x, y } = box, ink = inkOf(world, x, y), sky = inkOf(world, x-1, y);
  // One behind the hills is none, nor one that has another beside it.
  if ((ink !== I.mist && ink !== I.moon) || sky === "" || sky === ink || [inkOf(world, x+1, y), inkOf(world, x, y-1), inkOf(world, x, y+1)].some(s => s !== sky)) return null;
  const at = { x: x-1, y: y-1, w: 3, h: 3 }, shown = kept((how: "dim" | "out") => over(at, () => (how === "out" ? sky : tone(ink, -4))));
  const every = 70+seed%130, out = 6+seed%9;
  return { ...at, at: (step) => { const on = (step+seed%997)%every; return on > out ? null : shown(on === 0 || on === out ? "dim" : "out"); } };
}

/** The wind comes over the picture from its left about every ten seconds, so many steps to a cell, and bends what grows there. */
const WIND = { every: 118, cells: 9, bends: [0, 1, 2, 2, 1, 2, 1, 0, 1, 1, 0] } as const;
function tuft(world: Raster, box: Lives): Thing | null {
  const grows = steps(I.turfLit, I.turf), at = { x: box.x-1, y: box.y-1, w: box.w+4, h: box.h+2 };
  const is = (x: number, y: number) => x >= box.x && x < box.x+box.w && y >= box.y && y < box.y+box.h && grows.has(inkOf(world, x, y));
  /** What a cell shows once no blade is there: what is beside it. */
  const behind = (x: number, y: number): string => { let i = x; while (is(i, y)) i--; return inkOf(world, i, y); };
  const goes = (y: number, by: number): number => Math.round(by*Math.max(0, (box.y+box.h-y)/box.h-.3)*1.5);
  const bent = kept((by: number) => over(at, (x, y) => {
    const off = goes(y, by);
    if (off === 0) return "";
    return is(x-off, y) ? inkOf(world, x-off, y) : is(x, y) ? behind(x, y) : "";
  }));
  return { ...at, at: (step) => {
    const by = WIND.bends[(step+WIND.every-Math.floor(box.x/WIND.cells))%WIND.every] ?? 0;
    return by === 0 ? null : bent(by);
  } };
}

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meet = (a: Rect, b: Rect): boolean => a.x < b.x+b.w && b.x < a.x+a.w && a.y < b.y+b.h && b.y < a.y+a.h;

/** At most so many stars of a sky go out. */
const STARS = 24;

/** All that lives in a picture, what gives light first and what stands in it over that. */
export class Alive {
  private readonly things: readonly Thing[];
  private readonly light: Lighting;
  constructor(world: Raster, light: Lighting = 0) {
    this.light = light;
    const lit = steps(I.lamp), hot = steps(I.amber, I.flame), lights: Thing[] = [], others: Thing[] = [];
    const burns = (o: Lives, inks: ReadonlySet<string>): boolean => {
      for (let y = o.y; y < o.y+o.h; y++) for (let x = o.x; x < o.x+o.w; x++) if (inks.has(inkOf(world, x, y))) return true;
      return false;
    };
    let stars = 0;
    for (const o of world.living) {
      const seed = noise(o.x, o.y, 17);
      if (o.what === "lamp" && burns(o, lit)) lights.push(glow(world, o, REACH.lamp, lit, true, seed));
      if (o.what === "light") lights.push(glow(world, o, REACH.fire, lit, false, seed));
      if (o.what === "window" && burns(o, lit)) others.push(pane(world, o, seed));
      if (o.what === "fire" && burns(o, hot)) {
        lights.push(glow(world, o, REACH.fire, hot, false, seed));
        others.push(flames(world, o, seed));
      }
      if (o.what === "smoke") others.push(smoke(world, o, seed));
      const more = o.what === "tuft" ? tuft(world, o) : o.what === "star" && seed%3 === 0 && stars < STARS ? star(world, o, seed) : null;
      if (more !== null) others.push(more);
      if (more !== null && o.what === "star") stars++;
    }
    this.things = [...lights, ...others];
  }

  /** Lays all of it over the picture at `t` ms, the picture's own top left at (0, y) and each of its cells `unit`; nothing that touches one of `clear`, places on the stage where what moves means something. */
  draw(stamp: Stamp, t: number, unit: number, y: number, clear: readonly Rect[]) {
    const cells = clear.map(o => ({ x: o.x/unit, y: (o.y-y)/unit, w: o.w/unit, h: o.h/unit }));
    for (const o of this.at(Math.floor(t/STEP), cells)) stamp(surface(o.r, this.light), o.x*unit, y+o.y*unit, o.r.w*unit, o.r.h*unit);
  }

  /** What lies over the picture at a step, the lowest first, each by its top left in the picture's cells: as at rest where it touches one of `clear`. */
  at(step: number, clear: readonly Rect[] = []): readonly { readonly r: Raster; readonly x: number; readonly y: number }[] {
    return this.things.flatMap((o) => { const r = o.at(clear.some(c => meet(o, c)) ? 0 : step); return r === null ? [] : [{ r, x: o.x, y: o.y }]; });
  }

  /** The way to paint it on a canvas `ctx` that has the picture on the whole of it: only what changed since the last time, whole pixels of the canvas at a time. */
  on(ctx: CanvasRenderingContext2D, picture: HTMLCanvasElement): (t: number) => void {
    const { things, light } = this, shown: (Raster | null)[] = things.map(() => null);
    const cx = ctx.canvas.width/picture.width, cy = ctx.canvas.height/picture.height;
    /** The first pixel of the canvas whose middle lies in the cell. */
    const first = (cell: number, size: number) => Math.ceil(cell*size-.5);
    const put = (image: HTMLCanvasElement, left: number, top: number, a: Omit<Thing, "at">) => {
      const x0 = Math.max(first(a.x, cx), first(left, cx), 0), y0 = Math.max(first(a.y, cy), first(top, cy), 0);
      const x1 = Math.min(first(a.x+a.w, cx), first(left+image.width, cx), ctx.canvas.width), y1 = Math.min(first(a.y+a.h, cy), first(top+image.height, cy), ctx.canvas.height);
      if (x1 > x0 && y1 > y0) ctx.drawImage(image, x0/cx-left, y0/cy-top, (x1-x0)/cx, (y1-y0)/cy, x0, y0, x1-x0, y1-y0);
    };
    return (t) => {
      const step = Math.floor(t/STEP), changed = things.filter((o, i) => {
        const now = o.at(step), was = shown[i];
        shown[i] = now;
        return now !== was;
      });
      if (changed.length === 0) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = false;
      for (const o of changed) {
        put(picture, 0, 0, o);
        things.forEach((b, i) => { if (shown[i] !== null && meet(o, b)) put(surface(shown[i]!, light), b.x, b.y, o); });
      }
    };
  }
}

const alive = new WeakMap<Raster, Map<Lighting, Alive>>();
/** What lives in a picture under a light, read from it once. */
export function aliveIn(world: Raster, light: Lighting = 0): Alive {
  const had = alive.get(world) ?? new Map<Lighting, Alive>(), was = had.get(light), now = was ?? new Alive(world, light);
  if (was === undefined) alive.set(world, had.set(light, now));
  return now;
}

/** Everything on the page that is alive: a canvas with a picture on it, and who sleeps in the rock. */
const all = new Set<(t: number) => void>();
let frame = 0, last = 0;
function tick(t: number) {
  frame = all.size > 0 ? requestAnimationFrame(tick) : 0;
  if (document.hidden || t-last < STEP) return;
  last = t;
  for (const paint of all) paint(t);
}

/** Goes on with `paint` until it is told to stop by what this gives back. */
function goOn(paint: (t: number) => void): () => void {
  all.add(paint);
  if (frame === 0) frame = requestAnimationFrame(tick);
  return () => void all.delete(paint);
}

/** One asleep in the rock, drawn as `el` in cells `cell` px large: now and then he twitches, by one cell. */
export function sleeps(el: HTMLElement, who: string, cell: number): () => void {
  const seed = seedOf(who), over = goOn(t => {
    const to = twitch(seed, Math.floor(t/STEP), SLEEPER) === 0 ? "" : `translateX(${cell}px)`;
    if (el.style.transform !== to) el.style.transform = to;
  });
  return () => {
    over();
    el.style.transform = "";
  };
}

/** Paints a picture on the whole of a canvas with what lives in it; `lively`: and goes on with that, until it is told to stop by what this gives back. */
export function live(ctx: CanvasRenderingContext2D, world: Raster, light: Lighting, lively: boolean): () => void {
  const picture = surface(world, light);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(picture, 0, 0, ctx.canvas.width, ctx.canvas.height);
  if (world.living.length === 0) return () => {};
  const paint = aliveIn(world, light).on(ctx, picture);
  paint(lively ? performance.now() : 0);
  return lively ? goOn(paint) : () => {};
}
