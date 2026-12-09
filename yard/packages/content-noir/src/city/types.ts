// The city between cases (docs/yard/noir/bible/hub/office-and-city.md sections 2 to 5 and 9.2): Harrow's painted map,
// its five districts, the buildings that hold the days off, each act's state of the map and the office, where every
// case stands, and the office's hotspots. Presentational only: kept outside `game.content`, so no hash, seed or trace
// moves.

import type { ActNo, CaseId, LeadId } from "@yard/core";

export type DistrictId = "flats" | "narrows" | "lantern_row" | "cut" | "crown_hill";
export const DISTRICT_IDS: readonly DistrictId[] = ["flats", "narrows", "lantern_row", "cut", "crown_hill"];

/** A point normalized to its picture: [x, y], each 0 to 1. */
export type Pt = readonly [number, number];
export type Poly = readonly Pt[];

/** A picture's key in the client's art catalog. */
export type ArtKey = string;

export type BuildingId = "office" | "pawnshop" | "morgue" | "gilded_bell" | "library" | "athenaeum";

/** The office's hotspots (hotspots.json `office/base.hotspots`). */
export type OfficeThing = "door" | "letter_slot" | "wall_map" | "calendar" | "window" | "cot" | "lamp_books" | "deck" | "blotter" | "notebook" | "case_file" | "telephone";

export type District = {
  readonly name: string;
  /** The owner's word for it (2026-12-06: "the docks", "Uptown", "Merchant's District"), the district view's subtitle. */
  readonly owner: string | null;
  /** The district view's line, at most 6 words. */
  readonly tag: string;
  readonly poly: Poly;
  /** Its painted plate, the district view's picture. */
  readonly plate: ArtKey;
};

export type Building = {
  readonly name: string;
  readonly district: DistrictId;
  /** Its painted sign on the map. */
  readonly poly: Poly;
  /** The scene the day off opens on. */
  readonly scene: ArtKey;
};

export type ActCity = {
  /** Districts with stations; a click on any other shows its plate dimmed and its teaser. */
  readonly open: readonly DistrictId[];
  /** A corner of a closed district that is open (Act 1's Ashworth tradesmen's gate on Crown Hill). */
  readonly partial: readonly { readonly district: DistrictId; readonly poly: Poly }[];
  /** The lights painted for the act, laid over the map. */
  readonly lights: ArtKey;
  /** Rain clipped to these districts, and to the districts of these leads while they are on the board. */
  readonly rain: { readonly districts: readonly DistrictId[]; readonly whileLead: readonly LeadId[] };
  readonly fog: readonly DistrictId[];
  /** Rest and Study are the office's cot and desk lamp in every act (story v3 10.1); the Fence is a building in the city. */
  readonly rest: "cot";
  readonly study: "desk";
  readonly fence: BuildingId;
  readonly office: { readonly window: ArtKey; readonly dusk: boolean };
};

export type City = {
  readonly map: ArtKey;
  /** The painting's size, which every polygon is a share of. */
  readonly size: readonly [number, number];
  readonly districts: Readonly<Record<DistrictId, District>>;
  readonly buildings: Readonly<Record<BuildingId, Building>>;
  readonly acts: Readonly<Record<ActNo, ActCity>>;
  /** Every case's district and its pin's spot on the map (lint: every case, every spot inside its own district). */
  readonly where: Readonly<Record<CaseId, { readonly district: DistrictId; readonly spot: Pt }>>;
  /** A lead's contact, the bust on its pin and beside its station, where the lead has one. */
  readonly contact: Readonly<Partial<Record<LeadId, ArtKey>>>;
  readonly office: { readonly picture: ArtKey; readonly things: Readonly<Record<OfficeThing, Poly>> };
  /** The district view's floor: station slots' x, the feet line, a figure's height, a vignette's size (shares of the plate). */
  readonly stations: { readonly x: readonly number[]; readonly feet: number; readonly figureHeight: number; readonly vignette: readonly [number, number] };
  /** Bands of the map nothing clickable sits in: the run bar's and the day strip's. */
  readonly safe: { readonly runBar: Poly; readonly dayStrip: Poly };
};

/** Whether a point is inside a polygon (even-odd). */
export function inside(p: Pt, poly: Poly): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** A polygon's centre of area. */
export function centroid(poly: Poly): Pt {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x0, y0] = poly[j]!;
    const [x1, y1] = poly[i]!;
    const f = x0 * y1 - x1 * y0;
    a += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  return a === 0 ? poly[0]! : [cx / (3 * a), cy / (3 * a)];
}
