// The last page's picture (the coordinator, 2026-12-23): the hill cut open like a cake, and in it the dig of this run. Her
// house stands on the grass; the way goes down from it through the three acts' grounds, a gallery to each, and every stop
// she made is hollowed out on it in its order, with whom she felled there, what she did there and what she took from it. The
// line under the way is her health, as thick as it was. Where nothing was dug the rock is closed, and a little of what
// waits there shows through it, dark on dark.
//
// It is drawn front on, as the event's face is (digface.ts), and by parts, so that the page answers before it is there.

import type { Place } from "../shape.tsx";
import { GROUND, INK as I, RUN } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import type { Seat, Stop } from "./cut.ts";
import { B, DEEP, PLACE, bedsOf, cellsOf, darker, foes, furnish, grid, hollowed, mid, seat, stamp, thinRock, within } from "./cut.ts";
import { fallenLamp, implement } from "./equipment.ts";
import { keepsake } from "./keepsakes.ts";
import { fir, house, lampPost, tornHouse } from "./land.ts";
import { ownSeat } from "./remains.ts";
import { Raster, noise } from "./voxels.ts";

export type { Seat, Stop } from "./cut.ts";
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
/** The picture in cells: how high the sky is over the grass, how much closed rock lies under the last gallery and left of them all, and the deepest act she reached, from 0. */
export type Frame = { readonly w: number; readonly h: number; readonly sky: number; readonly foot: number; readonly left: number; readonly reached: number };

/** An act's stops before its boss, and the acts. */
export const ROWS = 6;
export const ACTS = 3;
/** How high the ground of an act she never reached is beside one she did. */
const CLOSED = 0.5;

/** An act's gallery runs to the right, the next one back to the left. */
const goesRight = (act: number): boolean => act % 2 === 0;

/** The ground of an act: its top from the picture's foot, and how high it is. */
function bandOf({ h, sky, foot, reached }: Frame, act: number): { readonly top: number; readonly high: number } {
  const share = Array.from({ length: ACTS }, (_, a) => (a <= reached ? 1 : CLOSED)), sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
  const each = (h - sky - foot) / sum(share);
  return { top: h - sky - sum(share.slice(0, act)) * each, high: share[act]! * each };
}

/** The rock kept at the picture's sides, and how large what stands on the grass is drawn. */
export const edgeOf = (w: number): number => grid(w * 0.04);
export const unitOf = ({ sky }: Frame): number => Math.max(1, Math.round(sky / 48));
/** Where her house and the lamp by it begin: left of the way down where the rock there is as wide as they are, else right of it. */
export const homeOf = (f: Frame): number => (f.left >= 62 * unitOf(f) ? edgeOf(f.w) - 8 * unitOf(f) : edgeOf(f.w) + f.left + 2 * B);

/** Where a stop is hollowed out: a gallery to each act, a step lower at every stop, and the boss's hall at its end. */
export function seatOf(f: Frame, act: number, row: number): Seat {
  const { w } = f, { top, high: band } = bandOf(f, act), edge = edgeOf(w), slot = (w - f.left - 2 * edge) / (ROWS + 1.9);
  const boss = row >= ROWS, high = Math.max(3 * B, grid(band * (boss ? 0.64 : 0.54))), room = boss ? slot * 1.8 : slot * 0.84;
  const wide = Math.max(4 * B, grid(Math.min(room, high * 2.6)));
  const first = top - band * 0.13 - Math.max(3 * B, grid(band * 0.54)), last = top - band * 0.92;
  const across = edge + row * slot + slot * 0.08 + (room - wide) / 2;
  return { x: grid(goesRight(act) ? f.left + across : w - across - wide), y: grid(first + ((last - first) * Math.min(row, ROWS)) / ROWS), w: wide, h: high };
}

/** The run's first fight is on the grass by her house, before she goes down (plan.ts `Cave`). Regression (a fresh reader, 2026-12-27): on the pictures of a run its wolves lay in a room under the ground. */
export const onMeadow = (o: At): boolean => o.act === 0 && o.row === 0;
/** Where the shaft comes down from the grass: no room, but the foot of her ladder. */
const footOf = (f: Frame): Seat => ({ ...seatOf(f, 0, 0), w: 4 * B });
/** The grass that fight was on: by the shaft's mouth, on the side of it her house leaves free. */
function meadowOf(f: Frame): Seat {
  const { x: mouth, w, h } = seatOf(f, 0, 0), x = homeOf(f) < mouth ? mouth + 3 * B : Math.max(B, mouth - 2 * B - w);
  return { x, y: grassAt(f, x + w / 2) + 1, w, h: Math.min(h, grid(f.sky * 0.4)) };
}
/** Where a stop of the run is in the picture. */
export const placeOf = (f: Frame, o: At): Seat => (onMeadow(o) ? meadowOf(f) : seatOf(f, o.act, Math.min(o.row, ROWS)));
/** Whether the run came to its end down there: he is beaten in his hall. */
export const kingsHall = (dug: Dug, o: Hollow): boolean => dug.won && o.stop === "boss" && o.act === ACTS - 1;

