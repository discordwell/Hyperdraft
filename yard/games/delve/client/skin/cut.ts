// The hill cut open, as the last page (lastdig.ts) and the act's map (hillmap.ts) both draw it: how a room is hollowed out
// of the rock in blocks, what stands in it by what was done there, and the foes who lie in it.

import { LIES } from "../foe-looks.ts";
import type { Place } from "../shape.tsx";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { eventThings, knownEvent } from "./cards.ts";
import { onGrid, tallOf } from "./cast.ts";
import { inRun, isKing, ownSeat } from "./remains.ts";
import { Raster, noise } from "./voxels.ts";

/** Each act's place, and its ground's three beds of rock from the top down. */
export const PLACE: readonly Place[] = ["fell", "salt", "hall"];
export function bedsOf(act: number): readonly [string, string, string] {
  const g = GROUND[PLACE[act]!];
  return [g.strata[0]?.[0] ?? g.under, g.under, g.strata[1]?.[0] ?? g.under];
}

/** What a stop was: a fight, a harder one or the act's boss; a night asleep, at the forge or by the fire; the trader; an event. */
export type Stop = "fight" | "hard" | "boss" | "sleep" | "forge" | "fire" | "trader" | "event";

/** A hollow's opening, in cells from the picture's left and foot. */
export type Seat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A block of the closed rock, and how far back an open one goes. */
export const B = 6;
export const DEEP = 12;
export const grid = (n: number): number => Math.round(n / B) * B;

export const mid = (s: Seat): number => s.x + s.w / 2;
export const within = (s: Seat, x: number, y: number): boolean => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
/** A hollow's own shape: its upper corners stand. */
export const hollowed = (s: Seat, x: number, y: number): boolean => within(s, x, y) && !(y + B >= s.y + s.h && (x < s.x + B || x + B >= s.x + s.w));

/** `from`'s cells set on `r`, its foot's left corner at (x, y), each in the ink `as` makes of it; none where that is null. */
export function stamp(r: Raster, from: Raster, x: number, y: number, as: (ink: string, x: number, y: number) => string | null = (ink) => ink) {
  const left = Math.round(x), foot = Math.round(y);
  for (let j = 0; j < from.h; j++)
    for (let i = 0; i < from.w; i++) {
      const ink = from.pixels[(from.h - 1 - j) * from.w + i], px = left + i, py = foot + j;
      if (!ink || px < 0 || px >= r.w || py < 0 || py >= r.h) continue;
      const set = as(ink, px, py);
      if (set !== null) r.pixels[(r.h - 1 - py) * r.w + px] = set;
    }
}
export const darker = (steps: number) => (ink: string): string => tone(ink, -steps);
/** How light an ink is, 0 to 1. */
export const lightOf = (ink: string): number => {
  const c = parseInt(ink.slice(1), 16);
  return (0.3 * (c >> 16) + 0.6 * ((c >> 8) & 255) + 0.1 * (c & 255)) / 255;
};

