// The last page's picture (the coordinator, 2026-12-23): the hill cut open like a cake, and in it the dig of this run. Her
// house stands on the grass; the way goes down from it through the three acts' grounds, a gallery to each, and every stop
// she made is hollowed out on it in its order, with whom she felled there, what she did there and what she took from it. The
// line under the way is her health, as thick as it was. Where nothing was dug the rock is closed.
//
// It is drawn front on, as the event's face is (digface.ts), and by parts, so that the page answers before it is there.

import type { Place } from "../shape.tsx";
import { GROUND, INK as I, RUN, tone } from "../skin.tsx";
import { onGrid, tallOf } from "./cast.ts";
import { keepsake } from "./keepsakes.ts";
import { fir, house, lampPost } from "./land.ts";
import { Raster, noise } from "./voxels.ts";

/** What a stop was: a fight, a harder one or the act's boss; a night asleep, at the forge or by the fire; the trader; an event. */
export type Stop = "fight" | "hard" | "boss" | "sleep" | "forge" | "fire" | "trader" | "event";
export type Hollow = {
  /** The act it was dug in, from 0, and its place on the act's way, from 0. */
  readonly act: number;
  readonly row: number;
  readonly stop: Stop;
  /** Her health as she came in and as she left, of her most, 0 to 1. */
  readonly from: number;
  readonly to: number;
  /** The foes felled there, by their art's keys, and those who stood as she fell. */
  readonly felled: readonly string[];
  readonly stood: readonly string[];
  /** The keepsakes she came away with, by their ids. */
  readonly got: readonly string[];
};
export type Dug = { readonly hollows: readonly Hollow[]; readonly won: boolean };
/** The picture in cells: how high the sky is over the grass, and how much closed rock lies under the last gallery. */
export type Frame = { readonly w: number; readonly h: number; readonly sky: number; readonly foot: number };

/** An act's stops before its boss, and the acts. */
export const ROWS = 6;
export const ACTS = 3;
const PLACE: readonly Place[] = ["fell", "salt", "hall"];

/** A hollow's opening, in cells from the picture's left and foot. */
export type Seat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A block of the closed rock, and how far back an open one goes. */
const B = 6;
const DEEP = 12;
const grid = (n: number): number => Math.round(n / B) * B;
/** An act's gallery runs to the right, the next one back to the left. */
const goesRight = (act: number): boolean => act % 2 === 0;

/** Where a stop is hollowed out: a gallery to each act, a step lower at every stop, and the boss's hall at its end. */
export function seatOf({ w, h, sky, foot }: Frame, act: number, row: number): Seat {
  const edge = grid(w * 0.04), slot = (w - 2 * edge) / (ROWS + 1.9), band = (h - sky - foot) / ACTS, top = h - sky - act * band;
  const boss = row >= ROWS, wide = grid(boss ? slot * 1.8 : slot * 0.82), high = grid(band * (boss ? 0.64 : 0.52));
  const first = top - band * 0.14 - grid(band * 0.52), last = top - band * 0.93;
  const across = edge + row * slot + slot * 0.08;
  return { x: grid(goesRight(act) ? across : w - across - wide), y: grid(first + ((last - first) * Math.min(row, ROWS)) / ROWS), w: wide, h: high };
}

const mid = (s: Seat): number => s.x + s.w / 2;
const within = (s: Seat, x: number, y: number): boolean => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
/** A hollow's own shape: its upper corners stand. */
const hollowed = (s: Seat, x: number, y: number): boolean => within(s, x, y) && !(y + B >= s.y + s.h && (x < s.x + B || x + B >= s.x + s.w));

