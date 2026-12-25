// The act's map (the coordinator, 2026-12-23): this act's rock cut open, by the hand that draws the last page (lastdig.ts).
// Every room ahead is a hollow still closed, a dark shape in the rock, and a pale seam runs from each to those it leads to.
// Where Wren has been the room is dug open and lit, with whom she felled in it, and the way there is a dug tunnel. Her lamp
// stands in the last one, and from it a tunnel is dug to every room she can take next and stops as it breaks in. The lamp
// is a picture of its own over the rock's (`lampIn`), and runs down that tunnel when a room is chosen (`wayInto`).
// The page says where each room lies, for it lays the rooms' signs over them (client/hillmap.tsx).
//
// It is drawn front on and by parts, as the last page is.

import type { KingsWay } from "../../content/act3/ways.ts";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { onGrid, tallOf } from "./cast.ts";
import type { Seat, Stop } from "./cut.ts";
import { B, DEEP, PLACE, bedsOf, cellsOf, darker, foes, furnish, grid, hollowed, mid, seat, stamp, thinRock, within } from "./cut.ts";
import { implement } from "./equipment.ts";
import { kingPicture } from "./king-comes.ts";
import { fir, house, lampPost, star } from "./land.ts";
import { Raster, noise, type Kind } from "./voxels.ts";

/** What a room is to Wren: dug by her, one her tunnel's end touches, one further on, or one she has gone past. */
export type RoomState = "dug" | "next" | "ahead" | "passed";
/** A box in cells, by its middle from the picture's left and foot. */
export type About = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Room = About & {
  readonly stop: Stop;
  readonly state: RoomState;
  /** The foes felled there, by their art's keys, and those who stand there still: she is in that fight, or fell in it. */
  readonly felled: readonly string[];
  readonly stood: readonly string[];
  /** Which event it was, where she has been. */
  readonly event?: string;
  /** Who waits there, by his art's key, and the box he stands in, clear of the room's sign. He is drawn as himself, in the dark. */
  readonly waits?: { readonly art: string; readonly box: About; /** The King: how he comes. */ readonly way?: KingsWay };
};
/** A way from a room to one it leads to, by their places in `rooms`. */
export type Way = { readonly from: number; readonly to: number; readonly state: RoomState };
export type Hill = {
  readonly w: number;
  readonly h: number;
  /** The act, from 0, and how high its ground reaches: grass and sky are over the first, the ground of the act before over the others. */
  readonly act: number;
  readonly top: number;
  /** Whether the act goes down the picture or across it, to the right. */
  readonly goes: "down" | "across";
  readonly rooms: readonly Room[];
  readonly ways: readonly Way[];
  /** The room Wren stands in; null before the act's first. */
  readonly at: number | null;
  /** Rock at the sides that no room, way nor thing of the page is over: what lives in the hill is there. */
  readonly bare: readonly About[];
  /** Where the sky is clear of the page's words, from the picture's left: her house stands there, where it has the height; null where it has no room. */
  readonly clear: number | null;
};

/** A length in whole blocks about a middle, of two lengths the one that lies nearer to it. */
function about(middle: number, long: number): { readonly from: number; readonly long: number } {
  const [a, b] = [grid(long), grid(long) - B].map((n) => ({ from: grid(middle - n / 2), long: n })) as [{ from: number; long: number }, { from: number; long: number }];
  const off = (s: typeof a) => Math.abs(s.from + s.long / 2 - middle);
  return off(a) <= off(b) ? a : b;
}

/** Where a room lies in the rock: its box, in whole blocks. */
function roomSeat(o: About): Seat {
  const across = about(o.x, o.w), up = about(o.y, o.h);
  return { x: across.from, y: up.from, w: across.long, h: up.long };
}

/** How far beside a room's middle its ladder stands. */
const asideOf = (s: Seat): number => Math.min(s.w / 2 - 1.5 * B, 36);

