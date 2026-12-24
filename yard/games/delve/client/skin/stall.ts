// The trader's stop (content/map.ts `door`; 2026-12-23): a handcart of wares under a cloth roof, and an old stone crusher
// beside it. Nobody stands at either. The cart is painted front on, so the page's wares stand on its shelves
// (stall.tsx, phone/views.tsx); the ground under it is the act's own.

import { INK as I, tone } from "../skin.tsx";
import { HUNG, MINDER } from "./stall-things.ts";
import { Raster, noise, type Grain, type Lives } from "./voxels.ts";

/** The cart in a picture, in its cells from the left and up from the foot. */
export type CartAt = {
  /** Its shelves' left and right end. */
  readonly from: number;
  readonly to: number;
  /** The top of each shelf's board, the highest first. */
  readonly shelves: readonly number[];
  /** How high a shelf's board is: a price tag stands on its front. */
  readonly board: number;
  /** The top of the cloth, and the foot of its hem. */
  readonly roof: number;
  readonly hem: number;
  /** Where its wheels stand. */
  readonly ground: number;
  /** The ground before it where whoever minds the stall can lie, from the left to the right: all of it where nothing else stands there. */
  readonly free?: readonly [number, number];
};

/** How wide a stripe of its cloth is. */
const STRIPE = 9;

type Put = (ink: string, x: number, y: number, z: number, w: number, h: number, d: number, grain?: Grain, light?: number) => void;
const putter = (r: Raster): Put => (ink, x, y, z, w, h, d, grain = "grain", light = 0) => r.box(x, y, z, w, h, d, ink, grain, light, noise(x, y, z) & 15);

/** A wheel standing with its face to the viewer about (x, y): a rim, eight spokes and an iron hub. */
function wheel(put: Put, x: number, y: number, z: number, radius: number) {
  for (let j = -radius; j < radius; j++) for (let i = -radius; i < radius; i++) {
    const d = Math.hypot(i + .5, j + .5);
    if (d > radius) continue;
    if (d > radius - 1.2) put(I.iron, x+i, y+j, z, 1, 1, 3, "steel", -4);
    else if (d > radius - 3) put(I.wood, x+i, y+j, z, 1, 1, 3, "grain", -1);
    else if (Math.abs(i+.5) < 1 || Math.abs(j+.5) < 1 || Math.abs(Math.abs(i+.5) - Math.abs(j+.5)) < .8) put(I.wood, x+i, y+j, z+1, 1, 1, 1, "grain", -2);
  }
  put(I.brass, x-2, y-2, z-2, 4, 4, 4, "steel", -1);
}

/** The least a wheel reaches from its hub: where there is less room under the cart it stands on two legs, and nothing else gets small. */
const WHEEL = 9;
/** How wide the box money is put in is, and how high from the ground to the top of its coin on its shortest post. */
export const HONESTY = { w: 23, h: 21 } as const;

/** The box money is put in, on a post of its own: a slot in its lid with a coin going in, and a lock. Its foot is at (x, y). */
function honesty(put: Put, x: number, y: number, z: number, tall: number) {
  put(I.oak, x+6, y, z+3, 5, tall, 4, "grain", -3);
  const at = y+tall;
  put(I.wood, x, at, z, 17, 11, 9, "grain", 1);
  for (const a of [0, 15]) put(I.iron, x+a, at, z-1, 2, 11, 10, "steel", -3);
  put(I.oak, x-1, at+11, z-1, 19, 3, 11, "grain", 0);
  put(I.soot, x+3, at+12, z-2, 11, 1, 1, "rock", -9);
  put(I.brass, x+5, at+4, z-2, 7, 5, 1, "steel", -1);
  put(I.soot, x+8, at+5, z-3, 1, 3, 1, "rock", -8);
  // The coin, its lower part in the slot.
  for (const [a, b, n, h] of [[4, 0, 9, 4], [5, 4, 7, 2], [6, 6, 5, 1]] as const) put(I.gold, x+a, at+14+b, z+4, n, h, 2, "steel", 0);
  put(I.workDeep, x+7, at+15, z+3, 3, 3, 1, "end", 0);
}

