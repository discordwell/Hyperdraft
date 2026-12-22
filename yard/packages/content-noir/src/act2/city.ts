// Act 2 on the map: the spot each case stands on, by its landmark and inside its own district, and the person on each lead's pin.

import type { ActPack } from "../pack.ts";
import { at } from "../city/types.ts";

export const act2City: ActPack["city"] = {
  where: {
    // Lantern Row by the Bell's sign and the bank, the Cut along the trench, the Narrows by the piers.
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
  },
  contact: {
    a2_midpoint_down_number_nine: "bust/nell",
    a2_2_the_steward_in_the_footing: "bust/shift_boss",
    a2_3_rosa_hears_things: "bust/rosa",
    // Story v2 C6: Rosa's, so the desk sergeant's bust stands for one man.
    a2_3b_the_sergeants_game: "bust/rosa",
    a2_10_last_call_at_the_gilded_bell: "bust/rosa",
    a2_7_bennys_envelope: "bust/benny",
  },
};