/** The shaft that comes down from the height `from` into an act's first hollow, at its outer edge. */
const shaftInto = (s: Seat, act: number, from: number): Seat => ({ x: goesRight(act) ? s.x : s.x + s.w - 2 * B, y: s.y + s.h - B, w: 2 * B, h: from - s.y - s.h + 2 * B });
/** The low way from a stop to the next of its act. */
function wayTo(a: Seat, b: Seat): Seat {
  const left = a.x < b.x ? a : b, right = a.x < b.x ? b : a, low = Math.min(a.y, b.y);
  return { x: left.x + left.w - B, y: low, w: right.x - left.x - left.w + 2 * B, h: Math.abs(a.y - b.y) + grid(Math.min(a.h, b.h) * 0.45) };
}

/** `from`'s cells set on `r`, its foot's left corner at (x, y), each `dark` steps darker; `lies`: turned onto its back, a tall one along the floor, a long one with its legs up. */
function stamp(r: Raster, from: Raster, x: number, y: number, dark = 0, lies: "along" | "over" | null = null) {
  const [w, h] = lies === "along" ? [from.h, from.w] : [from.w, from.h];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const ink = lies === "along" ? from.pixels[i * from.w + (from.w - h + j)] : from.pixels[(lies === "over" ? j : from.h - 1 - j) * from.w + i];
      const px = Math.round(x) + i, py = Math.round(y) + j;
      if (!ink || px < 0 || px >= r.w || py < 0 || py >= r.h) continue;
      r.pixels[(r.h - 1 - py) * r.w + px] = dark === 0 ? ink : tone(ink, -dark);
    }
}

/** The bed of rock at a height: each act's ground has its own, in three layers. */
function bedAt(f: Frame, y: number): { readonly ink: string; readonly place: Place } {
  const band = (f.h - f.sky - f.foot) / ACTS, deep = (f.h - f.sky - y) / band;
  const act = Math.max(0, Math.min(ACTS - 1, Math.floor(deep)));
  const place = PLACE[act]!, g = GROUND[place], beds = [g.strata[0]?.[0] ?? g.under, g.under, g.strata[1]?.[0] ?? g.under];
  return { ink: beds[Math.floor(((deep - act) * 3) % 3)] ?? g.under, place };
}

/** What stands in a stop that was no fight, on its floor. */
function furnish(r: Raster, s: Seat, stop: Stop) {
  const x = Math.round(mid(s)), y = s.y, u = s.h / 48;
  const put = (a: number, b: number, z: number, w: number, h: number, d: number, ink: string, grain: Parameters<Raster["box"]>[7] = "grain", light = 0) =>
    r.box(Math.round(x + a * u), Math.round(y + b * u), z, Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)), d, ink, grain, light, Math.round(a + b));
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
  } else if (stop === "fire") {
    for (const a of [-12, -4, 4]) put(a, 0, 3, 9, 4, 5, I.oak, "grain", a % 3);
    put(-8, 4, 4, 15, 9, 3, I.amber, "glass", 2);
    put(-5, 7, 3, 9, 11, 3, I.flame, "glass", 2);
    put(-2, 16, 4, 4, 7, 2, I.amber, "glass", 1);
  } else if (stop === "trader") {
    put(-20, 6, 3, 34, 9, 7, I.wood);
    put(-22, 14, 2, 38, 3, 9, I.oak);
    for (const [i, ink] of [I.scarf, I.paper, I.scarf, I.paper, I.scarf].entries()) put(-22 + i * 8, 32, 1, 8, 5, 10, ink, "weave");
    for (const a of [-21, 15]) put(a, 15, 3, 2, 18, 2, I.oak);
    for (const [a, ink] of [[-16, I.crown], [-7, I.bluesilver], [2, I.moss]] as const) put(a, 17, 3, 6, 6, 5, ink, "steel");
    for (const a of [-17, 6]) put(a, 0, 1, 9, 9, 2, I.bark, "end");
  } else if (stop === "event") {
    put(-3, 0, 4, 5, 26, 4, I.oak);
    put(-15, 18, 3, 30, 11, 3, I.wood, "grain", 1);
    put(-2, 20, 2, 4, 5, 1, I.coal);
    put(-2, 26, 2, 4, 2, 1, I.coal);
  }
}

