// What the fight's stage and the pages' scenes are painted with: a raster as a surface, a figure on its shadow, and the
// short-lived marks of a blow.

import type { StageProbe } from "../../../../packages/shell/src/game.ts";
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

// The title and reward use these surfaces directly. The fight uploads
// each distinct surface to the GPU once per sheet.
const surfaces = new WeakMap<Raster, Map<Lighting, HTMLCanvasElement>>();
export function surface(r: Raster, light: Lighting = 0) {
  const variants = surfaces.get(r) ?? new Map<Lighting, HTMLCanvasElement>();
  const existing = variants.get(light);
  if (existing) return existing;
  const canvas = document.createElement("canvas");
  canvas.width = r.w;
  canvas.height = r.h;
  // Kept in the page's own memory: it is copied from there, to the stage's sheet and into the cards' pictures (still.ts),
  // and one that lies with the graphics process is waited for while that draws the stage.
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const image = ctx.createImageData(r.w, r.h);
  r.pixels.forEach((ink, i) => {
    if (!ink) return;
    const color = parseInt(stageInk(ink, light).slice(1), 16);
    image.data[4*i] = color >>> 16;
    image.data[4*i+1] = (color >>> 8) & 255;
    image.data[4*i+2] = color & 255;
    image.data[4*i+3] = 255;
  });
  ctx.putImageData(image, 0, 0);
  variants.set(light, canvas);
  surfaces.set(r, variants);
  return canvas;
}

export const solid = cached(12, ink => {
  const r = new Raster(1, 1);
  r.fill(0, 0, 1, 1, ink);
  return surface(r);
});

export const shadow = cached(24, key => {
  const span = Number(key);
  const r = new Raster(span+6, Math.ceil(span/4)+6, { x: 0, y: Math.ceil(span/4), cell: 0 });
  r.box(0,0,0,span,1,9,I.coal,"bed",-8);
  return surface(r);
});

export function drawFigure(stamp: Stamp, key: string, pose: string, x: number, y: number, height: number, unit: number,
  light: Lighting = 0, alpha = 1, rise = 0, ground = y) {
  const r = onGrid(key,pose,Math.max(1,Math.round(height/unit)));
  const w = r.w*unit, h = r.h*unit;
  const box = { x: Math.round(x/unit-r.w/2)*unit, y: Math.round((y-rise)/unit-r.h)*unit, w, h };
  const s = shadow(String(Math.round(r.w*.64)));
  stamp(s, Math.round(x/unit-s.width/2)*unit, Math.round(ground/unit-s.height*.7)*unit, s.width*unit, s.height*unit, alpha*.54);
  stamp(surface(r, light), box.x, box.y, w, h, alpha);
  return box;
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
    if (f.kind === "guard" || f.kind === "impact") {
      const x = Math.round(target.x - f.toward*target.box.w*.31);
      const y = Math.round(target.y - f.high*target.box.h);
      if (f.kind === "guard") {
        stamp(solid(I.guard),x-2*unit,y-4*unit,4*unit,3*unit);
        stamp(solid(I.guard),x-5*unit,y,4*unit,3*unit);
        stamp(solid(I.guard),x+unit,y,4*unit,3*unit);
      } else {
        const reach = Math.round((.15+progress)*f.size);
        for (const i of [-1,1]) for (const j of [-1,1]) {
          stamp(solid(j > 0 ? I.amber : I.lamp),x+i*reach,y+j*reach,unit,unit);
        }
      }
    } else if (f.kind === "throw") {
      const to = figures.find(p => p.id === f.to);
      if (!to?.box) continue;
      const x = target.x + (to.x-target.x)*progress;
      const y = target.y - target.box.h*.55 + (target.box.h-to.box.h)*progress*.55;
      stamp(solid(I.slateLight),Math.round(x),Math.round(y-80*progress*(1-progress)),3*unit,3*unit);
    }
  }
}
