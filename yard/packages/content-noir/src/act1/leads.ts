// Act 1's leads but the street's (street.ts): the midpoint, the variant
// cases' leads A1-1 to A1-11, and second texts for the pool cases. Texts
// marked "story" are story part 2 section 8's, word for word; the rest are
// written in its voice and give a pool case a second way in (part 1 section
// 5: each case reachable from 1 or 2 texts). A1-1, A1-2, A1-6, A1-7 and A1-9
// are part 1 section 6.5's samples. Hint symbols are computed by rule 113,
// never written here (lint 5).
//
// Only pool leads get a second text: elite leads are positional in
// ActDef.elites (rules 121, 132) and every follow-up a case lists joins the
// board (rule 96), so neither has room for an alternative.

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { FIRE_UNANSWERED, LETTER_BURNED, RAGMAN_PAYING, WORD_OUT } from "../flags.ts";
import { WINE_CELLAR } from "./wine-cellar.ts";
import { A1_4, A1_5, ANCHOR, ASHWORTH_STUDY, BIG_SAL_OFFICE, CABLE_STREET_SCHOOL, CLEAN_HANDS, GRAY_HOMBURG, NINTH_STREET, SORKIN, TAR_STREET, TWELVE_DOLLARS, WATER_TOWER } from "./cases.ts";
import { THE_JUNGLE_UNDER_THE_VIADUCT } from "./spine.ts";

export { A1_4, A1_5 };
export const A1_1 = leadId("a1_1_wine_cellar");
export const A1_2 = leadId("a1_2_employers_letter");
export const A1_6 = leadId("a1_6_ninth_street");
export const A1_7 = leadId("a1_7_tar_street");
export const A1_9 = leadId("a1_9_big_sal");
export const A1_MIDPOINT = leadId("a1_midpoint_the_jungle_under_the_viaduct");
export const A1_1B = leadId("a1_1b_the_cook_wont_go_down");
export const A1_3 = leadId("a1_3_chalk_on_the_water_tower");
export const A1_3B = leadId("a1_3b_the_brakemans_tab");
export const A1_6B = leadId("a1_6b_the_cigar_box");
export const A1_7B = leadId("a1_7b_the_fire_bell");
export const A1_8 = leadId("a1_8_sorkin_writes_everything_down");
export const A1_8B = leadId("a1_8b_a_wedding_band");
export const A1_10 = leadId("a1_10_twelve_dollars_and_a_watch");
export const A1_11 = leadId("a1_11_the_school_on_cable_street");

/** Rule 185 (tune-attrition, 2026-12-05): the calendar's flags, which every ordinary case with people reads (rule 105 shows them). */
export const CALENDAR = [WORD_OUT, RAGMAN_PAYING] as const;

