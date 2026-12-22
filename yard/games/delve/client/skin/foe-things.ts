// What a foe has of its own on Wren's course (2026-12-22, the foes' round): the Stone Hound's head, a stone let fall on a
// block. Each is a small model of the same blocks as the foe on the stage, standing by its foot: its corner (0, 0, 0) is
// the middle of the edge it stands on. foe-things.tsx puts them over the blocks.

import { INK as I } from "../skin.tsx";
import { headOf } from "./cast.ts";
import { Model, cached } from "./voxels.ts";

const at = (x: number, y: number, build: (m: Model) => void) => (m: Model) => m.joint(x, y, 0, () => build(m));

/** What `build` adds, tipped back `deg` about (x, y). */
function tipped(m: Model, x: number, y: number, deg: number, build: () => void) {
  const a = deg*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  m.turn({ o: [x,y,0], axes: [[c,s,0],[-s,c,0],[0,0,1]] }, build);
}

const MODELS = {
  /** The Hound's head and neck, over the edge of its block; and with its teeth in it. */
  hound: at(-8, 9, m => headOf(m, "delve_hound", { nod: -4 })),
  "hound-bites": at(-8, 7, m => headOf(m, "delve_hound", { nod: -16, jaw: 3 })),
  /** A hewn stone as it fell, on one corner in its own chips, wider than the block's edge: it shows round a card laid over it. */
  stone: m => {
    const b = m.add.bind(m);
    tipped(m, -9,1, 11, () => {
      b(I.granite, -4,0,0, 25,17,12, "rock", 1);
      b(I.stone, -4,17,0, 21,2,12, "rock");
      b(I.stone, -5,3,-1, 2,11,13, "rock", -1);
      b(I.basalt, 5,6,-1, 2,6,1, "rock");
      b(I.basalt, 7,10,-1, 6,2,1, "rock");
      b(I.basalt, 13,5,-1, 2,6,1, "rock");
    });
    b(I.granite, 9,0,-4, 6,4,5, "rock", 2);
    b(I.stone, -17,0,-3, 5,3,5, "rock");
    b(I.granite, -11,0,-5, 4,2,3, "rock", 2);
  },
} as const satisfies Record<string, (m: Model) => void>;

export type FoeThing = keyof typeof MODELS;
export const FOE_THINGS = Object.keys(MODELS) as readonly FoeThing[];
/** A thing as it is drawn: its picture's size in cells, and where its foot is in it, from the left and up from its lowest cell. */
export type Drawn = { readonly svg: string; readonly w: number; readonly h: number; readonly x: number; readonly y: number };

export function standing(kind: FoeThing) {
  const m = new Model();
  MODELS[kind](m);
  return m.stand();
}

const drawn = cached(24, (kind): Drawn => {
  const { raster, x, y } = standing(kind as FoeThing);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${raster.w} ${raster.h}" preserveAspectRatio="none" shape-rendering="crispEdges">${raster.paths()}</svg>`, w: raster.w, h: raster.h, x, y };
});
/** The thing drawn, one unit of its picture to a cell: whoever draws it gives it its size. */
export const foeThing: (kind: FoeThing) => Drawn = drawn;
