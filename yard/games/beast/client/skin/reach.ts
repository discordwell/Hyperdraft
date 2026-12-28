// How far each figure of the 3D cast reaches to either side of its feet at rest, for each unit of its height, as the stage
// stands it. The fight makes room by these as it lays its page out, and the cast itself comes behind the title (site.tsx),
// so they are written down here. test/tables.ts writes them anew.

/**
 * How much room over its head a thing's next move is given, in its own heights: how far off the floor one that hops is while his next card misses it
 * (drawn by its art key with `_up` behind it, table.tsx `sceneWith`), and how much higher than it was measured one is in some way it stands. Kept for the
 * whole fight. Nothing hops since the Left Shoes went (2026-12-24): SCP-966 stands where it stood, and is gone from the picture.
 * Under 0: how much of its height one's gear stands higher than his head (Site Security's net), and what he is about to do
 * is written over his head and not over that.
 */
export const CAST_AIR: Readonly<Record<string, number>> = {
  "enemy/beast_guard": -0.12,
  // SCP-3092 sits up to shoot, and its next move stood on the top of its head (2026-12-24).
  "enemy/beast_gorilla": 0.2,
  // SCP-2521 is taller than it is counted, bent as it is: its next move lay across its head (2026-12-25).
  "enemy/beast_a2_quiet": 0.2,
  // And SCP-3014's hair stands higher than it (2026-12-25).
  "enemy/beast_a2_hider": 0.12,
};
/** What hangs from the roof of a cage and not in the middle of its air (2026-12-24): its own upper edge is under the top rail. */
export const AT_ROOF: ReadonlySet<string> = new Set(["enemy/beast_balloons"]);

/**
 * How much room each of these is given to either side of its feet: as wide as its painting or its first drawing was, not as
 * its figure is. The pages are laid out by these, so they stay as those pictures have gone (2026-12-24).
 */
export const FIRST_REACH: Readonly<Record<string, number>> = {
  hero: 0.692,
  "enemy/beast_a3_scp_2317": 0.524,
  "enemy/beast_a3_spider": 0.45,
  "enemy/beast_director": 0.219,
  "enemy/beast_eyes": 0.346,
  "enemy/beast_monitor": 0.227,
  "enemy/beast_scp_173": 0.512,
};

