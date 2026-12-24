// The witnesses: after a win on Hard, Lt. Strand calls the next one, and the run after goes the way
// they tell it. Each is a deal of the game (core deals.ts), a file each, in the order they come to the bench.
//
// To add one: write `<id>.ts` with who they are and the deal: its `face` is the whole of
// what a player reads, and says what the fields under it do. What a deal changes past the pack's numbers is one field of
// core's `DealRules`, read where the thing happens. test/witnesses.test.ts holds each to its sentence.

import type { DealFile, DealId } from "@yard/core";
import { BIG_SAL } from "./big-sal.ts";
import { DOT } from "./dot.ts";
import { FINGERS_FARROW } from "./fingers-farrow.ts";
import { JUDGE_BIRDSALL } from "./judge-birdsall.ts";
import { JUNE } from "./june.ts";
import { MRS_ABERNATHY } from "./mrs-abernathy.ts";
import { OLD_TUESDAY } from "./old-tuesday.ts";
import { SORKIN } from "./sorkin.ts";
import type { Witness } from "./witness.ts";
import type { WITNESS_NAMES } from "./names.ts";

export type { Witness };

export const WITNESSES: Readonly<Record<keyof typeof WITNESS_NAMES, Witness>> = {
  june: JUNE,
  dot: DOT,
  sorkin: SORKIN,
  "mrs-abernathy": MRS_ABERNATHY,
  "judge-birdsall": JUDGE_BIRDSALL,
  "fingers-farrow": FINGERS_FARROW,
  "old-tuesday": OLD_TUESDAY,
  "big-sal": BIG_SAL,
};

export const witnessDeals: Readonly<Record<DealId, DealFile>> = Object.fromEntries(Object.entries(WITNESSES).map(([id, w]) => [id, w.deal]));

/** The witness a run's tuning names, with their deal's id, or null for a run Augie tells himself. */
export function witnessOf(tuning: string | null | undefined): (Witness & { readonly id: DealId }) | null {
  const found = Object.entries(WITNESSES).find(([id]) => tuning === `deal-${id}`);
  return found === undefined ? null : { id: found[0], ...found[1] };
}
