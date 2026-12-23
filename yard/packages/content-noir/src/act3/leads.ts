// Act 3's leads (act3-staged.md section 4). Texts marked story are 02-story.md section 8's, word for word; hints are
// rule 113's, computed. No chain and no consequence lead: Act 3 pays off Act 1's chain (joe_named) instead of starting
// one.

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, JOE_NAMED, LETTER_BURNED, LETTER_FOUND, MARK_COPIED, TUESDAY_TAUGHT } from "../act1/flags.ts";
import { DROWNED_MEN, LAPEL_LAMP } from "../act2/flags.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./flags.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, LAMPLIGHTERS_ROUND, MAN_IN_THE_RAIN, STOP_PRESS } from "./cases.ts";
import { BALL_EXHIBITS, THE_CIVIC_IMPROVEMENT_BALL, THE_READING_ROOM } from "./spine.ts";

export const A3_MIDPOINT = leadId("a3_midpoint_the_reading_room");
export const A3_1 = leadId("a3_1_the_man_in_the_rain");
export const A3_1B = leadId("a3_1b_tuesdays_tally");
export const A3_2 = leadId("a3_2_the_lamplighters_round");
export const A3_2B = leadId("a3_2b_the_kessler_lamp");
export const A3_3 = leadId("a3_3_stop_press");
/** Rule 107: the act's first case, on its board from day 1. */
export const A3_7 = leadId("a3_7_the_civic_improvement_ball");
export const A3_4 = leadId("a3_4_ashworths_mirrors");
export const A3_5 = leadId("a3_5_the_athenaeum_choir");
export const A3_6 = leadId("a3_6_every_death_in_harrow");

/** Rule 185: Act 3's calendar flags, which every ordinary case with people reads (rule 105 shows them). */
export const ACT3_CALENDAR = [LEAGUE_KNOWS, TENANTS_OUT] as const;

export const act3Leads: readonly LeadDef[] = [
  {
    id: A3_MIDPOINT, act: 3, kind: "midpoint", title: "The Reading Room",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: THE_READING_ROOM }, reads: [TUESDAY_TAUGHT, MARK_COPIED, DROWNED_MEN, ...ACT3_CALENDAR],
  },
  {
    id: A3_1, act: 3, kind: "pool", title: "The Man in the Rain",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MAN_IN_THE_RAIN }, reads: [JOE_NAMED, ...ACT3_CALENDAR],
  },
  {
    id: A3_1B, act: 3, kind: "pool", title: "The Man in the Rain",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MAN_IN_THE_RAIN }, reads: [JOE_NAMED, ...ACT3_CALENDAR],
  },
  {
    id: A3_2, act: 3, kind: "pool", title: "The New Lamp",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: LAMPLIGHTERS_ROUND }, reads: ACT3_CALENDAR,
  },
  {
    id: A3_2B, act: 3, kind: "pool", title: "The New Lamp",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: LAMPLIGHTERS_ROUND }, reads: ACT3_CALENDAR,
  },
  {
    id: A3_3, act: 3, kind: "pool", title: "Stop the Presses",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: STOP_PRESS }, reads: [FIRE_UNANSWERED, ...ACT3_CALENDAR],
  },
  {
    id: A3_7, act: 3, kind: "pool", title: "The Civic Improvement Ball",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: THE_CIVIC_IMPROVEMENT_BALL }, reads: [LAPEL_LAMP, ...BALL_EXHIBITS],
  },
  {
    id: A3_4, act: 3, kind: "elite", title: "Ashworth's Mirrors",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: ASHWORTHS_MIRRORS }, reads: [LETTER_FOUND, LETTER_BURNED],
  },
  {
    id: A3_5, act: 3, kind: "elite", title: "The Athenaeum Choir",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: ATHENAEUM_CHOIR }, reads: [],
  },
  {
    id: A3_6, act: 3, kind: "elite", title: "Every Death in Harrow",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: EVERY_DEATH }, reads: [],
  },
];

export const act3PoolLeads = [A3_1, A3_1B, A3_2, A3_2B, A3_3] as const;
/** Rules 121, 132: early, late, then the Hard-only elite. */
export const act3EliteLeads = [A3_4, A3_5, A3_6] as const;