/** A tunnel's or a seam's middle line, from one room's middle to the next one's; steep where it goes down more than across. */
type Line = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly steep: boolean };
function lineOf(a: Seat, b: Seat): Line {
  // One straight down runs beside the middle, clear of the sign, of what hangs under it and of who lies on the floor.
  const aside = Math.abs(mid(a) - mid(b)) < B ? Math.min(asideOf(a), asideOf(b)) : 0;
  const x0 = mid(a) + aside, y0 = a.y + a.h * 0.42, x1 = mid(b) + aside, y1 = b.y + b.h * 0.42;
  return { x0, y0, x1, y1, steep: Math.abs(x1 - x0) < Math.abs(y1 - y0) };
}
/** Whether a block at (x, y) lies in the tunnel along a line: about two blocks wide, square across the line, and in whole blocks where it goes straight down. */
function bored(l: Line, x: number, y: number): boolean {
  const u = x + B / 2, v = y + B / 2, a = l.x1 - l.x0, b = l.y1 - l.y0;
  if (Math.abs(a) < B) return v > Math.min(l.y0, l.y1) && v < Math.max(l.y0, l.y1) && Math.abs(u - grid(l.x0)) < B;
  const done = ((u - l.x0) * a + (v - l.y0) * b) / (a * a + b * b);
  return done > 0 && done < 1 && Math.abs((u - l.x0) * b - (v - l.y0) * a) / Math.hypot(a, b) < B * 1.25;
}

/** The bed of rock at a place: the act's three over each other, stepped a little where the ground has slipped. */
const BED = 8 * B;
function bedAt({ act, top: high }: Hill, x: number, y: number): string {
  const top = grid(high), slip = grid(Math.sin(x / 130 + act) * 9), down = Math.floor((top - y + slip) / BED);
  if (y >= top) return bedsOf(Math.max(0, act - 1))[2];
  return bedsOf(act)[((down % 3) + 3) % 3]!;
}

/** A seam of pale stone from one room's rim to the next one's: how the ways ahead lie in the rock. One she can no longer take is a thin dark crack. */
function seam(r: Raster, l: Line, a: Seat, b: Seat, inks: (x: number, y: number) => readonly [string, string], gone: boolean, shut: (x: number, y: number) => boolean, more = 0) {
  const long = Math.round(Math.max(Math.abs(l.x1 - l.x0), Math.abs(l.y1 - l.y0))), step = 8, own = Math.round(l.x0 + 3 * l.x1), on: { x: number; y: number; thick: number }[] = [];
  const off = (k: number): number => (noise(k, own, 13) % 7) - 3;
  // It reaches a block into either room, whose edge is ragged.
  const inside = (s: Seat, i: number): boolean => within({ x: s.x + B, y: s.y + B, w: s.w - 2 * B, h: s.h - 2 * B }, l.x0 + ((l.x1 - l.x0) * i) / long, l.y0 + ((l.y1 - l.y0) * i) / long);
  let from = 0, to = long;
  while (from < long && inside(a, from)) from++;
  while (to > from && inside(b, to)) to--;
  for (let i = from; i <= to; i++) {
    const k = Math.floor(i / step), u = (i % step) / step;
    const jag = Math.round(off(k) + (off(k + 1) - off(k)) * u), x = Math.round(l.x0 + ((l.x1 - l.x0) * i) / long) + (l.steep ? jag : 0), y = Math.round(l.y0 + ((l.y1 - l.y0) * i) / long) + (l.steep ? 0 : jag);
    if (shut(x, y)) on.push({ x, y, thick: gone ? 1 : 2 + more + (noise(k, own, 29) % 2) });
  }
  for (const { x, y, thick } of on) r.fill(x - 1, y - (gone ? 1 : 2), thick + (gone ? 1 : 2), thick + (gone ? 1 : 3), inks(x, y)[1]);
  for (const { x, y, thick } of on) r.fill(x, y, thick, thick, inks(x, y)[0]);
}

/** The least of bare rock that a spring has room in, and that something goes through, in blocks. */
const SPRING = { w: 8, h: 16 } as const, GOER = { w: 12, h: 3 } as const;
/**
 * What lives in rock that nothing stands before: water that comes out of a crack, runs down the face and drips into a pool of
 * its own, and over it, or under it, the way of one who crosses once in a while, a mole in the meadow's soil and a beetle
 * further down. It is blue and at the side, so that it is no way of hers.
 */