/** What stands in a stop that was no fight, on its floor. */
export function furnish(r: Raster, s: Seat, stop: Stop, event = "") {
  const x = Math.round(mid(s)), y = s.y, u = s.h / 48;
  const put = (a: number, b: number, z: number, w: number, h: number, d: number, ink: string, grain: Parameters<Raster["box"]>[7] = "grain", light = 0) =>
    r.box(Math.round(x + a * u), Math.round(y + b * u), z, Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)), d, ink, grain, light, Math.round(a + b));
  const burns = (a: number, b: number, w: number, h: number) => r.lives("fire", Math.round(x + a * u), Math.round(y + b * u), 2, Math.round(w * u), Math.round(h * u), 4);
  if (stop === "sleep") {
    put(-22, 0, 2, 3, 20, 3, I.oak);
    put(18, 0, 2, 3, 14, 3, I.oak);
    put(-22, 5, 2, 43, 4, 9, I.wood);
    put(-19, 9, 2, 37, 4, 8, I.paperDim, "weave");
    put(-8, 10, 1, 27, 5, 9, I.dress, "weave", 1);
    put(-18, 13, 3, 9, 4, 6, I.paper, "weave");
  } else if (stop === "forge") {
    put(-8, 0, 3, 16, 9, 7, I.oak);
    put(-6, 9, 3, 12, 4, 6, I.basalt, "steel");
    put(-13, 13, 2, 26, 7, 7, I.iron, "steel", 1);
    put(-19, 15, 3, 7, 4, 5, I.iron, "steel");
    put(15, 0, 4, 12, 16, 6, I.granite, "rock");
    put(17, 5, 3, 8, 7, 2, I.amber, "glass", 3);
    put(19, 6, 2, 4, 4, 2, I.flame, "glass", 3);
    burns(17, 5, 8, 9);
  } else if (stop === "fire") {
    for (const a of [-12, -4, 4]) put(a, 0, 3, 9, 4, 5, I.oak, "grain", a % 3);
    put(-8, 4, 4, 15, 9, 3, I.amber, "glass", 2);
    put(-5, 7, 3, 9, 11, 3, I.flame, "glass", 2);
    put(-2, 16, 4, 4, 7, 2, I.amber, "glass", 1);
    burns(-8, 4, 15, 20);
  } else if (stop === "trader") {
    put(-20, 6, 3, 34, 9, 7, I.wood);
    put(-22, 14, 2, 38, 3, 9, I.oak);
    for (const [i, ink] of [I.scarf, I.paper, I.scarf, I.paper, I.scarf].entries()) put(-22 + i * 8, 32, 1, 8, 5, 10, ink, "weave");
    for (const a of [-21, 15]) put(a, 15, 3, 2, 18, 2, I.oak);
    for (const [a, ink] of [[-16, I.crown], [-7, I.bluesilver], [2, I.moss]] as const) put(a, 17, 3, 6, 6, 5, ink, "steel");
    for (const a of [-17, 6]) put(a, 0, 1, 9, 9, 2, I.bark, "end");
  } else if (stop === "event" && knownEvent(event)) {
    // One that an older run does not name leaves its room empty (2026-12-23, as asked: "nothing invented").
    const things = eventThings(event, u * 1.1), gap = Math.max(2, Math.round((s.w - things.reduce((n, t) => n + t.w, 0)) / (things.length + 1)));
    let at = s.x + gap;
    for (const t of things) {
      stamp(r, t, at, y + 2);
      at += t.w + gap;
    }
  }
}

/** The King's seat with nobody in it. */
export function seat(r: Raster, s: Seat) {
  const x = Math.round(mid(s)), y = s.y, u = s.h / 64;
  const put = (a: number, b: number, z: number, w: number, h: number, d: number, ink: string, grain: Parameters<Raster["box"]>[7] = "rock", light = 0) =>
    r.box(Math.round(x + a * u), Math.round(y + b * u), z, Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)), d, ink, grain, light, Math.round(a + b));
  put(-34, 0, 1, 68, 5, 11, I.granite);
  put(-26, 5, 3, 52, 5, 9, I.granite, "rock", 1);
  put(-15, 10, 8, 30, 44, 4, I.wine, "rock", 1);
  for (const a of [-18, 13]) put(a, 10, 4, 5, 17, 8, I.tile, "rock", 1);
  put(-13, 10, 4, 26, 8, 7, I.tile, "rock", 2);
  put(-10, 18, 5, 20, 3, 5, I.dress, "weave", 1);
  for (const [i, a] of [-15, -4, 8].entries()) put(a, 54, 8, 7, i === 1 ? 7 : 4, 3, I.crown, "steel");
}

/** How high a figure of a stop stands: as large beside another as on the fight's stage, and none over its hall. */
export const cellsOf = (key: string, s: Seat, boss: boolean): number => Math.max(8, Math.round(Math.min(s.h * (boss ? 0.86 : 0.8), s.w * 0.8, (tallOf(key) * s.h) / (boss ? 64 : 52))));

