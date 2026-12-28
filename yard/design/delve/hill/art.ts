// What the page is painted with: the game's own blocks, inks and people (games/delve/client/skin), a block of rock 24 cells wide
// as the game draws its dig sites. build.mjs bundles this into the one file.

import { INK as I, GROUND, METAL, tone } from "../../../games/delve/client/skin.tsx";
import { onGrid, tallOf } from "../../../games/delve/client/skin/cast.ts";
import { held, type Item } from "../../../games/delve/client/skin/held.ts";
import { furnish } from "../../../games/delve/client/skin/cut.ts";
import { fir, house as drawHouse } from "../../../games/delve/client/skin/land.ts";
import { keepsake } from "../../../games/delve/client/skin/keepsakes.ts";
import { MOTIONS, poseAt } from "../../../games/delve/client/skin/motions.ts";
import { about } from "../../../games/delve/client/skin/joints.ts";
import { Model, Raster, noise } from "../../../games/delve/client/skin/voxels.ts";
import { REST, wren, type Body } from "../../../games/delve/client/skin/wren.ts";

export { I, GROUND, METAL, tone, noise };
/** A block's side in cells, and how far back open ground goes. */
export const S = 24, DEEP = 12;
export type Pic = { readonly img: HTMLCanvasElement; /** Where its foot's middle is, in its own cells from the left and the top. */ readonly x: number; readonly y: number };

export function canvasOf(r: Raster): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = r.w;
  c.height = r.h;
  const g = c.getContext("2d")!, d = g.createImageData(r.w, r.h);
  r.pixels.forEach((ink, i) => {
    if (!ink) return;
    const n = parseInt(ink.slice(1), 16);
    d.data.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4);
  });
  g.putImageData(d, 0, 0);
  return c;
}
const kept = new Map<string, HTMLCanvasElement>();
const once = (key: string, make: () => Raster): HTMLCanvasElement => { let c = kept.get(key); if (c === undefined) kept.set(key, (c = canvasOf(make()))); return c; };

export type PlaceName = "fell" | "salt" | "hall";
export const PLACES: readonly PlaceName[] = ["fell", "salt", "hall"];

/** The ink and the grain of each kind of rock in a place, layer by layer: earth is warm and soft, stone pale and cut, slate a violet that nothing else has. */
const EARTH: Record<PlaceName, readonly string[]> = { fell: ["#7A6A4F", "#75654E", "#6C5E50", "#645852", "#5C5254"], salt: ["#5F6B73", "#57666F", "#50606E", "#4A596C", "#455269"], hall: ["#6F5560", "#69505F", "#624A5E", "#5B455C", "#544059"] };
const STONE: Record<PlaceName, string> = { fell: GROUND.fell.course, salt: GROUND.salt.course, hall: GROUND.hall.course };
const SLATE: Record<PlaceName, string> = { fell: "#565873", salt: "#61587A", hall: "#4E6078" };
/** The wall behind open ground. Only what is open is dark and flat. */
const BACK: Record<PlaceName, string> = { fell: "#2F5560", salt: "#2A4A72", hall: "#453A60" };
export const backOf = (place: PlaceName, band: number): string => tone(BACK[place], -Math.min(2, Math.floor(band / 2)));
export type RockName = "earth" | "stone" | "slate";
export const inkOf = (place: PlaceName, rock: RockName, band: number): string => (rock === "earth" ? EARTH[place][Math.min(4, band)]! : rock === "stone" ? tone(STONE[place], -Math.min(3, band)) : tone(SLATE[place], -Math.min(2, Math.floor(band / 2))));

function block(r: Raster, x: number, y: number, ink: string, rock: "earth" | "stone", seed: number, light = 0) {
  if (rock === "earth") {
    r.box(x, y, 0, S, S, DEEP, ink, "leaf", 1 + light, seed);
    for (let i = 0; i < 3; i++) { const n = noise(seed, i, 5); if (n % 3) r.box(x + 2 + (n % 17), y + 2 + ((n >> 5) % 17), -1, 3 + (n % 2), 2 + ((n >> 3) % 2), 2, tone(ink, n % 2 ? 3 : -3), "rock", light, n); }
  } else {
    // Cut by nobody, but it splits in courses: two lumps over one, or one over two.
    const flip = seed % 2, cut = 9 + (seed % 5), half = 11 + ((seed >> 3) % 4) - 1;
    r.box(x, y, 0, S, S, DEEP, ink, "rock", -2 + light, seed);
    for (const [a, b, w, h] of flip ? [[0, 0, 23, half], [0, half + 1, cut, 22 - half], [cut + 1, half + 1, 22 - cut, 22 - half]] as const : [[0, 0, cut, half], [cut + 1, 0, 22 - cut, half], [0, half + 1, 23, 22 - half]] as const)
      r.box(x + a, y + b, -1, w, h, 2, ink, "rock", light, seed + a + b);
    r.fill(x, y + half, S, 1, tone(ink, -6));
  }
}

/**
 * Slate is one slab, however many blocks of it lie side by side, so nobody takes it for a block to dig (2026-12-28). `on` are
 * the sides where it goes on: 1 above, 2 right, 4 below, 8 left. Its beds run through all of it; only its rim has an edge.
 */
