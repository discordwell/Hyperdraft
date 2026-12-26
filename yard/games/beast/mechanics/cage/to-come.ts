// Whether the fight he is in goes on with nobody loose, for the cards that are no use once nobody is left.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { CageState } from "../types.ts";
import { foeStays } from "./foes/index.ts";

/**
 * Whether somebody is still to come into this fight: a wave, who waits in the front gate's line, or who comes as the
 * Doorman is shut in or as SCP-3125's second fight goes on.
 * Whom a loose thing calls in is not counted: with nobody loose nobody is called.
 */
const stillToCome = (es: EncSim, s: CageState): boolean =>
  es.enc.waves.some((w) => w.came === 0) || (s.waiting ?? []).length > 0 || ["one", "two", "script"].includes(s.gate?.stage ?? "");

/** Whether the fight goes on with nobody loose: somebody is still to come, or stands in the cage for good, whom no door shuts in (SCP-2317). */
export const goesOn = (es: EncSim, s: CageState): boolean => stillToCome(es, s) || s.inCage.some((uid) => foeStays(s, uid));
