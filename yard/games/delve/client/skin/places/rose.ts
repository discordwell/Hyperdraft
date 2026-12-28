// The one house that goes down the King's Stair (index.ts): rose plaster, white frames, a dark roof, and in its gable a round
// window, off the middle. A fight shows all of it or one part, always in these cells, so that it is known again.

import { INK as I, tone } from "../../skin.tsx";
import type { Raster } from "../voxels.ts";

export const ROSE = { wall: tone(I.rose, -2), frame: I.paper, roof: I.wine, door: I.pine, dark: I.coal, beam: I.oak, /** The round window's ring, and its glass with no light behind it. */ ring: I.oak, glass: I.slate, /** The light behind the round window of the one that walks (walker.ts). It lights nothing else, or his face in it is lost. */ pane: tone(I.lamp, -1) } as const;

/** How wide its front is, how high its walls are, how much higher its ridge, and how deep it is, in cells. */
export const HOUSE = { w: 48, wall: 22, gable: 22, d: 26 } as const;
/** The round window: 11 cells across with its frame. Its left edge and its foot in the front. */
export const ROUND = { x: 11, y: 21, wide: 11 } as const;

type At = readonly [x: number, y: number, z: number];
/** What a part is painted with: the stage itself, or `leaning`. */
export type Boxes = Pick<Raster, "box">;

/** A stage on which all that is painted leans about a point by so many degrees, its right side up. */
export function leaning(r: Raster, [px, py]: readonly [number, number], degrees: number): Boxes {
  const s = Math.sin(degrees*Math.PI/180), c = Math.cos(degrees*Math.PI/180), axes = [[c, s, 0], [-s, c, 0], [0, 0, 1]] as const;
  return { box: (x, y, z, w, h, d, ...ink) => {
    const a = x+w/2-px, b = y+h/2-py;
    r.turned([px+a*c-b*s, py+a*s+b*c, z+d/2], axes, [w/2, h/2, d/2], ...ink);
  } };
}

/** The round window, its lowest left corner at `x`, `y`: a ring of oak, and what is behind the glass. The ring is not white and no bars cross
 * it: with something dark in a white disc on red, a fresh reader took it at a glance for a Nazi flag (2026-12-27). */
export function round(r: Boxes, [x, y, z]: At, light = 0, pane: string = ROSE.glass, glows = 0) {
  for (const [a, b, w, h] of [[3, 0, 5, 11], [1, 1, 9, 9], [0, 3, 11, 5]] as const) r.box(x+a, y+b, z, w, h, 2, ROSE.ring, "bed", light, 1);
  for (const [a, b, w, h] of [[4, 2, 3, 7], [3, 3, 5, 5], [2, 4, 7, 3]] as const) r.box(x+a, y+b, z-.5, w, h, 1, pane, "glass", glows);
}

/** Its front wall with the gable, `from` to `to` across it and up to `top`, for a place that has no more of it: `d` deep, without what is in it. */
export function front(r: Boxes, [x, y, z]: At, light = 0, d: number = HOUSE.d, from = 0, to: number = HOUSE.w, top = HOUSE.wall+HOUSE.gable) {
  const row = (up: number, high: number, a: number, b: number) => { const l = Math.max(from, a), e = Math.min(to, b), h = Math.min(high, top-up); if (e > l && h > 0) r.box(x+l, y+up, z, e-l, h, d, ROSE.wall, "bed", light, up); };
  row(0, HOUSE.wall, 0, HOUSE.w);
  for (let j = 0; j < HOUSE.gable; j += 2) row(HOUSE.wall+j, 2, 1+j, HOUSE.w-1-j);
}

/** A square window with its white frame and sill. */
export function square(r: Boxes, [x, y, z]: At, w: number, h: number, light = 0, pane: string = ROSE.dark) {
  r.box(x, y, z, w, h, 2, ROSE.frame, "bed", light);
  r.box(x+1, y+1, z-.5, w-2, h-2, 1, pane, "glass");
  r.box(x+Math.floor(w/2), y+1, z-1, 1, h-2, 1, ROSE.frame, "bed", light);
  r.box(x-1, y-1, z-1, w+2, 1, 3, ROSE.frame, "bed", light-1);
}

/** The whole house. `open`: its door has swung out. */
export function rose(r: Boxes, [x, y, z]: At, light = 0, open = false) {
  const { w, wall, gable, d } = HOUSE;
  front(r, [x, y, z], light);
  // The stone it stood on came away with it.
  r.box(x-1, y-3, z-1, w+2, 3, d+1, I.stone, "rock", light-3, 2);
  // The roof's two sides, a step at a time, over the front by three.
  for (let j = 0; j < gable; j += 2) for (const a of [j-2, w-j-3]) r.box(x+a, y+wall+j, z-3, 5, 3, d+5, ROSE.roof, "bed", light-(j%4 ? 1 : 0), j);
  r.box(x+w/2-3, y+wall+gable-1, z-3, 6, 3, d+5, ROSE.roof, "bed", light+1);
  r.box(x+w-13, y+wall+8, z+d-10, 6, gable+2, 6, I.stone, "rock", light-1, 3);
  round(r, [x+ROUND.x, y+ROUND.y, z-1], light);
  square(r, [x+5, y+7, z-1], 9, 9, light);
  const a = x+w-17;
  r.box(a, y, z-1, 11, 17, 2, ROSE.frame, "bed", light);
  r.box(a+1, y, z-1.5, 9, 15, 1, open ? ROSE.dark : ROSE.door, open ? "rock" : "grain", open ? -9 : light);
  if (open) r.box(a+9, y, z-10, 1, 15, 9, ROSE.door, "grain", light+4);
  else r.box(a+8, y+7, z-2, 1, 2, 1, I.brass, "steel");
}
