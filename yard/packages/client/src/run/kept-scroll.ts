// A day off's page is looked at first and then, with the first thing done in it, taken: two pages one after the other to the
// code, and one to him. Its list stays where he scrolled it.

import type { RefObject, UIEvent } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Observation } from "@yard/core";

/** Where the page was scrolled, by the visit: which day off, its act and day. */
let kept: { readonly visit: string; readonly top: number } = { visit: "", top: 0 };

/** Which visit of a day off a page is: its act and day. */
export const visitOf = (page: "study" | "fence", obs: Observation | null): string => (obs === null ? "" : `${page}|${obs.run.act}|${obs.run.day}`);

/**
 * What the page's scrolling element takes. A look starts at the top; the page after it opens where the look was.
 * Regression (a stranger on a phone, 2026-12-24): the shop's list jumped back to its top after the first thing bought.
 */
export function useKeptScroll(page: "study" | "fence", obs: Observation | null, look: boolean): { readonly ref: RefObject<HTMLDivElement | null>; readonly onScroll: (e: UIEvent<HTMLElement>) => void } {
  const visit = visitOf(page, obs);
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const g = list.current;
    if (g === null) return;
    if (look || kept.visit !== visit) kept = { visit, top: 0 };
    const target = kept.top;
    g.scrollTop = target;
    if (target === 0 || typeof requestAnimationFrame === "undefined") return;
    // The scroll cue's strip comes under the grid in the commit after this one (ScrollMore), and until then the grid is
    // 44 px taller, so the scroll is cut short: set it again next frame. Regression (2026-12-07, gfx:input peek.spec
    // "Study keeps ... its scroll", defect 5): the Study after the first upgrade opened 44 px above where the look was.
    const id = requestAnimationFrame(() => {
      if (g.scrollTop < target - 1) g.scrollTop = target;
    });
    return () => cancelAnimationFrame(id);
  }, [look, visit]);
  return { ref: list, onScroll: (e) => void (kept = { visit, top: e.currentTarget.scrollTop }) };
}
