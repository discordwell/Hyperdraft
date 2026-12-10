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

export const act2Flags: readonly FlagDef[] = [
  { id: SPECIAL_POLICE, meaning: "The company has hired gunmen as special police. One more man joins every case." },
  { id: STRIKE_BROKEN, meaning: "One more man joins every case." },
  { id: SURVEY_READ, meaning: "Walt Pacek's reports" },
  { id: PAYROLL_FIGURE, meaning: "The special police's pay" },
  { id: PLATES_READ, meaning: "Ostrow's plates" },
  { id: LAPEL_LAMP, meaning: "A brass lamp pin" },
  { id: WALT_HOME, meaning: "Walt Pacek is home." },
  { id: HILL_SIGNED, meaning: "C. Ashworth's signature" },
  { id: COYLE_PAGES, meaning: "Coyle's payroll pages" },
];