export const slab = (place: PlaceName, band: number, on: number, seed: number): HTMLCanvasElement =>
  once(`l:${place}:${band}:${on}:${seed % 4}`, () => {
    const r = new Raster(S, S), ink = inkOf(place, "slate", band), x0 = on & 8 ? -S : 1, x1 = on & 2 ? 2 * S : S - 1, y0 = on & 4 ? -S : 1, y1 = on & 1 ? 2 * S : S - 1;
    r.box(-S, -S, 0, 3 * S, 3 * S, DEEP, ink, "rock", -7, 2);
    r.box(x0, y0, -2, x1 - x0, y1 - y0, 3, ink, "leaf", 0, seed % 4);
    const a = Math.max(0, x0), w = Math.min(S, x1) - a, b = Math.max(0, y0), h = Math.min(S, y1) - b;
    for (const [y, t] of [[4, -3], [5, 2], [12, -3], [13, 2], [19, -3], [20, 2]] as const) r.fill(a, y, w, 1, tone(ink, t));
    if (!(on & 4)) r.fill(a, b, w, 2, tone(ink, -6));
    if (!(on & 2)) r.fill(S - 3, b, 2, h, tone(ink, -4));
    if (!(on & 8)) r.fill(1, b, 2, h, tone(ink, 3));
    if (!(on & 1)) r.fill(a, S - 4, w, 3, tone(ink, 5));
    return r;
  });

/** A block of rock from the front. */
export const rock = (place: PlaceName, kind: "earth" | "stone", band: number, seed: number): HTMLCanvasElement =>
  once(`r:${place}:${kind}:${band}:${seed % 6}`, () => {
    const r = new Raster(S, S), ink = inkOf(place, kind, band), n = seed % 6;
    block(r, 0, 0, ink, kind, n * 7 + 3);
    r.fill(0, 0, S, 1, tone(ink, -7));
    r.fill(S - 1, 0, 1, S, tone(ink, -7));
    r.fill(0, S - 1, S - 1, 1, tone(ink, 3));
    return r;
  });

/** Open ground: the rock behind it, and of the blocks to its left and under it the sides that can be seen. */
export const open = (place: PlaceName, band: number, left: RockName | null, below: RockName | null, corner: RockName | null, seed: number): HTMLCanvasElement =>
  once(`o:${place}:${band}:${left}:${below}:${corner}:${seed % 4}`, () => {
    const r = new Raster(S, S), back = backOf(place, band);
    r.box(-S, -S, DEEP, 3 * S, 3 * S, 3, back, "rock", -5, (seed % 4) + 20);
    for (const [kind, x, y] of [[corner, -S, -S], [left, -S, 0], [below, 0, -S]] as const) if (kind !== null) r.box(x, y, 0, S, S, DEEP, inkOf(place, kind, band), kind === "earth" ? "leaf" : kind === "stone" ? "rock" : "bed", y < 0 && kind === "earth" ? 2 : 1, seed + x);
    return r;
  });

// ---- what lies in the rock ---------------------------------------------------------------------------------------------

type Draws = (r: Raster, place: PlaceName, seed: number) => void;
/** The ink of a place's ore, and what one calls it. */
export const ORE_IS: Record<PlaceName, string> = { fell: "blue", salt: "green", hall: "red" };
export const oreInk = (place: PlaceName): string => (place === "fell" ? METAL.bluesilver : place === "salt" ? METAL["lake-iron"] : METAL["roots-metal"]);
const shard = (r: Raster, x: number, y: number, w: number, h: number, ink: string, seed: number, out = 3) => { r.box(x, y, -out, w, h, out + 1, ink, "glass", 0, seed); r.fill(x + 1, y + h - 1, Math.max(1, w - 2), 1, I.rime); };

