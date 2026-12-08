// How many times the page's fonts have finished loading. A face loads when text first uses it, after the first
// paint, so a card face or a row of chips fitted before then is fitted again when this changes. The skin loads every
// face it draws with before the first layout (game.ts `FontSet.load`): a layout measured on a fallback face moved chips
// 2 to 4 px from one page load to the next (the late notes, 2026-12-07).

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

/**
 * Loads each face before the first layout and waits for the set: what a skin's `FontSet.load` calls with its faces
 * (CSS font shorthands, `400 20px "Some Face"`). A face that fails to load leaves the fallback.
 */
export function loadFaces(fonts: FontFaceSet, faces: readonly string[]): Promise<void> {
  return Promise.all(faces.map((f) => fonts.load(f, "Aa0").catch(() => []))).then(() => fonts.ready.then(() => undefined));
}
