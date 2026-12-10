// Act 3's flags (act3-staged.md section 6, run-whole.md section 2). Rules 103-105.

import type { FlagDef } from "@yard/core";
import { flagId } from "@yard/core";

export const LEAGUE_KNOWS = flagId("league_knows");
export const TENANTS_OUT = flagId("tenants_out");
export const RENT_ROLL_READ = flagId("rent_roll_read");
export const COLUMN_PULLED = flagId("column_pulled");
export const MIRROR_BROKEN = flagId("mirror_broken");
export const HYMN_BROKEN = flagId("hymn_broken");
export const OCTOBER_STRUCK = flagId("october_struck");
export const JOE_PUT_DOWN = flagId("joe_put_down");
export const DOT_WILLING = flagId("dot_willing");

export const act3Flags: readonly FlagDef[] = [
  { id: LEAGUE_KNOWS, meaning: "The League knows you served Ashworth his papers. More of its men join every case." },
  // Story v3 BUILD 5, C11: the flag's meaning is the cobbler's lamp on Augie's landing.
  { id: TENANTS_OUT, meaning: "A League lamp was lit on your landing. A Faceless Guest joins every case." },
  { id: RENT_ROLL_READ, meaning: "Augie read the black book with Dot in the Athenaeum library: the League's rent roll, in hobo chalk." },
  { id: COLUMN_PULLED, meaning: "Augie pulled the eleven paupers' column from the Harrow Ledger's stone: the rent is eleven short." },
  { id: MIRROR_BROKEN, meaning: "Augie broke Alderman Ashworth's mirror on Crown Hill." },
  { id: HYMN_BROKEN, meaning: "Augie broke the Athenaeum choir's hymn: no choir sings for the Long Night." },
  { id: OCTOBER_STRUCK, meaning: "Augie struck Ambrose Hale's October from the County Recorder's ledgers." },
  { id: JOE_PUT_DOWN, meaning: "You put down the man in the rain without saying his name." },
  { id: DOT_WILLING, meaning: "Dot Pruitt stepped down off the dais of her own will." },
];
