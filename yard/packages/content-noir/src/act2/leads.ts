// Act 2's leads (act2-staged.md section 9). The story texts (02-story.md section 8) stand word for word for A2-1 to
// A2-7 and the midpoint; the new ones are in the story's voice. Hint symbols are computed (rule 113), never authored.
// Lifespans are on Regular; Hard is 1 less (rule 131).

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { LETTER_FOUND } from "../flags.ts";
import { CAVE_IN_UNANSWERED, COYLE_ASKING, DUNNE_PAYING } from "./flags.ts";
// cave_in_unanswered is read by the midpoint's on-fill, not as it starts, so rule 105 leaves it off the lead; Section
// Four's cold line says it.
import { A2_8, BENNYS_ENVELOPE, DEACONS_FURNACE, GLASS_PLATES, HILL_ACCOUNT, MOLLY_B, POUR_NIGHT, ROSA_HEARS, SECTION_FOUR, STEWARD } from "./cases.ts";
import { UNION_HALL_THURSDAY_NIGHT } from "./spine.ts";

export { A2_8 };
export const A2_MIDPOINT = leadId("a2_midpoint_union_hall_thursday_night");
export const A2_1 = leadId("a2_1_crates_off_the_molly_b");
export const A2_1B = leadId("a2_1b_the_fish_trucks");
export const A2_2 = leadId("a2_2_the_steward_in_the_footing");
export const A2_3 = leadId("a2_3_rosa_hears_things");
export const A2_3B = leadId("a2_3b_the_sergeants_game");
export const A2_4 = leadId("a2_4_the_hill_account");
export const A2_9 = leadId("a2_9_section_four");
export const A2_5 = leadId("a2_5_the_deacons_furnace");
export const A2_6 = leadId("a2_6_pour_night");
export const A2_7 = leadId("a2_7_bennys_envelope");

/** Rule 185: Act 2's calendar flags, which every ordinary case with people reads (rule 105 shows them). */
export const ACT2_CALENDAR = [COYLE_ASKING, DUNNE_PAYING] as const;

export const act2Leads: readonly LeadDef[] = [
  {
    id: A2_MIDPOINT, act: 2, kind: "midpoint", title: "Down Number Nine",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: UNION_HALL_THURSDAY_NIGHT }, reads: ACT2_CALENDAR,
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
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: STEWARD }, reads: ACT2_CALENDAR,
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
  {
    id: A2_9, act: 2, kind: "pool", title: "Section Four",
    lifespan: 2,
    cold: { cold: "consequence", flag: CAVE_IN_UNANSWERED, says: "The union hall's sandhogs won't sit down for the reports." },
    target: { kind: "case", case: SECTION_FOUR }, reads: [],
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

export const act2PoolLeads = [A2_1, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_9] as const;
/** Rules 121, 132: early, late, then the Hard-only elite. */
export const act2EliteLeads = [A2_5, A2_6, A2_7] as const;
