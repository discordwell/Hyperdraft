// How many times the page's fonts have finished loading. A face loads when text first uses it, after the first
// paint, so a card face, an intent or a row of chips fitted before then is fitted again when this changes (Card, the
// intent bubbles, an enemy's chips).

import { useSyncExternalStore } from "react";

let loads = 0;
const waiters = new Set<() => void>();
const bump = (): void => {
  loads += 1;
  for (const fn of waiters) fn();
};
if (typeof document !== "undefined" && document.fonts !== undefined) {
  document.fonts.addEventListener("loadingdone", bump);
  void document.fonts.ready.then(bump);
}

/** Changes each time fonts finish loading; part of a fit's key. */
export function useFontsIn(): number {
  return useSyncExternalStore(
    (fn) => {
      waiters.add(fn);
      return () => waiters.delete(fn);
    },
    () => loads,
    () => 0,
  );
}
