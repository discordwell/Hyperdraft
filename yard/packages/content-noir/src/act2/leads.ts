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
    id: A2_MIDPOINT, act: 2, kind: "midpoint", title: "Union Hall, Thursday Night",
    text: "After the cave-in on Section Four, Local 12 votes tonight on walking out. Dunne's men will be standing along the walls, and the men in the seats know their faces. Somebody has to get the floor and hold it.",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: UNION_HALL_THURSDAY_NIGHT }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_1, act: 2, kind: "pool", title: "Crates Off the Molly B.",
    text: "The Molly B. ties up at Pier Nine on Tuesday nights with a hold full of Canadian fish that doesn't smell like fish. Coyle's boys unload her by hand, fast, with the dock lights off. The trucks take the crates into the Cut, which is a funny place to take fish.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MOLLY_B }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_1B, act: 2, kind: "pool", title: "The Fish Trucks",
    text: "Every Tuesday night three trucks lettered COYLE BROS. FRESH FISH drive past the fish market without stopping and down the ramp into the Crown Line dig. Nobody digging a subway eats that much fish. The trucks load off Pier Nine, where the dock lights go out at ten.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MOLLY_B }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_2, act: 2, kind: "pool", title: "The Steward in the Footing",
    text: "Walt Pacek was shop steward for Local 12 until he filed a safety report on the Crown Line dig and went missing the same week. His widow says the report called the tunnel \"going the wrong way.\" The site office keeps its own hours. The men he worked with won't say his name above a whisper.",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: STEWARD }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_3, act: 2, kind: "pool", title: "Rosa Hears Things",
    text: "Coyle's bookkeeper is playing stud tonight in the back room of the Gilded Bell with a precinct sergeant, and he plays worse the more he drinks. Rosa says she'll pour. You'd have to keep up with him.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ROSA_HEARS }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_3B, act: 2, kind: "pool", title: "The Sergeant's Game",
    text: "A precinct sergeant has lost his pension to Coyle's bookkeeper one Thursday at a time, in the back room of the Gilded Bell. The bookkeeper keeps the Bell's books in his head and gets them wrong after the fourth drink. Rosa Quill pours. She says the chair across from him is empty tonight.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: ROSA_HEARS }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_4, act: 2, kind: "pool", title: "The Hill Account",
    text: "Coyle's money goes out every Friday to an account his bookkeepers call \"the Hill,\" paid in silver, not cash. The Lantern Row Savings Bank clears it and keeps a night man who used to box.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: HILL_ACCOUNT }, reads: [LETTER_FOUND, ...ACT2_CALENDAR],
  },
  {
    id: A2_8, act: 2, kind: "followUp", title: "Glass Plates",
    text: "Emil Ostrow photographs every heading on the Crown Line for the city, on glass, the old way. He photographed Section Four the week before it caved in, and the week Walt Pacek went missing. Dunne's men have been asking at the camera shop where Ostrow keeps his darkroom. The plates are still wet.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GLASS_PLATES }, reads: ACT2_CALENDAR,
  },
  {
    id: A2_9, act: 2, kind: "pool", title: "Section Four",
    text: "The heading on Section Four of the Crown Line came down at six this morning with four men under it. The company has posted a guard and called it an act of God. The men on the surface can hear tapping on the pipe. Nobody has been sent down, because the company is still deciding whose fault it is.",
    lifespan: 2,
    cold: { cold: "consequence", flag: CAVE_IN_UNANSWERED, says: "The union hall's sandhogs won't sit down for the reports." },
    target: { kind: "case", case: SECTION_FOUR }, reads: [],
  },
  {
    id: A2_5, act: 2, kind: "elite", title: "The Deacon's Furnace",
    text: "The Treasury men are coming for Leland Coyle on Friday, and Leland knows it. Tonight his books go into the furnace at the Coyle Brothers bottling plant, a page at a time, while he reads Lamentations aloud to the men feeding it. The Deacon doesn't go anywhere without his choir.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: DEACONS_FURNACE }, reads: [],
  },
  {
    id: A2_6, act: 2, kind: "elite", title: "Pour Night",
    text: "Gus Vukovich pours Local 12's footings, and lately he pours them at night, after the inspectors go home. Three men who talked to the Treasury are on tonight's roster. Gus has never once been late for a pour. The concrete truck is due at ten.",
    lifespan: 2, cold: { cold: "sour" }, target: { kind: "case", case: POUR_NIGHT }, reads: [],
  },
  {
    id: A2_7, act: 2, kind: "elite", title: "Benny's Envelope",
    text: "Benny Lusk wants to buy you a drink at the Gilded Bell, his treat, tonight only. He says it's about your pension. Benny never talked pensions in his life without two men standing behind him.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: BENNYS_ENVELOPE }, reads: [],
  },
];

export const act2PoolLeads = [A2_1, A2_1B, A2_2, A2_3, A2_3B, A2_4, A2_9] as const;
/** Rules 121, 132: early, late, then the Hard-only elite. */
export const act2EliteLeads = [A2_5, A2_6, A2_7] as const;
