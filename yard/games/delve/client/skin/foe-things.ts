// What a foe has of its own on Wren's course (2026-12-22, the foes' round): the Stone Hound's head, a stone let fall on a
// block, the crack one is broken by. Each is a small model of the same blocks as the foe on the stage, standing by its foot: its corner (0, 0, 0) is
// the middle of the edge it stands on. foe-things.tsx puts them over the blocks.

import { INK as I } from "../skin.tsx";
import { headOf, standIn } from "./cast.ts";
import { tool } from "./tools.ts";
import { Model, Raster, cached } from "./voxels.ts";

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
  /** The Mason's step: a dressed block laid square on another, his chisel's marks in them, as wide as the block it lies on. */
  step: m => {
    const b = m.add.bind(m);
    b(I.stone, -14,0,-2, 32,8,13, "bed");
    b(I.slateLight, -14,8,-2, 32,2,13, "bed", 1);
    b(I.stone, -7,10,1, 25,8,10, "bed", 1);
    b(I.slateLight, -7,18,1, 25,2,10, "bed", 2);
    for (const [x, y] of [[-10,2],[-2,4],[6,2],[13,4]] as const) b(I.slate, x,y,-2.6, 1,4,1, "bed");
    for (const [x, y] of [[-3,12],[5,14],[12,12]] as const) b(I.slate, x,y,.4, 1,4,1, "bed");
  },
  /** That step broken in two by a card laid on it, each half over on its outer edge: it shows round the card. */
  "step-broken": m => {
    const b = m.add.bind(m);
    tipped(m, -17,0, 17, () => {
      b(I.stone, 0,0,-2, 15,8,13, "bed");
      b(I.slateLight, 0,8,-2, 13,2,13, "bed", 1);
      b(I.slate, 5,2,-2.6, 1,4,1, "bed");
      b(I.basalt, 14,1,-1, 2,6,11, "rock");
    });
    tipped(m, 22,0, -15, () => {
      b(I.stone, -14,0,-2, 14,8,13, "bed", 1);
      b(I.slateLight, -12,8,-2, 12,2,13, "bed", 2);
      b(I.slate, -6,3,-2.6, 1,4,1, "bed");
      b(I.basalt, -15,1,-1, 2,6,11, "rock");
      b(I.stone, -10,10,1, 10,6,9, "bed", 1);
    });
    b(I.stone, -2,0,-5, 6,4,5, "rock", 1);
    b(I.slateLight, 5,0,-6, 4,3,4, "rock");
    b(I.granite, -7,0,-6, 4,2,3, "rock", 2);
  },
  /**
   * The ground split where the Great Digger will come up, its edges heaved: it runs along the foot of the block, under what
   * stands there and clear of its numbers (2026-12-23: up the middle, over a wall, it was a black man with his arms out).
   */
  crack: m => {
    const b = m.add.bind(m);
    for (const way of [[[-18,5],[-14,2],[-9,6],[-6,2],[0,7],[3,4],[8,9],[11,8],[17,14]], [[-14,2],[-15,0]], [[-9,6],[-7,10]], [[8,9],[7,13],[9,16]], [[3,4],[6,2]]] as const)
      for (const [i, [x, y]] of way.slice(1).entries()) {
        const [u, v] = way[i]!, steps = Math.max(Math.abs(x-u), Math.abs(y-v));
        for (let k = 0; k <= steps; k++) b(I.coal, Math.round(u+(x-u)*k/steps),Math.round(v+(y-v)*k/steps),0, 1,way.length > 4 ? 2 : 1,.2);
      }
    b(I.granite, -5,0,-2, 4,2,2, "rock", 1);
    b(I.stone, 10,4,-2, 4,3,2, "rock", 2);
  },
  /** The slab The King's staff has cracked, with the light of what will come up through it: it shows round a card laid over it. */
  slab: m => {
    const b = m.add.bind(m), split = [[-2,0,5,5],[-6,4,6,5],[-2,8,6,5],[1,12,6,5],[-3,16,6,5],[-11,7,6,3],[-16,9,6,3],[6,14,6,3],[11,16,7,3],[4,3,6,3],[9,1,6,3]] as const;
    for (const [x, y, w, h] of split) b(I.coal, x-1,y-1,0, w+2,h+2,1);
    for (const [x, y, w, h] of split) b(I.amber, x,y,-1, w,h,1, "steel");
    for (const [x, y, w, h] of split) if (h > 3) b(I.flame, x+1,y+1,-2, w-3,h-1,1, "steel");
    b(I.granite, -12,0,-4, 7,3,4, "rock", 1);
    b(I.granite, 11,5,-4, 6,3,4, "rock", 2);
    b(I.stone, -1,21,-3, 5,3,3, "rock", 1);
  },
  /** The Crawler, its feet on the edge of what lies on its block. */
  crawler: at(-11, 0, m => standIn(m, "enemy/delve_crawler", "idle")),
  /** A Hall Miner on her course, with his pick, as he stands on the stage. */
  man: at(-7, 0, m => standIn(m, "enemy/delve_hallminer", "idle")),
  /** The hole a King's Miner digs under a wall of hers: its mouth at the wall's foot on her side, no higher than half the wall. */
  hole: m => {
    const b = m.add.bind(m);
    b(I.coal, -18,0,0, 37,13,1);
    b(I.coal, -15,13,0, 31,4,1);
    b(I.coal, -10,17,0, 20,2,1);
    for (const [x, y, w, h, tone] of [[-21,0,5,5,1],[-20,5,4,5,2],[-18,11,5,4,0],[-13,16,5,3,1],[7,17,6,3,2],[13,13,5,4,0],[17,7,4,5,1],[17,0,5,6,2]] as const) b(tone === 0 ? I.stone : I.granite, x,y,-3, w,h,4, "rock", tone);
  },
  /** A King's Miner's pick as it comes out of that hole, its point toward her. */
  "pick-under": m => {
    const b = m.add.bind(m);
    b(I.oak, -2,2,-3, 20,3,3, "grain");
    b(I.brass, -4,1,-4, 5,5,5, "steel");
    b(I.iron, -4,6,-4, 4,6,4, "steel");
    b(I.iron, -7,11,-4, 5,3,4, "steel");
    b(I.rime, -11,13,-4, 5,2,3, "steel");
    b(I.iron, -4,-3,-4, 4,4,4, "steel");
    b(I.iron, -7,-5,-4, 5,3,4, "steel");
    b(I.rime, -11,-6,-4, 5,2,3, "steel");
  },
  /** A King's Miner's pick, its point driven in and its haft up. */
  pick: m => {
    const b = m.add.bind(m);
    tipped(m, -4,9, 128, () => {
      const p = m.add.bind(m);
      p(I.oak, -1.5,-30,0, 3,31,3, "grain");
      p(I.copper, -2,-29,-.5, 4,7,4, "weave", 2);
      p(I.brass, -2.5,-3,-1, 5,6,5, "steel");
      p(I.iron, -8,-2,0, 16,4,3, "steel");
      p(I.iron, -13,-3,0, 6,4,3, "steel");
      p(I.rime, -17,-4,.5, 5,3,2, "steel");
      p(I.iron, 8,-3,0, 4,4,3, "steel");
    });
    // The stone it has broken up about its point.
    b(I.granite, -1,-3,-4, 5,4,4, "rock");
    b(I.basalt, 5,-2,-3, 6,3,5, "rock");
    b(I.granite, 10,-1,-2, 4,3,3, "rock", 1);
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

const picture = (r: Raster): string => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${r.w} ${r.h}" preserveAspectRatio="none" shape-rendering="crispEdges">${r.paths()}</svg>`;

const drawn = cached(24, (kind): Drawn => {
  const { raster, x, y } = standing(kind as FoeThing);
  return { svg: picture(raster), w: raster.w, h: raster.h, x, y };
});
/** The thing drawn, one unit of its picture to a cell: whoever draws it gives it its size. */
export const foeThing: (kind: FoeThing) => Drawn = drawn;

/**
 * The Shield-bearer's shield, `w` cells by `h`, stood behind the blocks it covers: its rim shows round them, its face
 * over a bare one.
 */
export const shield = cached(8, (size): Drawn => {
  const [w, h] = size.split("x").map(Number) as [number, number], r = new Raster(w+3, h+2);
  const b = (...box: Parameters<Raster["box"]>) => r.box(...box);
  b(0,0,1, w,h,2, I.slateDeep, "steel");
  b(3,h*.42,.6, w-6,h*.2,1, I.wine, "weave");
  for (const [x, y, wide, high] of [[0,h-4,w,4],[0,0,w,4],[0,0,4,h],[w-4,0,4,h]] as const) b(x,y,0, wide,high,3, I.iron, "steel");
  for (let x = 1; x < w-3; x += Math.max(8, (w-5)/Math.round(w/14))) for (const y of [1,h-3]) b(x,y,-1, 2,2,1, I.brass, "steel");
  return { svg: picture(r), w: r.w, h: r.h, x: 0, y: 0 };
});