function cartBody(r: Raster, place: PlaceName) {
  for (const x of [4, 15]) r.box(x, 1, -6, 5, 5, 4, I.basalt, "steel", 2, x);
  r.box(2, 6, -7, 19, 10, 10, I.oak, "grain", 3, 2);
  for (const y of [6, 14]) r.box(1, y, -8, 21, 2, 11, I.iron, "steel", 0, y);
  // Empty: it is ridden, and there is nothing in it for her (a player, 2026-12-28: it was drawn heaped with ore, and gave none).
  r.box(3, 16, -4, 17, 2, 4, I.coal, "rock", -2, 3);
  r.box(1, 16, 2, 21, 3, 3, I.iron, "steel", -1, 4);
}
const THINGS: Record<string, Draws> = {
  ore: (r, place, seed) => {
    const ink = oreInk(place), sets = [[[4, 5, 6, 7], [12, 11, 7, 6], [14, 3, 5, 5], [5, 15, 5, 4]], [[3, 11, 7, 6], [12, 4, 6, 8], [13, 15, 5, 4], [6, 4, 4, 4]], [[8, 7, 8, 8], [3, 15, 5, 5], [17, 4, 4, 5], [16, 16, 4, 4]]] as const;
    sets[seed % 3]!.forEach(([x, y, w, h], i) => shard(r, x, y, w, h, ink, seed + i, 2 + (i % 2)));
  },
  gold: (r, _p, seed) => {
    for (const [x, y, w, h] of [[4, 5, 7, 5], [13, 12, 6, 5], [5, 15, 5, 4], [14, 4, 5, 4]] as const) { r.box(x + (seed % 2), y, -2, w, h, 3, I.crown, "steel", 2, seed + x); r.fill(x + (seed % 2) + 1, y + h - 2, 1, 1, I.flame); }
  },
  geode: (r, place) => {
    const ink = oreInk(place);
    for (const [x, y, w, h] of [[6, 2, 12, 20], [3, 5, 18, 14], [4, 3, 16, 18]] as const) r.box(x, y, -2, w, h, 6, I.granite, "rock", -1, x);
    // It is cracked already, and one sees what it is full of.
    for (const [x, y, w, h] of [[7, 9, 10, 6], [9, 7, 7, 10], [6, 11, 12, 3]] as const) r.box(x, y, -3, w, h, 2, I.coal, "rock", -2, y);
    for (const [x, y, w, h] of [[8, 9, 3, 4], [12, 8, 3, 6], [10, 13, 3, 3], [15, 11, 2, 3]] as const) shard(r, x, y, w, h, ink, x, 4);
  },
  moss: (r, _p, seed) => {
    for (const [x, y, w, h] of [[2, 3, 20, 7], [4, 9, 17, 6], [7, 14, 12, 5]] as const) r.box(x, y, -3, w, h, 5, I.turf, "leaf", 3, seed + x);
    for (const [x, y] of [[5, 7], [12, 11], [17, 5], [9, 16], [15, 13]] as const) r.box(x, y, -4, 3, 3, 2, I.moss, "leaf", 1, x);
  },
  chest: (r) => {
    r.box(1, 1, -1, 22, 20, 3, I.coal, "rock", 0, 5);
    r.box(3, 2, -6, 17, 10, 8, I.oak, "grain", 3, 1);
    r.box(2, 12, -7, 19, 6, 9, I.wood, "grain", 1, 2);
    for (const a of [4, 16]) r.box(a, 2, -8, 3, 16, 2, I.brass, "steel", 2, a);
    r.box(9, 9, -9, 5, 6, 3, I.crown, "steel", 3, 4);
    r.fill(11, 11, 2, 2, I.key);
  },
  lamp: (r) => {
    r.box(2, 1, -1, 20, 21, 3, I.coal, "rock", 0, 3);
    r.box(6, 2, -5, 11, 2, 7, I.brass, "steel", 1, 1);
    r.box(7, 4, -4, 9, 10, 6, I.lamp, "glass", -1, 2);
    for (const x of [6, 15]) r.box(x, 4, -5, 2, 10, 2, I.oak, "grain", 1, x);
    r.box(6, 14, -5, 11, 2, 7, I.brass, "steel", 1, 3);
    r.box(9, 16, -3, 5, 3, 3, I.peat, "steel", 1, 4);
  },
  anvil: (r) => {
    r.box(1, 1, -1, 22, 20, 3, I.coal, "rock", 0, 6);
    r.box(7, 1, -4, 10, 5, 6, I.oak, "grain", 2, 1);
    r.box(9, 6, -4, 6, 4, 5, I.basalt, "steel", 2, 2);
    r.box(5, 10, -6, 15, 6, 8, I.iron, "steel", 0, 3);
    r.box(1, 12, -5, 5, 3, 5, I.iron, "steel", 1, 4);
  },
  // A seam: far thicker than what lies in rock, and it runs from one side of its block to the other.
  seam: (r, place, seed) => {
    const ink = oreInk(place);
    r.box(-2, 5, -1, S + 4, 14, 3, I.coal, "rock", 0, 5);
    for (const [x, y, w, h] of [[-3, 7, 10, 9], [6, 5, 9, 12], [14, 8, 8, 9], [20, 6, 8, 10], [3, 14, 7, 6], [11, 15, 8, 5], [17, 3, 6, 5]] as const) shard(r, x, y + (seed % 2), w, h, ink, seed + x, 4);
  },
  heap: (r, place, seed) => { for (const [x, y, w, h] of [[2, 1, 7, 6], [10, 1, 8, 7], [16, 2, 6, 5], [6, 6, 7, 6], [12, 8, 6, 5]] as const) shard(r, x, y, w, h, oreInk(place), seed + x, 4); },
  loose: (r, place, seed) => {
    const ink = tone(STONE[place], 1);
    r.box(-S, -S, DEEP, 3 * S, 3 * S, 2, SLATE[place], "rock", -8, 3);
    r.box(1, 0, -1, 21, 10, DEEP - 2, ink, "rock", -1, seed);
    r.box(2 + (seed % 3), 11, -2, 12, 9, DEEP - 3, ink, "rock", 1, seed + 1);
    r.box(15, 11, -1, 7, 8, DEEP - 3, ink, "rock", -2, seed + 2);
    r.box(7, 20, 0, 9, 3, DEEP - 4, ink, "rock", 0, seed + 3);
  },
  spring: (r) => {
    for (const [x, y, w, h] of [[2, 4, 19, 14], [5, 1, 13, 21]] as const) r.box(x, y, -1, w, h, 3, I.water, "glass", -1, x);
    for (const [x, y, h] of [[4, 2, 6], [9, 0, 5], [14, 1, 8], [18, 3, 5]] as const) r.box(x, y, -2, 2, h, 2, I.ice, "glass", 1, x);
  },
  keg: (r) => {
    r.box(0, 0, -1, S, S, 3, I.coal, "rock", -1, 6);
    for (const [x, w] of [[3, 17], [5, 13]] as const) r.box(x, 1, x === 3 ? -5 : -7, w, 17, 9, I.scarf, "grain", x === 3 ? -1 : 1, x);
    for (const y of [3, 13]) r.box(2, y, -8, 19, 3, 3, I.key, "steel", 0, y);
    // Its fuse.
    r.box(11, 18, -4, 2, 3, 2, I.ash, "weave", 2, 1);
    r.box(13, 20, -4, 4, 2, 2, I.ash, "weave", 2, 2);
    for (const [x, y] of [[9, 8], [11, 10], [13, 8], [11, 6]] as const) r.box(x, y, -8, 2, 2, 2, I.flame, "steel", 1, x);
  },
  cart: (r, place) => { r.box(0, 0, -1, S, S, 3, I.coal, "rock", -1, 6); cartBody(r, place); },
  rail: (r) => {
    for (const x of [2, 10, 18]) r.box(x, 1, -2, 4, 2, 4, I.oak, "grain", 2, x);
    r.box(0, 3, -3, S, 2, 3, I.iron, "steel", 0, 1);
  },
};
/** A thing by itself, to lay over the block it is in. */
export const thing = (name: string, place: PlaceName, seed: number): HTMLCanvasElement => once(`t:${name}:${place}:${seed % 3}`, () => { const r = new Raster(S, S); THINGS[name]!(r, place, seed % 3); return r; });