export const CAST_REACH: Readonly<Record<string, number>> = {
  "enemy/beast_a2_brass": 0.36,
  "enemy/beast_a2_clerk": 0.372,
  "enemy/beast_a2_copy": 0.702,
  "enemy/beast_a2_grub": 0.879,
  "enemy/beast_a2_gull": 0.635,
  "enemy/beast_a2_hawk": 0.28,
  "enemy/beast_a2_head": 0.142,
  "enemy/beast_a2_hider": 0.581,
  "enemy/beast_a2_ink": 0.377,
  "enemy/beast_a2_lab_rat": 0.177,
  "enemy/beast_a2_masked": 0.279,
  "enemy/beast_a2_patient": 0.174,
  "enemy/beast_a2_quiet": 0.432,
  "enemy/beast_a2_robot": 0.454,
  "enemy/beast_a2_scp_049": 0.209,
  "enemy/beast_a2_scp_106": 0.34,
  "enemy/beast_a2_scp_1471": 0.261,
  "enemy/beast_a2_scp_3199": 0.313,
  "enemy/beast_a2_scp_914": 0.604,
  "enemy/beast_a2_security": 0.292,
  "enemy/beast_a2_snake": 0.717,
  "enemy/beast_a2_specimen": 0.241,
  "enemy/beast_a2_suit": 0.24,
  "enemy/beast_a2_typewriter": 0.253,
  "enemy/beast_a2_vents": 0.446,
  "enemy/beast_a2_white": 0.343,
  "enemy/beast_a3_big_moth": 0.244,
  "enemy/beast_a3_celebrant": 0.195,
  "enemy/beast_a3_corgi": 0.462,
  "enemy/beast_a3_crab": 0.705,
  "enemy/beast_a3_crawler": 0.862,
  "enemy/beast_a3_extra_dog": 0.364,
  "enemy/beast_a3_gate_guard": 0.188,
  "enemy/beast_a3_gate_two": 0.489,
  "enemy/beast_a3_gator": 1.507,
  "enemy/beast_a3_goat": 0.23,
  "enemy/beast_a3_pole": 0.349,
  "enemy/beast_a3_portal": 0.309,
  "enemy/beast_a3_scp_035": 0.389,
  "enemy/beast_a3_scp_079": 0.694,
  "enemy/beast_a3_scp_457": 0.211,
  "enemy/beast_a3_scp_682": 0.873,
  "enemy/beast_a3_scrap": 0.405,
  "enemy/beast_a3_spider": 0.4,
  "enemy/beast_a3_squid": 0.475,
  "enemy/beast_a3_storm_arm": 0.22,
  "enemy/beast_a3_terminal": 0.644,
  "enemy/beast_a3_truck": 0.691,
  "enemy/beast_balloons": 0.597,
  "enemy/beast_bear": 0.401,
  "enemy/beast_captain": 0.109,
  "enemy/beast_chair": 0.123,
  "enemy/beast_gold": 0.414,
  "enemy/beast_gorilla": 0.413,
  "enemy/beast_grey": 0.338,
  "enemy/beast_guard": 0.404,
  "enemy/beast_hands": 0.313,
  "enemy/beast_hut": 0.499,
  "enemy/beast_king": 0.451,
  "enemy/beast_lizard": 1.16,
  "enemy/beast_moth": 0.224,
  "enemy/beast_old_wing": 0.376,
  "enemy/beast_penguin": 0.294,
  "enemy/beast_pin": 0.149,
  "enemy/beast_rats": 0.789,
  "enemy/beast_scout": 0.752,
  "enemy/beast_scp_096": 0.554,
  "enemy/beast_scp_1048": 0.215,
  "enemy/beast_scp_173": 0.278,
  "enemy/beast_scp_2006": 0.441,
  "enemy/beast_scp_939": 0.528,
  "enemy/beast_shoes": 0.237,
  "enemy/beast_squonk": 0.667,
  "enemy/beast_tapper": 0.297,
  "enemy/beast_third_chair": 0.379,
  "enemy/beast_twin": 0.235,
  "enemy/fence_walker": 0.197,
  "enemy/kennel_dog": 0.499,
  "enemy/runner": 0.466,
  "enemy/scp_3125": 0.463,
  "enemy/villain": 0.284,
};

/**
 * Whose feet are not under the middle of all it is drawn with: how far to the right of it they are, in its own heights. In
 * the row it stands that much further left, its feet over its plate (2026-12-23).
 */
export const CAST_FEET: Readonly<Record<string, number>> = { "enemy/beast_a2_security": 0.1, "enemy/beast_captain": 0.05 };

/**
 * One that is in the cage with a part of it out over the top (2026-12-24): how far to either side of its place its body
 * is between the bars, and how high it is there, in its own heights. SCP-939 lies there, its snout out through the bars
 * and its ears over them; SCP-3199 stands with its hands on the rim and its neck out. `least`: how high the cage is all
 * fight while one is on the board, of the Beast's height: SCP-3199's belt is seen under the price that hangs in it.
 * `whole`: it is as tall in the cage as out of it, and looks out over the top. As asked for SCP-1471 (2026-12-24). `out`:
 * its head is out there, so high at the most, in its own heights, and the signs of its next move stand over that.
 */
export const CAST_LIES: Readonly<Record<string, { readonly reach: number; readonly low: number; readonly least: number; readonly whole?: true; readonly out?: number }>> = {
  "enemy/beast_a2_scp_1471": { reach: 0.2, low: 0.48, least: 0.32, whole: true },
  "enemy/beast_a2_scp_3199": { reach: 0.25, low: 0.62, least: 0.41, out: 1.14 },
  // Its length goes away from us there, its head at the front bars (big/scp_682.ts `BENT`), so it is as large as the cage holds.
  "enemy/beast_a3_scp_682": { reach: 0.52, low: 0.84, least: 0.42 },
  "enemy/beast_scp_939": { reach: 0.42, low: 0.35, least: 0.32 },
};

/**
 * How far right of its place in the row each is drawn at the most, in its own heights, however its rule or its next move has
 * it stand there: before a blow it leans back, always to the right. The last of a row ends inside the picture by these
 * (table.tsx `closesUp`). test/tables.ts writes them, and test/figures.test.tsx sees where one is short.
 */
