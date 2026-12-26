// The rock an event is dug in (2026-12-22; mechanics/course/digsite.ts), cut open so that every block of it is seen: her
// blocks in the place's course stone, the mass round them that no pick opens darker and without a joint, the sky over it.
// It is drawn front on, so a block's face is its button; where a block is gone its neighbours show their tops and sides.

import type { Find } from "../../content/digs.ts";
import type { Kind } from "../../mechanics/course/digsite.ts";
import type { Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { Raster, noise } from "./voxels.ts";

/** A block's side, in cells. */
export const SIDE = 24;
/** How far back the open part goes. */
const DEEP = 12;

/** One asleep in the rock, or what he is awake: which of them he is, and how many of his eyes are open. */
export type Sleep = {
  readonly who: "stone" | "biter" | "guest" | "lookout" | "den";
  readonly eyes: 0 | 1 | 2;
  /** He is awake and stays: his head is out over the way past him, toward this side. */
  readonly out: -1 | 0 | 1;
  /** Where he looks: her place from his, in blocks. */
  readonly look: readonly [x: number, y: number];
};

export type CutBlock = {
  readonly kind: Kind;
  /** How rich its gold is against the face's richest, 0 to 1. */
  readonly rich?: number;
  /** What it is, where it is one of the site's own finds; a dish's place on the table stays once it is taken. */
  readonly is?: Find["is"];
  /** The mark she found in it: who drew the arrow. */
  readonly mark?: "true" | "den";
  /** It may hide that mark, which she has not found yet. */
  readonly mayMark?: boolean;
  readonly sleep?: Sleep;
  /** Nothing stands here now. */
  readonly open: boolean;
  /** A swing reaches it. */
  readonly near: boolean;
};

/** A face to draw: its blocks row by row from the top left, the block her lamp is at, and where the face stands in the picture, in cells. */
export type Cut = {
  readonly place: Place;
  readonly w: number;
  readonly h: number;
  readonly blocks: readonly CutBlock[];
  readonly lamp: number | null;
  /** The cell she stands in where nothing is under it: a board holds her. */
  readonly ledge: number | null;
  /** The picture, and the face's left side and foot in it. */
  readonly wide: number;
  readonly high: number;
  readonly left: number;
  readonly foot: number;
  /** The rock over the face's top row, up to the grass. */
  readonly over: number;
  /** Where the lamp on the road's sign hangs, before the rock. */
  readonly sign: { readonly x: number; readonly y: number };
};

/** Splinters of gold in a block's face: small while it stands behind another, larger once it is reached, and more of them the richer it is. */
function gold(r: Raster, x: number, y: number, near: boolean, rich: number, seed: number) {
  const spots = [[4, 5, 6, 4], [13, 12, 7, 5], [5, 15, 5, 4], [14, 4, 6, 4], [9, 9, 4, 4], [1, 10, 4, 3], [17, 18, 4, 3]] as const;
  const some = Math.round(2 + 5 * rich);
  for (const [i, [a, b, w, h]] of spots.slice(0, some).entries()) {
    const k = near ? 1 : 0.65;
    const at = (seed >> i) % 3;
    r.box(x + a + at, y + b, -2, Math.ceil(w * k), Math.ceil(h * k), 3, I.crown, "steel", near ? 2 : 0, seed + i);
    r.fill(x + a + at + 1, y + b + Math.ceil(h * k) - 2, 1, 1, I.flame);
  }
}

/** The Lampstone in the rock: a cut stone of light in a dark bed. */
function heart(r: Raster, x: number, y: number) {
  r.box(x + 2, y + 2, -1, 19, 19, 4, I.coal, "rock", -3, 3);
  r.box(x + 4, y + 4, -4, 14, 14, 5, I.amber, "glass", -7, 1);
  r.box(x + 7, y + 6, -5, 8, 10, 3, I.lamp, "glass", -5, 2);
  for (const [a, b] of [[0, 9], [20, 12], [9, 0], [13, 20]] as const) r.box(x + a, y + b, -3, 3, 3, 3, I.amber, "glass", -6, a);
}

/** The corner of a chest, out of the rock it lies in. */
function chest(r: Raster, x: number, y: number) {
  r.box(x + 1, y + 1, -1, 22, 20, 3, I.coal, "rock", 0, 5);
  r.box(x + 3, y + 2, -6, 18, 10, 8, I.oak, "grain", 3, 1);
  r.box(x + 2, y + 12, -7, 20, 6, 9, I.wood, "grain", 1, 2);
  for (const a of [4, 17]) r.box(x + a, y + 2, -8, 3, 16, 2, I.brass, "steel", 2, a);
  r.box(x + 9, y + 9, -9, 6, 6, 3, I.crown, "steel", 3, 4);
  r.fill(x + 11, y + 11, 2, 2, I.key);
}

/** A star in the stone sky: a lump of the act's ore with points of light. */
function star(r: Raster, x: number, y: number) {
  for (const [a, b, w, h] of [[10, 0, 3, 23], [9, 4, 5, 15], [0, 10, 23, 3], [4, 9, 15, 5]] as const) r.box(x + a, y + b, -2, w, h, 4, I.rootsMetal, "steel", -1, a);
  for (const [a, b] of [[4, 4], [16, 4], [4, 16], [16, 16]] as const) r.box(x + a, y + b, -1, 3, 3, 3, I.rootsMetal, "steel", -3, a + b);
  r.box(x + 7, y + 7, -4, 9, 9, 5, I.rootsMetal, "steel", 2, 2);
  r.box(x + 9, y + 9, -5, 5, 5, 3, I.flame, "glass", -5, 3);
  r.fill(x + 10, y + 11, 2, 2, I.moon);
}

/** A dish on the table: what stands on its stone top. */
function dish(r: Raster, x: number, y: number, is: Find["is"]) {
  const t = y + 9;
  if (is === "bread") {
    r.box(x + 4, t, -5, 16, 7, 9, I.wood, "bed", 3, 2);
    r.box(x + 6, t + 7, -4, 12, 3, 7, I.amber, "bed", -4, 5);
    for (const a of [7, 11, 15]) r.box(x + a, t + 9, -5, 2, 2, 8, I.furPale, "bed", 0, a);
  } else if (is === "goblet") {
    r.box(x + 7, t, -4, 10, 2, 8, I.rootsMetal, "steel", -3, 1);
    r.box(x + 10, t + 2, -3, 4, 4, 5, I.rootsMetal, "steel", -2, 2);
    r.box(x + 6, t + 6, -5, 12, 7, 9, I.rootsMetal, "steel", 1, 3);
    r.box(x + 8, t + 12, -6, 8, 1, 7, I.wine, "glass", 2, 4);
  } else if (is === "silver") {
    r.box(x + 2, t, -5, 20, 2, 10, I.iron, "steel", 2, 1);
    for (const [a, b] of [[4, 2], [9, 2], [14, 2], [6, 5], [12, 5], [9, 8]] as const) r.box(x + a, t + b, -5, 5, 3, 5, b === 5 ? I.iron : I.crown, "steel", 2, a + b);
  } else if (is === "dish") {
    // A cloth lies over it, its corners down over the plate (2026-12-24, as asked: no lid with a knob).
    r.box(x + 2, t, -5, 20, 2, 10, I.iron, "steel", 1, 1);
    r.box(x + 4, t + 2, -4, 16, 3, 9, I.paper, "weave", -1, 2);
    r.box(x + 6, t + 5, -3, 12, 3, 7, I.paper, "weave", 1, 3);
    r.box(x + 8, t + 8, -2, 7, 1, 5, I.paper, "weave", 2, 5);
    for (const [i, w] of [14, 10, 6, 2].entries()) {
      r.box(x + 12 - w / 2, t + 4 - i * 2, -6, w, 2, 1, I.paper, "weave", 1, i);
      if (i < 3) for (const a of [-w / 2, w / 2 - 2]) r.box(x + 12 + a, t + 4 - i * 2, -7, 2, 2, 1, I.azure, "weave", 1, i);
    }
    r.box(x + 11, t - 2, -7, 2, 2, 1, I.azure, "weave", 1, 6);
  } else if (is === "knife") {
    r.box(x + 9, t, -4, 6, 6, 5, I.oak, "grain", 1, 1);
    r.box(x + 7, t + 5, -5, 10, 2, 6, I.brass, "steel", 2, 2);
    r.box(x + 10, t + 7, -4, 4, 7, 3, I.iron, "steel", 5, 3);
    r.box(x + 11, t + 14, -4, 2, 1, 2, I.rime, "steel", 3, 4);
  }
}
const DISHES: ReadonlySet<Find["is"]> = new Set(["bread", "goblet", "silver", "dish", "knife"]);

/** One of a site's own finds, where it lies. */
function find(r: Raster, x: number, y: number, is: Find["is"]) {
  if (is === "chest") chest(r, x, y);
  else if (is === "lamp") heart(r, x, y);
  else if (is === "star") star(r, x, y);
  else dish(r, x, y, is);
}

/** And by itself, with none of the rock or the table round it: a dish stands on the lower half of its picture. */
export function findAlone(is: Find["is"]): Raster {
  const r = new Raster(SIDE, SIDE);
  find(r, 0, DISHES.has(is) ? -5 : 0, is);
  return r;
}

/** A loose stone: three lumps with the dark between them. */
function loose(r: Raster, x: number, y: number, ink: string, near: boolean, seed: number) {
  const light = near ? 1 : -1;
  r.box(x + 1, y, -1, 21, 9, DEEP - 2, ink, "rock", light - 1, seed);
  r.box(x + 2 + (seed % 3), y + 10, -2, 12, 9, DEEP - 3, ink, "rock", light, seed + 1);
  r.box(x + 15, y + 11 - (seed % 2), -1, 7, 8, DEEP - 3, ink, "rock", light - 2, seed + 2);
  r.box(x + 7, y + 20, 0, 9, 3, DEEP - 4, ink, "rock", light - 1, seed + 3);
}

/** Three ways a block is cracked, each from its edge inward: strokes from one point to the next, the first two wide and the rest a hair. */
const CRACKS: readonly (readonly (readonly [x0: number, y0: number, x1: number, y1: number])[])[] = [
  [[9, 23, 7, 18], [7, 17, 11, 13], [11, 12, 9, 8], [9, 7, 11, 4], [12, 13, 17, 11], [17, 10, 18, 7]],
  [[14, 23, 15, 19], [15, 18, 10, 15], [10, 14, 12, 10], [12, 9, 9, 6], [9, 15, 5, 13], [5, 12, 4, 10]],
  [[0, 14, 5, 13], [5, 13, 10, 16], [10, 15, 14, 11], [14, 10, 13, 5], [10, 17, 13, 20], [6, 12, 7, 8]],
];
/**
 * A block that may hide a mark, and shows none (BRIEF 5.179, 2026-12-25: it looked like any stone, and nobody who points at
 * nothing dug there): cracked, and a corner of it broken off. `way`: which of them it is, so that no two by each other are alike.
 */
function cracked(r: Raster, x: number, y: number, ink: string, near: boolean, way: number) {
  const [dark, light] = [tone(ink, near ? -8 : -9), tone(ink, near ? 4 : 1)];
  const which = way % CRACKS.length, right = which !== 1;
  const strokes = CRACKS[which]!.map(([x0, y0, x1, y1], i) => ({ points: line(x0, y0, x1, y1), wide: i < 2 ? 2 : 1 }));
  for (const { points, wide } of strokes) for (const [a, b] of points) r.fill(x + a + wide, y + b, 1, 1, light);
  for (const { points, wide } of strokes) for (const [a, b] of points) r.fill(x + a, y + b, wide, 1, dark);
  for (let i = 0; i < 6; i++) r.fill(x + (right ? SIDE - 6 + i : 0), y + (right ? SIDE - 1 - i : i), 6 - i, 1, dark);
}

/** Marks on the rock in chalk: strokes of points, `[x, y]` from the block's own corner. */
const chalk = (r: Raster, x: number, y: number, ink: string, points: readonly (readonly [number, number])[], thick = 2) => points.forEach(([a, b]) => r.fill(x + a, y + b, thick, thick, ink));
const line = (x0: number, y0: number, x1: number, y1: number): (readonly [number, number])[] => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)] as const);
};
/** The arrow, pointing down. */
const arrow = (r: Raster, x: number, y: number) => chalk(r, x, y, I.rime, [...line(11, 20, 11, 4), ...line(11, 3, 4, 10), ...line(11, 3, 18, 10)], 3);
/** An M, a miner's mark; or four claws down the stone. */
const mark = (r: Raster, x: number, y: number, is: "true" | "den") =>
  is === "true"
    ? chalk(r, x, y, I.rime, [...line(5, 4, 5, 18), ...line(5, 18, 11, 10), ...line(11, 10, 17, 18), ...line(17, 18, 17, 4)], 3)
    : chalk(r, x, y, I.rose, [...line(4, 20, 7, 4), ...line(9, 21, 12, 3), ...line(14, 21, 17, 4), ...line(19, 19, 21, 7)]);

