// How Act 2's people keep up with the player: a deck is stronger each day, and so is everybody in a case. A hard case has
// only its own man ready, and he is not yet when he is walked in on early. The boss has his day, and no other.

import type { CaseDef, Growth } from "@yard/core";

const ORDINARY: Growth = { days: [2, 9], healthBps: [12500, 17500] };
const HARD: Growth = { days: [2, 9], healthBps: [10000, 18000] };

/** The case with its act's growth, unless it names its own. */
export const growing = (c: CaseDef): CaseDef => (c.tier === "boss" ? c : { grows: c.tier === "elite" ? HARD : ORDINARY, ...c });