export const CAST_RIGHT: Readonly<Record<string, number>> = {
  "enemy/beast_a2_brass": 0.37,
  "enemy/beast_a2_clerk": 0.38,
  "enemy/beast_a2_copy": 0.72,
  "enemy/beast_a2_grub": 0.9,
  "enemy/beast_a2_gull": 0.71,
  "enemy/beast_a2_hawk": 0.3,
  "enemy/beast_a2_head": 0.16,
  "enemy/beast_a2_hider": 0.72,
  "enemy/beast_a2_ink": 0.38,
  "enemy/beast_a2_lab_rat": 0.25,
  "enemy/beast_a2_masked": 0.29,
  "enemy/beast_a2_patient": 0.18,
  "enemy/beast_a2_quiet": 0.54,
  "enemy/beast_a2_robot": 0.72,
  "enemy/beast_a2_scp_049": 0.22,
  "enemy/beast_a2_scp_106": 0.46,
  "enemy/beast_a2_scp_1471": 0.28,
  "enemy/beast_a2_scp_3199": 0.3,
  "enemy/beast_a2_scp_914": 0.59,
  "enemy/beast_a2_security": 0.36,
  "enemy/beast_a2_snake": 0.76,
  "enemy/beast_a2_specimen": 0.26,
  "enemy/beast_a2_suit": 0.38,
  "enemy/beast_a2_typewriter": 0.27,
  "enemy/beast_a2_vents": 0.59,
  "enemy/beast_a2_white": 0.35,
  "enemy/beast_a3_big_moth": 0.34,
  "enemy/beast_a3_celebrant": 0.21,
  "enemy/beast_a3_corgi": 0.54,
  "enemy/beast_a3_crab": 0.72,
  "enemy/beast_a3_crawler": 0.88,
  "enemy/beast_a3_extra_dog": 0.52,
  "enemy/beast_a3_gate_guard": 0.2,
  "enemy/beast_a3_gate_two": 0.75,
  "enemy/beast_a3_gator": 1.54,
  "enemy/beast_a3_goat": 0.44,
  "enemy/beast_a3_pole": 0.57,
  "enemy/beast_a3_portal": 0.32,
  "enemy/beast_a3_scp_035": 0.4,
  "enemy/beast_a3_scp_079": 0.66,
  "enemy/beast_a3_scp_457": 0.27,
  "enemy/beast_a3_scp_682": 0.99,
  "enemy/beast_a3_scrap": 0.57,
  "enemy/beast_a3_spider": 0.44,
  "enemy/beast_a3_squid": 0.52,
  "enemy/beast_a3_storm_arm": 0.24,
  "enemy/beast_a3_terminal": 0.65,
  "enemy/beast_a3_truck": 0.7,
  "enemy/beast_balloons": 0.66,
  "enemy/beast_bear": 0.56,
  "enemy/beast_captain": 0.36,
  "enemy/beast_chair": 0.28,
  "enemy/beast_director": 0.31,
  "enemy/beast_eyes": 0.3,
  "enemy/beast_gold": 0.41,
  "enemy/beast_gorilla": 0.76,
  "enemy/beast_grey": 0.61,
  "enemy/beast_guard": 0.45,
  "enemy/beast_hands": 0.43,
  "enemy/beast_hut": 0.52,
  "enemy/beast_king": 0.46,
  "enemy/beast_lizard": 1.22,
  "enemy/beast_monitor": 0.18,
  "enemy/beast_moth": 0.56,
  "enemy/beast_old_wing": 0.59,
  "enemy/beast_penguin": 0.34,
  "enemy/beast_pin": 0.16,
  "enemy/beast_rats": 0.89,
  "enemy/beast_scout": 0.79,
  "enemy/beast_scp_096": 0.52,
  "enemy/beast_scp_1048": 0.5,
  "enemy/beast_scp_173": 0.28,
  "enemy/beast_scp_2006": 0.59,
  "enemy/beast_scp_939": 0.62,
  "enemy/beast_shoes": 0.25,
  "enemy/beast_squonk": 0.76,
  "enemy/beast_tapper": 0.36,
  "enemy/beast_third_chair": 0.86,
  "enemy/beast_twin": 0.21,
  "enemy/fence_walker": 0.28,
  "enemy/kennel_dog": 0.67,
  "enemy/runner": 0.47,
  "enemy/scp_3125": 0.47,
  "enemy/villain": 0.37,
};