function spring(r: Raster, s: Seat, i: number, who: "mole" | "beetle") {
  const x = grid(s.x + s.w * (i % 2 ? 0.62 : 0.4)), high = grid(s.y + s.h * (i % 2 ? 0.8 : 0.66)), low = high - grid(Math.min(s.h * 0.3, 18 * B)), wide = 6 * B, deep = 4 * B;
  /** The rock as it is there, so many steps darker. */
  const dim = (x: number, y: number, w: number, by: number) => {
    for (let k = (r.h - 1 - y) * r.w + Math.max(0, x), to = (r.h - 1 - y) * r.w + Math.min(r.w, x + w); k < to; k++) r.pixels[k] = tone(r.pixels[k]!, by);
  };
  if (s.w >= GOER.w * B && s.h >= GOER.h * B) {
    const foot = grid(s.y + s.h * (i % 2 ? 0.16 : 0.84));
    r.living.push({ what: who, x: s.x, y: r.h - foot - 12, w: s.w, h: 12 });
    // The ledge a beetle goes along.
    if (who === "beetle") for (let a = s.x; a < s.x + s.w; a += 5) if (noise(a, foot) % 9) for (const [down, by] of [[0, 2], [1, -5], [2, -3]] as const) dim(a, foot + 1 - down, 5, by);
  }
  if (s.w < SPRING.w * B || s.h < SPRING.h * B) return;
  // The crack it comes out of, and the wet of the rock round it: it runs from ledge to ledge.
  for (let j = 0; j < 4; j++) dim(x - 6 + j, high + j, 12 - 2 * j, -5);
  let at = x;
  for (let y = high; y > low; y--) {
    const ledge = noise(y / B, i, 3) % 7;
    if (y % B === 0 && ledge < 4) {
      const to = at + (ledge < 2 ? -1 : 1) * (2 + (ledge % 2) * 3);
      r.fill(Math.min(at, to), y, Math.abs(to - at) + 1, 1, tone(I.water, -5));
      at = to;
    }
    dim(at - 3 - (noise(y >> 2, i) % 3), y, 8 + (noise(y >> 2, i, 5) % 4), -3);
    r.fill(at, y, 1 + (noise(y >> 2, i, 7) % 2), 1, tone(I.water, -5));
  }
  // The hollow under it, wider than high, and the pool on its floor.
  for (let y = low - deep; y < low; y++) {
    const up = Math.floor((y - low + deep) / (B / 2)), in_ = [2, 1, 0, 0, 0, 1, 2, 4][up]! * (B / 2) + (noise(up, i, 9) % 2) * (B / 2);
    dim(at - wide + in_, y, 2 * (wide - in_), up < 7 ? -7 : -5);
  }
  for (let y = 0; y < 6; y++) r.fill(at - wide + B + (y < 2 ? 3 : 0), low - deep + 1 + y, 2 * (wide - B) - (y < 2 ? 6 : 0), 1, y === 5 ? tone(I.drip, -6) : tone(I.water, -7 + (y >> 1)));
  r.living.push(
    { what: "runs", x: x - 20, y: r.h - high - 1, w: 40, h: high - low },
    { what: "pool", x: at - wide + B, y: r.h - low + deep - 7, w: 2 * (wide - B), h: 6 },
    { what: "drip", x: at, y: r.h - low, w: 1, h: deep - 6 },
  );
}

