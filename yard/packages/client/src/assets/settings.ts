// Where each case is staged: its district (story §3) and the kind of place
// (story §5 and §8), which pick its background. The catalog asks for one plate
// per district and one per case; until the art exists, plates.ts draws both
// from this table. Since the art top-up of 2026-12-04 every Act 1 case has its
// own picture (the Water Tower, the two jungles, Twelve Dollars and Ninth
// Street were played on the Flats plate before), so `district` is left only
// for a case this table does not know.

import { looks } from "./acts/index.ts";
import { s } from "./acts/look.ts";

export const DISTRICTS = ["flats", "narrows", "lantern_row", "cut", "crown_hill"] as const;

export type DistrictId = (typeof DISTRICTS)[number];

/** The story's name for each district, as §3 heads its paragraph. */
export const DISTRICT_NAMES: { readonly [D in DistrictId]: string } = {
  flats: "The Flats",
  narrows: "The Narrows",
  lantern_row: "Lantern Row",
  cut: "The Cut",
  crown_hill: "Crown Hill",
};

/** The district an act's plate shows when a case has no setting (story §3). */
export const ACT_DISTRICT: Readonly<Record<number, DistrictId>> = { 1: "flats", 2: "lantern_row", 3: "crown_hill" };

/**
 * `district`: the case is played on its district plate. `street`, `pier` and
 * `roof` are outdoors; `room`, `cellar` and `loft` are indoors; `box` is the inside of one (box.ts).
 */
export type Place = "district" | "street" | "pier" | "roof" | "room" | "cellar" | "loft" | "box";

/** One thing in the room that says which room it is. */
export type Dress = "bed" | "bench" | "bar" | "hearth" | "crates" | "slab" | "fire" | "shelves" | "desk" | "racks" | "school" | "chute" | "cage" | "vault" | "truck" | "cart" | "trolley" | "wagon" | "stand";

export type Setting = {
  readonly district: DistrictId;
  readonly place: Place;
  readonly dress: Dress | null;
  /** Where it is, in the story's words, for the image prompt. */
  readonly where: string;
};

/** Every case in content, each act's in its own file (acts/). A test fails when content has a case this table lacks. */
export const CASE_SETTINGS: Readonly<Record<string, Setting>> = Object.assign({}, ...looks.map((l) => l.settings));

/** A case's setting, or its act's district plate for a case this table does not know yet. */
export function settingOf(caseId: string, act: number): Setting {
  return CASE_SETTINGS[caseId] ?? s(ACT_DISTRICT[act] ?? "flats", "district", null, "");
}

/** Where the characters' feet stand on a place drawn in code (plates.ts, 424 high), as a share of its height: the stage needs it without the drawings. */
export const PLATE_FEET = 344 / 424;