/** The King's seat with nobody in it, his crown on the step. */
function seat(r: Raster, s: Seat) {
  const x = Math.round(mid(s)), y = s.y, u = s.h / 60;
  const put = (a: number, b: number, z: number, w: number, h: number, d: number, ink: string, grain: Parameters<Raster["box"]>[7] = "rock", light = 0) =>
    r.box(Math.round(x + a * u), Math.round(y + b * u), z, Math.round(w * u), Math.round(h * u), d, ink, grain, light, Math.round(a + b));
  put(-34, 0, 1, 68, 5, 11, I.granite);
  put(-26, 5, 3, 52, 5, 9, I.granite, "rock", 1);
  put(-15, 10, 8, 30, 44, 4, I.wine, "rock", 1);
  for (const a of [-18, 13]) put(a, 10, 4, 5, 17, 8, I.tile, "rock", 1);
  put(-13, 10, 4, 26, 8, 7, I.tile, "rock", 2);
  put(-10, 18, 5, 20, 3, 5, I.dress, "weave", 1);
  for (const [i, a] of [-15, -4, 8].entries()) put(a, 54, 8, 7, i === 1 ? 7 : 4, 3, I.crown, "steel");
  put(24, 5, 1, 12, 4, 5, I.crown, "steel", 1);
  for (const a of [24, 29, 34]) put(a, 9, 1, 2, 3, 2, I.crown, "steel", 2);
}

/** How high a figure of a stop stands: as large beside another as on the fight's stage, and none over its hall. */
const cellsOf = (key: string, s: Seat, boss: boolean): number => Math.max(8, Math.round(Math.min(s.h * (boss ? 0.86 : 0.8), (tallOf(key) * s.h) / (boss ? 64 : 52))));

/** The foes of a stop: the felled on their backs along the floor, whoever felled her on his feet over them. */
function foes(r: Raster, s: Seat, o: Hollow, seated: boolean) {
  const boss = o.stop === "boss", lie = o.felled.slice(-7), left = s.x + 3, wide = s.w - 6;
  // Along the whole floor; before the King's empty seat, at its two sides; behind whoever stands, at the back.
  const spot = (i: number): number => (lie.length === 1 ? (o.stood.length > 0 ? 0.1 : 0.5) : i / (lie.length - 1));
  lie.forEach((key, i) => {
    let pic = onGrid(key, "idle", cellsOf(key, s, boss));
    const along = pic.h > pic.w, most = lie.length === 1 ? wide * 0.8 : (wide / lie.length) * 1.25, long = along ? pic.h : pic.w;
    if (long > most) pic = onGrid(key, "idle", Math.max(6, Math.floor((pic.h * most) / long)));
    const across = along ? pic.h : pic.w, u = spot(i), at = seated ? (u < 0.5 ? u * 0.5 : 1 - (1 - u) * 0.5) : u;
    stamp(r, pic, left + (wide - across) * at, s.y + 1 + (lie.length > 3 ? (i % 2) * 4 : 0), 1, along ? "along" : "over");
  });
  o.stood.forEach((key, i) => {
    const pic = onGrid(key, "idle", cellsOf(key, s, boss));
    const x = s.x + s.w * ((i + 1) / (o.stood.length + 1)) - pic.w / 2;
    stamp(r, pic, Math.max(s.x, Math.min(s.x + s.w - pic.w, x)), s.y + 1);
  });
}

