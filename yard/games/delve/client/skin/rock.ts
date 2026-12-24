// The rock behind the last foe of a fight won, in the fight's own cells and stood front on as the course's blocks are
// (../slabs.tsx; 2026-12-23, asked for: "She turns to the rock behind him and strikes it once; three slabs stand in the
// wall where she struck"): blocks up to the bar, the bed each slab stands in once it is open, the black way out at its
// right, and the hole in the floor where she may dig on.

import { bedrockOf, type Ground } from "../plan.ts";
import { GROUND, INK as I, tone } from "../skin.tsx";
import type { Stamp } from "./batch.ts";
import { blowsOf, figureAspect, modelOf, plain, tallOf } from "./cast.ts";
import { BLOW, STILL, fallsBy } from "./foes.ts";
import { poseAt } from "./motions.ts";
import { shadow, surface } from "./paint.ts";
import { bySelf, fellHimself, partsOf, remainsOf, type Edge, type Left } from "./remains.ts";
import { APART, BY_HER, lastOfIt } from "./tor.ts";
import { Raster, cached, noise } from "./voxels.ts";

/** A place in the room, in its cells from its left and its top. */
export type Cells = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The rock as it is painted: from which cell on, how far down its foot is, and what is in it. `lamp`: where hers burns. */
export type Rock = { readonly w: number; readonly h: number; readonly from: number; readonly foot: number; readonly ground: Ground; readonly beds: readonly Cells[]; readonly way: Cells; readonly pit: Cells | null; readonly lamp: { readonly x: number; readonly y: number }; /** From this cell down the ground is cut through. */ readonly deep: number };

const B = 12;

/** The rock; `open` once she has struck it. */
export const rock = (r: Rock, open: boolean): Raster => rocks(JSON.stringify([r, open]));
const rocks = cached(6, key => {
  const [{ w, h, from, foot, ground, beds, way, pit, lamp, deep }, open] = JSON.parse(key) as [Rock, boolean];
  const r = new Raster(w, h), g = GROUND[bedrockOf(ground)], base = h-foot, stone = g.strata[0]![0], pale = g.course;
  r.lamp(lamp.x, h-lamp.y, -16, 96, 5);
  r.lamp(way.x+way.w/2, base+way.h+4, -10, 30, 3);
  for (let i = 0; from+i*B < w; i++) for (let j = 0; j*B < foot+B; j++) {
    const seed = noise(i, j, 5);
    // It is broken off towards her, so the sky stands over her as it did.
    if (i === 0 && j > 3 || i === 1 && j > 5) continue;
    r.box(from+i*B, base+j*B, -(seed%3), B, B, B, seed%7 === 0 ? g.strata[1]![0] : stone, "rock", -(seed%2)-1, seed);
  }
  // What lies at its foot.
  for (let i = 0; from+i*17 < w; i++) {
    const seed = noise(i, 9), n = 3+seed%3, x = from+i*17+seed%9;
    if (x > way.x-n && x < way.x+way.w) continue;
    r.box(x, base-2-seed%3, -6, n, n, n, seed%2 ? stone : pale, "rock", -2, seed);
  }
  r.contact();
  const fill = (x: number, y: number, a: number, b: number, ink: string) => r.fill(Math.round(x), h-Math.round(y)-Math.round(b), Math.round(a), Math.round(b), ink);
  if (open) for (const b of beds) {
    fill(b.x-3, b.y-1, b.w+6, b.h+3, tone(stone, -5));
    fill(b.x-1, b.y-3, b.w+3, b.h+6, tone(stone, -5));
    fill(b.x-1, b.y-1, b.w+2, b.h+2, I.coal);
    // Where the rock broke off round it.
    for (let i = 0; i < 9; i++) {
      const s = noise(b.x+i, b.y, 3), side = i%2, y = b.y+(i*b.h)/9;
      fill(side ? b.x+b.w+1 : b.x-4, y, 3, 2+s%3, tone(stone, s%3 ? 3 : 5));
    }
  }
  under(r, deep, g.under, pale);
  root(fill, Math.round(w*.87), deep-47);
  arch(fill, way, pale);
  if (pit !== null) hollow(fill, pit, g.lip, stone, pale);
  return r;
});

