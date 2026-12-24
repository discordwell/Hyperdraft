// How many times the page's fonts have finished loading. A face loads when text first uses it, after the first
// paint, so a card face, a step's words or the Scene plaque fitted before then is fitted again when this changes.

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
 * Every face the skins draw with (faces/faces.css, by the letters the page's words use), loaded before the first layout of a page that
 * measures its words (parts.ts). A face
 * loads when text first uses it, so `document.fonts.ready` alone resolved before the faces were in, and a row of
 * chips measured on a fallback face stood 2 to 4 px off on some page loads and not on others (the late notes,
 * 2026-12-07: the picture diff's unsteady frames, greedy hard 1056836 action 51, careless hard 1056192 action 135).
 * A face that fails to load leaves the fallback, as before.
 */
export const FACES: readonly string[] = ['400 20px "League Gothic"', '400 20px "Source Serif 4"', 'italic 400 20px "Source Serif 4"', '600 20px "Source Serif 4"', '400 20px "Courier Prime"'];

export function loadFaces(fonts: FontFaceSet): Promise<void> {
  return Promise.all(FACES.map((f) => fonts.load(f, "Aa0").catch(() => []))).then(() => fonts.ready.then(() => undefined));
}
