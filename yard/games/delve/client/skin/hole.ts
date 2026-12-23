// The hole behind Wren (2026-12-23, as asked: "a low hole in the rock with two boards nailed over it. As her turn two starts
// one board falls, as turn three starts the other, and something looks out"; since blows come from turn two, one board is
// down before the fight and the other falls as turn two starts): where blows come from past her walls
// (mechanics/course/behind.ts). It stands at the stage's left edge behind her, on the same grid as the room (land.ts).

import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { Place } from "../shape.tsx";
import { GROUND, INK as I } from "../skin.tsx";
import { figureAspect } from "./cast.ts";
import { unitOf } from "./rooms.ts";
import { Raster, cached, type V3 } from "./voxels.ts";

/** The picture in cells of the stage. */
export const HOLE = { w: 42, h: 48 } as const;
/** How long a board takes to fall (ms), and how long after it what is in there looks out. */
export const BOARD_FALLS = 620, LOOKS_OUT = 420;

/** `boards` still up; `falls`, how far (0 to 1) the last to go is on its way down; `out`, how far (0 to 1) what is in there has come to the light. */
export type HoleLook = { readonly place: Place; readonly boards: number; readonly falls: number; readonly out: number };

const clamp = (n: number): number => Math.max(0, Math.min(1, n));
/** A board's middle and its axes: nailed up; hanging by one nail; down on the floor before the hole. */
const LONG: V3 = [10.5, 2, .6];
function board(r: Raster, n: 0 | 1, u: number) {
  // Nailed a little askew, the lower one the other way.
  const lean = n === 0 ? .1 : -.12, y0 = n === 0 ? 8 : 17;
  const swing = clamp(u/.42), drop = clamp((u-.42)/.58), g = drop*drop;
  // It swings down about the nail at its right end, comes off that and falls on its face.
  const angle = lean+(1-g)*1.05*Math.sin(swing*Math.PI/2)+g*(n === 0 ? .16 : -.1), flat = g*Math.PI/2;
  const c = Math.cos(angle), s = Math.sin(angle), pin: V3 = [21, y0, -4.6];
  const up: V3 = [pin[0]-LONG[0]*c, pin[1]-LONG[0]*s, pin[2]], down: V3 = [n === 0 ? 14 : 11, .8, n === 0 ? -9 : -14];
  const at = up.map((v, k) => v+(down[k]!-v)*g) as unknown as V3;
  const along: V3 = [c, s, 0], high: V3 = [-s*Math.cos(flat), c*Math.cos(flat), Math.sin(flat)], deep: V3 = [s*Math.sin(flat), -c*Math.sin(flat), Math.cos(flat)];
  r.turned(at, [along, high, deep], LONG, n === 0 ? I.wood : I.oak, "grain", 2, n);
  for (const e of [-1, 1]) r.turned([at[0]+along[0]*e*8.6-deep[0]*.8, at[1]+along[1]*e*8.6-deep[1]*.8, at[2]-deep[2]*.8], [along, high, deep], [.7, .7, .5], I.iron, "steel", 3, n);
}

const drawn = cached(48, key => {
  const [name, boards, falls, out] = key.split(":"), place = name as Place, up = Number(boards), g = GROUND[place], rock = g.strata[0]![0];
  const r = new Raster(HOLE.w, HOLE.h, { x: 10, y: 13, cell: 12 });
  // The rock, and the hole's dark in it.
  r.box(-9, 0, 2, 33, 26, 9, rock, "rock", 1, 3);
  r.box(-6, 25, 3, 24, 5, 7, rock, "rock", 2, 5);
  r.box(1, 1, 1, 19, 20, 1, I.coal, "rock", -8, 1);
  const eyes = Number(out);
  if (eyes > 0) {
    // Two eyes come up out of the dark, half shut and then wide, on her; then claws over the sill.
    const y = 6+Math.round(3*eyes), high = eyes > .5 ? 4 : 2;
    for (const x of [4, 12]) {
      r.box(x, y, 0, 5, high, .5, I.lamp, "bed", 4, x);
      if (high === 4) r.box(x+3, y, -.4, 2, 3, .4, I.coal, "bed", -8);
      else r.box(x+3, y, -.4, 2, 1, .4, I.coal, "bed", -8);
    }
    if (eyes === 1) for (const x of [4, 7, 10]) r.box(x, 0, -5, 2, 4, 5, I.furPale, "steel", 1, x);
  }
  // The rock round it, rough.
  for (const [x, y, w, h, d] of [[-7, 0, 9, 9, 4], [-6, 9, 8, 8, 3], [-5, 16, 9, 7, 4], [3, 19, 8, 6, 4], [10, 20, 8, 5, 3], [17, 13, 6, 10, 3], [19, 5, 5, 9, 4], [18, 0, 7, 5, 4], [2, 0, 6, 2, 4], [8, 0, 10, 1, 4]] as const) r.box(x, y, 1-d, w, h, d+1, rock, "rock", 4, x+y+9);
  for (const n of [0, 1] as const) {
    // The lower board goes first.
    const gone = 2-up > n;
    board(r, n, !gone ? 0 : 1-up === n ? Number(falls) : 1);
  }
  return r;
});

