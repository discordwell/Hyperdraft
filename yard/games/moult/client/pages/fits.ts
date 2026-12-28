// The column beside the last picture holds what a run comes to: fifty cards, two rows of relics, a long answer to why it was
// lost. Where that is more than its room it is set tighter, a step at a time (style.ts `[data-tight]`), and keeps its buttons
// clear of the run below it; the first beasts of it stood on Regular and Undo (2026-12-28). An answer that is still too long
// ends on a whole line, and its foot goes on to the rest: it was cut through the middle of a line, and nothing said so.

import type { RefObject } from "react";
import { useLayoutEffect } from "react";

const STEPS = 3;
/** The lines of the answer in this column, which can be rolled. */
const linesIn = (el: HTMLElement): HTMLElement | null => el.querySelector<HTMLElement>("[data-lines-of]");
const rolls = (lines: HTMLElement | null): boolean => lines !== null && lines.scrollHeight > lines.clientHeight + 1;
const holds = (el: HTMLElement): boolean => el.lastElementChild!.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1 && !rolls(linesIn(el));

/** So much of `most` as whole lines take. */
function wholeLines(lines: HTMLElement, most: number): number {
  const top = lines.getBoundingClientRect().top - lines.scrollTop, all = document.createRange();
  all.selectNodeContents(lines);
  return Math.max(0, ...[...all.getClientRects()].map((r) => r.bottom - top).filter((b) => b <= most + 1)) || most;
}

function fit(el: HTMLElement): void {
  const lines = linesIn(el);
  el.removeAttribute("data-more");
  if (lines !== null) lines.style.maxHeight = "";
  for (let step = 0; step <= STEPS; step++) {
    if (step === 0) el.removeAttribute("data-tight");
    else el.dataset["tight"] = `${step}`;
    if (holds(el)) return;
  }
  if (lines === null || !rolls(lines)) return;
  el.dataset["more"] = "";
  lines.style.maxHeight = `${wholeLines(lines, lines.clientHeight)}px`;
}

/** Fits the column anew whenever the page is drawn, and once its letters are there. */
export function useFits(on: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => { if (on.current !== null) fit(on.current); });
  useLayoutEffect(() => {
    let here = true;
    void document.fonts?.ready.then(() => { if (here && on.current !== null) fit(on.current); });
    return () => { here = false; };
  }, [on]);
}
