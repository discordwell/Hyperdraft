// Her open hold: a bay at each of her five ribs, and the places in it from the lowest up. A blow hits one bay, a hand takes the top box of one, and no place is anywhere else.
// Another design of her gets its own list here, and nothing that draws or moves a container asks for more than this. All in dots of her picture.
import type { Spot } from "../client/fight/arms-types.ts";
import { STACKING } from "../fight/engine.ts";

/** Where a container stands: its middle, how wide and high it is, whether it stands above her, and where it is free of her once it has been lifted out. */
export type Place = Spot & { readonly wide: number; readonly high: number; readonly deck: boolean; readonly out: Spot };
/** One bay, from the lowest place up. */
export type Bay = readonly Place[];
export type Bays = { /** What is behind the containers, a picture of `art/` as large as hers */ readonly behind: string; /** by rib, 0 at her bow */ readonly at: readonly Bay[] };

/** A bay whose boxes stand on one another and are lifted straight up: `inside` of them under her back, and the others over it. */
export const stacked = ({ x, floor, wide, high, inside, all }: { readonly x: number; readonly floor: number; readonly wide: number; readonly high: number; readonly inside: number; readonly all: number }): Bay =>
  Array.from({ length: all }, (_, i) => ({ x, y: floor - (i + 0.5) * high, wide, high, deck: i >= inside, out: { x, y: floor - (Math.max(inside, i) + 1) * high } }));

/** In which bay the container of this rack stands, and how many of the racks before it are in the same one: as they are stacked for a fight. */
export const seat = (rack: number): { readonly bay: number; readonly up: number } => ({ bay: STACKING[rack % STACKING.length]!, up: Math.floor(rack / STACKING.length) });
/** So high up in its bay; over the last place it goes on as it went there. */
export function placeAt(bays: Bays, bay: number, up: number): Place {
  const all = bays.at[bay]!, last = all.at(-1)!, more = up - all.length + 1;
  return all[up] ?? { ...last, y: last.y - more * last.high, out: { x: last.out.x, y: last.out.y - more * last.high } };
}
/** Where each of these racks' containers stands. Whatever is taken away, the others stand on the floor or on one another; one that is away (`gone`) has the place it left. */
export function standsIn(bays: Bays, racks: readonly number[], gone: ReadonlySet<number> = new Set()): ReadonlyMap<number, Place> {
  const here = racks.filter((r) => !gone.has(r));
  return new Map(racks.map((rack) => { const { bay } = seat(rack); return [rack, placeAt(bays, bay, here.filter((r) => r < rack && seat(r).bay === bay).length)] as const; }));
}
