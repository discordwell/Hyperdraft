// The people Acts 2 and 3 show who are never in the fight, and the voices (rules 175, 184). Ids follow the client's
// busts and figures where one exists (act2-staged.md sections 10.3 and 10.4, act3-staged.md section 8,
// run-whole.md section 7).

import type { PersonDef } from "@yard/core";
import { personId } from "@yard/core";

export const DOT = personId("dot");
export const IDA = personId("ida");
export const ROSA = personId("rosa");
export const BENNY = personId("benny");
export const STRAND = personId("strand");
export const HALE = personId("hale");
export const CHAIRMAN = personId("chairman");
export const OSTROW = personId("inspector");
export const MEN_IN_THE_FORMS = personId("men_in_the_forms");
export const SHIFT_BOSS = personId("shift_boss");
export const OLD_SANDHOG = personId("old_sandhog");
export const TRAPPED_SANDHOG = personId("trapped_sandhog");
export const FOREMAN = personId("foreman");
export const CLERK = personId("clerk");

export const laterPeople: readonly PersonDef[] = [
  { id: DOT, name: "Dot Pruitt" },
  // Story v3 7.4: Ida speaks on the ending's doorstep, never in a fight.
  { id: IDA, name: "Ida Pruitt" },
  { id: ROSA, name: "Rosa Quill" },
  // run-whole.md R2: Benny at the Bell's front door, drawn with his elite idle at bystander scale, no line.
  { id: BENNY, name: "The envelope's sergeant" },
  { id: STRAND, name: "Lt. Abel Strand" },
  // Not "Mayor Hale": the boss case's "Defeat Mayor Hale" names the enemy, who is no bystander (lint 20).
  { id: HALE, name: "The Honorable Ambrose Hale" },
  { id: CHAIRMAN, name: "The chairman" },
  { id: OSTROW, name: "Emil Ostrow" },
  { id: MEN_IN_THE_FORMS, name: "The men in the forms" },
  { id: SHIFT_BOSS, name: "The shift boss" },
  // run-whole.md R12: the Sandhog's idle at bystander scale, no line.
  { id: OLD_SANDHOG, name: "The old sandhog" },
  // run-whole.md R12: painted into the Section Four plate, as Act 1's truck driver is painted into his.
  { id: TRAPPED_SANDHOG, name: "The trapped sandhog" },
  { id: FOREMAN, name: "The night foreman" },
  // Story v3 7.3: the county clerk asks the plaintiff's name in Act 3's opening, a speaker only, never in a fight.
  { id: CLERK, name: "The clerk" },
];
