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
/** Story v2 C4: Nell Pacek, at the cage of Down Number Nine; she brings its lead and the Steward's Report. */
export const NELL = personId("nell");
/** Story v2 C4 and C5: Harlan Dunne stands as a person at the Last Rally (his boss definition retired with C5). */
export const DUNNE = personId("dunne");
/** Story v2 C5: the striking miners, waist-deep at Sluice Gate Nine until Get the men out fills. */
export const STRIKERS = personId("strikers");
/** Story v2 C3 (act2.pictures.md, Section Four): the company guard with a rifle at the gate, beside Strand. */
export const COMPANY_GUARD = personId("company_guard");
/** Story v2 C6 (act2.pictures.md, the picket line): the strikers' can of coffee up on the scabs' wagon, a thing staged as a bystander. */
export const COFFEE_WAGON = personId("coffee_wagon");
/** Story v2 C8: Ashworth at the Ball's lectern, a bystander on his own figure (`person.ashworth_lectern`); behind the glass he is the boss. */
export const ASHWORTH_PERSON = personId("ashworth");
/** Story v2 C8 (the split's ruling 5): Hale's portrait draped in crepe at the Ball, a thing staged as a bystander. */
export const HALE_CREPE = personId("hale_crepe");
/** Story v2 C9 (the split's ruling 13): the laundry truck's own driver off Pier Nine, not Act 1's. */
export const LAUNDRY_DRIVER = personId("laundry_driver");
/** Story v2 C9 (the split's ruling 14): the passenger with chalk on his hat band, on the Last Car. */
export const MARKED_MAN = personId("marked_man");
/** Story v2 C9 (the split's ruling 14): the black candle the County Recorder writes by, a thing staged as a bystander. */
export const BLACK_CANDLE = personId("black_candle");

/** Mrs. Sabo is at the mine's gate in Act 2 and at her own table in Act 3 (the Wrong Husband). */
export const MRS_SABO_PERSON = personId("mrs_sabo");

export const act2People: readonly PersonDef[] = [
  { id: DOT, name: "Dot Pruitt" },
  // Story v3 7.4: Ida speaks on the ending's doorstep, never in a fight.
  { id: IDA, name: "Ida Pruitt" },
  { id: ROSA, name: "Rosa Quill" },
  // run-whole.md R2: Benny at the Bell's front door, drawn with his elite idle at bystander scale, no line.
  { id: BENNY, name: "Benny Lusk" },
  { id: STRAND, name: "Lt. Abel Strand" },
  // Not "Mayor Hale": the boss case's "Defeat Mayor Hale" names the enemy, who is no bystander (lint 20).
  { id: HALE, name: "Mayor Hale" },
  { id: CHAIRMAN, name: "Matt Gorski" },
  { id: OSTROW, name: "Emil Ostrow" },
  { id: MEN_IN_THE_FORMS, name: "The men in the forms" },
  { id: SHIFT_BOSS, name: "The shift boss" },
  // run-whole.md R12: the Sandhog's idle at bystander scale, no line.
  { id: OLD_SANDHOG, name: "The old miner" },
  // run-whole.md R12: painted into the Section Four plate, as Act 1's truck driver is painted into his.
  { id: TRAPPED_SANDHOG, name: "The trapped miner" },
  { id: FOREMAN, name: "The night foreman" },
  // Story v3 7.3: the county clerk asks the plaintiff's name in Act 3's opening, a speaker only, never in a fight.
  { id: CLERK, name: "The clerk" },
  { id: NELL, name: "Nell Pacek" },
  { id: DUNNE, name: "Harlan Dunne" },
  // The names the table lacked for people this wave stages (the split's ruling 13), written under VOICE.md: a role, shown
  // under the pointer, never under the figure, since only proper names are.
  { id: STRIKERS, name: "The strikers" },
  { id: COMPANY_GUARD, name: "The company guard" },
  { id: COFFEE_WAGON, name: "The strikers' coffee" },
  // Her Mark 4c (Act 3's people): Ashworth's name is the table's; the others are names the table lacked, written under
  // VOICE.md as wave b's were. A thing's name starts "The" so lint 20 reads it whole: "The mayor's portrait" never names
  // the Mayor of "Defeat Mayor Hale", and "The black candle" never names "a" or "candle" in another step.
  { id: ASHWORTH_PERSON, name: "Alderman Ashworth" },
  { id: HALE_CREPE, name: "The mayor's portrait" },
  { id: LAUNDRY_DRIVER, name: "The laundry driver" },
  { id: MARKED_MAN, name: "The marked man" },
  { id: BLACK_CANDLE, name: "The black candle" },
  { id: MRS_SABO_PERSON, name: "Mrs. Sabo" },
];
