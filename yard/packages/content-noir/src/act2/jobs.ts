// What each of Act 2's cases can come to the board as (docs/yard/four-dollars/fights.md 7). A case with its own pay is a
// kind of its own and is not listed, nor is one the act's story sends.

import type { JobId } from "@yard/core";
import { CASH_UP_FRONT, ERRAND, EVIDENCE, LESSON, NEIGHBOR, OLD_FILE, QUIET_JOB, RUSH_JOB, WALK_IN } from "../jobs.ts";

export const act2Jobs: Readonly<Record<string, readonly JobId[]>> = {
  crates_off_the_molly_b: [CASH_UP_FRONT, RUSH_JOB],
  the_bag_man_act2: [CASH_UP_FRONT, ERRAND],
  the_steward_in_the_footing: [QUIET_JOB, EVIDENCE],
  rosa_hears_things: [QUIET_JOB, ERRAND],
  the_hill_account: [QUIET_JOB, EVIDENCE],
  coffee_on_the_picket_line_act2: [NEIGHBOR, OLD_FILE],
  glass_plates: [WALK_IN, NEIGHBOR],
  last_call_at_the_gilded_bell: [WALK_IN, LESSON],
  the_raid_wagon_act2: [QUIET_JOB, RUSH_JOB],
  rye_under_the_bread_act2: [NEIGHBOR, RUSH_JOB],
  the_wake_at_the_anchor_act2: [NEIGHBOR, LESSON],
  the_tunnel_mouth_act2: [OLD_FILE, LESSON],
  rye_on_the_trolley_act2: [CASH_UP_FRONT, LESSON],
  the_powder_shed: [WALK_IN, CASH_UP_FRONT, RUSH_JOB],
  the_breakwater_light: [WALK_IN, CASH_UP_FRONT, ERRAND],
  knock_three_times: [WALK_IN, LESSON, ERRAND],
  going_up: [WALK_IN, QUIET_JOB],
  one_of_each: [NEIGHBOR, LESSON],
  the_roxy: [WALK_IN, QUIET_JOB, OLD_FILE],
  everybody_sit_down: [WALK_IN, QUIET_JOB, LESSON],
};
