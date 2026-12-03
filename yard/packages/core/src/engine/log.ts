// The event log builder. Unit: engine (U1).

import type { EventLog } from "../rules.ts";
import { notImplemented } from "../todo.ts";

/** A log that nests blocks; with `enabled` false every method is a no-op and take() returns []. */
export function createLog(enabled: boolean): EventLog {
  return notImplemented("createLog");
}
