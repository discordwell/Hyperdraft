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

/** `ms` at Normal as they are now; 0 with motion off, and on a page he goes back to. */
export const paced = (ms: number): number => (isBack() ? 0 : ms * now);

/** How long after he goes back a page has to be there again, in ms. */
const STANDS_MS = 120;
let back = false;

/** Whether the page is one he has just gone back to: whatever it plays as it opens has been played, and it stands as it stood, without a sound. */
export const isBack = (): boolean => back;

/** He goes back a step, and the page of it is about to be drawn: nothing on it comes in a second time. */
export function goesBack(): void {
  if (typeof document === "undefined" || typeof document.getAnimations !== "function") return;
  back = true;
  const until = performance.now() + STANDS_MS;
  const ends = () => {
    // What has no end, the rain at the window, goes on.
    for (const a of document.getAnimations()) if (Number.isFinite(Number(a.effect?.getComputedTiming().endTime))) a.finish();
    if (performance.now() < until) requestAnimationFrame(ends);
    else back = false;
  };
  requestAnimationFrame(ends);
}

const heard = (fn: () => void): (() => void) => {
  ears.add(fn);
  return () => void ears.delete(fn);
};

/** The pace as a page draws by it. */
export function usePace(): number {
  return useSyncExternalStore(heard, () => now, () => now);
}
