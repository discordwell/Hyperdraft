// A run's way back up (2026-12-23, as asked: "a lost run: the picture climbs the shaft she dug, past every place of
// this run, to her house with dark windows"; a won run's too since 2026-12-24): one shaft from the grass down to where its
// last fight was, and off it every stop of the run in its order, dug open and lit, with whom she felled there, as the act's
// map draws them (hillmap.ts, cut.ts). Its mouth lies on the mouth of the last page's picture (lastdig.ts), whose sky and
// house are over it.
//
// It is drawn front on and by parts, as that picture is.

import { GROUND, INK as I } from "../skin.tsx";
import type { Seat } from "./cut.ts";
import { B, DEEP, PLACE, bedsOf, foes, furnish, grid, hollowed, mid, seat, stamp, within } from "./cut.ts";
import { fallenLamp } from "./equipment.ts";
import { ownSeat } from "./remains.ts";
import type { Dug, Frame, Hollow } from "./lastdig.ts";
import { grassAt, kingsHall, mouthOf, onMeadow } from "./lastdig.ts";
import { Raster, noise } from "./voxels.ts";

/** The way up in cells: the shaft's picture, every stop's room in it from the picture's left and foot, the ladders between them, and where each act's ground begins. */
export type Shaft = {
  readonly w: number;
  readonly h: number;
  readonly rooms: readonly Seat[];
  /** The ladder down into each room, from the one over it or from the grass. */
  readonly downs: readonly Seat[];
  readonly acts: readonly { readonly act: number; readonly top: number }[];
};

/** Rock between one room and the next, and more of it where an act's ground begins; rock over the first. In cells. */
const GAP = 5 * B, DEEPER = 4 * B, OVER = 6 * B;
/** The rooms' width of their height, and a hall's size against a room's. */
const WIDE = 1.9, HALL = { high: 1.5, wide: 1.55 } as const;

/** The stops the way up goes by: every one of the run but its first fight, which was on the grass. */
export const downThere = (dug: Dug): readonly Hollow[] => dug.hollows.filter((o) => !onMeadow(o));

/** The shaft of a run: `high`, how high a room is, in cells. It goes from the mouth by the house to the picture's middle, and to and fro there. */
export function shaftOf(f: Frame, dug: Dug, high: number): Shaft {
  const hollows = downThere(dug), wide = grid(high * WIDE), sizes = hollows.map((o) => (o.stop === "boss" ? { w: grid(wide * HALL.wide), h: grid(high * HALL.high) } : { w: wide, h: grid(high) }));
  let down = OVER;
  const roofs = hollows.map((o, i) => {
    if (i > 0) down += sizes[i - 1]!.h + GAP + (hollows[i - 1]!.act === o.act ? 0 : DEEPER);
    return down;
  });
  const h = grid(down + (sizes.at(-1)?.h ?? 0) + f.h * 0.6), mouth = mouthOf(f, dug), aside = grid(wide * 0.3), start = mouth - B + wide / 2;
  const rooms: Seat[] = [], downs: Seat[] = [];
  sizes.forEach((s, i) => {
    const on = Math.min(1, i / 4), middle = start + (f.w / 2 - start) * on + (i % 2 ? aside : -aside) * on;
    const room: Seat = { x: Math.max(B, grid(middle - s.w / 2)), y: h - roofs[i]! - s.h, w: s.w, h: s.h }, over = rooms[i - 1];
    const x = over === undefined ? mouth : room.x > over.x ? Math.min(room.x + 2 * B, over.x + over.w - 3 * B) : Math.max(room.x + room.w - 4 * B, over.x + B);
    rooms.push(room);
    downs.push({ x, y: room.y, w: 2 * B, h: (over?.y ?? h) - room.y });
  });
  const acts = hollows.flatMap((o, i) => (i > 0 && hollows[i - 1]!.act === o.act ? [] : [{ act: o.act, top: i === 0 ? h : rooms[i - 1]!.y - B }]));
  return { w: f.w, h, rooms, downs, acts };
}

/** The picture, a part at each step; nothing over the grass. */
export function* climbUp(f: Frame, dug: Dug, high: number): Generator<void, Raster> {
  const s = shaftOf(f, dug, high), { w, h, rooms, downs, acts } = s, r = new Raster(w, h), last = rooms.length - 1, grass = grassAt(f, 0), hollows = downThere(dug);
  const actAt = (y: number) => acts.findLast((a) => y < a.top) ?? acts[0]!;
  const bedAt = (x: number, y: number): string => {
    const { act, top } = actAt(y), slip = grid(Math.sin(x / 130 + act) * 9);
    return bedsOf(act)[Math.max(0, Math.floor((top - y + slip) / (8 * B))) % 3]!;
  };
  for (let y = 0; y < h; y += B) {
    const near = [...rooms, ...downs].filter((o) => y >= o.y && y < o.y + o.h);
    for (let x = 0; x < w; x += B) {
      if (h - y > grass - grassAt(f, x) - 2 * B && !near.some((o) => (o.w === 2 * B ? within : hollowed)(o, x, y))) {
        const seed = noise(x, y, 7);
        r.box(x, y, 0, B, B, DEEP, bedAt(x, y), seed % 3 ? "bed" : "rock", -2 - (seed % 2), seed);
      }
    }
    if ((y / B) % 2) yield;
  }
  rooms.forEach((o, i) => r.lamp(mid(o), o.y + o.h * 0.6, DEEP - 3, Math.max(o.w, o.h) * (i === last ? 0.95 : 0.72)));
  for (const [i, o] of [...downs, ...rooms].entries()) {
    const { course } = GROUND[PLACE[actAt(o.y).act]!], fell = i === downs.length + last;
    for (let y = o.y; y < o.y + o.h; y += B) for (let x = o.x; x < o.x + o.w; x += B) if (o.w === 2 * B || hollowed(o, x, y)) r.box(x, y, DEEP, B, B, 2, course, "rock", fell ? -5 : -7, noise(x, y, 7));
    yield;
  }
  for (const o of downs) {
    for (const a of [2, 9]) r.box(o.x + a, o.y, 5, 1, o.h + 3, 2, I.oak, "grain");
    for (let y = o.y + 3; y < o.y + o.h + 2; y += 5) r.box(o.x + 2, y, 4, 8, 1, 2, I.ash, "grain", 1);
  }
  yield;
  for (const [i, o] of rooms.entries()) {
    const stop = hollows[i]!, his = kingsHall(dug, stop);
    r.box(o.x, o.y - 2, -1, o.w, 3, DEEP + 1, GROUND[PLACE[stop.act]!].course, "rock", 0, i);
    // As the last page has him. Regression (a fresh reader, 2026-12-27): with more than six of his folk felled after him he was not there on the way up.
    if (his) ownSeat(stop.felled) || seat(r, o);
    else if (stop.felled.length + stop.stood.length === 0) furnish(r, o, stop.stop, stop.event);
    foes(r, o, stop, his);
    if (i === last && !dug.won) stamp(r, fallenLamp(true), o.x + 3, o.y + 1);
    yield;
  }
  // Over the grass there is the last page's own picture.
  for (let x = 0; x < w; x++) for (let j = 0, to = Math.min(h, grass - grassAt(f, x) + 3); j < to; j++) r.pixels[j * w + x] = "";
  return r;
}
