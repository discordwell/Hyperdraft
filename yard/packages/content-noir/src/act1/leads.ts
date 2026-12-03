// Act 1's lead texts beyond the samples in src/leads.ts (A1-1, A1-2, A1-6,
// A1-7, A1-9). Texts marked "story" are story part 2 section 8's, word for
// word; the rest are written in its voice and give a pool case a second way
// in (part 1 section 5: each case reachable from 1 or 2 texts). Hint symbols
// are computed by rule 113, never written here (lint 5).
//
// Only pool leads get a second text: elite leads are positional in
// ActDef.elites (rules 121, 132) and every follow-up a case lists joins the
// board (rule 96), so neither has room for an alternative.

import type { LeadDef } from "@yard/core";
import { leadId } from "@yard/core";
import { WINE_CELLAR } from "../cases/wine-cellar.ts";
import { NINTH_STREET, TAR_STREET } from "../cases/act1.ts";
import { A1_4, A1_5, CABLE_STREET_SCHOOL, CLEAN_HANDS, GRAY_HOMBURG, SORKIN, TWELVE_DOLLARS, WATER_TOWER } from "./cases.ts";

export { A1_4, A1_5 };
export const A1_1B = leadId("a1_1b_the_cook_wont_go_down");
export const A1_3 = leadId("a1_3_chalk_on_the_water_tower");
export const A1_3B = leadId("a1_3b_the_brakemans_tab");
export const A1_6B = leadId("a1_6b_the_cigar_box");
export const A1_7B = leadId("a1_7b_the_fire_bell");
export const A1_8 = leadId("a1_8_sorkin_writes_everything_down");
export const A1_8B = leadId("a1_8b_a_wedding_band");
/** Final versions of the provisional elites in src/leads.ts. */
export const A1_10 = leadId("a1_10_twelve_dollars_and_a_watch");
export const A1_11 = leadId("a1_11_the_school_on_cable_street");

export const act1Leads: readonly LeadDef[] = [
  // --- The chain (story A1-3 to A1-5). Each link's case lists the next as a follow-up.
  {
    // Story. Chain 1 of 3.
    id: A1_3, act: 1, kind: "pool", title: "Chalk on the Water Tower",
    text: "Old Tuesday says somebody's been chalking marks on the water tower at the Kessler yards. Not hobo marks: he knows all those. Two men who bedded down under the tower this month were gone by morning, and they left their boots. The night brakeman saw something and keeps buying rounds to forget it. The railroad bulls have started sleeping in the yard office.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: [],
  },
  {
    // Story. Chain 2 of 3, the water tower's follow-up.
    id: A1_4, act: 1, kind: "followUp", title: "The Gray Homburg",
    text: "The brakeman swears a gentleman's Packard idled by the water tower at two in the morning while a man in a gray homburg chalked its legs like a schoolteacher. The Packard wears a city plate and parks nights behind a Pier Nine warehouse with a new padlock on an old door.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GRAY_HOMBURG }, reads: [],
  },
  {
    // Story. Chain 3 of 3, the homburg's follow-up. Closing it sets joe_named.
    id: A1_5, act: 1, kind: "followUp", title: "A Clean Pair of Hands",
    text: "Doc Hennessy has a floater out of the Narrows with no name, no shoes, chalk ground into both palms and the cleanest fingernails Doc ever saw on a working man. Doc wants a name before the city buries him under a number, and can't be seen letting you in. The Ragman's people have been by twice, asking after the dead man's coat.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CLEAN_HANDS }, reads: [],
  },
  {
    // Story. Closing it sets sorkin_tickets; its rival sets ragman_warned.
    id: A1_8, act: 1, kind: "pool", title: "Sorkin Writes Everything Down",
    text: "Abe Sorkin has kept every pawn ticket he's written since 1903. The Ragman's people sell through him, which Sorkin will deny to your face. He denies it slower to men who know what they're talking about. Somebody has been in his back room twice this week, and not to pawn anything.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: [],
  },

  // --- Elites (story A1-10, A1-11): final versions of the provisional leads.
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
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: [],
  },
  {
    // The water tower, from the brakeman's side. Starts the same chain.
    id: A1_3B, act: 1, kind: "pool", title: "The Brakeman's Tab",
    text: "The night brakeman at the Kessler yards has run up a tab at the Anchor that a brakeman can't pay. He drinks to a pair of boots standing under the water tower with nobody in them. There's chalk on the tower's legs, he says, and it isn't any mark the bums use. The yard bulls won't let anybody close enough to read it.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: [],
  },
  {
    // Ninth Street, from the vendor's side.
    id: A1_6B, act: 1, kind: "pool", title: "The Cigar Box",
    text: "The man who runs the newsstand on Ninth left a leg at the Marne and doesn't run anywhere now. Every Friday two hoods take his week out of the cigar box he keeps it in, and he watches them count it. He'd like it back. Mostly he'd like to watch them go.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: [],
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
    text: "Ida Pruitt pawned her wedding band at Sorkin's to make up your four dollars. Sorkin wrote her a ticket the way he writes everybody one, in a hand like a bank's, and he keeps a copy. If anybody in the Flats wrote down where Dot sold what she took, it was Abe Sorkin. He'll tell you he never heard of her.",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: [],
  },
];

/** The act's pool leads in this file (rule 149), for ActDef.pool beside A1-1, A1-6 and A1-7. */
export const act1PoolLeads = [A1_1B, A1_3, A1_3B, A1_6B, A1_7B, A1_8, A1_8B] as const;
/** Early, late and Hard elites in ActDef.elites order are A1-9 (sample), A1_10, A1_11. */
export const act1EliteLeads = [A1_10, A1_11] as const;