/** The hole as it looks now. Steps of a twelfth, so its pictures are few. */
export const hole = (l: HoleLook): Raster => drawn(`${l.place}:${l.boards}:${(Math.round(l.falls*12)/12).toFixed(3)}:${(Math.round(l.out*4)/4).toFixed(2)}`);

/** The arm that comes out of it to strike her in the back, in cells: it stands on the hole's own foot, and is as wide and as tall as the way to her. */
export const ARM = { w: 56, h: 56 } as const;
/** How long before its blow lands it starts out of the hole, and how long after it is back in (ms). */
export const ARM_OUT = 200, ARM_BACK = 260;

type P = readonly [x: number, y: number];
const between = (a: P, b: P, u: number): P => [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u];
/** From one point to another, `thick` through. */
function limb(r: Raster, a: P, b: P, z: number, thick: number, ink: string, shade: number, seed: number) {
  const dx = b[0]-a[0], dy = b[1]-a[1], l = Math.max(.01, Math.hypot(dx, dy)), c = dx/l, s = dy/l;
  r.turned([(a[0]+b[0])/2, (a[1]+b[1])/2, z], [[c, s, 0], [-s, c, 0], [0, 0, 1]], [l/2+thick*.3, thick/2, thick/2], ink, "bed", shade, seed);
}
const arms = cached(16, key => {
  const u = Number(key), r = new Raster(ARM.w, ARM.h, { x: 10, y: 13, cell: 12 });
  // It goes up over the sill, and comes down on her back.
  const up = clamp(u*2), down = clamp(u*2-1);
  const from: P = [8, 9], elbow = between(between([10, 9], [2, 20], up), [7, 26], down), hand = between(between([12, 8], [9, 31], up), [18, 24], down);
  limb(r, from, elbow, -3, 6, I.fur, -3, 1);
  limb(r, elbow, hand, -5, 5.5, I.fur, -1, 2);
  const l = Math.max(.01, Math.hypot(hand[0]-elbow[0], hand[1]-elbow[1])), way: P = [(hand[0]-elbow[0])/l, (hand[1]-elbow[1])/l];
  limb(r, hand, [hand[0]+way[0]*3, hand[1]+way[1]*3], -5.5, 8, I.fur, 1, 3);
  for (const [k, z] of [[-1, -9], [0, -9.5], [1, -9]] as const) {
    const root: P = [hand[0]+way[0]*5-way[1]*k*3, hand[1]+way[1]*5+way[0]*k*3];
    limb(r, root, [root[0]+way[0]*5+way[1]*1.5, root[1]+way[1]*5-way[0]*1.5], z, 2, I.furPale, 3, 5+k);
  }
  return r;
});
/** The arm `u` (0 to 1) of its way to her, or null while it is in the hole. */
export const arm = (u: number): Raster | null => (u <= 0 ? null : arms((Math.round(clamp(u)*8)/8).toFixed(3)));

/** Where it stands on the stage `stage`, in its own pixels: behind Wren, whose feet are at `x`, `y` and who is `height` tall. */
export function holeAt(stage: { readonly w: number; readonly h: number }, hero: { readonly x: number; readonly y: number; readonly height: number }): Rect {
  const unit = unitOf(stage), w = HOLE.w*unit, h = HOLE.h*unit;
  const near = hero.x-hero.height*figureAspect("hero")*.5+10*unit;
  return { x: Math.round(Math.max(-9*unit, near-w)/unit)*unit, y: Math.round((hero.y-hero.height*.1-h+13*unit)/unit)*unit, w, h };
}
