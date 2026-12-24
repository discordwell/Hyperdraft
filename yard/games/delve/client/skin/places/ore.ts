// Lake-iron: the cut follows the ore, and the ore lies aslant. What is iron in the houses goes back to it: hinges and nails.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, texels, TILE, tile, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** How the beds lie: how steep, and how thick one is. Of three that lie on each other one is ore. */
const STEEP = 35*Math.PI/180, BED = 14, LONG = 34;
const BEDS = [[I.copper, "steel", -1], [tone(I.furDeep, -2), "rock", -2], [tone(I.bark, -3), "rock", -2]] as const;

function behind(r: Raster) {
  const s = Math.sin(STEEP), c = Math.cos(STEEP);
  for (let up = 0; up < r.h; up++) for (let x = 0; x < r.w; x++) {
    const a = x-r.w*.33, b = up-30, across = b*c-a*s, n = Math.floor(across/BED), v = across-n*BED, along = a*c+b*s+(n&1)*13+999, i = Math.floor(along/LONG), u = along-i*LONG;
    const [ink, grain, light] = BEDS[((n%3)+3)%3]!, seed = noise(i, n, 84);
    // Each bed is worked back from the one under it, so its upper edge is a ledge that catches the light.
    const edge = v > BED-4 ? 3 : v < 1 || u < 1 ? -2 : 0;
    r.fill(x, up, 1, 1, tone(ink, light+edge-seed%2-Math.round(5.5*ease(x/r.w, .38, .54))+texels[tile(grain, seed)+(Math.floor(v)%TILE)*TILE+Math.floor(u)%TILE]!));
  }
  const lit = glow([r.w*.16, 36], r.w*.3, 1.35);
  shine(r, I.rootsMetal, (x, up) => .75*lit(x, up));
}

const turn = (degrees: number) => { const q = degrees*Math.PI/180; return [[Math.cos(q), Math.sin(q), 0], [-Math.sin(q), Math.cos(q), 0], [0, 0, 1]] as const; };
type Lies = readonly [across: number, up: number, degrees: number, back: number];
/** What lies on the heap, each by its middle: a strap hinge has its knuckle at one end, a nail its head. */
const HINGES: readonly Lies[] = [[-22, 5, 12, -5], [17, 6, -20, -6], [-6, 13, -32, -6], [-13, 20, 38, -3], [10, 21, -14, -4], [0, 30, 16, -2]];
const NAILS: readonly Lies[] = [[-31, 3, -24, -8], [2, 5, 28, -9], [28, 4, 18, -8], [-20, 13, -50, -6], [8, 13, 52, -8], [18, 14, -44, -5], [-3, 23, 70, -5], [6, 35, -58, -2]];

function stands(r: Raster) {
  // The heap: strap hinges and nails, each a hand longer than it was made, and under them what nobody can tell apart.
  const { x, z } = groundAt(r, r.w*.345, 37, 1);
  for (let row = 0; row < 7; row++) for (let i = -6+row; i <= 6-row; i++) {
    const seed = noise(i, row, 85);
    r.turned([x+i*5+seed%3, 2+row*4.4, z+2], [...turn((seed>>>4)%180)], [5.5, 2.6, 4], pick([I.granite, I.basalt, I.bark], seed), "hide", (i < 0 ? -3 : -5)-seed%2, seed);
  }
  for (const [n, [a, y, q, c]] of HINGES.entries()) {
    const way = turn(q), lit = (a < 0 ? -1 : -5)-(n%2)*2;
    r.turned([x+a, y, z+c], way, [11, 2, 1], I.iron, "hide", lit, n);
    r.turned([x+a-way[0][0]*12, y-way[0][1]*12, z+c], way, [2, 4.5, 2], I.iron, "hide", lit+2, n);
    for (const at of [-4, 2, 8]) r.turned([x+a+way[0][0]*at, y+way[0][1]*at, z+c-1.2], way, [.8, .8, .4], I.coal, "rock", 0);
  }
  for (const [n, [a, y, q, c]] of NAILS.entries()) {
    const way = turn(q), lit = a < 0 ? -4 : -7;
    r.turned([x+a, y, z+c], way, [7, 1, 1], I.stone, "hide", lit, n);
    r.turned([x+a+way[0][0]*7, y+way[0][1]*7, z+c], way, [1, 2.6, 2.6], I.stone, "hide", lit+2, n);
  }
}

export const ore: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%5 ? tone(I.furDeep, 1) : I.copper),
  light: (r) => {
    const lit = glow([r.w*.17, 38], r.w*.17, 1.6);
    shine(r, I.rootsMetal, (x, up) => (up < 40 ? .4*lit(x, up) : 0));
    // The forge that it comes from, out of sight.
    r.stirs({ what: "dims", most: 2, about: [r.w*.16, 40], reach: r.w*.26, flat: 1.35 }, r.w*.16, FAR, r.w*.24, r.h*.85-FAR);
  },
};