/** An eye, eight cells wide: shut, a line under a lid; open, big and lit, its pupil on her. */
function eye(r: Raster, x: number, y: number, open: boolean, lit: string, lid: string, [lx, ly]: readonly [number, number]) {
  if (!open) {
    r.fill(x, y + 1, 8, 5, tone(lid, -2));
    r.fill(x, y + 1, 8, 2, I.coal);
    return;
  }
  const n = Math.hypot(lx, ly) || 1;
  r.fill(x - 1, y - 1, 10, 9, I.coal);
  r.fill(x, y, 8, 7, lit);
  r.fill(x, y + 6, 8, 1, I.moon);
  r.fill(x + 2 + Math.round((2.4 * lx) / n), y + 2 + Math.round((1.8 * ly) / n), 4, 4, I.coal);
  r.fill(x + 3 + Math.round((2.4 * lx) / n), y + 4 + Math.round((1.8 * ly) / n), 1, 1, I.rime);
}

/** One asleep in his hollow. A Fieldstone, slate under a cap of turf; or a thing of the walls, dark, with a jaw. */
function sleeper(r: Raster, x: number, y: number, s: Sleep) {
  if (s.who === "stone") {
    r.box(x + 2, y, 0, 20, 17, 8, I.slate, "bed", -2, 3);
    r.box(x + 1, y + 13, -2, 22, 4, 10, I.slateDeep, "rock", 1, 5);
    r.box(x + 3, y + 17, -1, 18, 4, 9, I.turf, "leaf", 0, 2);
    r.box(x, y, -2, 6, 6, 7, I.slateDeep, "rock", 0, 1);
    r.box(x + 18, y, -2, 6, 6, 7, I.slateDeep, "rock", 0, 4);
    for (const side of [0, 1] as const) eye(r, x + 3 + side * 10, y + 6, s.eyes > side, I.lamp, I.slate, s.look);
    return;
  }
  if (s.who === "guest") {
    // A hound of stone at the table, his paws on it.
    r.box(x + 3, y, 2, 18, 9, 8, I.granite, "rock", 0, 2);
    r.box(x + 2, y + 6, 0, 20, 13, 9, I.granite, "rock", 2, 3);
    for (const a of [1, 17]) r.box(x + a, y + 17, 1, 6, 6, 5, I.granite, "rock", -1, a);
    r.box(x + 8, y + 2, -4, 8, 7, 6, I.granite, "rock", 4, 5);
    r.fill(x + 10, y + 7, 4, 2, I.coal);
    for (const side of [0, 1] as const) eye(r, x + 3 + side * 10, y + 10, s.eyes > side, I.lamp, I.granite, s.look);
    return;
  }
  if (s.who === "lookout") {
    // One of the King's folk at a window in the rock, his horn on a cord.
    r.box(x + 1, y, 0, 22, 6, 9, I.folkDeep, "leaf", 0, 1);
    r.box(x + 3, y + 5, -1, 18, 13, 9, I.folk, "rock", 2, 3);
    r.box(x + 2, y + 17, -2, 20, 5, 10, I.folkDeep, "steel", 2, 2);
    r.box(x + 5, y + 1, -4, 12, 4, 5, I.brass, "steel", 3, 4);
    r.box(x + 15, y, -5, 6, 7, 6, I.brass, "steel", 5, 5);
    for (const side of [0, 1] as const) eye(r, x + 3 + side * 10, y + 8, s.eyes > side, I.lamp, I.folk, s.look);
    return;
  }
  if (s.who === "den") {
    // Eyes in the dark of a den, and between its claws the chest it dragged in.
    r.fill(x, y, SIDE, SIDE, I.coal);
    for (const side of [0, 1] as const) eye(r, x + 2 + side * 12, y + 11, true, I.rose, I.coal, s.look);
    r.box(x + 7, y, -2, 11, 6, 4, I.oak, "grain", 2, 1);
    r.box(x + 11, y + 1, -4, 3, 4, 2, I.crown, "steel", 3, 2);
    for (const a of [1, 4, 19, 22]) r.box(x + a, y, -3, 2, 5, 3, I.furPale, "steel", 1, a);
    return;
  }
  const at = x + 1 + s.out * 9;
  r.box(at, y + 4, 0, 21, 14, 8, I.shellDeep, "hide", 0, 3);
  for (const a of [2, 9, 16]) r.box(at + a, y + 18, 1, 4, 3, 5, I.shell, "steel", 0, a);
  r.box(at, y + 1, s.eyes > 1 ? -1 : 0, 21, 4, 8, I.shellDeep, "hide", -3, 1);
  if (s.eyes > 1) {
    r.fill(at + 1, y + 1, 19, 4, I.coal);
    for (let i = 0; i < 5; i++) {
      r.fill(at + 2 + i * 4, y + 3, 2, 2, I.rime);
      r.fill(at + 4 + i * 4, y + 1, 1, 2, I.rime);
    }
  }
  for (const side of [0, 1] as const) eye(r, at + 1 + side * 11, y + 8, s.eyes > side, I.moss, I.shellDeep, s.look);
}

