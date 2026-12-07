// Act 3's leads (act3-staged.md section 4). Texts marked story are 02-story.md section 8's, word for word; hints are
// rule 113's, computed. No chain and no consequence lead: Act 3 pays off Act 1's chain (joe_named) instead of starting
// one.

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, JOE_NAMED, LETTER_BURNED, LETTER_FOUND, MARK_COPIED, TUESDAY_TAUGHT } from "../flags.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./flags.ts";
import { ASHWORTHS_MIRRORS, ATHENAEUM_CHOIR, EVERY_DEATH, LAMPLIGHTERS_ROUND, MAN_IN_THE_RAIN, STOP_PRESS } from "./cases.ts";
import { THE_READING_ROOM } from "./spine.ts";

export const A3_MIDPOINT = leadId("a3_midpoint_the_reading_room");
export const A3_1 = leadId("a3_1_the_man_in_the_rain");
export const A3_1B = leadId("a3_1b_tuesdays_tally");
export const A3_2 = leadId("a3_2_the_lamplighters_round");
export const A3_2B = leadId("a3_2b_the_kessler_lamp");
export const A3_3 = leadId("a3_3_stop_press");
export const A3_4 = leadId("a3_4_ashworths_mirrors");
export const A3_5 = leadId("a3_5_the_athenaeum_choir");
export const A3_6 = leadId("a3_6_every_death_in_harrow");

/** Rule 185: Act 3's calendar flags, which every ordinary case with people reads (rule 105 shows them). */
export const ACT3_CALENDAR = [LEAGUE_KNOWS, TENANTS_OUT] as const;

export const act3Leads: readonly LeadDef[] = [
  {
    id: A3_MIDPOINT, act: 3, kind: "midpoint", title: "The Reading Room",
    text: "Dot sent word by the Athenaeum's night porter: the library, after hours, come alone. She has something she can't read and can't burn. The reading lamps are gas, and somebody lights them whether or not anyone is reading.",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: THE_READING_ROOM }, reads: [TUESDAY_TAUGHT, MARK_COPIED, ...ACT3_CALENDAR],
  },
  {
    id: A3_1, act: 3, kind: "pool", title: "The Man in the Rain",
    text: "A man is standing in the rain under the Kessler Viaduct, where the jungle used to be. He has stood there two days. He doesn't eat and he doesn't sit, and the rain runs off him like he's a lamppost. Old Tuesday won't go within a block of him, but he'll tell you who it looks like.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MAN_IN_THE_RAIN }, reads: [JOE_NAMED, ...ACT3_CALENDAR],
  },
  {
    id: A3_1B, act: 3, kind: "pool", title: "Tuesday's Tally",
    text: "Old Tuesday has stopped sleeping under the Viaduct. He says a man he buried in August is standing by the third pier, and won't sit down, and won't say his name. Tuesday chalked that man's tally himself. He'd like it rubbed out.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: MAN_IN_THE_RAIN }, reads: [JOE_NAMED, ...ACT3_CALENDAR],
  },
  {
    id: A3_2, act: 3, kind: "pool", title: "The Lamplighters' Round",
    text: "The lamplighters start their round on Crown Hill at dusk, forty-one lamps in the same order every night since 1849. Tonight they've added a stop at the Kessler yards, where nobody has paid for a gas lamp in thirty years. Somebody ought to be there when they light it.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: LAMPLIGHTERS_ROUND }, reads: ACT3_CALENDAR,
  },
  {
    id: A3_2B, act: 3, kind: "pool", title: "The Kessler Lamp",
    text: "The gas company has no account for a lamp at the Kessler yards. The lamp went up on Tuesday all the same, and the lamplighters are coming to light it at dusk. The yard men say the last time Harrow lit a new lamp, the jungle was empty by spring.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: LAMPLIGHTERS_ROUND }, reads: ACT3_CALENDAR,
  },
  {
    id: A3_3, act: 3, kind: "pool", title: "Stop Press",
    text: "The composing room at the Harrow Ledger has set tomorrow's obituaries a day early: eleven paupers, all dead of the same thing, all in October. The copy came down from the Hill by hand and isn't to be touched. The type is still in the form, and type reads backwards.",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: STOP_PRESS }, reads: [FIRE_UNANSWERED, ...ACT3_CALENDAR],
  },
  {
    id: A3_4, act: 3, kind: "elite", title: "Ashworth's Mirrors",
    text: "Alderman Corwin Ashworth wears a gray homburg and keeps a house at the top of Crown Hill with every curtain drawn. Over six years Abe Sorkin delivered forty silver hand mirrors there. Ashworth let his whole staff go on Monday. The lamps are lit in every room.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: ASHWORTHS_MIRRORS }, reads: [LETTER_FOUND, LETTER_BURNED],
  },
  {
    id: A3_5, act: 3, kind: "elite", title: "The Athenaeum Choir",
    text: "The League's choir rehearses Thursdays in the Athenaeum rotunda. Forty voices, says the Ledger's society page, and it printed all forty names. The Ledger's photographer counted forty-one, and he hasn't been back to the paper since. The rotunda doors lock at eight.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: ATHENAEUM_CHOIR }, reads: [],
  },
  {
    id: A3_6, act: 3, kind: "elite", title: "Every Death in Harrow",
    text: "The County Recorder keeps every death certificate since Harrow was a fort, and somebody up there writes the same cause of death on paupers every October. The office closes at six. The lamplighters start their round at dusk.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: EVERY_DEATH }, reads: [],
  },
];

export const act3PoolLeads = [A3_1, A3_1B, A3_2, A3_2B, A3_3] as const;
/** Rules 121, 132: early, late, then the Hard-only elite. */
export const act3EliteLeads = [A3_4, A3_5, A3_6] as const;