/** Her lamp once she is home again, by its foot's left corner: on the grass between the shaft and her house. */
export function homeLamp(f: Frame): { readonly pic: Raster; readonly x: number; readonly y: number } {
  const lamp = implement("lamp"), pic = new Raster(lamp.w, lamp.h), { x: mouth } = seatOf(f, 0, 0), x = homeOf(f) < mouth ? mouth - lamp.w - B : Math.max(mouth + 3 * B, homeOf(f) + 10 * unitOf(f) - lamp.w - 2);
  stamp(pic, lamp, 0, 0);
  pic.living.push({ what: "lamp", x: 0, y: 0, w: lamp.w, h: lamp.h });
  return { pic, x, y: grassAt(f, x) + 1 };
}

/** The shaft that comes down from the height `from` into an act's first hollow, at its outer edge. */
const shaftInto = (s: Seat, act: number, from: number): Seat => ({ x: goesRight(act) ? s.x : s.x + s.w - 2 * B, y: s.y + s.h - B, w: 2 * B, h: from - s.y - s.h + 2 * B });
/** How far across the shaft's mouth by the house lies, for a run whose way it draws. */
export function mouthOf(f: Frame, { hollows: [first] }: Dug): number {
  return first === undefined ? 0 : shaftInto(seatOf(f, first.act, first.row), first.act, 0).x;
}
/** The low way from a stop to the next of its act. */
function wayTo(a: Seat, b: Seat): Seat {
  const left = a.x < b.x ? a : b, right = a.x < b.x ? b : a, low = Math.min(a.y, b.y);
  return { x: left.x + left.w - B, y: low, w: right.x - left.x - left.w + 2 * B, h: Math.abs(a.y - b.y) + grid(Math.min(a.h, b.h) * 0.45) };
}

/** The bed of rock at a height: each act's ground has its own, in three layers. */
function bedAt(f: Frame, y: number): { readonly ink: string; readonly place: Place } {
  let act = 0;
  while (act < ACTS - 1 && y < bandOf(f, act + 1).top) act++;
  const { top, high } = bandOf(f, act), beds = bedsOf(act);
  return { ink: beds[Math.max(0, Math.floor(((top - y) / high) * 3)) % 3]!, place: PLACE[act]! };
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
  thinRock(r, s, bed, dim);
}

/** Her health along the way, from the grass of her first fight on, under its floors and beside its ladders: a groove as wide as her most, and in it what she had. */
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
    if (onMeadow(dug.hollows[i]!)) {
      // Under the grass to where her ladder goes down, and to its foot.
      const before = s.x < beside(0);
      [x, y] = [before ? s.x : beside(0), top - gap - half];
      to(beside(0), y, (u) => from + (left - from) * Math.min(1, u * 1.05));
      if (i + 1 < seats.length) to(x, footOf(f).y - gap - half, () => left);
      knew = true;
      return;
    }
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
export function grassAt(f: Frame, x: number): number {
  const { top, high } = bandOf(f, 0), u = Math.max(0, Math.min(1, (x / f.w - 0.22) / 0.5));
  return grid(top) - grid(high * 0.22 * u * u * (3 - 2 * u));
}

const MINER = "enemy/delve_household";
/** Her house by the shaft's mouth and the lamp beside it; how large they are drawn. */
function* herHouse(r: Raster, f: Frame, lit: boolean): Generator<void, number> {
  const u = unitOf(f), home = homeOf(f), top = grassAt(f, 0) + 2;
  // 2026-12-23, as asked of a lost run: "Lamp and windows out." And the miners got through: it stood there whole under those
  // words (a fresh reader, 2026-12-27). The press on the next run has it whole again, and lit (`litHouse`).
  if (lit) house(r, home + 10 * u, top, 6, u);
  else tornHouse(r, home + 10 * u, top, 6, u);
  yield;
  lampPost(r, home + 46 * u, top, 6, u, lit);
  // "The King's miners got through.": two of them stand there (a fresh reader, 2026-12-27: no miner was to be seen).
  if (!lit) for (const [at, tall] of [[64, 15], [77, 14]] as const) stamp(r, onGrid(MINER, "idle", tall * u), home + at * u, grassAt(f, home + (at + 6) * u) + 1, darker(1));
  return u;
}

/** Her house with its windows and its lamp lit, and the grass in their light, to lie over a lost run's picture (2026-12-23, as asked: "DEFEND THE HOUSE AGAIN lights them"). Its left and foot are the picture's. */
export function litHouse(f: Frame): Raster {
  const u = unitOf(f), home = homeOf(f), r = new Raster(Math.min(f.w, home + 74 * u), f.h);
  for (const [at, wide] of [[16, 17], [46, 24]] as const) r.lamp(home + at * u, grassAt(f, 0) + 5 * u, 2, wide * u, 4);
  for (let x = home + 6; x < r.w - 6; x += 6) r.box(x, grassAt(f, x + 3) - 2, -1, 6, 4, DEEP + 20, I.turf, "leaf", -1, noise(x, 31));
  for (const _ of herHouse(r, f, true));
  return r;
}

