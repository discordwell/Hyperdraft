// Whether a stage of the game's own may draw (game.ts `Theatre`): not in Node, not on a page opened with `?nowebgl`, not
// in a browser with no WebGL2. Apart from scene.tsx so the shell's stage asks it without loading three.

import { useSyncExternalStore } from "react";

export const unavailable = (): boolean => typeof location === "undefined" || new URLSearchParams(location.search).has("nowebgl") || typeof WebGL2RenderingContext === "undefined";

let gaveUp = false;
const askers = new Set<() => void>();
const asked = (fn: () => void): (() => void) => {
  askers.add(fn);
  return () => void askers.delete(fn);
};

/** The game's own stage threw, or its 3D gave out: the 2D stage is drawn from then on (stage/Stage.tsx, cinema/stage.tsx). */
export function stageGaveUp(): void {
  gaveUp = true;
  for (const fn of askers) fn();
}

/** Whether the game's own stage draws now, for what is worked out off the page (a scene). */
export const ownStage = (): boolean => !gaveUp && !unavailable();

/**
 * Whether the fight is drawn by the game's own stage now, for a page that leaves to it what it draws. Regression
 * (2026-12-22): a browser with WebGL2 and no context for it passed `unavailable`, drew the 2D stage, and the Beast's plate
 * left the Doorman's keys to a body that was not drawn.
 */
export const useOwnStage = (): boolean => useSyncExternalStore(asked, ownStage, ownStage);
