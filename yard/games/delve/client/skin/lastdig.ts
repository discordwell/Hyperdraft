// The last page's picture (the coordinator, 2026-12-23): the hill cut open like a cake, and in it the dig of this run. Her
// house stands on the grass; the way goes down from it through the three acts' grounds, a gallery to each, and every stop
// she made is hollowed out on it in its order, with whom she felled there, what she did there and what she took from it. The
// line under the way is her health, as thick as it was. Where nothing was dug the rock is closed, and a little of what
// waits there shows through it, dark on dark.
//
// It is drawn front on, as the event's face is (digface.ts), and by parts, so that the page answers before it is there.

import { LIES } from "../foe-looks.ts";
import type { Place } from "../shape.tsx";
import { GROUND, INK as I, RUN, tone } from "../skin.tsx";
import { eventThings } from "./cards.ts";
import { onGrid, tallOf } from "./cast.ts";
import { implement } from "./equipment.ts";
import { keepsake } from "./keepsakes.ts";
import { fir, house, lampPost } from "./land.ts";
import { Raster, noise } from "./voxels.ts";

/** What a stop was: a fight, a harder one or the act's boss; a night asleep, at the forge or by the fire; the trader; an event. */
export type Stop = "fight" | "hard" | "boss" | "sleep" | "forge" | "fire" | "trader" | "event";
/** A place on the way: its act, from 0, and its row on the act's way, from 0. */
type At = { readonly act: number; readonly row: number };
export type Hollow = At & {
  readonly stop: Stop;
  /** Her health as she came in and as she left, of her most, 0 to 1; null where the run does not know it. */
  readonly from: number | null;
  readonly to: number | null;
  /** The foes felled there, by their art's keys, and those who stood as she fell, the one who felled her first. */
  readonly felled: readonly string[];
  readonly stood: readonly string[];
  /** The keepsakes she came away with, by their ids. */
  readonly got: readonly string[];
  /** Which event it was. */
  readonly event?: string;
};
/** A hall she did not reach: what waits in it, by its art's keys, first the largest. */
export type Shut = At & { readonly stop: Stop; readonly waits: readonly string[] };
export type Dug = { readonly hollows: readonly Hollow[]; readonly shut: readonly Shut[]; readonly won: boolean };
/** The picture in cells: how high the sky is over the grass, how much closed rock lies under the last gallery, and the deepest act she reached, from 0. */
export type Frame = { readonly w: number; readonly h: number; readonly sky: number; readonly foot: number; readonly reached: number };

/** An act's stops before its boss, and the acts. */
export const ROWS = 6;
export const ACTS = 3;
const PLACE: readonly Place[] = ["fell", "salt", "hall"];
/** How high the ground of an act she never reached is beside one she did. */
const CLOSED = 0.5;

/** A hollow's opening, in cells from the picture's left and foot. */
export type Seat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** A block of the closed rock, and how far back an open one goes. */
const B = 6;
const DEEP = 12;
const grid = (n: number): number => Math.round(n / B) * B;
/** An act's gallery runs to the right, the next one back to the left. */
const goesRight = (act: number): boolean => act % 2 === 0;

/** The ground of an act: its top from the picture's foot, and how high it is. */
function bandOf({ h, sky, foot, reached }: Frame, act: number): { readonly top: number; readonly high: number } {
  const share = Array.from({ length: ACTS }, (_, a) => (a <= reached ? 1 : CLOSED)), sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const each = (h - sky - foot) / sum(share);
  return { top: h - sky - sum(share.slice(0, act)) * each, high: share[act]! * each };
}

