// Escape, for what stands on the page and is shut or let go of by it (a deck opened to pick from). The shell's own Escape
// shuts what lies over the page (app/keys.ts), and is heard first.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Calls `shut` on an Escape nobody took, unless something lay over `at` as the key went down: that is what it shuts, and the
 * page is free of it again before this hears the key. Regression (2026-12-24): with the deck's drawer open over a deck a card
 * is picked from, one Escape shut the drawer and put the picked card back.
 *
 * One listener for as long as `on`. Regression (a shop's deck, chromium 1440x900, 2026-12-22): added anew at each draw of a
 * page that gives a new `shut`, it was taken off in the middle of an Escape, by the draw the page's own keys make, and the
 * deck stayed open (gfx/input/take-out.spec.ts).
 */
export function useEscape(at: RefObject<Element | null>, shut: () => void, on = true): void {
  const shuts = useRef(shut);
  useLayoutEffect(() => void (shuts.current = shut));
  useEffect(() => {
    if (!on) return;
    let under = false;
    const down = () => void (under = at.current?.closest?.("[inert]") != null);
    const press = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || under) return;
      e.preventDefault();
      shuts.current();
    };
    addEventListener("keydown", down, { capture: true });
    addEventListener("keydown", press);
    return () => {
      removeEventListener("keydown", down, { capture: true });
      removeEventListener("keydown", press);
    };
  }, [on]);
}
