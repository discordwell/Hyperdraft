// How fast the page moves between fights: 1 at Normal, a half at Fast, 0 where nothing moves (Instant, motion off, a page
// held still by a test). App.tsx sets it from the settings; the stylesheets multiply by `--pace`, and what moves in
// script asks here. A press never waits for any of it.

import { useSyncExternalStore } from "react";

let now = 1;
const ears = new Set<() => void>();

/** Whether a test holds the page still (`?frozen=1`). */
export const pageHeld = (): boolean => typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;

export function setPace(to: number): void {
  if (typeof document !== "undefined") document.documentElement.style.setProperty("--pace", String(to));
  if (to === now) return;
  now = to;
  for (const fn of ears) fn();
}

/** `ms` at Normal as they are now; 0 with motion off. */
export const paced = (ms: number): number => ms * now;

const heard = (fn: () => void): (() => void) => {
  ears.add(fn);
  return () => void ears.delete(fn);
};

/** The pace as a page draws by it. */
export function usePace(): number {
  return useSyncExternalStore(heard, () => now, () => now);
}