/** The ground below her, course under course and darker as it goes down (2026-12-23, asked for: "so the page ends in the rock and not in a colour"). It is the rock the hand lay before in the fight (frame/draw.ts `under`), so the ground keeps its colour as the page turns. */
function under(r: Raster, from: number, ink: string, pale: string) {
  const put = (x: number, y: number, w: number, h: number, of: string) => r.fill(x, r.h-y-h, w, h, of);
  for (let j = 0; from+j*B < r.h; j++) for (let i = -1; i*B < r.w; i++) {
    const seed = noise(i, j, 13), x = i*B+(j%2)*6, y = from+j*B, dark = -2-j-seed%2;
    put(x, y, B, B, tone(ink, dark));
    put(x, y, B, 1, tone(ink, dark+2));
    put(x, y, 1, B, tone(ink, dark+1));
    put(x, y+B-1, B, 1, tone(ink, dark-2));
    put(x+B-1, y, 1, B, tone(ink, dark-2));
    for (let n = 0; n < 5; n++) {
      const s = noise(i*7+n, j, 17);
      put(x+1+s%9, y+2+(s>>>4)%8, 1+s%3, 1, tone(ink, dark+(s%2 ? 1 : -1)));
    }
    if (seed%11 === 0) put(x+3+seed%5, y+4, 3, 2, tone(pale, -4));
  }
}

type Fill = (x: number, y: number, w: number, h: number, ink: string) => void;

/** One old root comes out of the ground and hangs over its cut edge, so the row of equal steps is broken once (2026-12-23, asked for). */
function root(fill: Fill, x: number, y: number) {
  const arms = [[[-19, 2], [-11, -1], [-3, 0], [2, 5], [3, 13], [0, 20], [2, 27], [1, 31]], [[2, 9], [8, 13], [10, 19], [9, 23]], [[-10, 0], [-13, 5], [-13, 9]]] as const;
  for (const pass of [0, 1, 2]) arms.forEach((arm, n) => arm.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = arm[i]!, steps = Math.max(Math.abs(bx-ax), Math.abs(by-ay));
    for (let k = 0; k <= steps; k++) {
      const u = (i+k/steps)/(arm.length-1), out = n === 0 && i === 0 ? k+1 : 9, thick = Math.max(1, Math.min(out, Math.round((n === 0 ? 5 : 3)*(1-.7*u)))), at = x+Math.round(ax+(bx-ax)*k/steps), down = y+Math.round(ay+(by-ay)*k/steps);
      if (pass === 0) fill(at+1, down+1, thick+1, thick, tone(I.bark, -7));
      else if (pass === 1) fill(at, down, thick, thick, tone(I.oak, (k>>1)%3 === 0 ? -2 : -1));
      else fill(at, down, 1, 1, tone(I.oak, 3));
    }
  }));
}

function arch(fill: Fill, { x, y, w, h }: Cells, pale: string) {
  const mid = x+w/2, round = (half: number, high: number, ink: string) => {
    for (let v = 0; v < high; v++) {
      const u = Math.max(0, (v-high*.55)/(high*.45)), wide = Math.round(half*Math.sqrt(1-u*u*.86)/2)*2;
      fill(mid-wide, y+h-1-v, wide*2, 1, ink);
    }
  };
  round(w/2+3, h+4, tone(pale, -4));
  round(w/2, h, I.coal);
  for (const [a, b] of [[-1, .12], [-1, .42], [-.62, .93], [-.1, 1.02], [.5, .96], [.93, .3], [.93, .62]] as const) fill(mid+a*w/2-2, y+h*(1-b)-3, 5, 4, tone(pale, -1));
}

