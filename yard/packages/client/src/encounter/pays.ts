// What stands in the list of what a case pays, under its steps (Says.tsx draws it, the layout leaves it its room).

import type { EncounterView } from "@yard/core";
import type { CaseView } from "@yard/mechanics";

/** The things a case pays with while they are still in the room (a room rule's `things`, mechanics case/rooms). */
type Thing = { readonly name: string; readonly says: string; readonly inside: boolean };
export const thingsOf = (enc: EncounterView): readonly Thing[] | null => ((enc.mech?.["case"] as CaseView | undefined)?.now as { readonly things?: readonly Thing[] } | null | undefined)?.things ?? null;

/** Whether each way the case can pay has a line of its own: where there is more than one, and no things that pay stand for them. */
export const waysListed = (enc: EncounterView): boolean => (enc.paying?.ways.length ?? 0) > 1 && thingsOf(enc) === null;

/** How many lines the list has. */
export const payLines = (enc: EncounterView): number => (enc.job?.says === undefined ? 0 : 1) + (thingsOf(enc)?.length ?? 0) + (waysListed(enc) ? enc.paying!.ways.length : 0);
