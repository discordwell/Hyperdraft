// The Badger's sett (2026-12-24): under the last of the act's fights the rock is earth, and his holes are in it. One is worn
// round and smooth, with his bedding thrown out before it; a root hangs over it with a few pale mushrooms, which are the light.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, texels, TILE, tile, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";

/** The hole he comes and goes by: how far across the stage its middle is, how far up the wall and how wide, as shares of the wall's height. */
const AT = .35, UP = .2, HALF = .3;
/** The others: across, up and half as wide. */
const HOLES = [[.05, .5, .1], [.555, .8, .1], [.93, .62, .12]] as const;
const EARTH = [I.hair, I.bark, I.hair, I.furDeep] as const;

const wall = (r: Raster) => r.h-FAR;
const hole = (r: Raster) => ({ x: r.w*AT, up: FAR+wall(r)*UP, half: wall(r)*HALF });

function behind(r: Raster) {
  const { x: mid, up: eye, half } = hole(r), others = HOLES.map(([a, b, c]) => [r.w*a, FAR+wall(r)*b, wall(r)*c] as const);
  for (let up = 0; up < r.h; up++) for (let x = 0; x < r.w; x++) {
    // How far out from his hole a cell is, in halves of it; it is a little wider than high, and never quite round.
    const a = (x-mid)/1.18, b = up-eye, turn = Math.floor((Math.atan2(b, a)+Math.PI)*3.2), out = Math.hypot(a, b)/half+(noise(turn, 3, 41)%5-2)*.012;
    if (out < .8) { r.fill(x, up, 1, 1, tone(I.coal, out < .62 ? -3 : -1)); continue; }
    const far = others.find(([u, v, w]) => Math.hypot((x-u)/1.25, up-v) < w);
    if (far !== undefined) { const deep = Math.hypot((x-far[0])/1.25, up-far[1]) < far[2]*.78; r.fill(x, up, 1, 1, tone(I.coal, deep ? -2 : 1)); continue; }
    // Packed smooth round his hole, then clod on clod.
    if (out < 1.16) { r.fill(x, up, 1, 1, tone(I.furDeep, (out < .9 ? -4 : b > 0 ? -3 : 0)+(noise(turn, Math.floor(out*9), 43)%2))); continue; }
    // Bed on bed, none of them level, with small stones in them.
    const wave = up+3*Math.sin(x/29)+2*Math.sin(x/11+1), bed = Math.floor(wave/8), seed = noise(bed, Math.floor((x+bed*7)/37), 47), texel = texels[tile("rock", seed)+((up%TILE+TILE)%TILE)*TILE+x%TILE]!;
    const [i, j] = [Math.floor(x/23), Math.floor(up/14)], s = noise(i, j, 59), stone = s%7 === 0 && Math.hypot((x-23*i-7-s%9)/(3+s%4), (up-14*j-5-s%4)/(2+s%2)) < 1;
    r.fill(x, up, 1, 1, stone ? tone(I.furPale, up-14*j > 5+s%4 ? -6 : -7) : tone(EARTH[noise(bed, 2, 61)%4]!, -5-Math.round(2.5*(up-FAR)/wall(r))-seed%2+(wave-8*bed < 1 ? -1 : 0)+texel));
  }
  r.layer();
}

/** The roots that come through his roof, thick to thin, and the one the mushrooms are on. */
function roots(r: Raster) {
  const { x: mid, half } = hole(r);
  for (const [off, long, thick] of [[-1.35, .5, 3], [-.62, .3, 2], [.15, .36, 2], [.95, .56, 4], [1.5, .3, 2], [2.7, .46, 3]] as const) {
    const u = mid+off*half, n = Math.ceil(wall(r)*long/3), { x, z } = groundAt(r, u, FAR+4, 1);
    for (let i = 0; i < n; i++) r.box(x+Math.round(2.4*Math.sin(i/2.3+off*3)), r.h-FAR-4+x/99-3*i, z+4, Math.max(1, Math.round(thick*(1-i/n*.7))), 4, 2, I.oak, "grain", -4-(i%3 === 0 ? 1 : 0), i);
  }
}

/** Earth he has thrown out, and dry grass he has pulled in for his bed: highest in the mouth of his hole, and out over the floor. */
function stands(r: Raster) {
  const { x: mid, half } = hole(r);
  for (let i = 0; i < 34; i++) {
    const seed = noise(i, 5, 53), row = i%4, u = mid+((Math.floor(i/4)+(row%2)/2)/4-1)*half*(1.15-row*.12), near = Math.max(0, 1-Math.abs(u-mid)/half/1.35), { x, z } = groundAt(r, u, FAR-1-row*4-seed%2, 1), grass = seed%3 === 0;
    r.box(x-3, 0, z, 6+seed%4, Math.max(1, Math.round((8-1.8*row)*near)), 5, grass ? I.ash : EARTH[seed%4]!, grass ? "weave" : "rock", grass ? -7-seed%2 : -3-seed%2, seed);
  }
}

const light = (r: Raster) => {
  const { x: mid, up: eye, half } = hole(r), at = [mid+half*1.08, eye+half*.95] as const;
  for (const [a, b, w] of [[-5, 4, 5], [0, -1, 6], [-4, -7, 4], [2, 9, 4]] as const) {
    const { x, z } = groundAt(r, at[0]+a, FAR, 1), y = Math.round(at[1]+b-FAR);
    r.box(x, y, z-4, w, 2, 4, I.roseLight, "hide", 2, w);
    r.box(x+1, y-1, z-3, w-2, 1, 2, I.roseLight, "hide", -3, w);
  }
  shine(r, I.jade, (x, up) => .5*glow(at, half*2.3, 1.15)(x, up));
  const reach = Math.round(half*1.2);
  r.stirs({ what: "dims", most: 2, about: at, reach, flat: 1.15 }, at[0]-reach, Math.max(FAR, at[1]-reach), 2*reach, Math.min(r.h, at[1]+reach)-Math.max(FAR, at[1]-reach));
};

export const sett: PlaceArt = { behind: (r) => (behind(r), roots(r)), stands, light };