/** The foes of a stop: the felled along its floor, lying as the fight lays them; whoever felled her on his feet over them. */
export function foes(r: Raster, s: Seat, o: { readonly stop: Stop; readonly felled: readonly string[]; readonly stood: readonly string[] }, seated: boolean) {
  // The King last, whose place that is: a run names the felled in the order they came, and whoever came to him after lay large where he should (2026-12-27).
  const down = seated ? [...o.felled.filter((key) => !isKing(key)), ...o.felled.filter(isKing)] : o.felled;
  const boss = o.stop === "boss", lie = down.slice(-7), left = s.x + 2, wide = s.w - 4, own = seated && ownSeat(lie);
  // Along the whole floor; before the King's empty seat, he on one side of it and his folk on the other, and where what is left of his own lies, that in the middle or beside them; behind whoever stands, at the back.
  const last = lie.length - 1, spot = (i: number): number => (last === 0 ? (o.stood.length > 0 ? 0.05 : seated && !own ? 1 : 0.5) : seated && i < last ? (0.2 * i) / last : i / last);
  const roomOf = (i: number): number => (own && i === last ? wide * (last === 0 ? 0.9 : 0.64) : seated ? wide * 0.31 : lie.length === 1 ? wide * 0.9 : (wide / lie.length) * 1.3);
  lie.forEach((key, i) => {
    const room = roomOf(i), cells = cellsOf(key, s, boss), lying = (tall: number) => inRun(key, tall / tallOf(key)) ?? onGrid(`${key}+${LIES}`, "defeat", tall);
    let pic = lying(cells);
    if (pic.w > room) pic = lying(Math.max(8, Math.floor((cells * room) / pic.w)));
    stamp(r, pic, left + (wide - pic.w) * spot(i), s.y + 1 + (lie.length > 3 ? (1 - (i % 2)) * 4 : 0), darker(1));
  });
  // The one who felled her in front, in the middle; the others behind, at the sides.
  const spots = [0.5, 0.14, 0.86, 0.32, 0.68];
  for (const [i, key] of [...o.stood.slice(0, spots.length).entries()].reverse()) {
    const cells = Math.round(cellsOf(key, s, boss) * (i === 0 ? 1 : 0.82)), wide = s.w * (o.stood.length === 1 ? 0.95 : i === 0 ? 0.6 : 0.5);
    let pic = onGrid(key, "idle", cells);
    if (pic.w > wide) pic = onGrid(key, "idle", Math.max(8, Math.floor((cells * wide) / pic.w)));
    const x = s.x + s.w * (o.stood.length === 1 ? 0.56 : spots[i]!) - pic.w / 2;
    stamp(r, pic, Math.max(s.x, Math.min(s.x + s.w - pic.w, x)), s.y + 1 + (i === 0 ? 0 : 2), darker(i === 0 ? 0 : 2));
  }
}

/** A closed room: the rock over it is thin in places, more of them in the middle and none at the rim; and what waits there, `dim`, is a darker shape behind it. */
export function thinRock(r: Raster, s: Seat, bed: string, dim: Raster | null = null) {
  const thin = (x: number, y: number): boolean => {
    const a = Math.floor((x - s.x) / B), b = Math.floor((y - s.y) / B), u = (a + 0.5) / (s.w / B) - 0.5, v = (b + 0.5) / (s.h / B) - 0.45;
    return hollowed(s, s.x + a * B, s.y + b * B) && noise(s.x + a, s.y + b, 41) % 100 < 128 - 330 * (u * u + v * v);
  };
  for (let y = s.y; y < s.y + s.h; y += B) for (let x = s.x; x < s.x + s.w; x += B) if (thin(x, y)) r.fill(x, y, B, B, tone(bed, -8));
  // One dark ink in three steps: enough for horns or a tail, too little for a name.
  if (dim !== null) stamp(r, dim, s.x, s.y, (ink, x, y) => (thin(x, y) ? tone(bed, -5 + Math.min(2, Math.floor(lightOf(ink) * 3.4))) : null));
}
