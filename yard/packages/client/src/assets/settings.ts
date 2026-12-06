// Where each case is staged: its district (story §3) and the kind of place
// (story §5 and §8), which pick its background. The catalog asks for one plate
// per district and one per case; until the art exists, plates.ts draws both
// from this table. Since the art top-up of 2026-12-04 every Act 1 case has its
// own picture (the Water Tower, the two jungles, Twelve Dollars and Ninth
// Street were played on the Flats plate before), so `district` is left only
// for a case this table does not know.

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
 * `roof` are outdoors; `room`, `cellar` and `loft` are indoors.
 */
export type Place = "district" | "street" | "pier" | "roof" | "room" | "cellar" | "loft";

/** One thing in the room that says which room it is. */
export type Dress = "bed" | "bench" | "bar" | "hearth" | "crates" | "slab" | "fire" | "shelves" | "desk" | "racks" | "school" | "chute" | "cage" | "vault" | "truck" | "cart" | "trolley" | "wagon" | "stand";

export type Setting = {
  readonly district: DistrictId;
  readonly place: Place;
  readonly dress: Dress | null;
  /** Where it is, in the story's words, for the image prompt. */
  readonly where: string;
};

const s = (district: DistrictId, place: Place, dress: Dress | null, where: string): Setting => ({ district, place, dress, where });

/** Every case in content. A test fails when content has a case this table lacks. */
export const CASE_SETTINGS: Readonly<Record<string, Setting>> = {
  // Act 1 spine
  somebodys_been_in_her_room: s("flats", "room", "bed", "Dot Pruitt's rented room in a Flats tenement, searched and turned over"),
  night_court: s("flats", "room", "bench", "the night court at the precinct: the judge's high bench and the rail"),
  fulton_street_at_dawn: s("flats", "street", "stand", "Fulton Street at dawn, shutters still down"),
  the_jungle_under_the_viaduct: s("flats", "street", null, "the hobo jungle under the arches of the Kessler Viaduct"),
  sorkins_vault: s("flats", "loft", "vault", "the Ragman's loft, by Sorkin's old vault door: clothes on lines like a forest of empty people"),
  the_roofs: s("flats", "roof", null, "the tenement roofs and pigeon lofts above the Ragman's loft"),
  the_ledger_cage: s("flats", "loft", "cage", "the Ragman's loft, by the wire cage where the ledgers are kept: clothes on lines like a forest of empty people"),
  // Act 1 leads
  wine_cellar: s("crown_hill", "cellar", "racks", "the Ashworths' wine cellar, the river damp in the walls"),
  closing_time_at_the_anchor: s("narrows", "room", "bar", "the Anchor, a dockside bar on Pier Nine, at closing time"),
  ashworth_study: s("crown_hill", "room", "hearth", "Alderman Ashworth's study, a fire laid in the hearth"),
  chalk_on_the_water_tower: s("flats", "street", null, "the water tower at the Kessler rail yards"),
  the_gray_homburg: s("narrows", "room", "crates", "a Pier Nine warehouse with a new padlock on an old door, full of crates"),
  a_clean_pair_of_hands: s("narrows", "room", "slab", "the county morgue in the Narrows"),
  ninth_street_shakedown: s("flats", "street", "stand", "the newsstand on Ninth Street"),
  smoke_over_tar_street: s("flats", "room", "fire", "number 112 Tar Street, a tenement on fire"),
  sorkin_writes_everything_down: s("flats", "room", "shelves", "the back room of Abe Sorkin's pawnshop, every ticket since 1903"),
  big_sals_back_office: s("flats", "room", "desk", "Big Sal's back office on Tar Street"),
  twelve_dollars_and_a_watch: s("flats", "street", null, "under the Kessler Viaduct on payday"),
  the_school_on_cable_street: s("flats", "cellar", "school", "a cellar school for pickpockets on Cable Street"),
  // Act 1 street cases
  shell_game_act1: s("flats", "street", "stand", "the corner of Cable and Ninth"),
  rats_in_the_coal_cellar_act1: s("flats", "cellar", "chute", "a tenement coal cellar under the chute"),
  a_truck_off_pier_nine_act1: s("narrows", "pier", "truck", "the end of Pier Nine over cold water"),
  two_drunks_swinging_act1: s("narrows", "street", null, "the street outside the Anchor on Pier Nine"),
  the_paddy_wagon_act1: s("flats", "street", "wagon", "a Flats street beside a police paddy wagon"),
  the_ragmans_cart_act1: s("narrows", "pier", "cart", "Pier Nine, beside the Ragman's cart"),
  coffee_in_the_jungle_act1: s("flats", "street", null, "the hobo jungle under the Kessler Viaduct"),
  dips_on_the_trolley_act1: s("flats", "street", "trolley", "a crowded trolley stop in the Flats"),
};

/** A case's setting, or its act's district plate for a case this table does not know yet. */
export function settingOf(caseId: string, act: number): Setting {
  return CASE_SETTINGS[caseId] ?? s(ACT_DISTRICT[act] ?? "flats", "district", null, "");
}