/** The hole in the floor: its far side catches the light, and it is dark below. */
function hollow(fill: Fill, { x, y, w, h }: Cells, lip: string, stone: string, pale: string) {
  for (let v = 0; v < h; v++) {
    const near = Math.min(v, h-1-v), cut = near < 1 ? 6 : near < 3 ? 3 : near < 5 ? 1 : 0;
    fill(x+cut-1, y+v, w-2*cut+2, 1, tone(stone, -4));
    fill(x+cut, y+v, w-2*cut, 1, v < 5 ? tone(v < 1 ? pale : lip, v < 1 ? -2 : -1-v) : I.coal);
  }
  for (let i = 0; i < 10; i++) {
    const s = noise(i, x, 7), n = 3+s%3, left = i%2 === 0;
    fill(left ? x-n-s%4 : x+w+s%4, y+(i*(h-4))/9, n, n, tone(pale, -2-s%3));
    fill(left ? x-n-s%4 : x+w+s%4, y+(i*(h-4))/9+n-1, n, 1, tone(pale, -6));
  }
}

/** One that lies is so many cells down in the grass. */
export const SUNK = 2;
/** One that fell, as it lies: its feet's place at `x`, `y`, as tall as it stood; and where the ground is cut off before it, where there is room under that. */
export type Lies = { readonly art: string; readonly x: number; readonly y: number; readonly tall: number; readonly edge?: Edge };
const bodies = cached(8, (key): Left => {
  const [art, tall, edge] = JSON.parse(key) as [string, number, Edge?], k = Math.max(1, Math.round(tall))/tallOf(art), own = remainsOf(art, k, edge);
  if (own !== null) return own;
  return bySelf(art, k, modelOf(art, "felled", poseAt(BLOW[fallsBy(blowsOf(plain(art))[0])], 1, 0, STILL)).stand(false, k));
});
/** How wide about its middle and how high up from its feet one lies, in cells, and how far to either side of that: its picture's own, with no empty rim. */
export function liesAcross(art: string, tall: number): { readonly w: number; readonly h: number; readonly left: number; readonly right: number } {
  const { raster: { w, h, pixels }, x, foot } = bodies(JSON.stringify([art, tall]));
  let top = h, left = 0, right = 0;
  pixels.forEach((ink, i) => {
    if (!ink) return;
    top = Math.min(top, Math.floor(i/w));
    left = Math.max(left, x-i%w-.5);
    right = Math.max(right, i%w+.5-x);
  });
  return { w: Math.ceil(2*Math.max(left, right)), h: h-top-foot-SUNK, left: Math.ceil(left), right: Math.ceil(right) };
}
/** Where the place its feet had as it stood is on the ground it lies on, in cells: that is where its fall has to bring it. */
export function feetOf({ art, x, y, tall, edge }: Lies): { readonly x: number; readonly y: number } {
  const left = bodies(JSON.stringify([art, tall, edge]));
  return { x: x-left.x+left.feet.x, y: y+SUNK+left.foot-left.feet.up };
}
/** How far under its foot the picture of what lies there goes, in cells: what hangs over the edge with it. */
export const hangsOf = ({ art, tall, edge }: Pick<Lies, "art" | "tall" | "edge">): number => SUNK+bodies(JSON.stringify([art, tall, edge])).foot;
/** How far right of that place the middle of what lies there is, in cells. */
export function asideOf(art: string, tall: number): number {
  const left = bodies(JSON.stringify([art, tall]));
  return left.x-left.feet.x;
}
/** `her`: where Wren stood as it fell, and the floor there. */
export function drawLies(stamp: Stamp, { art, x, y, tall, edge }: Lies, her: { readonly x: number; readonly y: number }) {
  const left = bodies(JSON.stringify([art, tall, edge])), body = surface(left.raster, fellHimself(art) ? 0 : -1);
  if (plain(art) === APART) {
    const small = surface(lastOfIt(String(Math.max(1, Math.round(tall))/tallOf(art))));
    stamp(small, Math.round(her.x+tall*BY_HER-small.width/2), Math.round(her.y+tall*.05-small.height), small.width, small.height);
  } else for (const p of partsOf(art, left.raster) ?? [{ x: left.x, up: 0, w: tall*figureAspect(art) }]) {
    const floor = shadow(String(Math.round(p.w*.8)));
    stamp(floor, Math.round(x-left.x+p.x-floor.width/2), Math.round(y-p.up-floor.height*.7), floor.width, floor.height, .54);
  }
  stamp(body, Math.round(x-left.x), Math.round(y-body.height+left.foot+SUNK), body.width, body.height);
}