/** Where a stop is hollowed out: a gallery to each act, a step lower at every stop, and the boss's hall at its end. */
export function seatOf(f: Frame, act: number, row: number): Seat {
  const { w } = f, { top, high: band } = bandOf(f, act), edge = grid(w * 0.04), slot = (w - 2 * edge) / (ROWS + 1.9);
  const boss = row >= ROWS, high = Math.max(3 * B, grid(band * (boss ? 0.64 : 0.54))), room = boss ? slot * 1.8 : slot * 0.84;
  const wide = Math.max(4 * B, grid(Math.min(room, high * 2.6)));
  const first = top - band * 0.13 - Math.max(3 * B, grid(band * 0.54)), last = top - band * 0.92;
  const across = edge + row * slot + slot * 0.08 + (room - wide) / 2;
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

/** `from`'s cells set on `r`, its foot's left corner at (x, y), each in the ink `as` makes of it; none where that is null. */
function stamp(r: Raster, from: Raster, x: number, y: number, as: (ink: string, x: number, y: number) => string | null = (ink) => ink) {
  const left = Math.round(x), foot = Math.round(y);
  for (let j = 0; j < from.h; j++)
    for (let i = 0; i < from.w; i++) {
      const ink = from.pixels[(from.h - 1 - j) * from.w + i], px = left + i, py = foot + j;
      if (!ink || px < 0 || px >= r.w || py < 0 || py >= r.h) continue;
      const set = as(ink, px, py);
      if (set !== null) r.pixels[(r.h - 1 - py) * r.w + px] = set;
    }
}
const darker = (steps: number) => (ink: string): string => tone(ink, -steps);
/** How light an ink is, 0 to 1. */
const lightOf = (ink: string): number => {
  const c = parseInt(ink.slice(1), 16);
  return (0.3 * (c >> 16) + 0.6 * ((c >> 8) & 255) + 0.1 * (c & 255)) / 255;
};

/** The bed of rock at a height: each act's ground has its own, in three layers. */
function bedAt(f: Frame, y: number): { readonly ink: string; readonly place: Place } {
  let act = 0;
  while (act < ACTS - 1 && y < bandOf(f, act + 1).top) act++;
  const { top, high } = bandOf(f, act), place = PLACE[act]!, g = GROUND[place], beds = [g.strata[0]?.[0] ?? g.under, g.under, g.strata[1]?.[0] ?? g.under];
  return { ink: beds[Math.max(0, Math.floor(((top - y) / high) * 3)) % 3] ?? g.under, place };
}

/** What stands in a stop that was no fight, on its floor. */
function furnish(r: Raster, s: Seat, stop: Stop, event = "") {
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
    const things = eventThings(event, u * 1.1), gap = Math.max(2, Math.round((s.w - things.reduce((n, t) => n + t.w, 0)) / (things.length + 1)));
    let at = s.x + gap;
    for (const t of things) {
      stamp(r, t, at, y + 2);
      at += t.w + gap;
    }
  }
}

