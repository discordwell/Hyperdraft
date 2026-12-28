// The lights Pip carries, spent all at once at a beacon: on trial since 2026-12-28, and in no run that does not ask for it.
// The page's address asks, `?light=spend`; with a boss's own address (`?trial&start=buoy-king&light=spend`, trial.ts) Pip
// stands before that boss with 3 to 5 lights. The rule is `LIGHT_TRIAL` of the game's tunings (../content/index.ts), so
// the shell's `variant` carries it: a run says of itself that it plays it, in its save and in its record.

import { LIGHT_TRIAL } from "../mechanics/wick.ts";

/** Whether the page's address asks for it. */
export const lightSpent = (): boolean => new URLSearchParams(globalThis.location?.search ?? "").get("light") === "spend";

/** Names the rule in the address as the shell reads it, before it does: this runs as the game's client is loaded. */
export function askForLight(): void {
  if (!lightSpent()) return;
  const url = new URL(location.href);
  if (url.searchParams.get("variant") === LIGHT_TRIAL) return;
  url.searchParams.set("variant", LIGHT_TRIAL);
  history.replaceState(history.state, "", url);
}