/** One lump of ore, as it goes to the cart. */
export const bit = (place: PlaceName): HTMLCanvasElement => once(`b:${place}`, () => { const r = new Raster(12, 12); r.box(1, 1, 0, 8, 7, 5, oreInk(place), "glass", 0, 1); r.fill(2, 7, 6, 1, I.rime); return r; });
/** Cracks in a block that has had one blow of two. */
const line = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)] as const); };
export const cracks = (n: number, seed: number): HTMLCanvasElement => once(`c:${n}:${seed % 2}`, () => {
  const r = new Raster(S, S), ways = [[[12, 12, 8, 17], [8, 17, 9, 23], [12, 12, 17, 15], [17, 15, 23, 14], [12, 12, 11, 6], [11, 6, 5, 3], [11, 6, 15, 0], [8, 17, 1, 15]], [[11, 13, 15, 18], [15, 18, 14, 23], [11, 13, 5, 14], [5, 14, 0, 18], [11, 13, 14, 7], [14, 7, 21, 5], [14, 7, 11, 0], [15, 18, 23, 20]]][seed % 2]!;
  ways.slice(0, n === 1 ? 5 : 8).forEach(([a, b, c, d], i) => { for (const [x, y] of line(a!, b!, c!, d!)) { r.fill(x, y, i < 4 ? 2 : 1, 1, I.coal); r.fill(x + (i < 4 ? 2 : 1), y, 1, 1, "#FFFFFF"); } });
  return r;
});

// ---- people ------------------------------------------------------------------------------------------------------------

const stood = (m: Model, right: boolean, scale: number): Pic => { const s = m.stand(right, scale); return { img: canvasOf(s.raster), x: s.x, y: s.raster.h - s.y }; };
const figures = new Map<string, Pic>();
const figureOf = (key: string, make: () => Pic): Pic => { let p = figures.get(key); if (p === undefined) figures.set(key, (p = make())); return p; };

export { MOTIONS, REST };
const PICK: Item = { kind: "pick" };
/** Wren in a pose, facing left or right, and with what in her hand. */
export const her = (key: string, body: Body, right: boolean, scale: number, lead: Item | null = PICK): Pic => figureOf(`w:${key}:${right}:${scale}`, () => { const m = new Model(); wren(m, body, { lead, off: null }); return stood(m, right, scale); });
/** Her blow at a block beside her is the game's own; the one under her feet and the one over her head are only needed here. */
const ready = { yaw: 56, look: 74, lean: 2, hx: 5, hy: 16, hz: -3, ta: -10, haft: 1, hs: -4 }, after = { yaw: 48, twist: 0, look: 60, nod: 0, lean: 3, x: 0, y: 0, hx: 8, hy: 15, hz: -3, ta: 0, haft: 1, fx: 2, bx: -2, bt: 0 };
const quick = (u: number) => u ** 2.6, slow = (u: number) => 1 - (1 - u) ** 3;
const BLOWS = {
  side: MOTIONS.dig,
  down: { keys: [
    [0, ready],
    [.3, { yaw: 44, twist: -18, look: 56, nod: 8, lean: -8, y: 2, hx: -1, hy: 27, hz: -4, ta: -44, haft: 1, fx: 5, bx: -5 }, slow],
    [.4, { hy: 28, ta: -54, lean: -11, y: 3 }],
    [.5, { yaw: 66, twist: 20, look: 72, nod: 22, lean: 36, x: -2, y: -5, hx: 12, hy: 5, hz: -2, ta: 132, haft: 1, fx: 8, bx: -7, bt: 40 }, quick],
    [.6, { hy: 4, ta: 137, lean: 39 }, slow],
    [.72, { hx: 10, hy: 13, ta: 70, lean: 12, y: -2, nod: 8 }, slow],
    [1, after],
  ] },
  up: { keys: [
    [0, ready],
    [.3, { yaw: 44, twist: -10, look: 50, nod: -12, lean: 10, y: -5, hx: 10, hy: 9, hz: -4, ta: 96, haft: 1, fx: 6, bx: -5 }, slow],
    [.4, { hy: 8, ta: 104, lean: 12, y: -6 }],
    [.5, { yaw: 58, twist: 10, look: 60, nod: -34, lean: -12, x: 0, y: 3, hx: 7, hy: 27, hz: -2, ta: 6, haft: 1, fx: 3, bx: -4, bt: 30 }, quick],
    [.6, { hy: 28, ta: 0, lean: -14 }, slow],
    [.72, { hx: 8, hy: 20, ta: 24, lean: -2, y: 0, nod: -10 }, slow],
    [1, after],
  ] },
};
export type Blow = keyof typeof BLOWS;
export const digPose = (at: number, blow: Blow = "side"): Body => poseAt(BLOWS[blow] as never, at);
/** Anything she can hold, by itself. */
export const item = (kind: Item["kind"], scale = 1, ink?: string): Pic => figureOf(`i:${kind}:${scale}:${ink}`, () => { const m = new Model(); held(m, ink === undefined ? { kind } : { kind, ink }); return stood(m, true, scale); });
/** Her cart, with the ore of this hill in it or empty. */
export const cartOf = (place: PlaceName, full: boolean): HTMLCanvasElement => once(`k:${place}:${full}`, () => {
  const m = new Model(), b = m.add.bind(m);
  b(I.oak, -8, -6, -5, 18, 9, 12, "grain");
  if (full) { b(oreInk(place), -5, 3, -3, 6, 3, 6, "steel"); b(oreInk(place), 2, 3, -2, 6, 2, 6, "steel"); }
  else b(I.coal, -6, 2.4, -3, 14, 1, 8, "rock", -3);
  for (const x of [-6, 5]) b(I.iron, x, -10, -6, 5, 5, 2, "steel");
  return m.stand(true, 1).raster;
});
/** A pair of felt boots, as the game draws them. */
export const boots = (): HTMLCanvasElement => once("boots", () => keepsake("feltboots")!);
/** One of the game's own foes, so many cells high. */
export const foe = (key: string, pose: string, cells: number): Pic => figureOf(`f:${key}:${pose}:${cells}`, () => { const r = onGrid(key, pose, cells); return { img: canvasOf(r), x: r.w / 2, y: r.h }; });

