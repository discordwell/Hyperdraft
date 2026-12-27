// What the frame is drawn with, in the blocks of the hand that draws her: the belt, what hangs on it, her pack, the two
// loose stones, the blocks under the cards' feet, and the rock's layers at the right edge.

import { GROUND, INK as I } from "../skin.tsx";
import { PLACE, bedsOf } from "../skin/cut.ts";
import { Raster, cached, noise } from "../skin/voxels.ts";

const LEATHER = I.hair, DARK = I.soot, THREAD = I.ash;

/** Her belt, `w` by `h` cells: a strap laid in pieces, sewn along both edges, with a buckle at `buckle` cells from the left. */
export const belt = cached(6, (key): Raster => {
  const [w, h, buckle] = key.split(":").map(Number) as [number, number, number];
  const r = new Raster(w, h);
  r.fill(0, 0, w, h, DARK);
  for (let x = 0, k = 0; x < w; k++) {
    const long = 34 + (noise(k, 3, 7) % 4) * 6;
    r.box(x, 1, 0, long, h - 3, 2, LEATHER, "hide", k % 2 ? 0 : -1, k);
    x += long;
  }
  for (let x = 3; x < w; x += 8) for (const y of [3, h - 5]) r.box(x, y, -1, 4, 1, 1, THREAD, "bed", -1);
  if (buckle > 0) {
    const s = h - 2;
    for (const [x, y, a, b] of [[0, 0, s, 3], [0, s - 3, s, 3], [0, 0, 3, s], [s - 3, 0, 3, s]] as const) r.box(buckle + x, y, -3, a, b, 2, I.iron, "steel", -3, x);
    r.box(buckle + 2, Math.round(s / 2) - 1, -4, s + 3, 3, 1, I.slate, "steel", -2);
  }
  return r;
});

/** Her purse, its neck tied and its coins showing. */
export const purse = cached(1, (): Raster => {
  const r = new Raster(27, 24);
  r.box(1, 0, 1, 19, 11, 8, I.wood, "hide", 0, 1);
  r.box(0, 2, 2, 21, 7, 7, I.wood, "hide", 0, 2);
  r.box(3, 11, 2, 15, 3, 6, I.scarf, "weave");
  r.box(1, 14, 1, 19, 3, 8, I.wood, "hide", 1, 3);
  for (const [x, y, k] of [[2, 16, 0], [8, 17, 1], [13, 16, 2]] as const) r.box(x, y, 2, 6, 5, 3, I.gold, "steel", k % 2);
  return r;
});

/**
 * A piece of her coat, `w` by `h` cells, hung behind the cards of a hand that stay (pocket.tsx): its cloth in soft folds, hemmed
 * along the top with a thick thread. `mouth`: from how high the pocket sewn on it stands open, dark inside.
 */
export const coatPiece = cached(6, (key): Raster => {
  const [w, h, mouth] = key.split(":").map(Number) as [number, number, number], r = new Raster(w, h), wide = w - 2, top = h - 3;
  r.box(0, 0, 2, wide - 1, top - 1, 2, I.coat, "weave", -2);
  for (let x = 8, k = 0; x < wide - 8; x += 14 + (noise(k, 5, 2) % 4) * 3, k++) r.box(x, 0, 2, 3 + (k % 2), top - 1, 2, I.coat, "weave", -3, k);
  r.box(0, top - 6, 0, wide - 1, 6, 4, I.coat, "weave", -1, 3);
  for (let x = 3; x < wide - 6; x += 6) r.box(x, top - 4, -1, 3, 1, 1, I.hair, "bed");
  r.fill(4, 0, w - 9, mouth, I.soot);
  return r;
});