/** Her health along the way, under its floors and beside its ladders: a groove as wide as her most, and in it what she had. */
function health(r: Raster, f: Frame, dug: Dug, seats: readonly Seat[], top: number) {
  const most = 7, gap = 4, far = most + 4;
  const at = (x: number, y: number, n: number, up: boolean) => {
    const t = n <= 0 ? 0 : Math.max(1, Math.round(n * most)), o = Math.floor((most - t) / 2);
    if (up) {
      r.fill(x - 1, y, most + 2, 1, I.coal);
      r.fill(x + o, y, t, 1, I.health);
    } else {
      r.fill(x, y - 1, 1, most + 2, I.coal);
      r.fill(x, y + o, 1, t, I.health);
    }
  };
  const beside = (act: number): number => { const s = seatOf(f, act, 0); return goesRight(act) ? s.x - far : s.x + s.w + far - most; };
  let x = beside(0), y = top;
  seats.forEach((s, i) => {
    const o = dug.hollows[i]!, next = seats[i + 1], dir = goesRight(o.act) ? 1 : -1, line = s.y - most - gap;
    for (; y > line; y--) at(x, y, o.from, true);
    // Along this stop's floor, thinner by what it took of her.
    const to = dir > 0 ? s.x + s.w : s.x, from = x, long = Math.abs(to - from) || 1;
    for (; x !== to; x += dir) at(x, line, o.from + (o.to - o.from) * Math.min(1, (Math.abs(x - from) / long) * 1.05), false);
    if (next === undefined) return;
    const after = dug.hollows[i + 1]!, on = after.act !== o.act ? beside(after.act) : Math.round((x + (dir > 0 ? next.x : next.x + next.w)) / 2);
    for (; x !== on; x += Math.sign(on - x)) at(x, line, o.to, false);
    y = line;
  });
}

/** How high the grass is at a column: the hill falls away to the right as the first gallery does. */
function grassAt(f: Frame, x: number): number {
  const band = (f.h - f.sky - f.foot) / ACTS, u = Math.max(0, Math.min(1, (x / f.w - 0.22) / 0.5));
  return grid(f.h - f.sky) - grid(band * 0.24 * u * u * (3 - 2 * u));
}

