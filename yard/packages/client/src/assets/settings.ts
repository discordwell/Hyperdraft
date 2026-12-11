// Where each case is staged: its district (story §3) and the kind of place
// (story §5 and §8), which pick its background. The catalog asks for one plate
// per district and one per case; until the art exists, plates.ts draws both
// from this table. Since the art top-up of 2026-12-04 every Act 1 case has its
// own picture (the Water Tower, the two jungles, Twelve Dollars and Ninth
// Street were played on the Flats plate before), so `district` is left only
// for a case this table does not know.

import { noir } from "@yard/content-noir";

export const DISTRICTS = ["flats", "narrows", "lantern_row", "cut", "crown_hill"] as const;

/** The last act's boss cases (rules 107, 193): one for each kit, as content's boss variants name them. */
function houseCases(): readonly string[] {
  const boss = noir.content.acts.at(-1)!.boss;
  return [...new Set([...boss.variants.map((v) => v.case as string), boss.fallback as string])];
}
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
  // Act 2, Dry Work (act2-staged.md): the spine, the variants, the street cases
  last_call_at_the_gilded_bell: s("lantern_row", "room", "bar", "the Gilded Bell, a speakeasy on Lantern Row, at last call"),
  // Her Mark 4b (C4): the midpoint goes down Number Nine; the union hall is the act's late case, the last rally before
  // the vote, on its plate as before (bg/case/union_hall_thursday_night).
  down_number_nine: s("cut", "cellar", "cage", "Down Number Nine, the deep heading under the lake, by the lift's cage"),
  union_hall_the_last_rally: s("cut", "room", "bench", "the miners' union hall, the last rally before the vote"),
  sluice_gate_nine: s("cut", "cellar", null, "Sluice Gate Nine, deep in the Kessler Cut's tunnel works"),
  crates_off_the_molly_b: s("narrows", "district", null, "the Molly B unloading crates at a Narrows pier"),
  the_steward_in_the_footing: s("cut", "district", null, "a footing trench in the Kessler Cut"),
  rosa_hears_things: s("lantern_row", "room", "bar", "the back room of Rosa's place on Lantern Row"),
  the_hill_account: s("crown_hill", "room", "desk", "a counting room where the Hill's account is kept"),
  glass_plates: s("cut", "room", "shelves", "a survey office of glass-plate negatives"),
  section_four: s("cut", "cellar", null, "Section Four of the tunnel, fallen in"),
  the_deacons_furnace: s("lantern_row", "cellar", "fire", "the Deacon's furnace room under a church"),
  pour_night: s("cut", "street", null, "the forms at the Cut on pour night"),
  bennys_envelope: s("lantern_row", "room", "bar", "the Gilded Bell after hours"),
  the_policy_writer_act2: s("lantern_row", "district", null, "a Lantern Row corner where the policy writer works"),
  the_tunnel_mouth_act2: s("cut", "district", null, "the tunnel mouth at the Cut"),
  rye_under_the_bread_act2: s("narrows", "pier", "truck", "a bread truck at the end of Pier Nine"),
  the_wake_at_the_anchor_act2: s("narrows", "room", "bar", "a wake at the Anchor on Pier Nine"),
  the_raid_wagon_act2: s("flats", "street", "wagon", "a Flats street beside the raid wagon"),
  the_bag_man_act2: s("lantern_row", "district", null, "a Lantern Row alley where the bag man walks"),
  coffee_on_the_picket_line_act2: s("cut", "district", null, "the picket line at the Cut"),
  rye_on_the_trolley_act2: s("flats", "street", "trolley", "a trolley stop with a suitcase of rye"),
  // Act 3, The Long Night (act3-staged.md)
  the_civic_improvement_ball: s("crown_hill", "room", "hearth", "the Civic Improvement Ball in the Athenaeum's ballroom"),
  the_reading_room: s("crown_hill", "room", "shelves", "the Athenaeum's reading room at night"),
  // The Ashworth House (Her Mark 4c, C10): the last boss's ten forms, one for each kit, all in the chamber under Crown
  // Hill where the Long Stair and the Spur were played.
  ...Object.fromEntries(houseCases().map((id) => [id, s("crown_hill", "cellar", null, "the chamber under Crown Hill, before the glass")])),
  the_man_in_the_rain: s("flats", "street", null, "under the Kessler Viaduct in the rain"),
  the_lamplighters_round: s("flats", "street", null, "the rail yards on the lamplighter's round"),
  stop_press: s("narrows", "room", "racks", "the Ledger's press room at the stop press"),
  ashworths_mirrors: s("crown_hill", "room", "hearth", "Ashworth's house on the Hill, its mirrors"),
  the_athenaeum_choir: s("crown_hill", "room", "bench", "the Athenaeum's choir loft"),
  every_death_in_harrow: s("crown_hill", "room", "shelves", "the Recorder's office of every death in Harrow"),
  the_shell_game_act3: s("flats", "street", "stand", "the corner of Cable and Ninth, after dark"),
  rats_in_the_coal_cellar_act3: s("flats", "cellar", "chute", "a tenement coal cellar under the chute"),
  a_truck_off_pier_nine_act3: s("narrows", "pier", "truck", "the end of Pier Nine over cold water"),
  two_drunks_swinging_act3: s("narrows", "street", null, "the street outside the Anchor on Pier Nine"),
  the_paddy_wagon_act3: s("flats", "street", "wagon", "a Flats street beside a police paddy wagon"),
  the_dead_cart_act3: s("narrows", "pier", "cart", "Pier Nine, beside the dead cart"),
  coffee_in_the_jungle_act3: s("flats", "street", null, "the hobo jungle under the Kessler Viaduct"),
  the_last_car_up_the_hill_act3: s("flats", "street", "trolley", "the last trolley up the Hill"),
};

/** A case's setting, or its act's district plate for a case this table does not know yet. */
export function settingOf(caseId: string, act: number): Setting {
  return CASE_SETTINGS[caseId] ?? s(ACT_DISTRICT[act] ?? "flats", "district", null, "");
}