/** The front of the pocket on it, `w` by `h` cells: the patch of the keepsake Deep Pocket (skin/keepsakes.ts), its cloth, its hem and its thick thread. */
export const pocketCloth = cached(6, (key): Raster => {
  const [w, h] = key.split(":").map(Number) as [number, number], r = new Raster(w, h), hem = 4;
  r.box(4, 0, 1, w - 11, h - 3, 2, I.trouser, "weave", 1);
  r.box(3, h - hem - 2, 0, w - 9, hem, 3, I.azure, "weave");
  for (let x = 5; x < w - 8; x += 6) r.box(x, h - hem, -1, 3, 1, 1, I.ash, "bed");
  for (let y = h - hem - 5; y > -3; y -= 4) for (const x of [5, w - 9]) r.box(x, y, -1, 1, 2, 1, I.ash, "bed");
  return r;
});

/** Her tin of ore standing open, a heap in it of every metal she has. */
export const tin = cached(6, (key): Raster => {
  const inks = key === "" ? [] : key.split(",");
  const r = new Raster(29, 24);
  r.box(1, 0, 1, 22, 10, 9, I.iron, "steel", -2, 1);
  r.box(1, 3, 0, 22, 2, 1, I.slate, "steel", -2);
  r.box(0, 10, 0, 24, 2, 11, I.iron, "steel", 2);
  r.box(2, 11, 1, 20, 1, 9, I.coal, "rock");
  for (let i = 0; i < inks.length * 3; i++) {
    const ink = inks[i % inks.length]!;
    r.box(3 + ((i * 7) % 15), 12 + (i % 3 === 1 ? 3 : 0), 2 + (i % 3) * 2, 6, 5, 4, ink, "glass", 0, i);
  }
  return r;
});

/** Her pack, full of cards: the more there are, the further it bulges and the more of them stand out of it, each with its picture. */
export const pack = cached(6, (key): Raster => {
  const [w, h, n] = key.split(":").map(Number) as [number, number, number];
  const r = new Raster(w, h), body = w - 8, cards = Math.max(2, Math.min(5, Math.round(n / 5) + 1)), wide = 10, high = h - 11;
  for (let i = 0; i < cards; i++) {
    const x = 4 + Math.round(((body - 6 - wide) * i) / (cards - 1)), y = high - 5 + ((i * 2) % 3);
    r.box(x, y, 5 - (i % 2), wide, 13, 1, i % 2 ? I.paperDim : I.paper, "bed", 0, i);
    r.box(x + 2, y + 5, 4 - (i % 2), wide - 4, 5, 1, [I.pine, I.lake, I.oak][i % 3]!, "bed", 0, i);
  }
  r.box(1, 0, 1, body, high, 7, I.pack, "weave", 0, 1);
  r.box(0, 2, 0, body + 2, high - 5, 8, I.pack, "weave", 0, 2);
  for (const x of [5, body - 9]) {
    r.box(x, 0, -1, 4, high, 1, I.wood, "hide");
    r.box(x - 1, 4, -2, 6, 5, 1, I.brass, "steel");
  }
  return r;
});

export type PileOf = "draw" | "discard" | "exhausted";
/** One of her three piles, standing: its first card, which says which it is, and as thick as it holds cards behind it; an empty place with none. No taller than the belt shows under what the cards stand on. `key`: which, and how many. */
export const pile = cached(24, (key): Raster => {
  const [of, many] = key.split(":") as [PileOf, string], n = Number(many), w = 11, h = 12, r = new Raster(14, 14);
  const card = (rim: string, ink: string) => {
    r.fill(0, 0, w, h, rim);
    r.fill(1, 1, w - 2, h - 2, ink);
  };
  if (n === 0) {
    card(I.soot, I.bark);
    return r;
  }
  for (let z = Math.min(4, Math.ceil(n / 4)); z > 0; z--) r.box(0, 0, z, w, h, 1, z % 2 ? I.paperDim : I.slate, "bed", 0, z);
  card(I.key, of === "draw" ? I.unread : of === "discard" ? I.paper : I.paperDim);
  if (of === "draw") {
    for (const [y, wide] of [[2, 1], [3, 3], [4, 5], [5, 7]] as const) r.fill((w - wide) / 2, y, wide, 1, I.bluesilver);
    r.fill(4, 6, 3, 4, I.bluesilver);
  } else if (of === "discard") {
    r.fill(2, 6, 7, 4, I.lake);
    for (const [y, wide] of [[4, 7], [2, 5]] as const) r.fill(2, y, wide, 1, I.text);
  } else [5, 5, 6, 6, 5, 4, 3, 3, 4, 5, 6, 5].forEach((x, y) => r.fill(x, y, 2, 1, I.key));
  return r;
});