/** How near the box stands. */
const BOX_AT = -9;

/** Where the box stands under a cart, and how tall its post is; null where the shelf is too near the ground for it: half of one behind a price tag reads as nothing. */
function boxUnder(at: CartAt) {
  const under = at.shelves.at(-1)!-at.board-5;
  return under+5-at.ground < HONESTY.h-4 ? null : { x: Math.round((at.from+at.to)/2)-9, y: at.ground-2, tall: Math.max(1, Math.min(6, under-at.ground-19)) };
}

/** Where what pays for a ware goes: the slot in the box's lid, by its middle and its height from the picture's foot, or over the last shelf of a cart with no box. */
export function slotOf(at: CartAt): { readonly x: number; readonly y: number; readonly w: number } {
  const box = boxUnder(at), w = 11;
  // A thing nearer than the page's own depth is drawn to the left and lower (voxels.ts `Raster.box`): `honesty` cuts the slot 2 before the box's front.
  return box === null ? { x: (at.from+at.to)/2, y: at.shelves.at(-1)!, w } : { x: box.x+3+w/2+(BOX_AT-2)/2, y: box.y+box.tall+12.5+(BOX_AT-2)*3/8, w };
}

/** A lamp hung from the end of the cloth, its glass's middle at (x, y). */
function hung(put: Put, x: number, y: number, z: number, lit: boolean) {
  put(I.iron, x-7, y+9, z+1, 9, 1, 1, "steel", -3);
  put(I.iron, x, y+6, z+1, 1, 3, 1, "steel", -3);
  put(I.brass, x-3, y+4, z-1, 7, 2, 6, "steel", 0);
  put(lit ? I.lamp : I.slateDeep, x-2, y-3, z, 5, 7, 4, "glass", 0);
  put(I.brass, x-3, y-5, z-1, 7, 2, 6, "steel", 0);
}

/** Where the cart's lamp hangs. */
export const lampOf = (at: CartAt) => ({ x: at.to+9, y: at.hem-11 });

/** How far a wheel of the cart reaches from its hub; under `WHEEL` it stands on legs. */
const wheelOf = ({ from, to, shelves, board, ground }: CartAt): number => Math.min(Math.round((shelves.at(-1)!-board-1-ground)/2), Math.floor((to-from-HONESTY.w-14)/4));

/** Where things hang under the cart's bed, clear of its wheels and of the box, each by its hook, and where whoever minds the stall lies before it, by his left foot; none where there is no room. */
export function underCart(at: CartAt): { readonly hooks: readonly { readonly x: number; readonly y: number }[]; readonly lies: { readonly x: number; readonly y: number } | null } {
  const box = boxUnder(at), size = wheelOf(at), y = at.shelves.at(-1)!-at.board-5, low = Math.max(0, at.ground-MINDER.low);
  if (box === null || size < WHEEL) return { hooks: [], lies: null };
  const [free, end] = at.free ?? [0, Infinity], x = Math.max(box.x+HONESTY.w+1, free);
  const lies = at.shelves.at(-1)!-at.board-low < MINDER.h || x+MINDER.w > end ? null : { x, y: low };
  // Nothing hangs over his head.
  const gaps = [[at.from+2*size+3, box.x-3], [lies === null ? box.x+HONESTY.w-1 : lies.x+MINDER.head, at.to-2*size-3]] as const;
  const hooks = gaps.flatMap(([a, b]) => { const n = Math.max(0, Math.min(HUNG.most, Math.floor((b-a)/HUNG.room))); return Array.from({ length: n }, (_, i) => ({ x: Math.round(a+(i+.5)*(b-a)/n), y })); });
  return { hooks: y-at.ground < HUNG.h ? [] : hooks, lies };
}

