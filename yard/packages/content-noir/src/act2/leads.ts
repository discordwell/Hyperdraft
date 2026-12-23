// Act 2's leads (act2-staged.md section 9). The story texts (02-story.md section 8) stand word for word for A2-1 to
// A2-7 and the midpoint; the new ones are in the story's voice. Hint symbols are computed (rule 113), never authored.
// Lifespans are on Regular; Hard is 1 less (rule 131).

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { LETTER_FOUND } from "../act1/flags.ts";
import { RANG_MIDPOINT, SPECIAL_POLICE, STRIKE_BROKEN } from "./flags.ts";
import { A2_8, BENNYS_ENVELOPE, DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, LAST_CALL_AT_THE_GILDED_BELL, MOLLY_B, POUR_NIGHT, ROSA_HEARS, STEWARD } from "./cases.ts";
import { DOWN_NUMBER_NINE, SECTION_FOUR } from "./spine.ts";

export { A2_8 };
/** Story v2 C4 (the split's ruling 5): every lead's id names its case. */
export const A2_MIDPOINT = leadId("a2_midpoint_down_number_nine");
export const A2_1 = leadId("a2_1_crates_off_the_molly_b");
export const A2_1B = leadId("a2_1b_the_fish_trucks");
export const A2_2 = leadId("a2_2_the_steward_in_the_footing");
export const A2_3 = leadId("a2_3_rosa_hears_things");
export const A2_3B = leadId("a2_3b_the_sergeants_game");
export const A2_4 = leadId("a2_4_the_hill_account");
/** Story v2 C3: Last Call at the Gilded Bell, moved from the cold open to the pool. */
export const A2_10 = leadId("a2_10_last_call_at_the_gilded_bell");
/** Rule 107: the act's first case, on its board from day 1. */
export const A2_11 = leadId("a2_11_section_four");
export const A2_5 = leadId("a2_5_the_deacons_furnace");
export const A2_6 = leadId("a2_6_pour_night");
export const A2_7 = leadId("a2_7_bennys_envelope");

/** Rule 185: Act 2's calendar flags, which every ordinary case with people reads (rule 105 shows them). */
export const ACT2_CALENDAR = [SPECIAL_POLICE, STRIKE_BROKEN] as const;

export const act2Leads: readonly LeadDef[] = [
  // Down Number Nine brings no calendar people (story v2 C4's table), so its lead shows no calendar flag (rule 105). The man
  // on the Hill who was rung from the Night Exchange sends one more.
  {
    id: A2_MIDPOINT, act: 2, kind: "midpoint", title: "Down Number Nine",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: DOWN_NUMBER_NINE }, reads: [RANG_MIDPOINT],
  },
  {
    id: A2_1, act: 2, kind: "pool", title: "Crates Off the Molly B.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MOLLY_B }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_1B, act: 2, kind: "pool", title: "The Fish Trucks",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MOLLY_B }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_2, act: 2, kind: "pool", title: "The Steward's Report",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: STEWARD }, reads: [STRIKE_BROKEN],
  },
  {
    id: A2_3, act: 2, kind: "pool", title: "Rosa Hears Things",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ROSA_HEARS }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_3B, act: 2, kind: "pool", title: "The Sergeant's Game",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ROSA_HEARS }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_4, act: 2, kind: "pool", title: "The Hill Account",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: HILL_ACCOUNT }, reads: [LETTER_FOUND, ...ACT2_CALENDAR],
  },
  {
    id: A2_8, act: 2, kind: "followUp", title: "Glass Plates",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GLASS_PLATES }, reads: ACT2_CALENDAR,
  },
  // Story v2 C3: pool, lifespan 2, cold vanish. Last Call brings no calendar people as built, so its lead shows none.
  {
    id: A2_10, act: 2, kind: "pool", title: "Last Call at the Gilded Bell",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: LAST_CALL_AT_THE_GILDED_BELL }, reads: [],
  },
  {
    id: A2_11, act: 2, kind: "pool", title: "Section Four",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SECTION_FOUR }, reads: [],
  },
  {
    id: A2_5, act: 2, kind: "elite", title: "Coyle's Furnace",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: DEACONS_FURNACE }, reads: [],
  },
  {
    id: A2_6, act: 2, kind: "elite", title: "Pour Night",
    lifespan: 2, cold: { cold: "sour" }, target: { kind: "case", case: POUR_NIGHT }, reads: [],
  },
  {
    id: A2_7, act: 2, kind: "elite", title: "Benny's Envelope",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: BENNYS_ENVELOPE }, reads: [],
  },
];

export const act2PoolLeads = [A2_1, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_10, A2_11] as const;
/** Rules 121, 132: early, late, then the Hard-only elite. */
export const act2EliteLeads = [A2_5, A2_6, A2_7] as const;