/** The King's seat with nobody in it. */
function seat(r: Raster, s: Seat) {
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
const cellsOf = (key: string, s: Seat, boss: boolean): number => Math.max(8, Math.round(Math.min(s.h * (boss ? 0.86 : 0.8), s.w * 0.8, (tallOf(key) * s.h) / (boss ? 64 : 52))));

/** The foes of a stop: the felled along its floor, lying as the fight lays them; whoever felled her on his feet over them. */
function foes(r: Raster, s: Seat, o: Hollow, seated: boolean) {
  const boss = o.stop === "boss", lie = o.felled.slice(-7), left = s.x + 2, wide = s.w - 4;
  // Along the whole floor; before the King's empty seat, he on one side of it and his folk on the other; behind whoever stands, at the back.
  const last = lie.length - 1, spot = (i: number): number => (last === 0 ? (o.stood.length > 0 ? 0.05 : seated ? 1 : 0.5) : seated && i < last ? (0.2 * i) / last : i / last);
  const room = seated ? wide * 0.31 : lie.length === 1 ? wide * 0.9 : (wide / lie.length) * 1.3;
  lie.forEach((key, i) => {
    const cells = cellsOf(key, s, boss), lies = `${key}+${LIES}`;
    let pic = onGrid(lies, "defeat", cells);
    if (pic.w > room) pic = onGrid(lies, "defeat", Math.max(8, Math.floor((cells * room) / pic.w)));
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

/** A hall she did not reach: the rock over it is thin in places, and what waits there is a darker shape behind it. */
function waiting(r: Raster, f: Frame, s: Seat, o: Shut) {
  const { ink: bed } = bedAt(f, s.y + s.h / 2), dim = new Raster(s.w, s.h), at: Seat = { x: 0, y: 0, w: s.w, h: s.h };
  if (o.stop === "boss" && o.act === ACTS - 1) seat(dim, at);
  else if (o.waits.length === 0) furnish(dim, at, o.stop);
  else {
    const boss = o.stop === "boss", n = boss ? 1 : Math.min(o.waits.length, s.w > s.h * 1.5 ? 2 : 1);
    o.waits.slice(0, n).forEach((key, i) => {
      const pic = onGrid(key, "idle", cellsOf(key, at, boss));
      stamp(dim, pic, s.w * ((i + 1) / (n + 1)) - pic.w / 2, 1);
    });
  }
  // The thin places: more of them in the middle, none at the rim.
  const thin = (x: number, y: number): boolean => {
    const a = Math.floor((x - s.x) / B), b = Math.floor((y - s.y) / B), u = (a + 0.5) / (s.w / B) - 0.5, v = (b + 0.5) / (s.h / B) - 0.45;
    return hollowed(s, s.x + a * B, s.y + b * B) && noise(s.x + a, s.y + b, 41) % 100 < 128 - 330 * (u * u + v * v);
  };
  for (let y = s.y; y < s.y + s.h; y += B) for (let x = s.x; x < s.x + s.w; x += B) if (thin(x, y)) r.fill(x, y, B, B, tone(bed, -8));
  // One dark ink in three steps: enough for horns or a tail, too little for a name.
  stamp(r, dim, s.x, s.y, (ink, x, y) => (thin(x, y) ? tone(bed, -5 + Math.min(2, Math.floor(lightOf(ink) * 3.4))) : null));
}

/** Her health along the way, under its floors and beside its ladders: a groove as wide as her most, and in it what she had. */
function health(r: Raster, f: Frame, dug: Dug, seats: readonly Seat[], top: number) {
  const low = bandOf(f, 0).high < 48, most = low ? 5 : 7, half = most >> 1, gap = low ? 3 : 4;
  const beside = (act: number): number => {
    const s = seatOf(f, act, 0);
    return goesRight(act) ? s.x - gap - half : s.x + s.w + gap + half;
  };
  // Every cell the line runs through, and her health there.
  const line: { readonly x: number; readonly y: number; readonly n: number }[] = [];
  let x = 0, y = 0, knew = false;
  /** On to a place straight across or straight down from here, her health `n` of the part of it done. */
  const to = (tx: number, ty: number, n: (done: number) => number) => {
    const long = Math.abs(tx - x) + Math.abs(ty - y);
    for (let i = 1; i <= long; i++) {
      x += Math.sign(tx - x);
      y += Math.sign(ty - y);
      line.push({ x, y, n: n(i / long) });
    }
  };
  seats.forEach((s, i) => {
    const { act, from, to: left } = dug.hollows[i]!, right = goesRight(act), floor = s.y - gap - half;
    if (from === null || left === null) {
      knew = false;
      return;
    }
    const still = () => from, enter = right ? s.x : s.x + s.w;
    if (!knew) [x, y] = [beside(act), i === 0 ? top : s.y + s.h];
    else to(dug.hollows[i - 1]!.act === act ? enter - (right ? B : -B) : beside(act), y, still);
    to(x, floor, still);
    to(enter, floor, still);
    to(right ? s.x + s.w : s.x, floor, (u) => from + (left - from) * Math.min(1, u * 1.05));
    knew = true;
  });
  for (const p of line) r.fill(p.x - half - 1, p.y - half - 1, most + 2, most + 2, I.coal);
  for (const p of line) {
    const t = p.n <= 0 ? 0 : Math.max(1, Math.round(p.n * most));
    if (t > 0) r.fill(p.x - (t >> 1), p.y - (t >> 1), t, t, I.health);
  }
}

/** How high the grass is at a column: the hill falls away to the right as the first gallery does. */
function grassAt(f: Frame, x: number): number {
  const { top, high } = bandOf(f, 0), u = Math.max(0, Math.min(1, (x / f.w - 0.22) / 0.5));
  return grid(top) - grid(high * 0.22 * u * u * (3 - 2 * u));
}

/** The picture, a part at each step. */
export function* lastDig(f: Frame, dug: Dug): Generator<void, Raster> {
  const { w, h } = f, r = new Raster(w, h), top = grassAt(f, 0), final = dug.hollows.length - 1;
  const seats = dug.hollows.map((o) => seatOf(f, o.act, o.row)), closed = dug.shut.map((o) => seatOf(f, o.act, o.row));
  // The sky: morning over a house that stands, night over one the miners got past.
  r.fill(0, 0, w, h, dug.won ? RUN.sky : GROUND.fell.sky);
  if (!dug.won) for (let i = 0; i < w / 9; i++) r.fill(noise(i, 5) % w, top + 14 + (noise(i) % Math.max(1, f.sky - 14)), 1, 1, i % 5 ? I.mist : I.moon);
  for (let x = -12; x < w; x += 10) r.box(x, grassAt(f, x) - 20, 34, 11, 20 + Math.round((6 + (noise(x, 23) % 12)) * Math.min(1, f.sky / 80)), 8, dug.won ? I.hill : GROUND.fell.far, "bed", -3, x);
  yield;
  // The way down from the house, and every opening after it: into each act by a shaft, and on from stop to stop.
  const shafts: { readonly way: Seat; readonly floor: number }[] = [], ways: Seat[] = [];
  seats.forEach((s, i) => {
    const { act } = dug.hollows[i]!, was = seats[i - 1];
    if (was !== undefined && dug.hollows[i - 1]!.act === act) ways.push(wayTo(was, s));
    else shafts.push({ way: shaftInto(s, act, was?.y ?? top - B), floor: s.y });
  });
  const isOpen = (x: number, y: number): boolean => seats.some((s) => hollowed(s, x, y)) || shafts.some((s) => within(s.way, x, y)) || ways.some((s) => within(s, x, y));
  const rows = Math.ceil(top / B);
  // The rock first, unlit; then what is open, by the lamp she hung in it.
  for (let j = 0; j < rows; j++) {
    const y = j * B, { ink } = bedAt(f, y);
    for (let x = 0; x < w; x += B) {
      if (y >= grassAt(f, x) || isOpen(x, y)) continue;
      const seed = noise(x, y, 7);
      r.box(x, y, 0, B, B, DEEP, ink, seed % 3 ? "bed" : "rock", -1 - (seed % 2) - (closed.some((s) => hollowed(s, x, y)) ? 2 : 0), seed);
    }
    if (j % 2) yield;
  }
  for (const [i, s] of closed.entries()) {
    waiting(r, f, s, dug.shut[i]!);
    if (i % 3 === 2) yield;
  }
  yield;
  // The last hollow of a lost run is the brightest.
  seats.forEach((s, i) => r.lamp(mid(s), s.y + s.h * 0.6, DEEP - 3, Math.max(s.w, s.h) * (!dug.won && i === final ? 0.95 : s.w > s.h * 2 ? 0.62 : 0.72)));
  for (let j = 0; j < rows; j++) {
    const y = j * B, back = GROUND[bedAt(f, y).place].course;
    for (let x = 0; x < w; x += B) if (isOpen(x, y)) r.box(x, y, DEEP, B, B, 2, back, "rock", !dug.won && within(seats[final]!, x, y) ? -5 : -8, noise(x, y, 7));
    if (j % 4 === 3) yield;
  }
  const mouth = shafts[0]?.way;
  for (let x = -6; x < w; x += 6) {
    const seed = noise(x, 31), y = grassAt(f, x + 3);
    if (mouth !== undefined && x + 6 > mouth.x && x < mouth.x + mouth.w) continue;
    r.box(x, y - 2, -1, 6, 4, DEEP + 20, I.turf, "leaf", dug.won ? 1 : -1, seed);
    r.box(x + (seed % 4), y - 4, -1, 3, 4, 2, I.turf, "leaf", -2, seed);
  }
  yield;
  // The ladders down the shafts, and the ring of stones at the mouth.
  for (const [i, { way, floor }] of shafts.entries()) {
    const high = way.y + way.h - floor + (i === 0 ? 2 : 6);
    for (const a of [2, 9]) r.box(way.x + a, floor, 5, 1, high, 2, I.oak, "grain");
    for (let y = floor + 3; y < floor + high - 1; y += 5) r.box(way.x + 2, y, 4, 8, 1, 2, I.ash, "grain", 1);
  }
  const u = Math.max(1, Math.round(f.sky / 48)), home = grid(w * 0.04) + 2 * B;
  if (mouth !== undefined) for (const side of [0, 1]) for (let i = 0; i < 2; i++) r.box(mouth.x + (side ? 2 * B - i : i - 7), top + 1 + i * 4, -1, 7, 4, 8, I.stone, "rock", -i, i + side);
  house(r, home + 10 * u, top + 2, 6, u);
  yield;
  lampPost(r, home + 46 * u, top + 2, 6, u);
  for (const [i, a] of [0.93, 0.965, 0.99].entries()) fir(r, Math.round(w * a), grassAt(f, w * a) + 1, 10, u + (i % 2), i, dug.won ? 0 : -2);
  yield;
  // Each hollow's floor and what is in it.
  const kings = (o: Hollow): boolean => dug.won && o.stop === "boss" && o.act === ACTS - 1;
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    r.box(s.x, s.y - 2, -1, s.w, 3, DEEP + 1, GROUND[bedAt(f, s.y + 2).place].course, "rock", 0, i);
    if (kings(o)) seat(r, s);
    else if (o.felled.length + o.stood.length === 0) furnish(r, s, o.stop, o.event);
    if (i % 4 === 3) yield;
  }
  yield;
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    foes(r, s, o, kings(o));
    // Her lamp lies where she fell.
    if (!dug.won && i === final) stamp(r, implement("lamp"), s.x + 3, s.y + 1);
    // What she took from it hangs at its top corner.
    let hung = s.x + s.w - B;
    for (const id of o.got.slice(0, 2)) {
      const pic = keepsake(id.replace(/^delve_/, ""), Math.min(1, s.h / 78));
      if (pic === null) continue;
      hung -= pic.w + 2;
      const y = s.y + s.h - pic.h - 7;
      r.fill(Math.round(hung + pic.w / 2), y + pic.h - 2, 1, 9, I.ash);
      stamp(r, pic, hung, y);
    }
    yield;
  }
  if (seats.length > 0) health(r, f, dug, seats, top - 2);
  return r;
}
