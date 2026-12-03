// Leads (bible part 1 sections 2.11 and 6.5, story part 2 section 8, Act 1).
// Hint texts are the story's, word for word; hint symbols are computed by
// rule 113 and never written here (lint 5). Unit: noir content (U6).

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { WINE_CELLAR } from "./cases/wine-cellar.ts";
import { ANCHOR, ASHWORTH_STUDY, BIG_SAL_OFFICE, NINTH_STREET, TAR_STREET } from "./cases/act1.ts";
import { CABLE_STREET, JUNGLE, PEACOAT_CASE, STREET_BEAT } from "./cases/provisional.ts";
import { FIRE_UNANSWERED, LETTER_BURNED } from "./flags.ts";

export const A1_1 = leadId("a1_1_wine_cellar");
export const A1_2 = leadId("a1_2_employers_letter");
export const A1_6 = leadId("a1_6_ninth_street");
export const A1_7 = leadId("a1_7_tar_street");
export const A1_9 = leadId("a1_9_big_sal");
export const A1_10 = leadId("a1_10_twelve_dollars_provisional");
export const A1_11 = leadId("a1_11_cable_street_provisional");
export const A1_MIDPOINT = leadId("a1_midpoint_jungle_provisional");
export const STREET = leadId("street_trouble_on_the_beat_provisional");

export const leads: readonly LeadDef[] = [
  {
    id: A1_1, act: 1, kind: "pool", title: "Down in the Wine Cellar",
    text: "The Ashworths' maid, Bridget, went down for a bottle of the '09 an hour ago and hasn't come back up. Cook says the rats have been bad since the river rose, and that the cellar door sticks.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: [],
  },
  {
    id: A1_2, act: 1, kind: "followUp", title: "Her Employer's Letter",
    text: "Bridget owes Fritz Haller eleven dollars, and Haller has stopped asking for money. He wants a letter out of Alderman Ashworth's study. Haller drinks at the Anchor on Pier Nine with two friends until they close the place around him. The Alderman dines at the Athenaeum on Thursdays, and his butler has orders to burn his papers tonight. Today is Thursday.",
    lifespan: 2,
    cold: { cold: "consequence", flag: LETTER_BURNED, says: "The butler burns the Alderman's papers." },
    target: {
      kind: "split",
      routes: [
        { name: "Closing Time at the Anchor", case: ANCHOR },
        { name: "The Ashworth Study", case: ASHWORTH_STUDY },
      ],
    },
    reads: [],
  },
  {
    id: A1_6, act: 1, kind: "pool", title: "Ninth Street Shakedown",
    text: "Two hoods have been leaning on the newsstand on Ninth for protection the vendor never asked for. He pays them Fridays. Today is Friday, and he'd rather pay you.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: [],
  },
  {
    id: A1_7, act: 1, kind: "pool", title: "Smoke Over Tar Street",
    text: "Smoke over Tar Street. Number 112 is where Lottie Brandt boards, the last friend of Dot's who still speaks to Dot's mother. The landlord's fire insurance was paid up Monday. The fire company is out front, arguing about who's paying them.",
    lifespan: 2,
    cold: { cold: "consequence", flag: FIRE_UNANSWERED, says: "The act's midpoint case gains a Goon." },
    target: { kind: "case", case: TAR_STREET }, reads: [],
  },
  {
    id: A1_9, act: 1, kind: "elite", title: "Big Sal's Back Office",
    text: "Big Sal collects on Tar Street for the Ragman, and he keeps the books himself, behind a door and two of his boys. He'll see anybody who owes him money. Everybody on Tar Street owes him money.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: BIG_SAL_OFFICE }, reads: [],
  },
  // PROVISIONAL from here: leads for the provisional cases.
  {
    id: A1_10, act: 1, kind: "elite", title: "Twelve Dollars and a Watch",
    text: "A night clerk from the Harrow Ledger got his head opened under the Kessler Viaduct for twelve dollars, a pocket watch, and his notes for a story about men who go missing from the jungle. The man who did it wears a sailor's peacoat and laughs the whole time. Sergeant Lusk would like it known that he'll be at the other end of his beat until eleven.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: PEACOAT_CASE }, reads: [],
  },
  {
    id: A1_11, act: 1, kind: "elite", title: "The School on Cable Street",
    text: "Stanley Kowalczyk is nineteen, a bantamweight with a glass jaw, and he hasn't been home in nine days. His mother has seen him outside the fish market holding a man's wallet. A man called the Professor runs a school in a cellar on Cable Street, and the lessons aren't in reading.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CABLE_STREET }, reads: [],
  },
  {
    // Rule 120: the midpoint never goes cold, so its lifespan is never read; 6 is the longest of section 3.2.
    id: A1_MIDPOINT, act: 1, kind: "midpoint", title: "The Jungle Under the Viaduct",
    text: "Old Tuesday keeps the chalk for the jungle under the Kessler Viaduct, and Tuesday says a red-haired girl slept there four nights running. The jungle doesn't like men who smell of the precinct. The yard bulls come through at dark.",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: JUNGLE }, reads: [FIRE_UNANSWERED],
  },
  {
    // Invented placeholder text: the story has no street leads yet.
    id: STREET, act: 1, kind: "street", title: "Trouble on the Beat",
    text: "A patrolman on Fulton Street says a man in a knit cap has been working the corner with a length of pipe, and the patrolman's beat ends one block short of it.",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: STREET_BEAT }, reads: [],
  },
];
