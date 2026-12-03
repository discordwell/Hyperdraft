// Rule 78: the statuses are Grit, Exposed, Shaken and Bleeding. Block and
// Drunk are not statuses. The set is closed: a status changes numbers at a
// named point of the one damage function (engine/damage.ts), so a new status
// is an engine change, not content.

export const STATUSES = ["grit", "exposed", "shaken", "bleeding"] as const;
export type StatusId = (typeof STATUSES)[number];

/** Stacks of every status, 0 when absent. Dense, so it clones and compares simply. */
export type Statuses = { grit: number; exposed: number; shaken: number; bleeding: number };

export function noStatuses(): Statuses {
  return { grit: 0, exposed: 0, shaken: 0, bleeding: 0 };
}
