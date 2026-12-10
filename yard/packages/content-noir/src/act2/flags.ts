// Act 2's flags (act2-staged.md section 9.1, run-whole.md section 2). Rules 103-105.

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

export const COYLE_ASKING = flagId("coyle_asking");
export const DUNNE_PAYING = flagId("dunne_paying");
export const SURVEY_READ = flagId("survey_read");
export const PAYROLL_FIGURE = flagId("payroll_figure");
export const PLATES_READ = flagId("plates_read");
export const CAVE_IN_UNANSWERED = flagId("cave_in_unanswered");
export const LAPEL_LAMP = flagId("lapel_lamp");

export const act2Flags: readonly FlagDef[] = [
  { id: COYLE_ASKING, meaning: "The company has hired gunmen as special police. One of them joins every case." },
  // run-whole.md R1 (2026-12-06): the fifty is for the black book Dot lifted back on day 1.
  { id: DUNNE_PAYING, meaning: "One more man joins every case." },
  { id: SURVEY_READ, meaning: "Walt Pacek's reports" },
  { id: PAYROLL_FIGURE, meaning: "The special police's pay" },
  { id: PLATES_READ, meaning: "Ostrow's plates" },
  { id: CAVE_IN_UNANSWERED, meaning: "Nobody went down for the men under Section Four." },
  { id: LAPEL_LAMP, meaning: "A brass lamp pin" },
];