/** The picture, a part at each step. */
export function* lastDig(f: Frame, dug: Dug): Generator<void, Raster> {
  const { w, h } = f, r = new Raster(w, h), top = grassAt(f, 0), final = dug.hollows.length - 1;
  const seats = dug.hollows.map((o) => placeOf(f, o)), closed = dug.shut.map((o) => seatOf(f, o.act, o.row)), under = seats.filter((_, i) => !onMeadow(dug.hollows[i]!));
  // The sky: morning over a house that stands, night over one the miners got past.
  r.fill(0, 0, w, h, dug.won ? RUN.sky : GROUND.fell.sky);
  if (!dug.won) for (let i = 0; i < w / 9; i++) r.fill(noise(i, 5) % w, top + 14 + (noise(i) % Math.max(1, f.sky - 14)), 1, 1, i % 5 ? I.mist : I.moon);
  for (let x = -12; x < w; x += 10) r.box(x, grassAt(f, x) - 20, 34, 11, 20 + Math.round((6 + (noise(x, 23) % 12)) * Math.min(1, f.sky / 80)), 8, dug.won ? I.hill : GROUND.fell.far, "bed", -3, x);
  yield;
  // The way down from the house, and every opening after it: into each act by a shaft, and on from stop to stop.
  const shafts: { readonly way: Seat; readonly floor: number }[] = [], ways: Seat[] = [];
  seats.forEach((s, i) => {
    const { act } = dug.hollows[i]!, on = i > 0 && onMeadow(dug.hollows[i - 1]!), was = on ? footOf(f) : seats[i - 1];
    if (onMeadow(dug.hollows[i]!)) return;
    if (on) shafts.push({ way: shaftInto(was!, 0, top - B), floor: was!.y }), ways.push(was!);
    if (was !== undefined && dug.hollows[i - 1]!.act === act) ways.push(wayTo(was, s));
    else shafts.push({ way: shaftInto(s, act, was?.y ?? top - B), floor: s.y });
  });
  const isOpen = (x: number, y: number): boolean => under.some((s) => hollowed(s, x, y)) || shafts.some((s) => within(s.way, x, y)) || ways.some((s) => within(s, x, y));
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
  // No lamp hangs in the last hollow of a lost run: what light there is comes from the way in.
  seats.forEach((s, i) => onMeadow(dug.hollows[i]!) || r.lamp(mid(s), s.y + s.h * 0.6, DEEP - 3, Math.max(s.w, s.h) * (!dug.won && i === final ? 0.5 : s.w > s.h * 2 ? 0.62 : 0.72)));
  for (let j = 0; j < rows; j++) {
    const y = j * B, back = GROUND[bedAt(f, y).place].course;
    for (let x = 0; x < w; x += B) if (isOpen(x, y)) r.box(x, y, DEEP, B, B, 2, back, "rock", -8, noise(x, y, 7));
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

  if (mouth !== undefined) for (const side of [0, 1]) for (let i = 0; i < 2; i++) r.box(mouth.x + (side ? 2 * B - i : i - 7), top + 1 + i * 4, -1, 7, 4, 8, I.stone, "rock", -i, i + side);
  const u = yield* herHouse(r, f, dug.won);
  for (const [i, a] of [0.93, 0.965, 0.99].entries()) fir(r, Math.round(w * a), grassAt(f, w * a) + 1, 10, u + (i % 2), i, dug.won ? 0 : -2);
  yield;
  // Each hollow's floor and what is in it.
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    if (onMeadow(o)) continue;
    r.box(s.x, s.y - 2, -1, s.w, 3, DEEP + 1, GROUND[bedAt(f, s.y + 2).place].course, "rock", 0, i);
    // He has brought his seat with him, or it is empty.
    if (kingsHall(dug, o)) ownSeat(o.felled) || seat(r, s);
    else if (o.felled.length + o.stood.length === 0) furnish(r, s, o.stop, o.event);
    if (i % 4 === 3) yield;
  }
  yield;
  for (const [i, s] of seats.entries()) {
    const o = dug.hollows[i]!;
    foes(r, s, o, kingsHall(dug, o));
    // Her lamp lies where she fell, and has gone out (climb.ts has it lit till the page has left it).
    if (!dug.won && i === final) stamp(r, fallenLamp(false), s.x + 3, s.y + 1);
    // What she took from it hangs at its top corner.
    let hung = s.x + s.w - B;
    for (const id of o.got.slice(0, 2)) {
      const pic = keepsake(id, Math.min(1, s.h / 78));
      if (pic === null) continue;
      hung -= pic.w + 2;
      if (onMeadow(o)) {
        stamp(r, pic, hung, s.y);
        continue;
      }
      const y = s.y + s.h - pic.h - 7;
      r.fill(Math.round(hung + pic.w / 2), y + pic.h - 2, 1, 9, I.ash);
      stamp(r, pic, hung, y);
    }
    yield;
  }
  if (seats.length > 0) health(r, f, dug, seats, top - 2);
  return r;
}
