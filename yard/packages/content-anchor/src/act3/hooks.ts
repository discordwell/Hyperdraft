// Each Act 3 lead's hook: the one line its card shows on the board, at most 12 words (act3-staged.md section 4; the
// owner, 2026-12-04, BRIEF 5.4: "there are way too many words").

import type { LeadId } from "@yard/core";
import { A3_1, A3_1B, A3_2, A3_2B, A3_3, A3_4, A3_5, A3_6, A3_MIDPOINT } from "./leads.ts";

const street = (id: string): LeadId => id as LeadId;

export const act3LeadHooks: Readonly<Record<LeadId, string>> = {
  [A3_MIDPOINT]: "Dot sent word: the Athenaeum library, after hours. Come alone.",
  [A3_1]: "A man stands in the rain where the jungle used to be.",
  [A3_1B]: "Tuesday says a man he buried is standing under the Viaduct.",
  [A3_2]: "Forty-one lamps since 1849. Tonight there are forty-two.",
  [A3_2B]: "A new gas lamp at the Kessler yards, and nobody paid.",
  [A3_3]: "Tomorrow's obituaries are set a day early: eleven paupers.",
  [A3_4]: "Alderman Ashworth let his staff go. His lamps burn in every room.",
  [A3_5]: "The Ledger counted forty voices in the League choir. Then forty-one.",
  [A3_6]: "Somebody writes the same cause of death on paupers every October.",
  [street("street_shell_game_act3")]: "A shell game on Crown Hill, and nobody leaves with clean hands.",
  [street("street_coal_cellar_act3")]: "The rats are fleeing up the coal chute, not coming down.",
  [street("street_truck_off_the_pier_act3")]: "A laundry truck went off Pier Nine with the driver inside.",
  [street("street_two_drunks_act3")]: "Two League mourners swinging at each other outside the Anchor.",
  [street("street_paddy_wagon_act3")]: "A black wagon, and a drifter with a chalked hand.",
  [street("street_dead_cart_act3")]: "The League pays a dollar a body. A widow wants hers back.",
  [street("street_jungle_coffee_act3")]: "Something with no face is drinking Tuesday's coffee.",
  [street("street_last_car_act3")]: "Two men in black ride the last car, marking a passenger.",
};
