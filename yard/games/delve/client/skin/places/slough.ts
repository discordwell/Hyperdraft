// The Adder's cave (2026-12-24): the great root of what grows on the meadow lies across its rock, and the Adder has drawn
// itself over it to get out of its old skin. The skin still hangs there, as long as the stage and empty; glow-worms have moved
// into the first bend of it, and are the light.

import { INK as I, tinted, tone } from "../../skin.tsx";
import { FAR } from "../land.ts";
import { noise, texels, TILE, tile, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";

/** How high the skin and its root hang over: all of the wall, but no more than a fifth of the stage's width, for on its own page the wall is as high as the page. */
const wall = (r: Raster) => Math.min(r.h-FAR, Math.round(r.w*.2));
/** And where that begins. */
const foot = (r: Raster) => r.h-wall(r);
type Bend = { readonly x: number; readonly up: number; readonly half: number; readonly s: number; readonly dx: number; readonly dy: number };
/** A long round thing through `points`, each a share of the stage across, a share of that height up, and half as thick as it is there, in shares of the same. */
function along(r: Raster, points: readonly (readonly [at: number, up: number, half: number])[]): readonly Bend[] {
  const out: Bend[] = [], p = (i: number) => points[Math.max(0, Math.min(points.length-1, i))]!, eased = (k: 0 | 1 | 2, i: number, t: number) => {
    const [a, b, c, d] = [p(i-1)[k], p(i)[k], p(i+1)[k], p(i+2)[k]];
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  };
  let s = 0;
  for (let i = 0; i < points.length-1; i++) for (let t = 0; t < 1; t += .02) {
    const x = r.w*eased(0, i, t), up = foot(r)+wall(r)*eased(1, i, t), was = out.at(-1), dx = was ? x-was.x : 0, dy = was ? up-was.up : 0, long = Math.hypot(dx, dy);
    if (was && long < .5) continue;
    out.push({ x, up, half: Math.max(1, wall(r)*eased(2, i, t)), s: s += long, dx: dx/(long || 1), dy: dy/(long || 1) });
  }
  return out;
}
/** Paints it: `ink` says each cell's by how far across it that is (-1 to 1, 1 the upper side) and how far along. */
function draw(r: Raster, bends: readonly Bend[], ink: (off: number, s: number, x: number, up: number) => string) {
  // The bend nearest to each cell, in its own halves.
  const near = new Map<number, { readonly d: number; readonly b: Bend }>();
  for (const b of bends) for (let up = Math.max(FAR-6, Math.floor(b.up-b.half)); up <= Math.min(r.h-1, b.up+b.half); up++) for (let x = Math.max(0, Math.floor(b.x-b.half)); x <= Math.min(r.w-1, b.x+b.half); x++) {
    const d = Math.hypot(b.x-x, b.up-up)/b.half, at = up*r.w+x;
    if (d <= 1 && d < (near.get(at)?.d ?? 2)) near.set(at, { d, b });
  }
  for (const [at, { b }] of near) {
    const x = at%r.w, up = Math.floor(at/r.w), side = (up-b.up)*Math.abs(b.dx)-(x-b.x)*b.dy*Math.sign(b.dx || 1), c = ink(Math.max(-1, Math.min(1, side/b.half)), b.s, x, up);
    if (c !== "") r.fill(x, up, 1, 1, c);
  }
}
const texel = (grain: "grain" | "rock" | "hide", seed: number, u: number, v: number) => texels[tile(grain, seed)+((Math.floor(v)%TILE+TILE)%TILE)*TILE+(Math.floor(u)%TILE+TILE)%TILE]!;

const ROOT = [[.2, 1.14, .1], [.3, .84, .11], [.43, .64, .12], [.6, .67, .13], [.8, .56, .16], [1.04, .62, .2]] as const;
const TWIGS = [[[.35, .74, .05], [.345, .46, .035], [.355, .26, .02], [.345, .1, .01]], [[.77, .56, .05], [.75, .36, .035], [.765, .18, .012]], [[.92, .56, .06], [.94, .3, .04], [.92, .06, .015]]] as const;
/** The skin: from the mouth it came out by, over the root and down, over it once more, and out to the tip of its tail. */
const SKIN = [[.296, .16, .1], [.302, .4, .1], [.326, .74, .1], [.372, .89, .1], [.42, .74, .1], [.448, .38, .1], [.492, .17, .095], [.538, .36, .09], [.566, .72, .08], [.608, .86, .07], [.65, .72, .06], [.69, .4, .045], [.75, .26, .03], [.8, .32, .012]] as const;
/** Where the glow-worms sit in it: how far along, in shares of its length, and how far to a side, in halves of it. */
const WORMS = [[.09, .2], [.15, -.3], [.185, .4], [.225, 0], [.262, -.45], [.29, .35], [.335, -.1], [.4, .3]] as const;
/** How far it stands off what is behind it, in cells. */
const OFF = 3;

const root = (off: number, s: number, x: number, up: number) => tone(I.oak, Math.round(-5+4*off-1.6*off*off)+texel("grain", Math.floor(s/19), s, off*9)-(noise(Math.floor(off*5+9), Math.floor(s/17), 3)%5 === 0 ? 2 : 0)-(up < FAR ? 2 : 0));
/** Thin as paper: its sides, the rings of its belly and the marks that ran down its back are what is seen of it, and what is behind it shows through. */
function skin(r: Raster, off: number, s: number, x: number, up: number): string {
  if (s < 5 && (noise(Math.floor(off*4+8), 1, 5)%5) > s-1) return "";
  const ring = Math.floor(s)%5 === 0, zig = Math.abs(off-.12-.5*(Math.abs((s/13)%2-1)*2-1)) < .26, side = Math.abs(off) > .78, was = r.pixels[(r.h-1-up)*r.w+x]!;
  return tinted(was, zig ? I.greyHair : I.furPale, side ? .62 : zig ? .3 : ring ? .36 : .5);
}

export const slough: PlaceArt = {
  behind(r) {
    r.layer();
    for (const t of TWIGS) draw(r, along(r, t), root);
    draw(r, along(r, ROOT), root);
    const bends = along(r, SKIN);
    draw(r, bends.map((b) => ({ ...b, x: b.x+OFF, up: b.up-OFF })), (_o, _s, x, up) => tinted(r.pixels[(r.h-1-up)*r.w+x]!, I.coal, .45));
    draw(r, bends, (off, s, x, up) => skin(r, off, s, x, up));
  },
  light(r) {
    const bends = along(r, SKIN), long = bends.at(-1)!.s, worms = WORMS.map(([far, off]) => { const b = bends.find((x) => x.s >= far*long)!; return [Math.round(b.x-b.dy*off*b.half), Math.round(b.up+b.dx*off*b.half)] as const; });
    const at = worms[3]!, reach = Math.round(wall(r)*.95);
    shine(r, I.moss, (x, up) => Math.min(.62, .34*glow(at, reach, 1.1)(x, up)+Math.max(...worms.map((w) => .4*glow(w, 9)(x, up)))));
    for (const [x, up] of worms) { r.fill(x-1, up, 3, 1, I.moss); r.fill(x, up, 2, 1, I.lamp); }
    r.stirs({ what: "dims", most: 2, about: at, reach, flat: 1.1 }, at[0]-reach, Math.max(FAR, at[1]-reach), 2*reach, Math.min(r.h, at[1]+reach)-Math.max(FAR, at[1]-reach));
  },
};