// ---- rooms, the hall, and who sleeps ---------------------------------------------------------------------------------------

export const pickOf = <T>(all: readonly T[], n: number): T => all[noise(n, 17) % all.length]!;
/** What stands in a room that is no fight. */
export const furnished = (kind: string, w: number, h: number): HTMLCanvasElement => once(`g:${kind}:${w}:${h}`, () => {
  const r = new Raster(w, h), seat = { x: 0, y: 5, w, h: h - 4 };
  if (kind === "ask") { r.box(w / 2 - 8, 5, 2, 16, 9, 6, I.oak, "grain", 1, 2); r.box(w / 2 - 6, 14, 2, 12, 7, 6, I.wood, "grain", 1, 3); r.box(w / 2 - 2, 21, 3, 4, 8, 3, I.lamp, "glass", 0, 4); }
  else furnish(r, seat, kind === "bunk" ? "sleep" : "trader");
  return r;
});
/** The timbers of a room, and while it is shut the boards nailed over it. */
export const frame = (w: number, h: number, shut: boolean): HTMLCanvasElement => once(`h:${w}:${h}:${shut}`, () => {
  const r = new Raster(w, h);
  r.box(0, h - 6, -3, w, 4, 5, I.oak, "grain", 1, 2);
  for (const x of [1, w - 6]) r.box(x, 0, -2, 4, h - 6, 4, I.oak, "grain", 0, x);
  if (!shut) return r;
  for (const [y, tilt, ink] of [[4, 0, I.wood], [27, 1, I.oak]] as const) { r.box(3, y + tilt, -4, w - 8, 6, 2, ink, "grain", -1, y); for (const x of [6, w - 10]) r.box(x, y + tilt + 2, -5, 2, 2, 1, I.iron, "steel", 3, x); }
  return r;
});
/** The act's hall, empty: a wall of cut stone with niches, a floor, and lamps. */
export const hall = (place: PlaceName, w: number, h: number): HTMLCanvasElement => once(`H:${place}:${w}:${h}`, () => {
  const r = new Raster(w, h), g = GROUND[place], wall = tone(SLATE[place], -1);
  for (const x of [40, w - 60, w / 2 - 8]) r.lamp(x, 58, -2, 44, 5);
  for (let x = -S; x < w; x += S) for (let y = 0; y < h; y += S) r.box(x + ((y / S) % 2) * 12, y, DEEP, S, S, 2, wall, "rock", -3, noise(x, y) % 9);
  for (const x of [18, 108, 228, 330]) { r.box(x, 6, 4, 13, h - 18, 8, STONE[place], "rock", -5, x); r.box(x - 3, h - 20, 2, 19, 8, 10, STONE[place], "rock", -3, x + 1); r.box(x - 3, 6, 2, 19, 6, 10, STONE[place], "rock", -4, x + 2); }
  for (let x = -S; x < w; x += S) r.box(x, -4, -2, S, 10, DEEP + 4, g.course, "rock", -2, noise(x, 5) % 9);
  for (const x of [40, w - 60, w / 2 - 8]) { r.box(x, 50, 6, 6, 9, 5, I.lamp, "glass", 0, 1); r.box(x - 1, 59, 5, 8, 2, 7, I.brass, "steel", 1, 2); r.box(x - 1, 48, 5, 8, 2, 7, I.brass, "steel", 0, 3); }
  // Its roof, a row of cut stone that one swing goes through.
  for (let x = 0; x < w; x += S) { r.box(x, h - 10, -3, S - 1, 10, DEEP, g.course, "rock", 0, noise(x, 8) % 9); r.fill(x, h - 11, S, 1, I.coal); }
  return r;
});
export const house = (place: PlaceName): Pic => figureOf(`house:${place}`, () => { const r = new Raster(150, 110); drawHouse(r, 30, 8, 6, 1); return { img: canvasOf(r), x: 60, y: 102 }; });
export const tree = (place: PlaceName): Pic => figureOf(`tree:${place}`, () => { const r = new Raster(70, 90); fir(r, 26, 4, 4, 1, 3); return { img: canvasOf(r), x: 30, y: 86 }; });

