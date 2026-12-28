// Whose a part was: ours, the city's, or off a wreck of one of the three peoples (`WORLD.md`), whose name lets one hear it.

import { CITYS, makerOf } from "../content/parts/peoples.ts";
import type { People } from "./peoples.ts";

export const PEOPLES: Readonly<Record<People, string>> = { melk: "Melk", bitaxi: "Bitaxi", court: "Court" };
/** The people whose ship this part was cut from; null: it is ours. */
export const madeBy = (id: string): People | null => makerOf(id);
/**
 * The same as a part's picture says it. `wreck`: it still lies in one, and that ship may have had it off somebody else, so
 * nobody is named there (asked for so by the lead, 2026-12-23).
 */
export const whose = (id: string, wreck = false): string => { const people = madeBy(id); return people !== null ? (wreck ? "taken" : `off the ${PEOPLES[people]}`) : CITYS.includes(id) ? (wreck ? "taken" : "the city's") : "ours"; };
