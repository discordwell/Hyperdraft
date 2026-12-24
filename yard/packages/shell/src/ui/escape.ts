// Escape, for what stands on the page and is shut or let go of by it (a deck opened to pick from). The shell's own Escape
// is heard first, and one that shuts a layer over the page is spent on it (app/keys.ts).

import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Calls `shut` on an Escape nobody took. One listener for as long as `on`. Regression (a shop's deck, chromium 1440x900,
 * 2026-12-22): added anew at each draw of a page that gives a new `shut`, it was taken off in the middle of an Escape, by
 * the draw the page's own keys make, and the deck stayed open (gfx/input/take-out.spec.ts).
 */
export function useEscape(shut: () => void, on = true): void {
  const shuts = useRef(shut);
  useLayoutEffect(() => void (shuts.current = shut));
  useEffect(() => {
    if (!on) return;
    const press = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      shuts.current();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [on]);
}
