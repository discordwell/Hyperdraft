// An act's end, from what was written of it to the page that opens. It comes with the reader (`album.ts` READER), since
// nothing of it is wanted before.

import type { Page } from "../page.ts";
import { factsOf } from "./facts.ts";
import { type Act, tells, used, uses } from "./keep.ts";
import type { Told } from "./ledger.ts";
import { drawnFor, pageOf } from "./page.ts";
import { tell } from "./tell.ts";

const TALOK = "infernalCourse";
export const pageFor = (told: Told): Page => pageOf(told, told.last === undefined || told.last === null || told.last === TALOK);
/** The page of the act that has just ended; it is remembered with the run, and its words with this device. */
export function actEnds({ ledger, end, next }: Act): Page {
  const told: Told = { ...tell(factsOf(ledger, end, next), ledger.told, used(), drawnFor), last: next.last };
  tells(told); uses(told);
  return pageFor(told);
}
