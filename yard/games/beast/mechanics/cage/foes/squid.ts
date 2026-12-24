// SCP-7566 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

/** The bars to spare it still stays in for. */
export const SPARE = { regular: 4, hard: 1 } as const;

export const squid: Foe = {
  about: "A land squid that wears a door. It does the knocking itself.",
  says: (hard) => `If a door shuts with more than ${hard ? `${SPARE.hard} bar` : `${SPARE.regular} bars`} to spare, it puts that door on and walks out.`,
};
