// How far each figure of the 3D cast reaches to either side of its feet at rest, for each unit of its height, as the stage
// stands it. The fight makes room by these as it lays its page out, and the cast itself comes behind the title (site.tsx),
// so they are written down here. test/look.test.tsx measures every figure against its line and says the line to write.

/**
 * How far off the floor a thing that hops is while his next card misses it, in its own heights (Left Shoes, 2026-12-22:
 * mechanics/cage/foes/shoes.ts). In the air it is drawn by its art key with `_up` behind it (table.tsx `sceneWith`), and
 * the room over its head is kept for the whole fight, so its next move never moves and is never covered.
 */
export const CAST_AIR: Readonly<Record<string, number>> = { "enemy/beast_shoes": 0.45 };

export const CAST_REACH: Readonly<Record<string, number>> = {
  "enemy/beast_a2_clerk": 0.319,
  "enemy/beast_a2_copy": 0.702,
  "enemy/beast_a2_head": 0.643,
  "enemy/beast_a2_lab_rat": 0.988,
  "enemy/beast_a2_masked": 0.457,
  "enemy/beast_a2_patient": 0.373,
  "enemy/beast_a2_quiet": 0.396,
  "enemy/beast_a2_scp_049": 0.357,
  "enemy/beast_a2_scp_106": 0.59,
  "enemy/beast_a2_scp_914": 0.462,
  "enemy/beast_a2_security": 0.394,
  "enemy/beast_a2_specimen": 0.235,
  "enemy/beast_a2_typewriter": 0.744,
  "enemy/beast_a2_vents": 0.676,
  "enemy/beast_a2_white": 0.489,
  "enemy/beast_a3_big_moth": 0.371,
  "enemy/beast_a3_crawler": 1.019,
  "enemy/beast_a3_door": 0.526,
  "enemy/beast_a3_extra_dog": 0.232,
  "enemy/beast_a3_gate_guard": 0.419,
  "enemy/beast_a3_gate_two": 0.527,
  "enemy/beast_a3_pole": 0.295,
  "enemy/beast_a3_portal": 0.297,
  "enemy/beast_a3_scp_035": 0.405,
  "enemy/beast_a3_scp_079": 0.638,
  "enemy/beast_a3_scp_682": 0.812,
  "enemy/beast_a3_spider": 0.45,
  "enemy/beast_a3_storm_arm": 0.316,
  "enemy/beast_a3_terminal": 0.583,
  "enemy/beast_bear": 0.503,
  "enemy/beast_gold": 0.283,
  "enemy/beast_grey": 0.089,
  "enemy/beast_old_wing": 0.389,
  "enemy/beast_scp_096": 0.244,
  "enemy/beast_scp_1048": 0.436,
  "enemy/beast_scp_173": 0.343,
  "enemy/beast_shoes": 0.554,
  "enemy/beast_tapper": 0.322,
  "enemy/beast_third_chair": 0.354,
  "enemy/beast_twin": 0.345,
  "enemy/fence_walker": 0.216,
  "enemy/kennel_dog": 0.287,
  "enemy/runner": 0.781,
  "enemy/scp_3125": 0.468,
  "enemy/villain": 0.378,
};
