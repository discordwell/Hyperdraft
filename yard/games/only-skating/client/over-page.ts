// Whether something is brought up large over the page (closer.tsx). The page under it is dark and out of reach: where that
// page is the act's map, the map's sign brings the map up over it, as it does on every other page (laid.tsx `useOnMap`).

import { useLayoutEffect, useSyncExternalStore } from "react";

let up = 0;
const hears = new Set<() => void>();
const tell = (by: 1 | -1): void => {
  up += by;
  for (const f of hears) f();
};
const heard = (f: () => void): (() => void) => {
  hears.add(f);
  return () => hears.delete(f);
};

/** Said by what is up, for as long as `is`. */
export function useLiesOver(is: boolean): void {
  useLayoutEffect(() => {
    if (!is) return;
    tell(1);
    return () => tell(-1);
  }, [is]);
}

export const usePageCovered = (): boolean => useSyncExternalStore(heard, () => up > 0, () => up > 0);
