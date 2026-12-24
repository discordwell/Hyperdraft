// Act 3 on the map: the spot each case stands on, by its landmark and inside its own district, and the person on each lead's pin.

import type { ActPack } from "../pack.ts";
import { at } from "../city/types.ts";
import { houseCases } from "./house.ts";

export const act3City: ActPack["city"] = {
  where: {
    // Up the Hill, the Viaduct, and the old streets.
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
  },
  contact: {
    a3_1b_tuesdays_tally: "bust/tuesday",
    street_coal_cellar_act3: "bust/super",
    street_paddy_wagon_act3: "bust/drifter",
    street_jungle_coffee_act3: "bust/tuesday",
    street_last_car_act3: "bust/motorman",
  },
};