/** The cart, over nothing: what of its picture is empty shows what is behind it. */
export function cart(w: number, h: number, at: CartAt): Raster {
  const r = new Raster(w, h), put = putter(r);
  const { from, to, shelves, board, roof, hem, ground } = at, wide = to-from, bed = shelves.at(-1)!, under = bed-board-5;
  const lamp = lampOf(at);
  r.lamp(lamp.x, lamp.y, -4, Math.max(36, wide*.5));
  // Its back boards, and the posts the cloth is stretched on.
  for (let y = bed; y < hem+6; y += 7) put(I.bark, from+2, y, 11, wide-4, Math.min(7, hem+6-y), 2, "grain", -4-(y % 2));
  for (const x of [from, to-3]) put(I.wood, x, bed, 0, 3, hem-bed+8, 3, "grain", -2);
  // Its bed, the wheels it stands on, and the shafts it is pulled by.
  const size = wheelOf(at);
  put(I.oak, from-1, under, 1, wide+2, 5, 11, "grain", -3);
  if (size < WHEEL) for (const x of [from+6, to-10]) put(I.oak, x, ground, 0, 5, under-ground, 6, "grain", -3);
  else {
    for (const x of [from+size+3, to-size-3]) wheel(put, x, under+4-size, -4, size);
    put(I.wood, to, under+1, 2, 9, 2, 2, "grain", -1);
    put(I.brass, to+9, under, 1, 2, 4, 4, "steel", -1);
  }
  const box = boxUnder(at);
  if (box !== null) honesty(put, box.x, box.y, BOX_AT, box.tall);
  for (const y of shelves) put(I.wood, from-1, y-board, -1, wide+2, board, 13, "grain", 0);
  // The cloth: each stripe falls from the ridge to the hem in steps, and ends in a round.
  const steps = Math.max(2, Math.round((roof-hem)/4)), n = Math.round((wide+8)/STRIPE);
  for (let i = 0; i < n; i++) {
    const x = from-4+Math.round(i*(wide+8)/n), next = from-4+Math.round((i+1)*(wide+8)/n), ink = i % 2 ? I.beard : I.scarf;
    for (let k = 0; k < steps; k++) {
      const low = Math.round(hem+3+k*(roof-hem-3)/steps), top = Math.round(hem+3+(k+1)*(roof-hem-3)/steps);
      put(ink, x, low, -6+k*2, next-x, top-low, 3, "weave", k === 0 ? -1 : 0);
    }
    put(ink, x, hem, -7, next-x, 4, 2, "weave", -2);
    put(ink, x+2, hem-2, -7, next-x-4, 2, 2, "weave", -3);
  }
  hung(put, lamp.x, lamp.y, -4, true);
  r.lives("lamp", lamp.x-2, lamp.y-3, -4, 5, 7, 4);
  // What stirs of it while she looks (lives.ts): its lamp's light on the boards and the cloth, a moth round the lamp, the cloth, and what of it is metal.
  const round = (what: Lives["what"], x: number, y: number, across: number, high: number, open?: Lives["open"]) => void r.living.push({ what, x: Math.round(x-across/2), y: Math.round(h-1-y-high/2), w: across, h: high, ...(open && { open }) });
  round("breath", lamp.x-2, lamp.y-2, Math.round(wide*1.3), Math.round(wide*.9), (a, b) => r.pixels[b*w+a] !== "");
  round("moth", lamp.x-1, lamp.y-2, 30, 26);
  r.lives("cloth", from-4, hem-2, -7, wide+8, roof-hem+2, 2);
  if (box !== null) round("glint", box.x+8, box.y+box.tall+12, 1, 1);
  return r;
}

/** Lays `over` on `r`, cell for cell. */
export function laid(r: Raster, over: Raster): Raster {
  over.pixels.forEach((ink, i) => { if (ink) r.pixels[i] = ink; });
  r.living.push(...over.living);
  return r;
}

/** The ground darker under what stands there: `x` to `x + w`, about the height `y`. */
export function shaded(r: Raster, x: number, y: number, w: number, deep: number) {
  for (let j = -deep; j < deep; j++) {
    const in_ = Math.round(Math.abs(j+.5)*1.6);
    for (let i = Math.max(0, x+in_); i < Math.min(r.w, x+w-in_); i++) {
      const p = (r.h-1-(y+j))*r.w+i, ink = r.pixels[p];
      if (ink) r.pixels[p] = tone(ink, -4);
    }
  }
}

/** How many cells the crusher's picture is wide and high. */
export const CRUSHER = { w: 50, h: 66 } as const;

