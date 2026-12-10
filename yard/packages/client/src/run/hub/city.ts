// Harrow as the screen shows it (office-and-city.md §2, §3): the design's city (content-noir's noirCity) with the
// painted pictures' own measurements in its place wherever a picture is painted (the finals' manifest `hub`,
// tools/art/hubspots.ts). Every polygon belongs to its picture: the painted map's districts, buildings and pins are
// measured on the painting, and the drawn stand-in keeps the design's, which it is drawn from.

import type { City, CityDistrict, CityThing, Poly, Pt } from "@yard/content-noir";
import { DISTRICT_IDS, noirCity } from "@yard/content-noir";
import type { HubManifest, HubMap, HubOffice, ShareBox } from "../../shared/assets/catalog.ts";
import { hubManifest, isReal } from "../../shared/assets/resolve.ts";

const isDistrict = (d: string): d is CityDistrict => (DISTRICT_IDS as readonly string[]).includes(d);

/** The city with the painted map's polygons and pins in place of the design's (a part the map does not measure keeps the design's). */
export function paintedCity(base: City, map: HubMap | null): City {
  if (map === null) return base;
  const districts = Object.fromEntries(DISTRICT_IDS.map((d) => [d, { ...base.districts[d], poly: map.districts[d] ?? base.districts[d].poly }])) as unknown as City["districts"];
  const buildings = Object.fromEntries(Object.entries(base.buildings).map(([id, b]) => [id, { ...b, poly: map.buildings[id] ?? b.poly }])) as City["buildings"];
  const acts = Object.fromEntries(
    Object.entries(base.acts).map(([a, c]) => [a, { ...c, partial: c.partial.map((p) => ({ ...p, poly: map.partial[`act${a}_${p.district}_gate`] ?? p.poly })) }]),
  ) as unknown as City["acts"];
  const where: Record<string, { readonly district: CityDistrict; readonly spot: Pt }> = { ...base.where };
  for (const [c, w] of Object.entries(map.where)) if (isDistrict(w.district)) where[c] = { district: w.district, spot: w.spot };
  return { ...base, districts, buildings, acts, where: where as City["where"] };
}

/** The office picture's parts beyond its hotspots: where the window view, the door's visitors and the arrivals stand. */
export type OfficeLayout = {
  readonly things: Readonly<Record<CityThing, Poly>>;
  /** The act's window view, drawn behind the office picture. */
  readonly window: ShareBox;
  /** The door's frosted pane: the visitors' silhouettes and the reversed lettering. */
  readonly doorGlass: ShareBox;
  /** The wall map's paper, where the day's pins stand in miniature. */
  readonly wallMap: ShareBox;
  /** Where each arrival prop lands (its middle) and its height. */
  readonly props: Readonly<Record<string, { readonly at: Pt; readonly height: number }>>;
};

/** A polygon's bounding box. */
export function boxOf(p: Poly): ShareBox {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

const middle = (b: ShareBox): Pt => [b[0] + b[2] / 2, b[1] + b[3] / 2];

/**
 * Where the words build's office pictures land on the painted office (BUILD-WORDS W4), measured on office.base by eye
 * on a 72 by 90 px grid at 1440 by 900, until the art run measures them into its manifest (a prop the manifest places
 * wins): Sal's card on the door below its glass, the cage in chalk where Tuesday's sign is, the pawn ticket under the
 * door by the note, the glove across Ida's paper, the handbill on the floor inside the door, and the landing lamp
 * behind the glass.
 */
const PAINTED_PROPS: Readonly<Record<string, { readonly at: Pt; readonly height: number }>> = {
  sal_card: { at: [0.11, 0.52], height: 0.06 },
  chalk_cage: { at: [0.085, 0.56], height: 0.1 },
  pawn_ticket: { at: [0.09, 0.905], height: 0.05 },
  glove: { at: [0.402, 0.703], height: 0.05 },
  handbill: { at: [0.055, 0.925], height: 0.1 },
  landing_lamp: { at: [0.084, 0.37], height: 0.17 },
};

/** The office's layout: the painting's measurements, or for the drawn stand-in the places it draws them. */
export function officeLayout(base: City, office: HubOffice | null): OfficeLayout {
  if (office !== null) {
    const things = Object.fromEntries(Object.entries(base.office.things).map(([k, p]) => [k, office.hotspots[k] ?? p])) as Record<CityThing, Poly>;
    return { things, window: office.window, doorGlass: office.doorGlass, wallMap: boxOf(office.wallMap), props: { ...PAINTED_PROPS, ...office.props } };
  }
  const t = base.office.things;
  const door = boxOf(t.door);
  const slot = middle(boxOf(t.letter_slot));
  const wall = boxOf(t.wall_map);
  return {
    things: t,
    window: boxOf(t.window),
    // Where draw/hub.ts frosts the door.
    doorGlass: [door[0] + door[2] * 0.12, door[1] + door[3] * 0.06, door[2] * 0.76, door[3] * 0.42],
    wallMap: [wall[0] + 0.005, wall[1] + 0.008, wall[2] - 0.01, wall[3] - 0.016],
    props: {
      note: { at: slot, height: 0.06 },
      tag: { at: slot, height: 0.06 },
      paper: { at: slot, height: 0.07 },
      chalk: { at: middle(door), height: 0.08 },
      // Ida's paper on the blotter, at the painting's height for it (art top-up 6: at 0.045 it was a speck).
      blotter: { at: middle(boxOf(t.blotter)), height: 0.06 },
      sal_card: { at: [middle(door)[0], door[1] + door[3] * 0.55], height: 0.06 },
      chalk_cage: { at: middle(door), height: 0.1 },
      pawn_ticket: { at: slot, height: 0.05 },
      glove: { at: middle(boxOf(t.blotter)), height: 0.05 },
      handbill: { at: [slot[0], slot[1] + 0.03], height: 0.1 },
      landing_lamp: { at: [middle(door)[0], door[1] + door[3] * 0.3], height: 0.17 },
    },
  };
}

let cached: { readonly from: HubManifest; readonly map: boolean; readonly office: boolean; readonly city: City; readonly layout: OfficeLayout } | null = null;

function now() {
  const hub = hubManifest();
  const map = isReal(noirCity.map);
  const office = isReal(noirCity.office.picture);
  if (cached === null || cached.from !== hub || cached.map !== map || cached.office !== office)
    cached = { from: hub, map, office, city: paintedCity(noirCity, map ? hub.map : null), layout: officeLayout(noirCity, office ? hub.office : null) };
  return cached;
}

/** Harrow as the map picture on screen measures it. */
export const harrow = (): City => now().city;

/** The office as the office picture on screen measures it. */
export const officeNow = (): OfficeLayout => now().layout;
