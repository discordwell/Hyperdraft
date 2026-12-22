// Harrow, 1931, as the map between cases paints it (docs/yard/noir/bible/hub/office-and-city.md sections 2 to 5): the
// values are hotspots.json's (drawn by sketches/gen.py), Act 1's spots its `where/act1`; Acts 2 and 3's spots are placed
// here by the same rule, each by its landmark and inside its own district. After the paintings land, the polygons are
// re-measured on them. A district has no tag line: the words build (BUILD-WORDS W8, 2026-12-09) cut the five, smell
// lines VOICE.md rule 4 names as wrong, and the district's painted plate carries the place.

import type { ActNo, CaseId, LeadId } from "@yard/core";
import type { ActCity, BuildingId, City, DistrictId, OfficeThing, Poly, Pt } from "./types.ts";
import { houseCases } from "../act3/house.ts";

const districts: City["districts"] = {
  flats: {
    name: "The Flats",
    owner: null,
    poly: [[0.02, 0.12], [0.22, 0.1], [0.4, 0.14], [0.44, 0.4], [0.4, 0.56], [0.34, 0.64], [0.18, 0.62], [0.02, 0.66]],
    plate: "bg/district/flats",
  },
  narrows: {
    name: "The Narrows",
    owner: null,
    poly: [[0.02, 0.66], [0.18, 0.62], [0.34, 0.64], [0.5, 0.7], [0.56, 0.78], [0.54, 0.88], [0.02, 0.88]],
    plate: "bg/district/narrows",
  },
  lantern_row: {
    name: "Lantern Row",
    owner: null,
    poly: [[0.4, 0.14], [0.56, 0.16], [0.56, 0.28], [0.62, 0.4], [0.6, 0.62], [0.5, 0.7], [0.34, 0.64], [0.4, 0.56], [0.44, 0.4]],
    plate: "bg/district/lantern_row",
  },
  cut: {
    name: "The Cut",
    owner: null,
    poly: [[0.56, 0.28], [0.7, 0.3], [0.8, 0.4], [0.78, 0.56], [0.72, 0.74], [0.64, 0.88], [0.54, 0.88], [0.56, 0.78], [0.5, 0.7], [0.6, 0.62], [0.62, 0.4]],
    plate: "bg/district/cut",
  },
  crown_hill: {
    name: "Crown Hill",
    owner: null,
    poly: [[0.56, 0.07], [0.98, 0.07], [0.98, 0.88], [0.64, 0.88], [0.72, 0.74], [0.78, 0.56], [0.8, 0.4], [0.7, 0.3], [0.56, 0.28], [0.56, 0.16]],
    plate: "bg/district/crown_hill",
  },
};

const box = (x0: number, y0: number, x1: number, y1: number): Poly => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const buildings: City["buildings"] = {
  office: { name: "The office", district: "flats", poly: box(0.277, 0.525, 0.323, 0.575), scene: "office/base" },
  pawnshop: { name: "The Pawnshop", district: "flats", poly: box(0.188, 0.475, 0.232, 0.525), scene: "shop/pawnshop" },
  morgue: { name: "The Morgue", district: "narrows", poly: box(0.078, 0.675, 0.122, 0.725), scene: "bg/case/a_clean_pair_of_hands" },
  gilded_bell: { name: "The Gilded Bell", district: "lantern_row", poly: box(0.482, 0.48, 0.527, 0.53), scene: "shop/gilded_bell" },
  library: { name: "The Public Library", district: "lantern_row", poly: box(0.528, 0.575, 0.573, 0.625), scene: "dayoff/library" },
  athenaeum: { name: "The Athenaeum", district: "crown_hill", poly: box(0.888, 0.225, 0.932, 0.275), scene: "bg/case/the_reading_room" },
};

const ASHWORTH_GATE: Poly = [[0.62, 0.17], [0.74, 0.17], [0.75, 0.31], [0.63, 0.32]];

const acts: Readonly<Record<ActNo, ActCity>> = {
  1: {
    open: ["flats", "narrows"],
    partial: [{ district: "crown_hill", poly: ASHWORTH_GATE }],
    lights: "map/lights.1",
    rain: { districts: [], whileLead: [] },
    fog: ["narrows"],
    rest: "cot",
    study: "desk",
    fence: "pawnshop",
    office: { window: "office/window.1", dusk: true },
  },
  2: {
    open: ["flats", "narrows", "lantern_row", "cut"],
    partial: [],
    lights: "map/lights.2",
    rain: { districts: ["lantern_row", "flats"], whileLead: [] },
    fog: ["narrows"],
    rest: "cot",
    study: "desk",
    fence: "gilded_bell",
    office: { window: "office/window.2", dusk: false },
  },
  3: {
    open: ["flats", "narrows", "lantern_row", "cut", "crown_hill"],
    partial: [],
    lights: "map/lights.3",
    rain: { districts: [], whileLead: ["a3_1_the_man_in_the_rain" as LeadId, "a3_1b_tuesdays_tally" as LeadId] },
    fog: [],
    rest: "cot",
    study: "desk",
    fence: "gilded_bell",
    office: { window: "office/window.3", dusk: false },
  },
  // The game has three acts; no run asks for a fourth.
  4: undefined as never,
};