/** The picture, a part at each step. */
export function* lastDig(f: Frame, dug: Dug): Generator<void, Raster> {
  const { w, h } = f, r = new Raster(w, h), top = grassAt(f, 0), final = dug.hollows.length - 1;
  const seats = dug.hollows.map((o) => seatOf(f, o.act, o.row));
  // The sky: morning over a house that stands, night over one the miners got past.
  r.fill(0, 0, w, h, dug.won ? RUN.sky : GROUND.fell.sky);
  if (!dug.won) for (let i = 0; i < w / 5; i++) r.fill(noise(i, 5) % w, top + 14 + (noise(i) % Math.max(1, f.sky - 14)), 1, 1, i % 5 ? I.mist : I.moon);
  for (let x = -12; x < w; x += 10) r.box(x, grassAt(f, x) - 20, 34, 11, 26 + (noise(x, 23) % 12), 8, dug.won ? I.hill : GROUND.fell.far, "bed", -3, x);
  yield;
  // The way down from the house, and every opening after it.
  const shafts = seats.flatMap((s, i) => (i === 0 ? [shaftInto(s, 0, top - B)] : dug.hollows[i]!.act !== dug.hollows[i - 1]!.act ? [shaftInto(s, dug.hollows[i]!.act, seats[i - 1]!.y)] : []));
  const ways = seats.flatMap((s, i) => (i > 0 && dug.hollows[i]!.act === dug.hollows[i - 1]!.act ? [wayTo(seats[i - 1]!, s)] : []));
  const isOpen = (x: number, y: number): boolean => seats.some((s) => hollowed(s, x, y)) || [...shafts, ...ways].some((s) => within(s, x, y));
  // The halls she did not reach, whose shapes show in the rock.
  const at = dug.hollows.at(-1), shut: Seat[] = [];
  for (let act = 0; act < ACTS; act++) for (let row = 0; row <= ROWS; row++) if (at === undefined || act > at.act || (act === at.act && row > at.row)) shut.push(seatOf(f, act, row));
  const rows = Math.ceil(top / B);
  // The rock first, unlit; then what is open, by the lamp she hung in it.
  for (let j = 0; j < rows; j++) {
    const y = j * B;
    for (let x = 0; x < w; x += B) {
      if (y >= grassAt(f, x) || isOpen(x, y)) continue;
      const seed = noise(x, y, 7), { ink } = bedAt(f, y);
      r.box(x, y, 0, B, B, DEEP, ink, seed % 3 ? "bed" : "rock", shut.some((s) => hollowed(s, x, y)) ? -7 : -1 - (seed % 2), seed);
    }
    if (j % 4 === 3) yield;
  }
  seats.forEach((s, i) => r.lamp(mid(s), s.y + s.h * 0.6, DEEP - 3, s.w * (!dug.won && i === final ? 1.1 : s.w > s.h * 2.4 ? 0.62 : 0.72)));
  for (let j = 0; j < rows; j++) {
    const y = j * B;
    for (let x = 0; x < w; x += B) if (isOpen(x, y)) r.box(x, y, DEEP, B, B, 2, GROUND[bedAt(f, y).place].course, "rock", !dug.won && within(seats[final]!, x, y) ? -5 : -8, noise(x, y, 7));
    if (j % 8 === 7) yield;
  }
  const mouth = shafts[0];
  for (let x = -6; x < w; x += 6) {
    const seed = noise(x, 31), y = grassAt(f, x + 3);
    if (mouth !== undefined && x + 6 > mouth.x && x < mouth.x + mouth.w) continue;
    r.box(x, y - 2, -1, 6, 4, DEEP + 20, I.turf, "leaf", dug.won ? 1 : -1, seed);
    r.box(x + (seed % 4), y - 4, -1, 3, 4, 2, I.turf, "leaf", -2, seed);
  }
  // The ladders down the shafts, and the ring of stones at the mouth.
  for (const [i, s] of shafts.entries()) {
    const under = i === 0 ? seats[0]! : seats[dug.hollows.findIndex((o) => o.act === i)]!, high = s.y + s.h - under.y + (i === 0 ? 2 : 6);
    for (const a of [2, 9]) r.box(s.x + a, under.y, 5, 1, high, 2, I.oak, "grain");
    for (let y = under.y + 3; y < under.y + high - 1; y += 5) r.box(s.x + 2, y, 4, 8, 1, 2, I.ash, "grain", 1);
  }
  const u = Math.max(1, Math.round(f.sky / 48));
  if (mouth !== undefined) for (const side of [0, 1]) for (let i = 0; i < 2; i++) r.box(mouth.x + (side ? 2 * B - i : i - 7), top + 1 + i * 4, -1, 7, 4, 8, I.stone, "rock", -i, i + side);
  house(r, grid(w * 0.04) + 2 * B + 16 * u, top + 2, 6, u);
  lampPost(r, grid(w * 0.04) + 2 * B + 52 * u, top + 2, 6, u);
  for (const [i, a] of [0.3, 0.34, 0.9, 0.945, 0.985].entries()) fir(r, Math.round(w * a), grassAt(f, w * a) + 1, 10, u + (i % 2), i, dug.won ? 0 : -2);
  yield;
  // Each hollow's floor and what is in it.
  const kings = (o: Hollow): boolean => dug.won && o.stop === "boss" && o.act === ACTS - 1;
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    r.box(s.x, s.y - 2, -1, s.w, 3, DEEP + 1, GROUND[bedAt(f, s.y + 2).place].course, "rock", 0, i);
    if (kings(o)) seat(r, s);
    else furnish(r, s, o.stop);
  }
  yield;
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    foes(r, s, o, kings(o));
    // What she took from it hangs at its top corner.
    o.got.slice(0, 2).forEach((id, k) => {
      const pic = keepsake(id.replace(/^delve_/, ""), 0.7);
      if (pic === null) return;
      const x = s.x + s.w - B - pic.w - 1 - k * 22, y = s.y + s.h - pic.h - 7;
      r.fill(Math.round(x + pic.w / 2), y + pic.h - 2, 1, 9, I.ash);
      stamp(r, pic, x, y);
    });
    yield;
  }
  if (seats.length > 0) health(r, f, dug, seats, top - 2);
  return r;
}