/** A block's joint: a dark line at its foot and its right, a light one at its top. */
function joint(r: Raster, x: number, y: number, ink: string, near: boolean) {
  r.fill(x, y, SIDE, 1, tone(ink, -7));
  r.fill(x + SIDE - 1, y, 1, SIDE, tone(ink, -7));
  if (near) r.fill(x + 1, y + SIDE - 1, SIDE - 2, 1, tone(ink, 3));
}

export function cut(c: Cut): Raster {
  const g = GROUND[c.place];
  const r = new Raster(c.wide, c.high);
  const top = c.foot + c.h * SIDE + c.over;
  // The night over the ground, and beyond it a ridge.
  r.fill(0, 0, c.wide, c.high, g.sky);
  if (c.place === "fell") {
    for (let i = 0; i < c.wide / 4; i++) r.fill(noise(i, 5) % c.wide, top + 8 + (noise(i) % Math.max(1, c.high - top - 8)), 1, 1, i % 5 ? I.mist : I.moon);
    for (let x = -12; x < c.wide; x += 10) r.box(x, top - 12, DEEP + 4, 11, 16 + (noise(x, 23) % 12), 8, g.far, "bed", -3, x);
  }
  const x0 = c.left, y0 = c.foot;
  const px = (at: number) => x0 + (at % c.w) * SIDE;
  const py = (at: number) => y0 + (c.h - 1 - Math.floor(at / c.w)) * SIDE;
  for (const [at, b] of c.blocks.entries()) if ((b.is === "lamp" || b.is === "star") && !b.open) r.lamp(px(at) + SIDE / 2, py(at) + SIDE / 2, -8, b.is === "star" ? 20 : b.near ? 34 : 30);
  if (c.lamp !== null) r.lamp(px(c.lamp) + SIDE / 2, py(c.lamp) + SIDE * 0.7, -8, 46);
  r.lamp(c.sign.x, c.sign.y, -8, 44);
  // The mass: beds of the place's rock from the grass down, a block at a time so its texture never repeats in rows.
  const beds = [g.strata[0]?.[0] ?? g.under, g.under, g.strata[1]?.[0] ?? g.under];
  const bedAt = (y: number) => beds[Math.min(beds.length - 1, Math.floor((top - y - 1) / (SIDE * 2)))]!;
  const inFace = (x: number, y: number) => x >= x0 && x < x0 + c.w * SIDE && y >= y0 && y < y0 + c.h * SIDE;
  for (let y = y0 - Math.ceil(y0 / SIDE) * SIDE; y < top; y += SIDE)
    for (let x = x0 - Math.ceil(x0 / SIDE) * SIDE; x < c.wide; x += SIDE) {
      if (inFace(x + 1, y + 1)) continue;
      const seed = noise(x, y, 7);
      const bed = bedAt(y);
      r.box(x, y, 0, SIDE, Math.min(SIDE, top - y), DEEP, bed, seed % 3 ? "bed" : "rock", -3 - (seed % 2), seed);
      if (seed % 4 === 0) r.box(x + (seed % 13), y + (seed % 11), -2, 7, 5, 3, bed, "rock", -1, seed);
    }
  if (c.place === "fell")
    for (let x = -4; x < c.wide; x += 6) {
      const seed = noise(x, 31), at = Math.floor((x + 3 - x0) / SIDE);
      // A shaft that opens at the grass is open to the sky.
      if (c.over === 0 && at >= 0 && at < c.w && c.blocks[at]!.open) continue;
      r.box(x, top - 2, -1, 7, 4, DEEP + 2, I.turf, "leaf", -1, seed);
      r.box(x + (seed % 4), top - 5, -1, 3, 4, 2, I.turf, "leaf", -3, seed);
    }
  // Her blocks.
  for (const [at, b] of c.blocks.entries()) {
    const x = px(at), y = py(at), seed = noise(at, 3);
    if (b.kind === "solid") {
      r.box(x, y, 0, SIDE, SIDE, DEEP, bedAt(y), seed % 3 ? "bed" : "rock", -3 - (seed % 2), seed);
      continue;
    }
    if (b.kind === "past" && !b.open && b.is === undefined && b.sleep === undefined) {
      r.box(x, y, 0, SIDE, SIDE, DEEP, bedAt(y), "rock", -3, seed);
      continue;
    }
    if (b.is !== undefined && DISHES.has(b.is)) {
      r.box(x, y, DEEP, SIDE, SIDE, 2, g.under, "rock", -6, seed);
      // The table: its stone top, and where a dish was taken a piece out of it.
      r.box(x, y + (b.open ? 0 : 4), -3, SIDE, b.open ? 4 : 5, DEEP + 3, I.granite, "rock", b.open ? -2 : 3, seed);
      if (!b.open) {
        r.box(x + 2, y, -1, 5, 4, DEEP, I.granite, "rock", 0, seed + 1);
        r.box(x + 17, y, -1, 5, 4, DEEP, I.granite, "rock", 0, seed + 2);
        find(r, x, y, b.is);
      }
      continue;
    }
    if (b.open || b.kind === "sleeper" || b.sleep !== undefined || b.kind === "loose") {
      r.box(x, y, DEEP, SIDE, SIDE, 2, g.under, "rock", b.open ? -6 : -8, seed);
      if (!b.open && b.kind === "loose") loose(r, x, y, g.course, b.near, seed);
      if (b.sleep !== undefined && (!b.open || b.sleep.who === "den")) sleeper(r, x, y, b.sleep);
      if (b.mark !== undefined) mark(r, x, y, b.mark);
      continue;
    }
    r.box(x, y, 0, SIDE, SIDE, DEEP, g.course, "rock", b.near ? 0 : -3, seed);
    joint(r, x, y, g.course, b.near);
    if (b.kind === "arrow") arrow(r, x, y);
    if (b.mayMark === true) cracked(r, x, y, g.course, b.near, at);
    if (b.kind === "gold") gold(r, x, y, b.near, b.rich ?? 0.5, seed);
    if (b.is !== undefined) find(r, x, y, b.is);
  }
  // The ring of stones round a shaft's mouth.
  for (const [at, b] of c.blocks.entries())
    if (c.over === 0 && at < c.w && b.open)
      for (const side of [-1, 1]) for (let i = 0; i < 2; i++) r.box(px(at) + (side < 0 ? -9 : SIDE) + (i ? side * -1 : 0), top + 2 + i * 5, -2, 9, 5, 8, I.stone, "rock", -1 - i, at + i + side);
  if (c.ledge !== null) {
    r.box(px(c.ledge), py(c.ledge) - 3, 0, SIDE, 3, DEEP, I.wood, "grain", 0, 2);
    for (const a of [2, SIDE - 5]) r.box(px(c.ledge) + a, py(c.ledge) - 7, 1, 3, 4, 3, I.oak, "grain", -1, a);
  }
  return r;
}