/** A loose stone, `w` by `h` cells, its corners knocked off; `lit` while what it opens is open. */
export const stone = cached(6, (key): Raster => {
  const [w, h, seed] = key.split(":").map(Number) as [number, number, number], ink = key.endsWith(":lit") ? I.lamp : I.stone;
  const r = new Raster(w, h), d = 6, right = w - d / 2, top = h - 3;
  r.box(2, 0, 1, right - 4, top, d - 2, ink, "rock", 0, seed);
  r.box(0, 2, 0, right, top - 5, d, ink, "rock", 0, seed + 1);
  r.box(3, 1, 0, right - 8, top - 1, d - 1, ink, "rock", 1, seed + 2);
  return r;
});

/** A ground a page stands on. */
export type Rock = keyof typeof GROUND;
/**
 * What the cards stand on: as many of the course's own blocks under each as it takes, one, two or three; loose ground where none stands. `key`: the width and the height in cells, the ground, then each block's left and right end.
 */
export const lip = cached(6, (key): Raster => {
  const [size, feet] = key.split("|") as [string, string], [w, h] = size.split(":").map(Number) as [number, number], place = size.split(":")[2] as Rock;
  const r = new Raster(w, h), g = GROUND[place], bare = feet === "", act = place.length;
  for (let x = -2, k = 0; bare && x < w; k++) {
    const long = 9 + (noise(k, act, 5) % 3) * 5;
    r.box(x, 0, 2, long, Math.round(h * 0.4) - (noise(k, act, 9) % 3 === 0 ? 1 : 0), 4, g.lip, "rock", (noise(k, act, 11) % 3) - 2, k);
    x += long;
  }
  for (const [k, foot] of (feet === "" ? [] : feet.split(",")).entries()) {
    const [a, b] = foot.split("-").map(Number) as [number, number];
    r.box(a, 0, 0, b - a - 3, h - 3, 5, g.course, "rock", 0, k);
  }
  return r;
});

/** The rock the hand stands before, under the course, `w` by `h` cells: the place's last bed, laid in long courses, darker than all that stands on it. */
export const under = cached(3, (key): Raster => {
  const [w, h] = key.split(":").map(Number) as [number, number], place = key.split(":")[2] as Rock, act = place.length;
  const r = new Raster(w, h), ink = GROUND[place].under, tall = 14;
  r.fill(0, 0, w, h, ink);
  for (let y = h - tall, row = 0; y > -tall; y -= tall, row++)
    for (let x = -(noise(row, act, 4) % 20), k = 0; x < w; k++) {
      const long = 26 + (noise(k, row, 6) % 5) * 8;
      r.box(x, y, 2 + (noise(k, row, 8) % 3), long, tall, 6, ink, "rock", (noise(k, row, 2) % 3) - 2, k + row * 31);
      x += long;
    }
  return r;
});

/** A standing rock she can stand on where a page has no ground at her place, `w` by `h` cells. */
export const ledge = cached(3, (key): Raster => {
  const [w, h, act] = key.split(":").map(Number) as [number, number, number];
  const r = new Raster(w, h), g = GROUND[PLACE[act - 1]!], beds = bedsOf(act - 1), tall = 12;
  for (let y = h - 6 - tall, row = 0; y > -tall; y -= tall, row++) {
    const a = 2 + (noise(row, act, 7) % 3) * 2, b = w - 6 - (noise(row, act, 8) % 3) * 2, mid = a + Math.round((b - a) * (0.35 + (noise(row, act, 9) % 4) * 0.1));
    r.box(a, y, 2, mid - a, tall, 8, beds[row % 2]!, "rock", -1, row);
    r.box(mid, y, 1, b - mid, tall, 8, beds[row % 2]!, "rock", -2, row + 40);
  }
  r.layer();
  for (let x = 0, k = 0; x < w - 3; k++) {
    const long = Math.min(w - 3 - x, 12 + (noise(k, act, 5) % 3) * 4);
    r.box(x, h - 11 - (noise(k, act, 2) % 2), 0, long, 7, 9, g.course, "rock", 0, k);
    x += long;
  }
  return r;
});

