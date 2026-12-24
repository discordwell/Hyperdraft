// What stands behind a page or a fight, painted whole: which painter paints it, and from what. The page paints one at once
// where it needs it (grounds.ts), and the worker beside the page (still-worker.ts) while the page before it still stands.
// What the worker made goes to the page as plain numbers, and stands there cell for cell as if it had been painted there.

import type { Hour } from "../plan.ts";
import type { Place } from "../shape.tsx";
import { bunkhouse } from "./bunkhouse.ts";
import type { Lamps } from "./land.ts";
import { brink, room } from "./rooms.ts";
import { Raster, moving, type ByBox, type Lives, type Moves, type Open } from "./voxels.ts";
import { wayside } from "./wayside.ts";
import { entrance, garden, roadside } from "./world.ts";

const PAINTERS = {
  /** A fight's place, which the room it is won in keeps. */
  fight: (place: Place, w: number, h: number, yard: boolean, lamps: Lamps, hour: Hour) => room(place, w, h, yard, lamps, undefined, hour),
  /** The ground under that, from its floor down. */
  brink,
  /** Where a run begins. */
  garden,
  stall: roadside,
  bunk: bunkhouse,
  stop: wayside,
  /** The title's scene with its gate's bars up (title.ts). */
  gate: (w: number, h: number) => entrance(w, h, 1),
};
export type Painter = keyof typeof PAINTERS;

/** What a painting is known by: all it is painted from. */
export const groundKey = <By extends Painter>(by: By, ...from: Parameters<(typeof PAINTERS)[By]>): string => JSON.stringify([by, ...from]);
/** Whether a key is one of these, and no card's picture's (still-key.ts). */
export const isGround = (key: string): boolean => key.startsWith("[");
export const painterOf = (key: string): Painter => (JSON.parse(key) as [Painter])[0];
export function paintGround(key: string): Raster {
  const [by, ...from] = JSON.parse(key) as [Painter, ...never[]];
  return (PAINTERS[by] as (...from: never[]) => Raster)(...from);
}

type Closed<T> = T extends unknown ? Omit<T, "open"> : never;
/** A thing that lives in a painting: one its box says all of with which of `masks` says where it is open to it. */
type Living = Moves | { readonly box: Closed<ByBox>; readonly mask: number | null };
/** A painting as numbers: its inks, and which of them each cell has. */
export type Cells = { readonly w: number; readonly h: number; readonly inks: readonly string[]; readonly cells: Uint16Array<ArrayBuffer>; readonly living: readonly Living[]; readonly masks: readonly Uint8Array<ArrayBuffer>[]; /** Its drawing as paths, for one the page shows so. */ readonly paths?: string };

export function packed(r: Raster): Cells {
  const inks = new Map<string, number>(), cells = new Uint16Array(r.pixels.length), opens = new Map<Open, number>();
  for (const [i, ink] of r.pixels.entries()) {
    let at = inks.get(ink);
    if (at === undefined) inks.set(ink, at = inks.size);
    cells[i] = at;
  }
  const living = r.living.map((o): Living => {
    if (moving(o)) return o;
    const { open, ...box } = o;
    if (open !== undefined && !opens.has(open)) opens.set(open, opens.size);
    return { box, mask: open === undefined ? null : opens.get(open)! };
  });
  return { w: r.w, h: r.h, inks: [...inks.keys()], cells, living, masks: [...opens.keys()].map((open) => Uint8Array.from(cells, (_, i) => Number(open(i%r.w, Math.floor(i/r.w))))) };
}

/** The painting `key` as the worker sends it: the ground under a fight stands on the page as paths (grounds.ts `strata`), so with those. */
export function groundCells(key: string): Cells {
  const r = paintGround(key), cells = packed(r);
  return painterOf(key) === "brink" ? { ...cells, paths: r.paths() } : cells;
}

export function unpacked({ w, h, inks, cells, living, masks, paths }: Cells): Raster {
  const r = new Raster(w, h);
  if (paths !== undefined) r.paths = () => paths;
  for (let i = 0; i < cells.length; i++) r.pixels[i] = inks[cells[i]!]!;
  r.living.push(...living.map((o): Lives => ("seen" in o ? o : { ...o.box, ...(o.mask === null ? {} : { open: (x: number, y: number) => masks[o.mask!]![y*w+x] !== 0 }) })));
  return r;
}
