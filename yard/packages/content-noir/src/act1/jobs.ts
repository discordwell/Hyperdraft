// What each of Act 1's cases can come to the board as (docs/yard/four-dollars/fights.md 7). A case with its own pay is a
// kind of its own and is not listed, nor is one the act's story sends (the opening, the midpoint, the boss).

import type { JobId } from "@yard/core";
import { CASH_UP_FRONT, ERRAND, EVIDENCE, LESSON, NEIGHBOR, OLD_FILE, QUIET_JOB, RUSH_JOB, WALK_IN } from "../jobs.ts";

export const act1Jobs: Readonly<Record<string, readonly JobId[]>> = {
  closing_time_at_the_anchor: [WALK_IN, CASH_UP_FRONT],
  ninth_street_shakedown: [WALK_IN, NEIGHBOR],
  sorkin_writes_everything_down: [WALK_IN, ERRAND],
  the_ragmans_cart_act1: [WALK_IN, OLD_FILE],
  dips_on_the_trolley_act1: [WALK_IN, LESSON],
  two_drunks_swinging_act1: [WALK_IN, QUIET_JOB],
  the_gray_homburg: [CASH_UP_FRONT, RUSH_JOB, ERRAND],
  a_truck_off_pier_nine_act1: [CASH_UP_FRONT, RUSH_JOB],
  ashworth_study: [QUIET_JOB, EVIDENCE],
  the_paddy_wagon_act1: [QUIET_JOB],
  // Never with a man more, and the ward neither (2026-12-25): on day 2 the second goon made it 58 on one turn.
  wine_cellar: [RUSH_JOB],
  // No kind that brings a man: there is nobody in the fire but her.
  smoke_over_tar_street: [EVIDENCE, LESSON],
  // Never with a man more (2026-12-25): on day 2 the rats then bit for 32 to 50 in one turn.
  rats_in_the_coal_cellar_act1: [LESSON],
  chalk_on_the_water_tower: [EVIDENCE, OLD_FILE],
  coffee_in_the_jungle_act1: [EVIDENCE, LESSON],
  the_ice_house: [EVIDENCE, QUIET_JOB, OLD_FILE],
  cuffed_to_the_witness: [EVIDENCE, RUSH_JOB],
  nobody_touches_him: [OLD_FILE, LESSON],
  visiting_hours: [WALK_IN, QUIET_JOB],
  taken_for_a_ride: [WALK_IN, CASH_UP_FRONT, ERRAND],
  five_on_the_stairs: [WALK_IN, CASH_UP_FRONT, RUSH_JOB],
};
