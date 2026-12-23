// What each of Act 3's cases can come to the board as (docs/yard/four-dollars/fights.md 7). A case with its own pay is a
// kind of its own and is not listed, nor is one the act's story sends.

import type { JobId } from "@yard/core";
import { CASH_UP_FRONT, ERRAND, EVIDENCE, LESSON, NEIGHBOR, OLD_FILE, QUIET_JOB, RUSH_JOB, WALK_IN } from "../jobs.ts";

export const act3Jobs: Readonly<Record<string, readonly JobId[]>> = {
  the_lamplighters_round: [WALK_IN, NEIGHBOR],
  stop_press: [CASH_UP_FRONT, RUSH_JOB],
  the_last_car_up_the_hill_act3: [QUIET_JOB, ERRAND],
  the_dead_cart_act3: [NEIGHBOR, OLD_FILE],
  the_man_in_the_rain: [OLD_FILE, LESSON],
  rats_in_the_coal_cellar_act3: [NEIGHBOR, LESSON],
  a_truck_off_pier_nine_act3: [CASH_UP_FRONT, RUSH_JOB],
  two_drunks_swinging_act3: [WALK_IN, QUIET_JOB],
  the_paddy_wagon_act3: [QUIET_JOB, ERRAND],
  coffee_in_the_jungle_act3: [EVIDENCE, LESSON],
  after_hours_at_lindauers: [WALK_IN, OLD_FILE, CASH_UP_FRONT],
  dead_letter_office: [WALK_IN, LESSON, OLD_FILE],
  the_leagues_free_clinic: [RUSH_JOB, EVIDENCE],
  around_the_block: [WALK_IN, OLD_FILE],
  the_funhouse: [WALK_IN, CASH_UP_FRONT, OLD_FILE],
};