/** The picture, a part at each step. */
export function* hillMap(hill: Hill): Generator<void, Raster> {
  const { w, h, act } = hill, top = grid(hill.top), r = new Raster(w, h), g = GROUND[PLACE[act]!];
  const seats = hill.rooms.map(roomSeat), dug = (i: number) => hill.rooms[i]!.state === "dug";
  const lines = hill.ways.map((o) => lineOf(seats[o.from]!, seats[o.to]!));
  // The way in: down from the grass, or from the act before, into the first room; before she has dug any, to each it may be.
  const mouths = seats.filter((_, i) => (dug(i) || hill.rooms[i]!.state === "next") && !hill.ways.some((o) => o.to === i));
  const shafts = mouths.map((s): Seat => ({ x: grid(mid(s) + (hill.goes === "down" ? asideOf(s) : 0)) - B, y: s.y + s.h - B, w: 2 * B, h: (act === 0 ? top : h) - s.y - s.h + 2 * B }));
  // A tunnel ends as it breaks into a room still closed: one block of the room is open.
  const broken = (s: Seat, x: number, y: number): boolean => x >= s.x + B && x + B <= s.x + s.w - B && y + B <= s.y + s.h - B;
  const isOpen = (x: number, y: number): boolean =>
    seats.some((s, i) => dug(i) && hollowed(s, x, y)) || shafts.some((s) => within(s, x, y)) || hill.ways.some((o, i) => (o.state === "dug" || o.state === "next") && bored(lines[i]!, x, y) && (dug(o.to) || !broken(seats[o.to]!, x, y)));
  const closedAt = (x: number, y: number): number => seats.findIndex((s, i) => !dug(i) && hollowed(s, x, y));
  if (act === 0) {
    // It is night over her house, as at every stop of this act (2026-12-23, as asked: "only the sky's light above the ground in Act 1").
    r.fill(0, 0, w, h, GROUND.fell.sky);
    for (let i = 0; i < w / 9; i++) star(r, noise(i, 5) % w, top + 14 + (noise(i) % Math.max(1, h - top - 14)), i % 5 ? I.mist : I.moon);
    for (let x = -12; x < w; x += 10) r.box(x, top - 20, 34, 11, 20 + Math.round((6 + (noise(x, 23) % 12)) * Math.min(1, (h - top) / 80)), 8, GROUND.fell.far, "bed", -3, x);
  }
  yield;
  const rows = Math.ceil((act === 0 ? top : h) / B);
  for (let j = 0; j < rows; j++) {
    const y = j * B;
    for (let x = 0; x < w; x += B) {
      if (isOpen(x, y)) continue;
      const seed = noise(x, y, 7), room = closedAt(x, y);
      r.box(x, y, 0, B, B, DEEP, bedAt(hill, x, y), seed % 3 ? "bed" : "rock", -2 - (seed % 2) - (room < 0 ? 0 : hill.rooms[room]!.state === "passed" ? 2 : 3) + (y >= top ? -1 : 0), seed);
    }
    yield;
  }
  // The closed rooms, and the ways ahead from rim to rim.
  for (const [i, s] of seats.entries()) {
    const o = hill.rooms[i]!;
    if (o.state === "dug" || o.state === "passed") continue;
    const bed = bedAt(hill, mid(s), s.y + s.h / 2);
    thinRock(r, s, bed);
    // Where a tunnel breaks in, its light falls into the dark.
    hill.ways.forEach((q, k) => {
      if (q.state !== "next" || seats[q.to] !== s) return;
      const l = lines[k]!, x0 = Math.max(s.x, Math.min(s.x + s.w, l.steep ? l.x1 : l.x1 > l.x0 ? s.x : s.x + s.w)), y0 = l.steep ? s.y + s.h : l.y0 + ((l.y1 - l.y0) * (x0 - l.x0)) / (l.x1 - l.x0);
      for (let y = s.y; y < s.y + s.h; y += B) for (let x = s.x; x < s.x + s.w; x += B) {
        const near = 5 - Math.floor(Math.hypot(x + B / 2 - x0, y + B / 2 - y0) / 7);
        if (near > 0 && hollowed(s, x, y)) r.fill(x, y, B, B, tone(g.course, -10 + near));
      }
    });
    yield;
  }
  yield;
  const shut = (x: number, y: number): boolean => !isOpen(Math.floor(x / B) * B, Math.floor(y / B) * B);
  const pale = [tone(g.course, -1), tone(g.under, -5)] as const, crack = (x: number, y: number) => [tone(bedAt(hill, x, y), -9), tone(bedAt(hill, x, y), -5)] as const;
  hill.ways.forEach((o, i) => {
    const ends = [lines[i]!, seats[o.from]!, seats[o.to]!] as const;
    if (o.state === "ahead") seam(r, ...ends, () => pale, false, shut);
    else if (o.state === "passed") seam(r, ...ends, crack, true, shut);
  });
  // Who waits where the map tells it: himself, in the dark of his room.
  for (const { waits, state, stop } of hill.rooms) {
    if (waits === undefined || (state !== "next" && state !== "ahead")) continue;
    const { art, box, way } = waits;
    if (way !== undefined) {
      const pic = kingPicture(way, box.w, box.h);
      stamp(r, pic, box.x - pic.w / 2, box.y - box.h / 2, darker(state === "next" ? 0 : 1));
      yield;
      continue;
    }
    let tall = stop === "boss" ? box.h : Math.min(box.h, Math.max(Math.round(box.h * 0.7), tallOf(art))), pic = onGrid(art, "idle", tall);
    if (pic.w > box.w) pic = onGrid(art, "idle", (tall = Math.max(8, Math.floor((tall * box.w) / pic.w))));
    stamp(r, pic, box.x - pic.w / 2, box.y - box.h / 2, darker(state === "next" ? 2 : 3));
    yield;
  }
  yield;
  // Her lamp is the brightest; the rooms behind her keep a little of theirs, and each tunnel's end has light on it.
  seats.forEach((s, i) => {
    if (dug(i)) r.lamp(mid(s), s.y + s.h * 0.6, DEEP - 3, Math.max(s.w, s.h) * (i === hill.at ? 1 : 0.66));
    // Hers (`lampIn`) lights the room as it flickers.
    if (i === hill.at) r.lives("light", s.x + 7, s.y + 1, 0, 10, 14, 1);
  });
  hill.ways.forEach((o, i) => {
    const l = lines[i]!, to = seats[o.to]!;
    if (o.state === "dug") r.lamp((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, DEEP - 3, Math.min(48, to.h));
    if (o.state === "next") r.lamp(l.x1 + (l.x0 - l.x1) * 0.42, l.y1 + (l.y0 - l.y1) * 0.42, DEEP - 3, Math.max(to.h, 30) * 1.3);
  });
  for (let j = 0; j < rows; j++) {
    const y = j * B;
    for (let x = 0; x < w; x += B) if (isOpen(x, y)) r.box(x, y, DEEP, B, B, 2, y >= top ? GROUND[PLACE[Math.max(0, act - 1)]!].course : g.course, "rock", hill.at !== null && within(seats[hill.at]!, x, y) ? -6 : -7, noise(x, y, 7));
    if (j % 2) yield;
  }
  // The grass, and over it her house by the mouth.
  if (act === 0) {
    const mouth = shafts[0];
    for (let x = -6; x < w; x += 6) {
      const seed = noise(x, 31);
      if (mouth !== undefined && x + 6 > mouth.x && x < mouth.x + mouth.w) continue;
      r.box(x, top - 2, -1, 6, 4, DEEP + 20, I.turf, "leaf", 1, seed);
      r.box(x + (seed % 4), top - 4, -1, 3, 4, 2, I.turf, "leaf", -2, seed);
      if (seed % 6 === 1) {
        for (const [b, high] of [3, 6, 4].entries()) r.box(x + 2 * b, top + 1, 4, 2, high, 2, I.turfLit, "leaf", -2, seed);
        r.lives("tuft", x, top + 2, 4, 6, 6, 2);
      }
    }
    if (mouth !== undefined) {
      for (const side of [0, 1]) for (let i = 0; i < 2; i++) r.box(mouth.x + (side ? 2 * B - i : i - 7), top + 1 + i * 4, -1, 7, 4, 8, I.stone, "rock", -i, i + side);
    }
    const { clear } = hill;
    if (clear !== null && h - top >= 28) {
      house(r, clear, top + 2, 6, 1);
      lampPost(r, clear + 48, top + 2, 6, 1);
    }
    for (const [i, a] of [0.04, 0.065, 0.13, 0.56, 0.62, 0.7].entries()) if (clear === null || Math.abs(w * a - clear - 24) > 50) fir(r, Math.round(w * a), top + 1, 10, 1, i, 0);
    yield;
  }
  // Ladders down what is steep, steps of planks down the rest.
  const ladder = (x: number, low: number, high: number) => {
    for (const a of [-4, 3]) r.box(x + a, low, 5, 1, high - low, 2, I.oak, "grain");
    for (let y = low + 3; y < high - 1; y += 5) r.box(x - 4, y, 4, 8, 1, 2, I.ash, "grain", 1);
  };
  shafts.forEach((s, i) => ladder(s.x + B, mouths[i]!.y + (dug(seats.indexOf(mouths[i]!)) ? 0 : mouths[i]!.h - B), s.y + s.h + (act === 0 ? 2 : 0)));
  hill.ways.forEach((o, i) => {
    if (o.state !== "dug" && o.state !== "next") return;
    const l = lines[i]!, a = seats[o.from]!, b = seats[o.to]!;
    if (l.steep) {
      const x = grid((l.x0 + l.x1) / 2), low = dug(o.to) ? b.y : b.y + b.h - B;
      if (Math.abs(l.x0 - l.x1) < B) ladder(x, low, a.y + 3);
      return;
    }
    const right = l.x1 > l.x0, from = right ? a.x + a.w : b.x + b.w, to = right ? b.x : a.x;
    for (let x = from + 2; x < to - 6; x += 9) r.box(x, Math.round(l.y0 + ((l.y1 - l.y0) * (x + 3 - l.x0)) / (l.x1 - l.x0)) - B - 1, 1, 8, 2, DEEP - 2, I.oak, "grain", 0, x);
  });
  yield;
  // What goes on in the open rock while she stands and looks: nothing of it in a room ahead, which stays still and clear.
  const cols = Math.ceil(w / B), open = Array.from({ length: cols * Math.ceil(h / B) }, (_, i) => isOpen((i % cols) * B, Math.floor(i / cols) * B));
  const openAt = (x: number, y: number): boolean => open[Math.floor((h - 1 - y) / B) * cols + Math.floor(x / B)] === true;
  const lives = (what: Kind, s: Seat, open = true) => void r.living.push({ what, x: s.x, y: h - s.y - s.h, w: s.w, h: s.h, ...(open ? { open: openAt } : {}) });
  seats.forEach((s, i) => {
    if (!dug(i)) return;
    lives("breath", { x: s.x - 2 * B, y: s.y - 2 * B, w: s.w + 4 * B, h: s.h + 4 * B });
    // Dust is in the air where she stands and where she came from; its pictures for a whole act's rooms would fill the memory.
    if (i === hill.at || hill.ways.some((o) => o.from === i && o.to === hill.at && o.state === "dug")) lives("dust", s);
    // It drips where the roof is lowest, at the side she did not stand on.
    if (i !== hill.at) lives("drip", { x: s.x + Math.round(s.w * (0.72 + (noise(i, act) % 20) / 100)), y: s.y + 2, w: 1, h: s.h - 3 }, false);
  });
  for (const s of shafts) lives("dust", s);
  for (const [i, o] of hill.bare.entries()) {
    spring(r, roomSeat(o), i, act === 0 ? "mole" : "beetle");
    yield;
  }
  for (const [i, s] of seats.entries()) {
    const o = hill.rooms[i]!;
    if (o.state !== "dug") continue;
    r.box(s.x, s.y - 2, -1, s.w, 3, DEEP + 1, g.course, "rock", 0, i);
    // Where she stands now they are beside her.
    const room = i === hill.at ? { ...s, x: s.x + Math.round(s.w * 0.36), w: Math.round(s.w * 0.64) } : s;
    if (o.felled.length + o.stood.length === 0) furnish(r, room, o.stop, o.event);
    yield;
    foes(r, room, { stop: o.stop, felled: o.felled, stood: o.stood }, false);
    yield;
  }
  return r;
}

// ---- the ways through a stop ------------------------------------------------------------------------------------------

/** A way drawn once more over the rock, by its place in `ways`: its ink, and how much wider than a seam it is. `back`: it is dark, as the rock round it is now. */
export type Lit = { readonly way: number; readonly ink: string; readonly more: number; readonly back?: boolean };

/**
 * What lies over the rock's picture for a moment, the picture's own size: some of the ways as seams of another ink, also
 * where one is dug already, and a pennant at the sign of each stop she has marked, its pole's foot at `flags`.
 */
export function waysOver(hill: Hill, lit: readonly Lit[], flags: readonly (Spot & { readonly back?: boolean })[]): Raster {
  const r = new Raster(hill.w, hill.h), seats = hill.rooms.map(roomSeat);
  for (const { way, ink, more, back } of [...lit].sort((a, b) => a.more - b.more)) {
    const { from, to } = hill.ways[way]!, [a, b] = [seats[from]!, seats[to]!], inks = [back ? tone(ink, -7) : ink, I.coal] as const;
    seam(r, lineOf(a, b), a, b, () => inks, false, () => true, more);
  }
  for (const { x, y, back } of flags.map((f) => ({ ...f, x: Math.round(f.x), y: Math.round(f.y) }))) {
    const by = (ink: string, step = 0): string => tone(ink, back ? -7 : step);
    r.fill(x - 1, y - 1, 4, 22, I.coal);
    r.fill(x + 2, y + 9, 12, 12, I.coal);
    r.fill(x, y, 2, 20, by(I.ash));
    r.fill(x + 2, y + 10, 8, 9, by(I.scarf));
    r.fill(x + 10, y + 12, 3, 5, by(I.scarf));
    r.fill(x + 2, y + 10, 8, 2, by(I.scarf, -3));
  }
  return r;
}

/** The rock a room takes in the picture, by its left and its foot, in cells. */
export const seatOf = (o: About): Seat => roomSeat(o);

// ---- her lamp --------------------------------------------------------------------------------------------------------

type Spot = { readonly x: number; readonly y: number };

/**
 * Her lamp in the room she has reached, and where its picture's left and foot are (as asked, 2026-12-23: "At her place there
 * is only her lamp": she stands large beside the map). It is no part of the rock's picture, so that it can go on over it.
 */
export function lampIn(room: About): Spot & { readonly pic: Raster } {
  const s = roomSeat(room), lamp = implement("lamp"), pic = new Raster(lamp.w, lamp.h);
  stamp(pic, lamp, 0, 0);
  pic.living.push({ what: "lamp", x: 0, y: 0, w: lamp.w, h: lamp.h });
  return { pic, x: s.x + 7, y: s.y + 1 };
}

/** Where a line that starts in a room comes to the room's edge, as a part of its length. */
function edgeAt(s: Seat, x: number, y: number, dx: number, dy: number): number {
  return Math.min(dx === 0 ? Infinity : (dx > 0 ? s.x + s.w - x : x - s.x) / Math.abs(dx), dy === 0 ? Infinity : (dy > 0 ? s.y + s.h - y : y - s.y) / Math.abs(dy));
}

/**
 * The way her lamp goes to room `to`, by the middle of its foot: from where it stands to her tunnel's mouth, and along it as it
 * is drawn, by its steps or its ladder, to where it breaks into the room. Into the act's first room it comes down the shaft.
 */
export function wayInto(hill: Hill, to: number): readonly Spot[] {
  const b = roomSeat(hill.rooms[to]!), { act, goes, top, h, at } = hill;
  if (at === null) {
    const x = mid(b) + (goes === "down" ? asideOf(b) : 0);
    return [{ x, y: act === 0 ? grid(top) : h }, { x, y: b.y + b.h - B }];
  }
  const a = roomSeat(hill.rooms[at]!), l = lineOf(a, b), dx = l.x1 - l.x0, dy = l.y1 - l.y0, lamp = lampIn(hill.rooms[at]!);
  const on = (t: number, down: number): Spot => ({ x: l.x0 + dx * t, y: l.y0 + dy * t - down });
  return [{ x: lamp.x + lamp.pic.w / 2, y: lamp.y }, on(edgeAt(a, l.x0, l.y0, dx, dy), l.steep ? 0 : B), on(1 - edgeAt(b, l.x1, l.y1, -dx, -dy), B)];
}
