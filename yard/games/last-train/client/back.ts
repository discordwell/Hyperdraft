// Escape on a page with a way back does what its BACK does (the new-run page and the Slag Run's door). The shell's own
// Escape lets go of what is held and closes what is open (app/keys.ts); a page under a drawer or the wiki is inert, so
// there it is theirs, and an explanation held open takes it first (ui/Tip.tsx).

import type { RefObject } from "react";
import { useEffect, useRef } from "react";

/** Whether this key press asks the page to go back: Escape, that nobody took, on a page with nothing open over it. */
export const asksBack = (e: Pick<KeyboardEvent, "key" | "repeat" | "defaultPrevented">, page: Pick<Element, "closest"> | null): boolean => e.key === "Escape" && !e.repeat && !e.defaultPrevented && page !== null && page.closest("[inert]") === null;

/** Goes `back` on Escape for as long as the page the ref is on stands. */
export function useEscape(back: () => void): RefObject<HTMLDivElement | null> {
  const page = useRef<HTMLDivElement>(null);
  const goes = useRef(back);
  goes.current = back;
  useEffect(() => {
    // Heard before the shell's, which listens on the window: it closes a drawer, and the page would be free of it already.
    const onKey = (e: KeyboardEvent) => void (asksBack(e, page.current) && goes.current());
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return page;
}
