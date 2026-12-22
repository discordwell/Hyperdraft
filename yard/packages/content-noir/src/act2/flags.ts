// Act 2's flags (act2-staged.md section 9.1, run-whole.md section 2; story v2 BUILD C2 and C7). Rules 103-105.

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

/** Rule 185's calendar, day 5 (story v2 C7: was coyle_asking). */
export const SPECIAL_POLICE = flagId("special_police");
/** Rule 185's calendar, day 9 (story v2 C7: was dunne_paying). */
export const STRIKE_BROKEN = flagId("strike_broken");
export const SURVEY_READ = flagId("survey_read");
export const PAYROLL_FIGURE = flagId("payroll_figure");
export const PLATES_READ = flagId("plates_read");
export const LAPEL_LAMP = flagId("lapel_lamp");
/** Set by Say Nell's name at Down Number Nine (story v2 C4); read by Act 2's closing, the dawn with Walt. */
export const WALT_HOME = flagId("walt_home");
/** Set as the Hill Account closes (story v2 C6); an exhibit the Ball reads (C8, Act 3). */
export const HILL_SIGNED = flagId("hill_signed");
/** Set as Coyle's Furnace closes (story v2 C6); an exhibit the Ball reads (C8, Act 3). */
export const COYLE_PAGES = flagId("coyle_pages");
/** The calls you let ring at the Night Exchange: one more man at the act's midpoint for the first, and beside its boss for the second. */
export const RANG_MIDPOINT = flagId("crown_hill_rang_for_the_midpoint");
export const RANG_BOSS = flagId("crown_hill_rang_for_the_boss");
/** What Doc told you over his table, in place of sewing you up (callers.ts): the act after reads it. */
export const DROWNED_MEN = flagId("drowned_men");

// An exhibit (a thing the run holds, read at the Ball or at Sluice Gate Nine) has a name beside its meaning (Her Mark
// 4d, item 2): the name is what the step it starts shows under the pointer, and the meaning a sentence said to you, which
// a condition reads as its clause ("if you kept Ostrow's plates"). A calendar flag says what happened, then what it
// changes.
export const act2Flags: readonly FlagDef[] = [
  { id: SPECIAL_POLICE, meaning: "The company has hired gunmen as special police. One more man joins every case." },
  { id: STRIKE_BROKEN, meaning: "Hale wants the strike broken before the vote. One more man joins every case." },
  { id: SURVEY_READ, name: "Walt Pacek's reports", meaning: "You found Walt Pacek's reports." },
  { id: PAYROLL_FIGURE, name: "The special police's pay", meaning: "You found out what the special police are paid." },
  { id: PLATES_READ, name: "Ostrow's plates", meaning: "You kept Ostrow's plates." },
  { id: LAPEL_LAMP, name: "A brass lamp pin", meaning: "You found a brass lamp pin under the seats at the union hall." },
  { id: WALT_HOME, meaning: "Walt Pacek is home." },
  { id: HILL_SIGNED, name: "C. Ashworth's signature", meaning: "You found C. Ashworth's signature in the deposit books." },
  { id: COYLE_PAGES, name: "Coyle's payroll pages", meaning: "You pulled Coyle's payroll pages out of his furnace." },
  { id: DROWNED_MEN, name: "Doc's drowned men", meaning: "Doc told you who the drowned men were." },
  { id: RANG_MIDPOINT, meaning: "Crown Hill rang at the exchange and you let it ring. One more man is at the midpoint." },
  { id: RANG_BOSS, meaning: "Crown Hill rang again and you let it ring. One more man stands with the act's boss." },
];