/** Its two rollers, side by side with a gap a card goes down through: their middles and how far each reaches. */
const ROLLERS = { x: [11, 33], y: 32, r: 10 } as const;
/** The card in its mouth: its middle, how wide and tall it is, and how far it leans, in degrees to the right. */
export const IN_MOUTH = { x: 23, y: 48, w: 18, h: 26, leans: 17 } as const;
/** Where the stones hide the card in its mouth, from the crusher's left and up from its foot: over their round tops, down into the gap. */
export const OVER_STONES: readonly (readonly [number, number])[] = ROLLERS.x.flatMap((x) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1 - i / 8);
    return [x + 2 + ROLLERS.r * Math.cos(a), ROLLERS.y + 1 + ROLLERS.r * Math.sin(a)] as const;
  }),
);

/** How far down from there a card goes until the stones hide all of it, in shares of its height: its upper corner under the gap's foot. */
export const UNDER_STONES = (IN_MOUTH.y+(IN_MOUTH.h*Math.cos(IN_MOUTH.leans*Math.PI/180)+IN_MOUTH.w*Math.sin(IN_MOUTH.leans*Math.PI/180))/2-ROLLERS.y)/IN_MOUTH.h;

/** The card in the crusher's mouth, leaning, its foot down between the stones: its frame, its name, its picture and its words' lines. */
function heldCard(r: Raster, z: number) {
  const { x, y, w, h, leans } = IN_MOUTH, a = leans*Math.PI/180, c = Math.cos(a), s = Math.sin(a);
  const axes = [[c, -s, 0], [s, c, 0], [0, 0, 1]] as const;
  // `u` and `v`: the middle of a part from the card's own middle.
  const on = (ink: string, u: number, v: number, wide: number, tall: number, near: number, light = 0) => r.turned([x+u*c+v*s, y-u*s+v*c, z-near], axes, [wide/2, tall/2, .5], ink, "end", light);
  on(I.paperDim, 0, 0, w, h, 0, -3);
  on(I.paper, 0, 0, w-2, h-2, 1);
  on(I.wine, 0, 2, w-4, 10, 2);
  on(I.rootsMetal, 0, -1, w-4, 3, 3);
  on(I.gold, 0, 3, 3, 6, 4);
  on(I.panel, -2, h/2-4, w-9, 1.6, 2);
  for (const v of [-6, -8.5]) on(I.panel, 0, v, w-7, 1.2, 2);
}

/** A round stone standing with its face to the viewer about (x, y): a rough rim with notches cut in it that bite, furrows, and an iron hub. */
function millstone(put: Put, x: number, y: number, z: number, radius: number, turned: number) {
  for (let j = -radius; j < radius; j++) for (let i = -radius; i < radius; i++) {
    const a = i+.5, b = j+.5, d = Math.hypot(a, b);
    if (d > radius) continue;
    const eighth = (((Math.atan2(b, a)/Math.PI*4+turned) % 1)+1) % 1, furrow = Math.min(eighth, 1-eighth)*d*Math.PI/4 < .6;
    // Its barrel goes back into the dark, and its face is lit from over its left shoulder, so it reads as round.
    if (d > radius-1.5) put(I.granite, x+i, y+j, z+1, 1, 1, 7, "rock", -3);
    if (d > radius-2 && furrow) continue;
    const light = Math.round((b-a)/radius*2);
    put(I.stone, x+i, y+j, z, 1, 1, 1, "bed", light+(d > radius-1.2 ? 2 : furrow || Math.abs(d-(radius-3)) < .5 ? -5 : 1));
  }
  put(I.iron, x-3, y-3, z-1, 6, 6, 2, "steel", -4);
  put(I.brass, x-1, y-1, z-3, 2, 2, 3, "steel", 0);
}

/** What cards are in pieces. */
export const SCRAPS = [I.paper, I.wine, I.paper, I.rootsMetal, I.paperDim, I.azure, I.paper] as const;

/** The pictures of one turn of its stones: not one of the furrows' own eighths, so that they are seen to go round. */
export const TURN = 7;

