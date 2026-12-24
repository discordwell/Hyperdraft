// How far each figure of the 3D cast reaches to either side of its feet at rest, for each unit of its height, as the stage
// stands it. The fight makes room by these as it lays its page out, and the cast itself comes behind the title (site.tsx),
// so they are written down here. test/look.test.tsx measures every figure against its line and says the line to write.

/**
 * How far off the floor a thing that hops is while his next card misses it, in its own heights (Left Shoes, 2026-12-22:
 * mechanics/cage/foes/shoes.ts). In the air it is drawn by its art key with `_up` behind it (table.tsx `sceneWith`), and
 * the room over its head is kept for the whole fight, so its next move never moves and is never covered.
 */
export const CAST_AIR: Readonly<Record<string, number>> = { "enemy/beast_shoes": 0.52 };

export const CAST_REACH: Readonly<Record<string, number>> = {
  "enemy/beast_a2_clerk": 0.319,
  "enemy/beast_a2_copy": 0.702,
  "enemy/beast_a2_head": 0.643,
  "enemy/beast_a2_lab_rat": 0.988,
  "enemy/beast_a2_masked": 0.235,
  "enemy/beast_a2_patient": 0.242,
  "enemy/beast_a2_quiet": 0.392,
  "enemy/beast_a2_scp_049": 0.357,
  "enemy/beast_a2_scp_106": 0.59,
  "enemy/beast_a2_scp_914": 0.462,
  "enemy/beast_a2_scp_1471": 0.193,
  "enemy/beast_a2_scp_3199": 0.268,
  "enemy/beast_a2_security": 0.394,
  "enemy/beast_a2_specimen": 0.235,
  "enemy/beast_a2_typewriter": 0.744,
  "enemy/beast_a2_vents": 0.676,
  "enemy/beast_a2_white": 0.489,
  "enemy/beast_a3_big_moth": 0.371,
  "enemy/beast_a3_crawler": 1.019,
  "enemy/beast_a3_door": 0.487,
  "enemy/beast_a3_extra_dog": 0.232,
  "enemy/beast_a3_gate_guard": 0.419,
  "enemy/beast_a3_gate_two": 0.527,
  "enemy/beast_a3_pole": 0.286,
  "enemy/beast_a3_portal": 0.297,
  "enemy/beast_a3_scp_035": 0.405,
  "enemy/beast_a3_scp_079": 0.638,
  "enemy/beast_a3_scp_682": 0.812,
  "enemy/beast_a3_spider": 0.45,
  "enemy/beast_a3_storm_arm": 0.316,
  "enemy/beast_a3_terminal": 0.589,
  "enemy/beast_bear": 0.503,
  "enemy/beast_gold": 0.27,
  "enemy/beast_grey": 0.089,
  "enemy/beast_old_wing": 0.389,
  "enemy/beast_scp_096": 0.244,
  "enemy/beast_scp_1048": 0.436,
  "enemy/beast_scp_173": 0.343,
  "enemy/beast_scp_2006": 0.621,
  "enemy/beast_scp_939": 0.888,
  "enemy/beast_shoes": 0.758,
  "enemy/beast_tapper": 0.322,
  "enemy/beast_third_chair": 0.319,
  "enemy/beast_twin": 0.345,
  "enemy/fence_walker": 0.218,
  "enemy/kennel_dog": 0.287,
  "enemy/runner": 0.621,
  "enemy/scp_3125": 0.468,
  "enemy/villain": 0.378,
};

/**
 * Whose feet are not under the middle of all it is drawn with: how far to the right of it they are, in its own heights. In
 * the row it stands that much further left, its feet over its plate (2026-12-23). The Night Guard's net is as wide as he is.
 */
export const CAST_FEET: Readonly<Record<string, number>> = { "enemy/beast_guard": 0.2 };

/**
 * One that lies in the cage with its ears out over the top (SCP-939, 2026-12-24): how far to either side of its place its
 * body lies between the bars, its snout out through them, and how high it is there under its ears, in its own heights.
 * `whole`: it is as tall in the cage as out of it, and looks out over the top. As asked for SCP-1471 (2026-12-24).
 */
export const CAST_LIES: Readonly<Record<string, { readonly reach: number; readonly low: number; readonly whole?: true }>> = { "enemy/beast_scp_939": { reach: 0.5, low: 0.42 }, "enemy/beast_a2_scp_1471": { reach: 0.2, low: 0.48, whole: true } };
