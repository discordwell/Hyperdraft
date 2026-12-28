// Act 3's flags (act3-staged.md section 6, run-whole.md section 2). Rules 103-105. Story v2 C8 to C10 (Her Mark 4c): the
// boss reads the kit, not flags, so rent_roll_read, column_pulled, mirror_broken, hymn_broken, october_struck and
// dot_willing retired with the old boss.

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

export const LEAGUE_KNOWS = flagId("league_knows");
export const TENANTS_OUT = flagId("tenants_out");
export const JOE_PUT_DOWN = flagId("joe_put_down");
export const JOE_WALKED = flagId("joe_walked");
/** The drowned of 1889, name by name, with what each was owed: an exhibit. */
export const PAY_BOOK = flagId("pay_book_1889");
export const STRAND_DOWN = flagId("strand_down");
/** The client you stood by and let them take: one more man at Ashworth's side. */
export const LUND_WENT = flagId("lund_went");
/** You told the man with the lamp which window is Big Sal's. */
export const SAL_TAKEN = flagId("sal_taken");
/** The old man you were walking home went down, and they have him. */
export const TUESDAY_TAKEN = flagId("tuesday_taken");

export const act3Flags: readonly FlagDef[] = [
  { id: LEAGUE_KNOWS, meaning: "The League knows you're taking Ashworth to court. More of its men join every case." },
  // Story v3 BUILD 5, C11: the flag's meaning is the cobbler's lamp on Augie's landing.
  { id: TENANTS_OUT, meaning: "A League lamp was lit on your landing. A Faceless Guest joins every case." },
  { id: JOE_PUT_DOWN, meaning: "You put down the man in the rain without saying his name." },
  { id: JOE_WALKED, meaning: "You said the man in the rain's name, and he walked." },
  { id: PAY_BOOK, name: "The pay book of 1889", meaning: "You paid the drowned of 1889, and kept the book they signed." },
  { id: STRAND_DOWN, meaning: "You put Lieutenant Strand down on your own stairs. A Flatfoot joins every ordinary case." },
  { id: SAL_TAKEN, meaning: "You told the lamp where Big Sal was. He stands beside Ashworth at the last case." },
  { id: LUND_WENT, meaning: "You let them take Caspar Lund. He stands beside Ashworth at the last case." },
  { id: TUESDAY_TAKEN, meaning: "They took Old Tuesday off you, on the way to the mission." },
];
