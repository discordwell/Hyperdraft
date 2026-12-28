// The relics that are always on the table of one hard fight of Act 2, beside another. Each is dealt and sold from the first
// day like any other too: nothing waits for an act (the owner, 2026-12-27: "It's completely different in a run if you find
// a great item early vs. late; if you find a combo enabler early you can build your run around it.").

import type { CaseId, RelicDef } from "@yard/core";
import { caseId } from "@yard/core";

const TABLES: Readonly<Record<string, CaseId>> = {
  field_glasses: caseId("the_wire_chief"),
  bar_mirror: caseId("pour_night"),
  range_finder: caseId("soldier_dace"),
  switchblade: caseId("nobody_move"),
  dossier: caseId("bennys_envelope"),
  police_gazette: caseId("yes_or_no"),
  thermos: caseId("the_deacons_furnace"),
};

export const onItsTable = (r: RelicDef): RelicDef => {
  const at = TABLES[r.id];
  return at === undefined ? r : { ...r, place: { at: "case", cases: [at], too: true } };
};
