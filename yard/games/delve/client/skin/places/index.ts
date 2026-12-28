// Where each fight of the King's Stair and of the King's Country stands (2026-12-23, as asked: "A fight stands in the place its
// name tells. Each has ONE large shape nobody forgets, ONE light with its own colour and direction, and ONE thing that tells
// its story without a word"). One file paints one place, and an act's table (act2.ts, act3.ts) says whose it is; a fight
// that is in neither stands in its act's own room (land.ts `salt`, `hall`).

import type { Hour } from "../../plan.ts";
import type { Raster } from "../voxels.ts";
import { STAIR } from "./act2.ts";
import { COUNTRY } from "./act3.ts";

/** The stone a floor is laid with, by the seed of each slab. */
export type Paving = (seed: number) => string;

/** What paints a place on a stage of any width and 70 to 110 cells high, in its order. All of it is one picture, painted once and kept. */
export type PlaceArt = {
  /** All that stands behind the floor, to the page's upper edge. */
  readonly behind: (r: Raster) => void;
  /** What of its own light falls on the floor: where each stands, and how far it lights. */
  readonly burns?: (r: Raster) => readonly (readonly [x: number, y: number, z: number, reach: number])[];
  /** The floor's stone, where it is not the act's. Its front edge and the blocks of her row are the act's own everywhere. */
  readonly paving?: Paving;
  /** What stands on the floor. */
  readonly stands?: (r: Raster) => void;
  /** Its light, over all of it (light.ts). It never lies on a figure, and falls where none looks lit by it. */
  readonly light?: (r: Raster) => void;
};

/** Every fight that has a place of its own, by its content id. */
export const PLACES: Readonly<Record<string, PlaceArt>> = { ...STAIR, ...COUNTRY };
export const placeOf = (hour: Hour): PlaceArt | null => (hour.round === "place" ? (PLACES[hour.fight] ?? null) : null);
