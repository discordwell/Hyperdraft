// The whole screen for the game's page, where the browser gives it one (an iPhone gives it to films alone). It is asked for by
// a press (ui/settings.ts) and never kept: a browser opens every page in its window. Escape leaves it, by the browser's own rule.

import { useSyncExternalStore } from "react";
import { hostFrame } from "./window.ts";

/** The page that can fill the screen: the one round this where this lies sideways in it (sideways.ts), which loses its turn in a frame that fills it by itself. */
const whole = (): Document => hostFrame()?.ownerDocument ?? document;

/** How long after the page has gone back into its window an Escape is still the press that did it. */
const SAME_PRESS_MS = 300;

/** Whether the page fills the screen by a press of its own; null where it cannot, or has it as the installed game it is (icons.ts `webManifest`). */
function filled(): boolean | null {
  if (whole().fullscreenEnabled !== true) return null;
  if (whole().fullscreenElement !== null) return true;
  return globalThis.matchMedia?.("(display-mode: fullscreen)").matches === true ? null : false;
}

function follow(changed: () => void): () => void {
  whole().addEventListener("fullscreenchange", changed);
  return () => whole().removeEventListener("fullscreenchange", changed);
}

export const useFilled = (): boolean | null => useSyncExternalStore(follow, filled, () => null);

/** Fills the screen, or goes back into the window. A browser that says no leaves the page as it is. */
export function fillScreen(on: boolean): void {
  if (on === (whole().fullscreenElement !== null)) return;
  void (on ? whole().documentElement.requestFullscreen({ navigationUI: "hide" }) : whole().exitFullscreen()).catch(() => undefined);
}

/**
 * Keeps the Escape that leaves the full screen from everything on the page: some browsers give the page that press as well, and
 * one press would shut the settings too. Asked for before anything else listens.
 */
export function escapeLeavesScreen(): void {
  let left = -Infinity;
  whole().addEventListener("fullscreenchange", () => void (whole().fullscreenElement === null && (left = performance.now())));
  addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && (whole().fullscreenElement != null || performance.now() - left < SAME_PRESS_MS)) e.stopImmediatePropagation();
    },
    { capture: true },
  );
}