/** Wren on her way, `n` of four steps. */
export const stride = (n: number, right: boolean, scale: number): Pic => her(`s${n}`, { ...REST, yaw: 70, lean: 8, fx: [6, 1, -5, 0][n]!, bx: [-5, 0, 6, 1][n]!, fy: n === 3 ? 2.5 : 0, by: n === 1 ? 2.5 : 0, y: n % 2 ? 0.8 : -0.4, s1: -40 + n * 3, hx: 7, hy: 13, ta: -34 }, right, scale);

const DOZES = { hide: I.furDeep, pale: I.furPale, dark: I.mane };
/** The one asleep beside the boss: a great beast on its side, its snout on its paws. `breath` 0 or 1, `ear` up, `eye` 0 shut to 2 open, `uneasy` once it has little sleep left. */
export const sleeper = (breath: number, ear: number, eye: number, uneasy: number, scale = 1): Pic => figureOf(`z:${breath}:${ear}:${eye}:${uneasy}:${scale}`, () => {
  const m = new Model(), b = m.add.bind(m), { hide, pale, dark } = DOZES;
  b(hide, 24, 0, 1, 34, 13 + breath, 16, "hide");
  b(hide, 28, 12 + breath, 2, 27, 6, 14, "hide", 1);
  b(hide, 34, 17 + breath, 4, 16, 3, 10, "hide", 2);
  b(dark, 20, 2, 2, 10, 15 + breath, 14, "hide");
  b(hide, 50, 0, -2, 11, 9, 8, "hide", -1);
  b(pale, 47, 0, -3, 6, 3, 6, "hide");
  // Its head, a little up when it is uneasy.
  m.joint(0, uneasy * 2, 0, () => {
    b(hide, 9, 3, -2, 14, 12, 13, "hide", 1);
    b(pale, 2, 3, 0, 8, 6, 8, "hide");
    b(I.key, 1, 7, 1, 2, 3, 5, "hide");
    for (const z of [-3, 7]) { if (ear && z < 0) b(dark, 16, 14, z, 4, 8, 4, "hide", 1); else b(dark, 17, 13, z, 6, 3, 4, "hide"); }
    if (eye === 0) b(I.key, 10, 9, -2.6, 5, 1, 1);
    else { b(I.litEye, 10, eye === 2 ? 8 : 9, -2.8, 5, eye === 2 ? 4 : 2, 1, "glass"); b(I.key, 10, eye === 2 ? 9 : 9, -3.2, 2, 2, 1); }
  });
  b(hide, 2, 0, -5, 20, 4, 6, "hide", -1);
  for (let i = 0; i < 3; i++) b(pale, -1, 0, -5 + i * 2, 4, 2, 1.4, "steel");
  return standing(m, 30, scale);
});
/** How the bear holds itself: its trunk turned up about its hips, its head, how wide its jaws are, how far its legs swing, and how far its paw is out. */
type Bears = { tilt?: number; nod?: number; jaw?: number; legs?: readonly [number, number, number, number]; low?: number; eye?: 0 | 1 | 2; paw?: number };
const BEARS: Record<string, Bears> = {
  stand0: {}, stand1: { nod: -4, low: 0.6 },
  walk0: { legs: [26, -22, -20, 24], nod: 3 }, walk1: { legs: [8, -4, -6, 6], low: -1 }, walk2: { legs: [-22, 26, 24, -20], nod: -3 }, walk3: { legs: [-4, 8, 6, -6], low: -1 },
  // One paw in the rock, and then the other.
  claw0: { legs: [74, -10, 8, -8], nod: 8, jaw: 2, tilt: 6 }, claw1: { legs: [-14, 70, -8, 8], nod: -4, jaw: 3, tilt: 6 },
  rear: { tilt: 62, nod: -34, jaw: 5, legs: [40, 66, 6, -6], eye: 2 }, strike: { tilt: 24, nod: -8, jaw: 4, legs: [84, 58, 8, -10], eye: 2 },
  hurt: { tilt: 14, nod: 24, legs: [-20, 10, 10, -10], eye: 0 },
  sit0: { tilt: 34, nod: -8, legs: [-30, -22, 62, 62], low: 5, eye: 0 }, sit1: { tilt: 34, nod: 4, legs: [-30, -22, 62, 62], low: 5, eye: 0 },
  shake0: { nod: 12, legs: [6, -6, -6, 6], eye: 0 }, shake1: { nod: -14, legs: [-6, 6, 6, -6], eye: 0 },
};
/** The bear of the hill, up and about, facing left or right; `hers` once it wears her scarf. */
export const bear = (pose: string, right: boolean, scale: number, hers = false): Pic => figureOf(`B:${pose}:${right}:${scale}:${hers}`, () => {
  const { tilt = 0, nod = 0, jaw = 0, legs = [0, 0, 0, 0], low = 0, eye = 1 } = BEARS[pose]!, { hide, pale, dark } = DOZES;
  const m = new Model(), b = m.add.bind(m), hip = 10 - low;
  const leg = (x: number, z: number, deg: number, far: boolean) => about(m, x, hip, deg, () => {
    b(hide, x - 4, hip - 7, z, 8, 9, 5, "hide", far ? -4 : 0);
    b(hide, x - 3.5, low, z, 6.5, hip - 6 - low, 5, "hide", far ? -5 : -1);
    b(pale, x - 5.5, low - 0.4, z - 0.4, 9, 2.6, 5.6, "hide", far ? -4 : 0);
    for (let i = 0; i < 3; i++) b(I.rime, x - 7, low - 0.2, z + 0.2 + i * 1.8, 2, 1.6, 1.1, "steel", far ? -3 : 1);
  });
  leg(34, 10, legs[3], true);
  leg(33, -1, legs[2], false);
  b(hide, 28, hip - 3, 0, 11, 13, 15, "hide");
  about(m, 33, hip, tilt, () => {
    leg(13, 10, legs[1], true);
    b(hide, 8, hip - 2, 1, 28, 14, 14, "hide");
    b(pale, 11, hip - 3, 2, 20, 2, 11, "hide", -2);
    b(hide, 10, hip + 11, 2, 15, 5, 12, "hide", 1);
    b(hide, 25, hip + 11, 3, 9, 2, 10, "hide");
    b(dark, 5, hip - 1, 0, 8, 17, 15.6, "hide");
    if (hers) { b(I.scarf, 3.6, hip - 2, -0.8, 4.4, 17.6, 17, "weave", 1); b(I.scarf, 5, hip - 9, -1.6, 4, 9, 2, "weave", 0); }
    leg(12, -1.4, legs[0], false);
    m.joint(-7, hip + 1, 1, () => about(m, 8, 5, nod, () => {
      b(hide, 0, 0, 0, 13, 12.5, 13, "hide", 1);
      b(pale, -7, 1.4, 2, 8, 5.6, 9, "hide");
      b(I.key, -8, 5, 3.6, 2.6, 2.8, 5.4, "hide");
      if (jaw > 0) { b(I.wine, -5, 1.4 - jaw, 3, 6, jaw, 7, "hide", -2); for (const z of [2, 9]) b(I.rime, -6.4, 0, z, 1.4, 1.8, 1.4, "steel"); }
      about(m, 1, 1, -jaw * 4, () => b(pale, -5.6, -1.4 - (jaw > 0 ? 1 : 0), 3, 7, 2.2, 7, "hide", -2));
      for (const z of [-0.6, 9.6]) { b(dark, 8, 11, z, 4.6, 4.6, 4, "hide", z > 0 ? -2 : 1); }
      if (eye === 0) b(I.key, 1.4, 7.6, -0.7, 4, 1, 1);
      else { b(I.litEye, 1.2, 6.6, -0.8, 3.4, eye === 2 ? 3.4 : 2.6, 1, "glass"); b(I.key, 1.2, 7, -1.2, 1.5, 1.6, 1); }
      // Its brows, down over its eyes until it is hers.
      if (!hers && eye > 0) b(dark, 0.8, 9.4, -1, 5, 1.4, 2, "hide", -2);
    }));
  });
  const s = m.stand(right, scale);
  return { img: canvasOf(s.raster), x: s.x + (right ? -1 : 1) * 18 * scale, y: s.raster.h - s.y };
});
/** The print of its paw, in an ink. */
export const paw = (ink: string): HTMLCanvasElement => once(`paw:${ink}`, () => {
  const r = new Raster(13, 13), rows = ["....xx.......", "....xx.xx....", ".xx....xx.xx.", ".xx.......xx.", "....xxxx.....", "..xxxxxxxx...", "..xxxxxxxxx..", "..xxxxxxxxx..", "...xxx.xxx..."];
  for (const [d, e] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "x") r.fill(x + d, 11 - y + e, 1, 1, I.key); }));
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "x") r.fill(x, 11 - y, 1, 1, ink); }));
  return r;
});
/** Where it sleeps: a bed of torn turf, and what it has left of others. */
export const lair = (w: number, h: number): HTMLCanvasElement => once(`lair:${w}:${h}`, () => {
  const r = new Raster(w, h);
  for (const [x, y, a, b] of [[4, 0, 18, 5], [18, 0, 22, 7], [38, 0, 20, 6], [54, 0, 14, 4]] as const) r.box(x, y, 2, a, b, 7, x % 4 ? I.peat : I.turf, "leaf", -2, x);
  for (const [x, y, long] of [[3, 5, 9], [60, 4, 8], [50, 6, 7]] as const) { r.box(x, y, 0, long, 2, 2, I.furPale, "hide", 1, x); for (const e of [x - 1, x + long - 1]) r.box(e, y - 1, 0, 2, 4, 2, I.furPale, "hide", 2, e); }
  return r;
});
/** The strongroom's door: iron, riveted, with a window behind whose bars something shines. `blows` 0 to 2: what she has done to it. */
export const ironDoor = (place: PlaceName, w: number, h: number, blows: number): HTMLCanvasElement => once(`iron:${place}:${w}:${h}:${blows}`, () => {
  const r = new Raster(w, h);
  r.box(0, 0, 4, w, h, 5, I.coal, "rock", -2, 1);
  for (const x of [22, 30, 38, 26, 34, 43]) shard(r, x, 20 + (x % 5), 7, 7, oreInk(place), x, 1);
  // Two leaves with a barred opening through both.
  for (const [x, a] of [[4, 32], [36, 32]] as const) {
    r.box(x, 2, -2, a - 1, 17, 5, I.basalt, "steel", 1, x);
    r.box(x, 32, -2, a - 1, 12, 5, I.basalt, "steel", 1, x + 1);
    r.box(x === 4 ? 4 : 52, 19, -2, 16, 13, 5, I.basalt, "steel", 0, x + 2);
  }
  for (const y of [5, 36]) r.box(3, y, -4, w - 6, 4, 3, I.iron, "steel", 0, y);
  for (const x of [22, 29, 36, 43, 49]) r.box(x, 18, -3, 2, 15, 2, I.iron, "steel", 2, x);
  for (const x of [8, 20, 32, 40, 52, 62]) for (const y of [6, 37]) r.box(x, y, -5, 2, 2, 1, I.brass, "steel", 3, x + y);
  r.box(31, 10, -5, 10, 7, 4, I.brass, "steel", 1, 7); r.fill(35, 12, 2, 3, I.key);
  // Each blow leaves a dent, and the door stands further off its hinges.
  for (const [x, y] of ([[14, 24], [54, 26]] as const).slice(0, blows)) { r.box(x - 3, y - 4, -3, 9, 9, 2, I.coal, "steel", -2, x); for (const [d, e] of [[-6, 3], [6, 5], [4, -7], [-5, -6]] as const) for (const [a, c] of line(x + 1, y, x + d, y + e)) { r.fill(a, c, 1, 1, "#FFFFFF"); r.fill(a, c - 1, 1, 1, I.coal); } }
  return r;
});
/** An ear, for noise on a sign. */
export const ear = (): HTMLCanvasElement => once("ear", () => {
  const r = new Raster(16, 14);
  for (const [x, y, w, h] of [[0, 5, 2, 4], [2, 4, 2, 6], [4, 2, 2, 10], [8, 5, 1, 4], [10, 4, 1, 6], [11, 3, 1, 1], [11, 10, 1, 1], [13, 2, 1, 10], [14, 1, 1, 1], [14, 12, 1, 1]] as const) r.fill(x, 13 - y - h + 1, w, h, "#183852");
  return r;
});
/** An ear that hears nothing: a cross where the noise would be. */
export const deaf = (): HTMLCanvasElement => once("deaf", () => {
  const r = new Raster(16, 14);
  for (const [x, y, w, h] of [[0, 5, 2, 4], [2, 4, 2, 6], [4, 2, 2, 10]] as const) r.fill(x, 13 - y - h + 1, w, h, "#183852");
  for (let n = 0; n < 7; n++) for (const y of [n, 6 - n]) r.fill(8 + n, 4 + y, y === 3 ? 1 : 2, 1, "#1D7F93");
  return r;
});
/** A heart, for what a room takes or gives. */
export const heart = (): HTMLCanvasElement => once("heart", () => {
  const r = new Raster(11, 10), rows = [".xxx.xxx..", "xxxxxxxxx.", "xxxxxxxxx.", "xxxxxxxxx.", ".xxxxxxx..", "..xxxxx...", "...xxx....", "....x....."];
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "x") r.fill(x + 1, 8 - y, 1, 1, "#E2503F"); }));
  r.fill(2, 7, 1, 1, I.rime);
  return r;
});
/** The cart with nothing round it. */
export const cartAlone = (place: PlaceName): Pic => figureOf(`cart:${place}`, () => { const r = new Raster(S, S); cartBody(r, place); return { img: canvasOf(r), x: 12, y: S }; });
/** One asleep in a hollow of the rock: a lump of slate with turf on it, that has eyes. `stirs` 0 to 2: how much of his sleep is gone. */
export const dozer = (stirs: number, breath: number): Pic => figureOf(`y:${stirs}:${breath}`, () => {
  const r = new Raster(S, S);
  r.box(2, 1, 0, 18, 13 + breath, 7, I.slate, "bed", 0, 3);
  r.box(0, 1, -2, 6, 5, 6, I.slateDeep, "rock", 1, 1);
  r.box(16, 1, -2, 6, 5, 6, I.slateDeep, "rock", 1, 4);
  r.box(2, 14 + breath, -1, 18, 4, 8, I.turf, "leaf", 1, 2);
  for (const side of [0, 1]) {
    const x = 5 + side * 8, y = 7, wide = stirs > side;
    if (!wide) { r.fill(x, y + 1, 5, 1, I.coal); continue; }
    r.fill(x - 1, y - 1, 7, 6, I.coal); r.fill(x, y, 5, 4, I.lamp); r.fill(x + 1, y + 1, 2, 2, I.coal);
  }
  return { img: canvasOf(r), x: 11, y: S - 1 };
});
/** A model with its feet's middle at `x`. */
const standing = (m: Model, x: number, scale = 1): Pic => { const s = m.stand(false, scale); return { img: canvasOf(s.raster), x: s.x + x * scale, y: s.raster.h - s.y + (x * scale) / 4 }; };
export { tallOf, Model, Raster, stood, figureOf };
