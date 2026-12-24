// The page held still under what lies over it: a menu a game lays over the whole of it (asked by a game's lead, 2026-12-23:
// its settings are a camera's menu over the frozen picture), a drawer, the wiki (app/App.tsx `PageStands`). Its replay and its stage stand with the page's clock, the browser's own
// animations are paused, and a loop of its own that reads the browser's time reads it through `lived`. Let go, all of it
// goes on from where it stood. A page nobody holds is as it was: `lived` gives back the time it is given.

import type { Clock } from "../game.ts";

/** How long the page has been held in all, and since when it is held now, on the browser's time (ms). */
let away = 0;
let since: number | null = null;
let holds = 0;

/** The browser's time at `ms` (`performance.now()`, a frame's own) less all the time the page was held. */
export const lived = (ms: number): number => (since === null ? ms : Math.min(ms, since)) - away;

/** Whether something holds the page: a press or Space is its own then, and hurries no replay on that stands under it. */
export const pageHeld = (): boolean => since !== null;

/** What a page is held under: a menu, or `LIES_OVER`. */
type Holds = Pick<Element, "contains">;

/** What moves by itself in a document: all but what is in `menu`, and but a page's turn, whose picture would lie over the menu for as long as it is open and take its presses. */
export const movingUnder = (menu: Holds): readonly Animation[] =>
  document.getAnimations().filter((a) => {
    const e = a.effect as KeyframeEffect | null;
    return a.playState === "running" && e?.pseudoElement?.startsWith("::view-transition") !== true && !menu.contains(e?.target ?? null);
  });

/** All that lies over a page of its own: a drawer and the dark round it, the wiki, the corner's signs, an explanation. */
export const LIES_OVER: Holds = { contains: (el) => (el as Element | null)?.closest?.('[data-region^="drawer-"], [data-drawer-beside], [data-region="wiki"], [data-region="corner"], [data-tip-open]') != null };

/**
 * Holds the page still under `menu`, which goes on moving, until what this returns is called. A page whose clock a test
 * holds is still already and is left as it is.
 */
export function holdPage<M extends Holds>(clock: Clock, menu: M, moving: (menu: M) => readonly Animation[] = movingUnder): () => void {
  if (clock.frozen()) return () => {};
  const go = clock.stand?.();
  const paused = moving(menu);
  for (const a of paused) a.pause();
  if (holds++ === 0) since = performance.now();
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    go?.();
    // One that ended or was taken away meanwhile stays so.
    for (const a of paused) if (a.playState === "paused") a.play();
    if (--holds > 0) return;
    away += performance.now() - since!;
    since = null;
  };
}
