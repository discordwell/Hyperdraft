// SCP-3097 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

/** What a throw brings: the Fright where the card went, and how much harder it pushes from then on. */
export const FETCH = { fright: 3, push: 1 } as const;

export const corgi: Foe = {
  about: "Somebody threw a stick that got bigger as it flew. So did every dog that ran after it.",
  says: () => `Aim at anyone else and it fetches: ${FETCH.fright} more Fright there, and it pushes ${FETCH.push} harder.`,
};