const at = (district: DistrictId, x: number, y: number): { readonly district: DistrictId; readonly spot: Pt } => ({ district, spot: [x, y] });

const where: Readonly<Record<string, { readonly district: DistrictId; readonly spot: Pt }>> = {
  // Act 1 (hotspots.json `where/act1`).
  somebodys_been_in_her_room: at("flats", 0.13, 0.55),
  night_court: at("flats", 0.26, 0.6),
  fulton_street_at_dawn: at("flats", 0.16, 0.59),
  the_jungle_under_the_viaduct: at("flats", 0.22, 0.43),
  wine_cellar: at("crown_hill", 0.67, 0.26),
  ashworth_study: at("crown_hill", 0.7, 0.21),
  closing_time_at_the_anchor: at("narrows", 0.24, 0.72),
  chalk_on_the_water_tower: at("flats", 0.08, 0.22),
  the_gray_homburg: at("narrows", 0.42, 0.79),
  a_clean_pair_of_hands: at("narrows", 0.1, 0.7),
  ninth_street_shakedown: at("flats", 0.36, 0.47),
  smoke_over_tar_street: at("flats", 0.07, 0.49),
  sorkin_writes_everything_down: at("flats", 0.21, 0.44),
  big_sals_back_office: at("flats", 0.11, 0.45),
  twelve_dollars_and_a_watch: at("flats", 0.3, 0.4),
  the_school_on_cable_street: at("flats", 0.34, 0.57),
  the_roofs: at("flats", 0.18, 0.35),
  sorkins_vault: at("flats", 0.18, 0.35),
  the_ledger_cage: at("flats", 0.18, 0.35),
  shell_game_act1: at("flats", 0.37, 0.52),
  rats_in_the_coal_cellar_act1: at("flats", 0.05, 0.54),
  a_truck_off_pier_nine_act1: at("narrows", 0.32, 0.86),
  two_drunks_swinging_act1: at("narrows", 0.26, 0.75),
  the_paddy_wagon_act1: at("flats", 0.14, 0.25),
  the_ragmans_cart_act1: at("narrows", 0.35, 0.78),
  coffee_in_the_jungle_act1: at("flats", 0.25, 0.45),
  dips_on_the_trolley_act1: at("flats", 0.31, 0.61),
  // Act 2: Lantern Row by the Bell's sign and the bank, the Cut along the trench, the Narrows by the piers.
  last_call_at_the_gilded_bell: at("lantern_row", 0.5, 0.45),
  rosa_hears_things: at("lantern_row", 0.46, 0.51),
  the_hill_account: at("lantern_row", 0.53, 0.32),
  glass_plates: at("lantern_row", 0.47, 0.25),
  bennys_envelope: at("lantern_row", 0.54, 0.42),
  the_policy_writer_act2: at("lantern_row", 0.48, 0.59),
  the_raid_wagon_act2: at("lantern_row", 0.43, 0.63),
  the_bag_man_act2: at("lantern_row", 0.51, 0.37),
  union_hall_the_last_rally: at("cut", 0.71, 0.67),
  sluice_gate_nine: at("cut", 0.6, 0.82),
  the_steward_in_the_footing: at("cut", 0.66, 0.6),
  section_four: at("cut", 0.74, 0.5),
  down_number_nine: at("cut", 0.73, 0.45),
  pour_night: at("cut", 0.69, 0.54),
  the_tunnel_mouth_act2: at("cut", 0.75, 0.41),
  coffee_on_the_picket_line_act2: at("cut", 0.66, 0.74),
  crates_off_the_molly_b: at("narrows", 0.29, 0.8),
  the_deacons_furnace: at("narrows", 0.45, 0.76),
  rye_under_the_bread_act2: at("narrows", 0.33, 0.85),
  the_wake_at_the_anchor_act2: at("narrows", 0.22, 0.73),
  rye_on_the_trolley_act2: at("flats", 0.31, 0.6),
  // Act 3: up the Hill, the Viaduct, and the old streets.
  the_civic_improvement_ball: at("crown_hill", 0.82, 0.16),
  the_reading_room: at("crown_hill", 0.9, 0.24),
  // Story v2 C10: the Ashworth House, one pin whichever form the kit makes.
  ...Object.fromEntries(houseCases.map((c) => [c.id, at("crown_hill", 0.84, 0.32)])),
  ashworths_mirrors: at("crown_hill", 0.68, 0.22),
  the_athenaeum_choir: at("crown_hill", 0.93, 0.19),
  every_death_in_harrow: at("crown_hill", 0.86, 0.45),
  the_shell_game_act3: at("crown_hill", 0.88, 0.28),
  the_last_car_up_the_hill_act3: at("crown_hill", 0.87, 0.6),
  the_man_in_the_rain: at("flats", 0.22, 0.38),
  the_lamplighters_round: at("flats", 0.1, 0.24),
  rats_in_the_coal_cellar_act3: at("flats", 0.05, 0.54),
  the_paddy_wagon_act3: at("flats", 0.14, 0.25),
  coffee_in_the_jungle_act3: at("flats", 0.25, 0.45),
  stop_press: at("lantern_row", 0.47, 0.22),
  a_truck_off_pier_nine_act3: at("narrows", 0.32, 0.86),
  two_drunks_swinging_act3: at("narrows", 0.26, 0.75),
  the_dead_cart_act3: at("narrows", 0.35, 0.78),
};

