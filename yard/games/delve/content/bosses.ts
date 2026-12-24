// An act can end on one of several bosses (2026-12-24, as asked). Which one a run meets is drawn once, as it begins (core
// run/deal.ts: the one its player met longest ago first), and the act's map, the page after a run and whoever speaks of
// him read it off the run. A run saved while its act had one boss goes on to that one, the first here.

import type { ActDef, BossDef, CaseId } from "../../../packages/core/src/index.ts";

/** A boss's fight. `undrawn`: no run is dealt it yet; only its own page opens it, until it plays. */
export type BossFight = { readonly id: CaseId; readonly undrawn?: true };

const bossAs = ({ id, undrawn }: BossFight): BossDef => ({ variants: [], fallback: id, ...(undrawn === undefined ? {} : { undrawn }) });

/** Who an act ends on: the first of `fights`, or one of the others. */
export function endsOn([first, ...others]: readonly BossFight[]): Pick<ActDef, "boss" | "others"> {
  if (first === undefined || first.undrawn !== undefined) throw new Error("content/bosses.ts: an act's first boss is one every run can meet");
  return { boss: bossAs(first), ...(others.length === 0 ? {} : { others: { bosses: others.map(bossAs) } }) };
}