/** One layer of the rock at the right edge for every stop of the run, seven to an act. */
export const LAYERS = { act: 7, all: 21 } as const;
/** An act's own metal, which its last layers hold. */
const VEIN = [I.bluesilver, I.lakeIron, I.rootsMetal] as const;
/** An act's seven layers from its top down. */
function layersOf(act: number): readonly string[] {
  const g = GROUND[PLACE[act]!], [a, b, c] = bedsOf(act);
  return [g.top, a, g.lip, c, a, b, c];
}
/**
 * The rock at the right edge, `w` by `h` cells, cut open as deep as she has come: `at` layers gone through, the one she stands in among
 * them; what lies under her is dark. The turf lies on it, and each act's metal shows in it. `bed`: how much of it at its foot lies under
 * them all, where a fight's hand may lie over it. `crust`: how much rock lies over them all, where UNDO's stone comes up (corner.tsx), as deep
 * as leaves each layer 2 px on the lowest phones.
 */
export const wall = cached(4, (key): Raster => {
  const [w, h, at, bed, crust] = key.split(":").map(Number) as [number, number, number, number, number];
  const r = new Raster(w, h), turf = 6, each = (h - turf - bed - crust) / LAYERS.all, rock = h - turf - crust, shaft = Math.round(w * 0.34), hole = Math.round(w * 0.34);
  for (let y = 0, row = 0; y < bed; y += 9, row++) {
    const tall = Math.min(9, bed - y), from = (noise(row, 1, 3) % 4) * 2;
    r.box(from, y, 2 + (row % 2), w - from, tall, 5, bedsOf(PLACE.length - 1)[1], "rock", -5, row);
    r.fill(0, y, w, 1, I.soot);
  }
  for (let k = LAYERS.all - 1; k >= 0; k--) {
    const top = Math.round(rock - k * each), foot = Math.round(rock - (k + 1) * each), act = Math.floor(k / LAYERS.act), i = k % LAYERS.act;
    const ink = layersOf(act)[i]!, gone = k < at, half = Math.floor((top - foot) / 2);
    // Two courses of blocks a layer, each standing out by its own length, so the edge is rock and no line.
    for (const [y, tall, row] of [[foot, half, 0], [foot + half, top - foot - half, 1]] as const) {
      const from = (noise(k, row, 3) % 4) * 2;
      r.box(from, y, 3 - row, w - from, tall, 5, ink, "rock", gone ? 2 : -3, k * 2 + row);
    }
    r.fill(0, foot, w, 1, gone ? I.coal : I.soot);
    if (i >= 4) for (let v = 0; v < 2; v++) r.box((noise(k, v, 8) % Math.max(1, w - 6)), foot + 2 + (noise(k, v, 9) % Math.max(1, top - foot - 5)), 0, 3 + v, 2, 1, VEIN[act]!, "glass", gone ? 0 : -5, v);
    if (gone) r.fill(shaft, foot, hole, top - foot, i % 2 ? "#0F2433" : "#12293A");
  }
  for (let y = rock, row = 0; y < h - turf; y += 8, row++) {
    const tall = Math.min(8, h - turf - y), from = (noise(row, 2, 3) % 4) * 2;
    r.box(from, y, 3 - (row % 2), w - from, tall, 5, layersOf(0)[0]!, "rock", 2, row);
    r.fill(shaft, y, hole, tall, "#0F2433");
  }
  r.box(0, h - turf, 1, w, 4, 8, I.turfLit, "leaf", 0, 1);
  return r;
});
