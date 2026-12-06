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
  { id: COYLE_ASKING, meaning: "Coyle's people are asking who Sloane works for." },
  // run-whole.md R1 (2026-12-06): the fifty is for the black book Dot lifted back on day 1.
  { id: DUNNE_PAYING, meaning: "Dunne thinks Augie Sloane has the book, and has put fifty dollars on his head." },
  { id: SURVEY_READ, meaning: "Augie read Walt Pacek's survey: the tunnel bends under Crown Hill, to no station." },
  { id: PAYROLL_FIGURE, meaning: "Augie knows the dig's payroll figure from Coyle's bookkeeper." },
  { id: PLATES_READ, meaning: "Augie has read Ostrow's plates of Section Four." },
  { id: CAVE_IN_UNANSWERED, meaning: "Nobody went down for the men under Section Four." },
  { id: LAPEL_LAMP, meaning: "Augie picked up a brass lamp pin under the union hall's seats." },
];
