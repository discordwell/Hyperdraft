// Two relics, or a relic and a card, that break the game together are not both met in Act 1 (the owner, 2026-12-23: a
// pair that breaks the game stays as strong as it is, and its two pieces are met far apart). One half waits for Act 2:
// it is dealt and sold from then on like any other, and most of them are always on the table of one hard fight there.

import type { CaseId, RelicDef } from "@yard/core";
import { caseId } from "@yard/core";

/** Each relic that waits, and the hard fight that has it, where one does. */
const FROM_ACT_2: Readonly<Record<string, CaseId | null>> = {
  // The scries, and what they pay for: Corner Booth, Second Look and Dead to Rights are met before them (Long Way Round,
  // the other half of Corner Booth, is a rare card).
  field_glasses: caseId("the_wire_chief"),
  bar_mirror: caseId("pour_night"),
  // Grit: Brass Knuckles, Working Stiff, Bad Temper, Mean Drunk.
  range_finder: caseId("soldier_dace"),
  // What is put on them: Two-Headed Coin, The Long Con, A Little Pressure; Threatening Calls; Words Cut Deep, Mean Drunk.
  switchblade: caseId("nobody_move"),
  dossier: caseId("bennys_envelope"),
  swizzle_stick: null,
  rap_sheet: null,
  // Hunches: Deduce, Mind Palace.
  police_gazette: caseId("yes_or_no"),
  // Energy kept: Pawn Ticket, Rainy Day Fund, Old Partner.
  thermos: caseId("the_deacons_furnace"),
};

export const metInTime = (r: RelicDef): RelicDef => {
  const at = FROM_ACT_2[r.id];
  if (at === undefined) return r;
  return { ...r, acts: [2, 3], ...(at === null ? {} : { place: { at: "case", cases: [at], too: true } }) };
};
