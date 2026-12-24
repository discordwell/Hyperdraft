// What the fight's stage and the pages' scenes are painted with: a raster as a surface, a figure on its shadow, and the
// short-lived marks of a blow.

import type { StageProbe } from "../../../../packages/shell/src/game.ts";
import type { Painted } from "../../../../packages/shell/src/art/coming.ts";
import type { Fx } from "../../../../packages/shell/src/stage/director.ts";
import { INK as I, stageInk, type Lighting } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import { onGrid } from "./cast.ts";
import { Raster, cached } from "./voxels.ts";

/** The picture without its lowest `rows`: of one that stands so deep in the ground. */
export function buried(r: Raster, rows: number): Raster {
  if (rows <= 0) return r;
  const top = new Raster(r.w, Math.max(1, r.h-rows));
  for (let i = 0; i < top.pixels.length; i++) top.pixels[i] = r.pixels[i]!;
  return top;
}

/** A canvas to paint on. A worker (still-worker.ts) has no page to make one: there it is one of the worker's own, which is drawn on and copied from alike. */
export function blank(w: number, h: number): HTMLCanvasElement {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

// The title and reward use these surfaces directly. The fight uploads
// each distinct surface to the GPU once per sheet.
const surfaces = new WeakMap<Raster, Map<Lighting, HTMLCanvasElement>>();
export function surface(r: Raster, light: Lighting = 0) {
  const variants = surfaces.get(r) ?? new Map<Lighting, HTMLCanvasElement>();
  const existing = variants.get(light);
  if (existing) return existing;
  const canvas = picture(r, light);
  variants.set(light, canvas);
  surfaces.set(r, variants);
  r.finished();
  return canvas;
}
/** Inks as a canvas keeps them, four bytes read as one number, by the light they are seen in. */
const bytes = new Map<Lighting, Map<string, number>>();
function bytesOf(ink: string, light: Lighting): number {
  const under = bytes.get(light) ?? new Map<string, number>(), had = under.get(ink);
  if (had !== undefined) return had;
  const color = parseInt(stageInk(ink, light).slice(1), 16);
  const made = new Uint32Array(Uint8Array.of(color >>> 16, (color >>> 8) & 255, color & 255, 255).buffer)[0]!;
  bytes.set(light, under.set(ink, made));
  return made;
}
/** The same painted anew and not kept; `foot`: over so many rows at its foot it thins out to nothing. */
export function picture(r: Raster, light: Lighting = 0, foot = 0) {
  const canvas = blank(r.w, r.h);
  // Kept in the page's own memory: it is copied from there, to the stage's sheet and into the cards' pictures (still.ts),
  // and one that lies with the graphics process is waited for while that draws the stage.
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const image = ctx.createImageData(r.w, r.h), { data } = image, cells = new Uint32Array(data.buffer), { pixels } = r;
  // Cells beside each other are mostly of one ink: each ink is looked up once for its run. A cell that has none is open, and
  // of some no painter ever said so (`Raster.contact` where the picture has no view of its own, as the won room's rock).
  for (let i = 0, was: string | undefined = "", now = 0; i < pixels.length; i++) {
    const ink: string | undefined = pixels[i];
    if (ink !== was) now = ink ? bytesOf(ink, light) : 0;
    was = ink;
    cells[i] = now;
  }
  for (let i = Math.max(0, pixels.length-foot*r.w); i < pixels.length; i++) if (pixels[i]) data[4*i+3] = Math.round(255*(r.h-1-Math.floor(i/r.w))/foot);
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** How far a body's Cracks have run on over it (0 to 1), and how wide they gape (0 to 1, and to 2 where they run together as one falls to them). */
export type Cracked = { readonly run: number; readonly gape: number };
/** Each crack from the middle of the breast: the way it goes, how far, of the figure's height, and what it bends by. */
const CRACKS = [[.35, 1, .5, 1], [-.5, .9, .42, 2], [.9, -.45, .3, 3], [-.8, -.6, .34, 4], [.15, -1, .3, 5], [-1, .25, .26, 6], [1, .4, .28, 7]] as const;
const crackedOf = new WeakMap<Raster, Map<string, Raster>>();
/** The figure with its Cracks open: dark, with what is under the stone lit along one side of each as they gape. */
export function cracked(r: Raster, { run, gape }: Cracked): Raster {
  const far = Math.round(run*6), wide = Math.round(gape*3), key = `${far}:${wide}`;
  if (far === 0) return r;
  const made = crackedOf.get(r) ?? new Map<string, Raster>(), had = made.get(key);
  if (had !== undefined) return had;
  const out = new Raster(r.w, r.h);
  for (let i = 0; i < r.pixels.length; i++) out.pixels[i] = r.pixels[i]!;
  const put = (x: number, y: number, ink: string) => { const at = Math.round(y)*r.w+Math.round(x); if (x >= 0 && x < r.w && y >= 0 && y < r.h && r.pixels[at]) out.pixels[at] = ink; };
  // All that is lit first, and the dark of them all over that, so that where two meet they are one.
  for (const lit of [true, false]) for (const [dx, dy, reach, seed] of CRACKS) {
    const long = reach*r.h, much = Math.max(1, r.h/70);
    let x = r.w*.5, y = r.h*.5;
    for (let i = 0; i < long*far/6; i++) {
      const bend = Math.sin(Math.floor(i/(3*much))*2.4+seed*1.7)*.9;
      x += dx*.8-dy*bend*.7;
      y += dy*.8+dx*bend*.7;
      const half = Math.round(wide*much*.6*(1-i/long)), edge = Math.round(Math.min(3, wide)*much*.5);
      if (lit) for (let a = 1; a <= edge; a++) put(x+half+a, y, I.hit);
      else for (let a = -half; a <= half; a++) put(x+a, y, I.coal);
    }
  }
  made.set(key, out);
  crackedOf.set(r, made);
  return out;
}

export const solid = cached(12, ink => {
  const r = new Raster(1, 1);
  r.fill(0, 0, 1, 1, ink);
  return surface(r);
});

export const underfoot = cached(24, key => {
  const span = Number(key);
  const r = new Raster(span+6, Math.ceil(span/4)+6, { x: 0, y: Math.ceil(span/4), cell: 0 });
  r.box(0,0,0,span,1,9,I.coal,"bed",-8);
  return r;
});
export const shadow = (key: string) => surface(underfoot(key));
export const SHADE = .54;

/** A figure and the shadow it stands on, each a raster and its place: cells of `unit`, its foot at (x, y). */
function standing(key: string, pose: string, x: number, y: number, height: number, unit: number, rise = 0, ground = y) {
  const r = onGrid(key,pose,Math.max(1,Math.round(height/unit)));
  const s = underfoot(String(Math.round(r.w*.64)));
  return {
    r, box: { x: Math.round(x/unit-r.w/2)*unit, y: Math.round((y-rise)/unit-r.h)*unit, w: r.w*unit, h: r.h*unit },
    s, under: { x: Math.round(x/unit-s.w/2)*unit, y: Math.round(ground/unit-s.h*.7)*unit, w: s.w*unit, h: s.h*unit },
  };
}

export function drawFigure(stamp: Stamp, key: string, pose: string, x: number, y: number, height: number, unit: number,
  light: Lighting = 0, alpha = 1, rise = 0, ground = y, open: Cracked | null = null, edge: string | null = null) {
  const { r, box, s, under } = standing(key,pose,x,y,height,unit,rise,ground);
  stamp(surface(s), under.x, under.y, under.w, under.h, alpha*SHADE);
  stamp(surface(open === null ? r : cracked(r, open), light), box.x, box.y, box.w, box.h, alpha);
  if (edge !== null) stamp(surface(rimOf(r, edge)), box.x, box.y, box.w, box.h, alpha);
  return box;
}

const rims = new WeakMap<Raster, Map<string, Raster>>();
/**
 * The light on the edge of a foe pointed at (2026-12-23, as asked: "one block wide, the act's light, not a white line round
 * a sticker"): the blocks of its own that stand against the open on the side the light falls from, laid over it.
 */
export function rimOf(r: Raster, ink: string): Raster {
  const made = rims.get(r) ?? new Map<string, Raster>(), had = made.get(ink);
  if (had !== undefined) return had;
  const out = new Raster(r.w, r.h), open = (x: number, y: number) => x < 0 || y < 0 || !r.pixels[y*r.w+x];
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (!open(x, y) && (open(x-1, y) || open(x, y-1))) out.pixels[y*r.w+x] = ink;
  made.set(ink, out);
  rims.set(r, made);
  return out;
}

/** A picture's cells, a pixel each, made with no canvas: for the title before the page's script. */
export function cellsOf(r: Raster): Painted {
  const rgb = new Uint8Array(4*r.w*r.h);
  r.pixels.forEach((ink, i) => { if (ink) rgb.set([1, 3, 5].map((at) => parseInt(ink.slice(at, at+2), 16)).concat(255), 4*i); });
  return { w: r.w, h: r.h, rgb, clear: true };
}

/** A picture written into the page, a pixel to a cell; as a drawing where there is nothing to paint on. */
export function written(r: Raster): string {
  const paints = typeof document !== "undefined" && blank(1, 1).getContext("2d") !== null;
  return paints ? surface(r).toDataURL() : `data:image/svg+xml,${encodeURIComponent(r.svg({ w: r.w, h: r.h })).replace(/'/g, "%27")}`;
}

/** A picture laid over another: its top left there, and how much of it is seen. */
export type Laid = { readonly r: Raster; readonly x: number; readonly y: number; readonly alpha: number };
/** A scene with what is laid over it, the lowest first, a pixel to a cell, made with no canvas: the title's before the page's script (title.ts `titleStill`). */
export function flat(scene: Raster, over: readonly Laid[]): Painted {
  const rgb = new Uint8Array(3*scene.w*scene.h);
  function lay(r: Raster, left: number, top: number, alpha: number) {
    r.pixels.forEach((ink, i) => {
      const px = left+i%r.w, py = top+Math.floor(i/r.w);
      if (!ink || px < 0 || px >= scene.w || py < 0 || py >= scene.h) return;
      const color = parseInt(ink.slice(1), 16), at = 3*(py*scene.w+px);
      [color >>> 16, (color >>> 8) & 255, color & 255].forEach((c, k) => { rgb[at+k] = Math.round(rgb[at+k]!+(c-rgb[at+k]!)*alpha); });
    });
  }
  lay(scene,0,0,1);
  for (const { r, x, y, alpha } of over) lay(r,x,y,alpha);
  return { w: scene.w, h: scene.h, rgb };
}

// Contact marks are short-lived clusters of square chips. Use the director's
// own strike clock, including hit pause and the motion-off setting.
export function contact(stamp: Stamp, figures: StageProbe["figures"], fx: readonly Fx[], now: number) {
  for (const f of fx) {
    if (now < f.t0 || now >= f.t1) continue;
    const target = figures.find(p => p.id === f.who);
    if (!target?.box) continue;
    const unit = Math.max(2, Math.round(target.box.h / 30));
    const progress = (now - f.t0)/(f.t1 - f.t0);
    // A blow that goes home is chips.ts's to draw.
    if (f.kind === "guard") {
      const x = Math.round(target.x - f.toward*target.box.w*.31);
      const y = Math.round(target.y - f.high*target.box.h);
      stamp(solid(I.guard),x-2*unit,y-4*unit,4*unit,3*unit);
      stamp(solid(I.guard),x-5*unit,y,4*unit,3*unit);
      stamp(solid(I.guard),x+unit,y,4*unit,3*unit);
    } else if (f.kind === "throw") {
      const to = figures.find(p => p.id === f.to);
      if (!to?.box) continue;
      const x = target.x + (to.x-target.x)*progress;
      const y = target.y - target.box.h*.55 + (target.box.h-to.box.h)*progress*.55;
      stamp(solid(I.slateLight),Math.round(x),Math.round(y-80*progress*(1-progress)),3*unit,3*unit);
    }
  }
}