/** One whole turn of its stones, its pictures side by side, with no card in it: each stone draws down what is between them, and the crank goes round with the right one. */
export function crusherTurns(): Raster {
  const r = new Raster(CRUSHER.w*TURN, CRUSHER.h);
  for (let k = 0; k < TURN; k++) crusher(false, k/TURN, 6).pixels.forEach((ink, i) => { if (ink) r.pixels[Math.floor(i/CRUSHER.w)*r.w+k*CRUSHER.w+i%CRUSHER.w] = ink; });
  return r;
}

/**
 * The stone crusher: two round stones side by side on stone feet, a wide stone mouth over them, a card leaning down between
 * them and its scraps below. `held`: whether a card stands in it; without one, all of it lies in the heap, `tall` cells of
 * it. `turned`: how far its stones have gone round, of 1.
 */
export function crusher(held: boolean, turned = 0, tall = held ? 6 : 10): Raster {
  const r = new Raster(CRUSHER.w, CRUSHER.h), put = putter(r);
  const at = ROLLERS, mid = (at.x[0]+at.x[1])/2;
  // The slab it stands on, its two feet, and the dark between them.
  put(I.granite, 0, 0, -6, 44, 5, 14, "bed", 0);
  put(I.soot, 8, 5, 7, 28, 30, 1, "rock", -8);
  for (const x of [1, 35]) for (let y = 5; y < at.y+4; y += 9) put(I.granite, x, y, 0, 8, Math.min(9, at.y+4-y), 8, "rock", (y % 2)-1);
  put(I.granite, mid-5, at.y+1, 7, 10, 7, 1, "rock", -7);
  // Its mouth: four courses of stone a side, each further out than the one below, and the dark behind them.
  for (let k = 0; k < 4; k++) {
    const y = at.y+8+k*5, in_ = 6+k*4;
    put(I.granite, mid-in_, y, 7, in_*2, 5, 1, "rock", -7);
    put(I.granite, mid-in_-7, y, -3+(k % 2), 7, 5, 11, "rock", k % 2);
    put(I.granite, mid+in_, y, -3+(k % 2), 7, 5, 11, "rock", 1-k % 2);
  }
  // Turf on it: it has stood here a long time.
  put(I.turf, 0, at.y+28, -2, 4, 1, 6, "leaf", 1);
  put(I.turf, 40, at.y+28, 0, 5, 2, 6, "leaf", 1);
  put(I.turf, 0, 5, -5, 3, 2, 4, "leaf", 0);
  if (held) heldCard(r, 3);
  millstone(put, at.x[0], at.y, -5, at.r, turned*8);
  millstone(put, at.x[1], at.y, -5, at.r, .5-turned*8);
  // The crank the right one is turned by.
  const arm = (2*turned-.25)*Math.PI, [across, up] = [Math.cos(arm)*Math.SQRT2, Math.sin(arm)*Math.SQRT2];
  for (let i = 0; i < 8; i++) put(I.iron, at.x[1]-1+Math.round(across*i), at.y-1+Math.round(up*i), -9, 3, 2, 2, "steel", -2);
  put(I.wood, at.x[1]-2+Math.round(across*8), at.y-2+Math.round(up*8), -15, 4, 4, 7, "grain", 2);
  // What is left of the cards: strips and pieces on their way down, and the heap.
  if (held) for (const [ink, x, y, w, h] of [[I.paper, mid-3, 20, 2, 7], [I.wine, mid, 18, 2, 8], [I.paper, mid+2, 21, 2, 5], [I.rootsMetal, mid-5, 15, 3, 3], [I.paper, mid+4, 14, 3, 3], [I.paperDim, mid-1, 13, 3, 2]] as const) put(ink, x, y, -2, w, h, 1, "end", 0);
  for (let up = 0; up < tall; up += 2) for (let a = up; a < 24-up; a += 2) {
    const n = noise(a, up, 7);
    put(SCRAPS[n % 7]!, mid-12+a, 5+up, -6+(n >> 3) % 3, 2+n % 2, 2, 3, "end", -((n >> 5) % 3));
  }
  for (const [x, z] of [[5, -9], [15, -10], [29, -9], [37, -10]] as const) put(SCRAPS[(x+8) % 7]!, x+3, 1, z, 3, 1, 2, "end", -1);
  return r;
}
