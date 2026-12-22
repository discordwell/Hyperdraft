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
import { FIRE_UNANSWERED, LETTER_BURNED, RAGMAN_PAYING, WORD_OUT } from "./flags.ts";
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
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: THE_JUNGLE_UNDER_THE_VIADUCT }, reads: [FIRE_UNANSWERED, ...CALENDAR],
  },
  {
    id: A1_1, act: 1, kind: "pool", title: "Down in the Wine Cellar",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: CALENDAR,
  },
  {
    id: A1_2, act: 1, kind: "followUp", title: "Mr. Ashworth's Letter",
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
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: CALENDAR,
  },
  {
    // Story. Chain 2 of 3, the water tower's follow-up.
    id: A1_4, act: 1, kind: "followUp", title: "The Packard on Pier Nine",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: GRAY_HOMBURG }, reads: CALENDAR,
  },
  {
    // Story. Chain 3 of 3, the homburg's follow-up. Closing it sets joe_named.
    id: A1_5, act: 1, kind: "followUp", title: "No Name on the Tag",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: CLEAN_HANDS }, reads: CALENDAR,
  },
  {
    // Story. Closing it sets sorkin_tickets; its rival sets ragman_warned.
    id: A1_8, act: 1, kind: "pool", title: "Sorkin Writes Everything Down",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: CALENDAR,
  },

  {
    id: A1_6, act: 1, kind: "pool", title: "Ninth Street Shakedown",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: CALENDAR,
  },
  {
    id: A1_7, act: 1, kind: "pool", title: "Smoke Over Tar Street",
    lifespan: 2,
    cold: { cold: "consequence", flag: FIRE_UNANSWERED, says: "One of the men who set it turns up at a big case later." },
    target: { kind: "case", case: TAR_STREET }, reads: [],
  },

  // --- Elites (story A1-9 to A1-11).
  {
    id: A1_9, act: 1, kind: "elite", title: "Big Sal's Back Office",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: BIG_SAL_OFFICE }, reads: [RAGMAN_PAYING],
  },
  {
    // Story. The late elite.
    id: A1_10, act: 1, kind: "elite", title: "Twelve Dollars and a Watch",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: TWELVE_DOLLARS }, reads: [RAGMAN_PAYING],
  },
  {
    // Story. The Hard-only elite.
    id: A1_11, act: 1, kind: "elite", title: "The School on Cable Street",
    lifespan: 4, cold: { cold: "sour" }, target: { kind: "case", case: CABLE_STREET_SCHOOL }, reads: CALENDAR,
  },

  // --- Second texts for the pool cases, written in story section 8's voice.
  {
    // The wine cellar, from the kitchen. Its case's follow-up (A1-2) joins either way.
    id: A1_1B, act: 1, kind: "pool", title: "The Cook Won't Go Down",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WINE_CELLAR }, reads: CALENDAR,
  },
  {
    // The water tower, from the brakeman's side. Starts the same chain.
    id: A1_3B, act: 1, kind: "pool", title: "The Brakeman's Tab",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: WATER_TOWER }, reads: CALENDAR,
  },
  {
    // Ninth Street, from the vendor's side.
    id: A1_6B, act: 1, kind: "pool", title: "The Cigar Box",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: NINTH_STREET }, reads: CALENDAR,
  },
  {
    // Tar Street, from the bell. Vanishes when cold: the act's two consequences are A1-2 and A1-7.
    id: A1_7B, act: 1, kind: "pool", title: "The Fire Bell",
    lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: TAR_STREET }, reads: [],
  },
  {
    // Sorkin, from Ida's side.
    id: A1_8B, act: 1, kind: "pool", title: "A Wedding Band",
    lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: SORKIN }, reads: CALENDAR,
  },
];

/** The act's pool leads (rule 149). */
export const act1PoolLeads = [A1_1, A1_1B, A1_3, A1_3B, A1_6, A1_6B, A1_7, A1_7B, A1_8, A1_8B] as const;
/** Early, late and Hard elites, in ActDef.elites order (rules 121, 132). */
export const act1EliteLeads = [A1_9, A1_10, A1_11] as const;