export const act1Leads: readonly LeadDef[] = [
  {
    // Rule 120: the midpoint never goes cold, so its lifespan is never read; 6 is the longest of section 3.2.
    id: A1_MIDPOINT, act: 1, kind: "midpoint", title: "The Jungle Under the Viaduct",
    text: "Old Tuesday keeps the chalk for the jungle under the Kessler Viaduct, and Tuesday says a red-haired girl slept there four nights running. The jungle doesn't like men who smell of the precinct. The yard bulls come through at dark.",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: THE_JUNGLE_UNDER_THE_VIADUCT }, reads: [FIRE_UNANSWERED, ...CALENDAR],
  },
  {
    id: A1_1, act: 1, kind: "pool", title: "Down in the Wine Cellar",
    text: "The Ashworths' maid, Bridget, went down for a bottle of the '09 an hour ago and hasn't come back up. Cook says the rats have been bad since the river rose, and that the cellar door sticks.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: CALENDAR,
  },
  {
    id: A1_2, act: 1, kind: "followUp", title: "Mr. Ashworth's Letter",
    text: "Bridget owes Fritz Haller eleven dollars, and Haller has stopped asking for money. He wants a letter out of Alderman Ashworth's study. Haller drinks at the Anchor on Pier Nine with two friends until they close the place around him. The Alderman dines at the Athenaeum on Thursdays, and his butler has orders to burn his papers tonight. Today is Thursday.",
    lifespan: 2,
    cold: { cold: "consequence", flag: LETTER_BURNED, says: "The butler burns the letter." },
    target: {
      kind: "split",
      routes: [
        { name: "Closing Time at the Anchor", case: ANCHOR },
        { name: "The Ashworth Study", case: ASHWORTH_STUDY },
      ],
    },
    reads: CALENDAR,
  },

  // --- The chain (story A1-3 to A1-5). Each link's case lists the next as a follow-up.
  {
    // Story. Chain 1 of 3.
    id: A1_3, act: 1, kind: "pool", title: "Chalk on the Water Tower",
    text: "Old Tuesday says somebody's been chalking marks on the water tower at the Kessler yards. Not hobo marks: he knows all those. Two men who bedded down under the tower this month were gone by morning, and they left their boots. The night brakeman saw something and keeps buying rounds to forget it. The railroad bulls have started sleeping in the yard office.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: CALENDAR,
  },
  {
    // Story. Chain 2 of 3, the water tower's follow-up.
    id: A1_4, act: 1, kind: "followUp", title: "The Packard on Pier Nine",
    text: "The brakeman swears a gentleman's Packard idled by the water tower at two in the morning while a man in a gray homburg chalked its legs like a schoolteacher. The Packard wears a city plate and parks nights behind a Pier Nine warehouse with a new padlock on an old door.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GRAY_HOMBURG }, reads: CALENDAR,
  },
  {
    // Story. Chain 3 of 3, the homburg's follow-up. Closing it sets joe_named.
    id: A1_5, act: 1, kind: "followUp", title: "No Name on the Tag",
    text: "Doc Hennessy has a floater out of the Narrows with no name, no shoes, chalk ground into both palms and the cleanest fingernails Doc ever saw on a working man. Doc wants a name before the city buries him under a number, and can't be seen letting you in. The Ragman's people have been by twice, asking after the dead man's coat.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CLEAN_HANDS }, reads: CALENDAR,
  },
  {
    // Story. Closing it sets sorkin_tickets; its rival sets ragman_warned.
    id: A1_8, act: 1, kind: "pool", title: "Sorkin Writes Everything Down",
    text: "Abe Sorkin has kept every pawn ticket he's written since 1903. The Ragman's people sell through him, which Sorkin will deny to your face. He denies it slower to men who know what they're talking about. Somebody has been in his back room twice this week, and not to pawn anything.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: CALENDAR,
  },

  {
    id: A1_6, act: 1, kind: "pool", title: "Ninth Street Shakedown",
    text: "Two hoods have been leaning on the newsstand on Ninth for protection the vendor never asked for. He pays them Fridays. Today is Friday, and he'd rather pay you.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: CALENDAR,
  },
  {
    id: A1_7, act: 1, kind: "pool", title: "Smoke Over Tar Street",
    text: "Smoke over Tar Street. Number 112 is where Lottie Brandt boards, the last friend of Dot's who still speaks to Dot's mother. The landlord's fire insurance was paid up Monday. The fire company is out front, arguing about who's paying them.",
    lifespan: 2,
    cold: { cold: "consequence", flag: FIRE_UNANSWERED, says: "The Jungle Under the Viaduct gets one more enemy." },
    target: { kind: "case", case: TAR_STREET }, reads: [],
  },

  // --- Elites (story A1-9 to A1-11).
  {
    id: A1_9, act: 1, kind: "elite", title: "Big Sal's Back Office",
    text: "Big Sal collects on Tar Street for the Ragman, and he keeps the books himself, behind a door and one of his boys. He'll see anybody who owes him money. Everybody on Tar Street owes him money.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: BIG_SAL_OFFICE }, reads: [],
  },
  {
    // Story. The late elite.
    id: A1_10, act: 1, kind: "elite", title: "Twelve Dollars and a Watch",
    text: "A night clerk from the Harrow Ledger got his head opened under the Kessler Viaduct for twelve dollars, a pocket watch, and his notes for a story about men who go missing from the jungle. The man who did it wears a sailor's peacoat and laughs the whole time. Sergeant Lusk would like it known that he'll be at the other end of his beat until eleven.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: TWELVE_DOLLARS }, reads: [],
  },
  {
    // Story. The Hard-only elite.
    id: A1_11, act: 1, kind: "elite", title: "The School on Cable Street",
    text: "Stanley Kowalczyk is nineteen, a bantamweight with a glass jaw, and he hasn't been home in nine days. His mother has seen him outside the fish market holding a man's wallet. A man called the Professor runs a school in a cellar on Cable Street, and the lessons aren't in reading.",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CABLE_STREET_SCHOOL }, reads: [],
  },

  // --- Second texts for the pool cases, written in story section 8's voice.
  {
    // The wine cellar, from the kitchen. Its case's follow-up (A1-2) joins either way.
    id: A1_1B, act: 1, kind: "pool", title: "The Cook Won't Go Down",
    text: "Mrs. Daly cooks for the Ashworths and doesn't care for policemen, even former ones. The maid went down for the Alderman's wine and the cellar kept her. Mrs. Daly can hear her down there, and the rats, and she isn't going down after either one.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: CALENDAR,
  },
  {
    // The water tower, from the brakeman's side. Starts the same chain.
    id: A1_3B, act: 1, kind: "pool", title: "The Brakeman's Tab",
    text: "The night brakeman at the Kessler yards has run up a tab at the Anchor that a brakeman can't pay. He drinks to a pair of boots standing under the water tower with nobody in them. There's chalk on the tower's legs, he says, and it isn't any mark the bums use. The yard bulls won't let anybody close enough to read it.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: CALENDAR,
  },
  {
    // Ninth Street, from the vendor's side.
    id: A1_6B, act: 1, kind: "pool", title: "The Cigar Box",
    text: "The man who runs the newsstand on Ninth left a leg at the Marne and doesn't run anywhere now. Every Friday two hoods take his week out of the cigar box he keeps it in, and he watches them count it. He'd like it back. Mostly he'd like to watch them go.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: CALENDAR,
  },
  {
    // Tar Street, from the bell. Vanishes when cold: the act's two consequences are A1-2 and A1-7.
    id: A1_7B, act: 1, kind: "pool", title: "The Fire Bell",
    text: "The box on the corner of Tar Street has been ringing for ten minutes and no engine has come. A woman in the street says the girl in the third-floor back is Lottie Brandt, who still writes to Dot's mother. The stairs went first. The fire company is two blocks off, waiting to hear who's paying.",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: TAR_STREET }, reads: [],
  },
  {
    // Sorkin, from Ida's side.
    id: A1_8B, act: 1, kind: "pool", title: "A Wedding Band",
    text: "Ida Pruitt pawned her wedding band at Sorkin's to meet the Ragman's interest. Sorkin wrote her a ticket the way he writes everybody one, in a hand like a bank's, and he keeps a copy. If anybody in the Flats wrote down where Dot sold what she took, it was Abe Sorkin. He'll tell you he never heard of her.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: CALENDAR,
  },
];

/** The act's pool leads (rule 149). */
export const act1PoolLeads = [A1_1, A1_1B, A1_3, A1_3B, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B] as const;
/** Early, late and Hard elites, in ActDef.elites order (rules 121, 132). */
export const act1EliteLeads = [A1_9, A1_10, A1_11] as const;