/** A lead's contact: the person on its pin and beside its station (section 3.3); a lead with none shows its case's place. */
const contact: Readonly<Record<string, string>> = {
  a1_midpoint_the_jungle_under_the_viaduct: "bust/tuesday",
  a1_1_wine_cellar: "bust/bridget",
  a1_1b_the_cook_wont_go_down: "bust/bridget",
  a1_2_employers_letter: "bust/haller",
  a1_3_chalk_on_the_water_tower: "bust/brakeman",
  a1_3b_the_brakemans_tab: "bust/brakeman",
  a1_5_clean_pair_of_hands: "bust/doc",
  a1_6_ninth_street: "bust/vendor",
  a1_6b_the_cigar_box: "bust/vendor",
  a1_7_tar_street: "bust/lottie",
  a1_7b_the_fire_bell: "bust/lottie",
  a1_8_sorkin_writes_everything_down: "bust/sorkin",
  a1_8b_a_wedding_band: "bust/sorkin",
  a1_11_the_school_on_cable_street: "bust/stanley",
  street_coal_cellar_act1: "bust/super",
  street_paddy_wagon_act1: "bust/drifter",
  street_jungle_coffee_act1: "bust/tuesday",
  street_trolley_dips_act1: "bust/motorman",
  a2_midpoint_down_number_nine: "bust/nell",
  a2_2_the_steward_in_the_footing: "bust/shift_boss",
  a2_3_rosa_hears_things: "bust/rosa",
  // Story v2 C6: Rosa's, so the desk sergeant's bust stands for one man.
  a2_3b_the_sergeants_game: "bust/rosa",
  a2_10_last_call_at_the_gilded_bell: "bust/rosa",
  a2_7_bennys_envelope: "bust/benny",
  a3_1b_tuesdays_tally: "bust/tuesday",
  street_coal_cellar_act3: "bust/super",
  street_paddy_wagon_act3: "bust/drifter",
  street_jungle_coffee_act3: "bust/tuesday",
  street_last_car_act3: "bust/motorman",
};

const office: Readonly<Record<OfficeThing, Poly>> = {
  door: box(0.02, 0.1, 0.16, 0.84),
  letter_slot: box(0.04, 0.84, 0.15, 0.9),
  wall_map: box(0.2, 0.08, 0.58, 0.5),
  calendar: box(0.61, 0.1, 0.7, 0.38),
  window: box(0.74, 0.06, 0.97, 0.56),
  cot: box(0.72, 0.6, 0.99, 0.86),
  lamp_books: box(0.18, 0.5, 0.27, 0.7),
  deck: box(0.28, 0.72, 0.34, 0.82),
  blotter: box(0.36, 0.65, 0.44, 0.71),
  notebook: box(0.45, 0.7, 0.56, 0.84),
  case_file: box(0.57, 0.66, 0.66, 0.8),
  telephone: box(0.66, 0.6, 0.72, 0.74),
};

export const noirCity: City = {
  map: "map/harrow",
  size: [3200, 2000],
  districts,
  buildings,
  acts,
  where: where as City["where"],
  contact: contact as City["contact"],
  office: { picture: "office/base", things: office },
  stations: { x: [0.09, 0.254, 0.418, 0.582, 0.746, 0.91], feet: 0.82, figureHeight: 0.38, vignette: [0.09, 0.2] },
  safe: { runBar: box(0, 0, 1, 0.054), dayStrip: box(0.7, 0.9, 1, 1) },
};

/** The building that holds a day off in an act: the office for Rest and Study (the cot and the desk lamp), the act's Fence. */
export function dayOffBuilding(act: ActNo, off: "rest" | "study" | "fence"): BuildingId {
  return off === "fence" ? noirCity.acts[act].fence : "office";
}

/** A case's place on the map, or null for a case the city does not place (a lint fails on one). */
export function whereOf(c: CaseId): { readonly district: DistrictId; readonly spot: Pt } | null {
  return noirCity.where[c] ?? null;
}
