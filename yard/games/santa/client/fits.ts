// What does not fit a low page is drawn smaller until it does. A phone across is as low as 300 px with its browser's bars on it, and there words
// lay on each other, under the bar and under the page's foot.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

const STEP = 0.04, LEAST = 0.6;

/** For a box whose place says how large it is: its first child, or the part of it marked `data-fits`, is as large as fits in it, and never larger than drawn. */
export function useFits<T extends HTMLElement>(on: boolean): RefObject<T | null> {
  const box = useRef<T>(null);
  useLayoutEffect(() => {
    const at = box.current, of = on ? (at?.querySelector<HTMLElement>("[data-fits]") ?? (at?.firstElementChild as HTMLElement | null | undefined)) : null;
    if (at === null || of == null) return;
    const over = (): boolean => at.scrollHeight > at.clientHeight + 1 || at.scrollWidth > at.clientWidth + 1 || of.getBoundingClientRect().top < at.getBoundingClientRect().top - 1;
    of.style.zoom = "";
    for (let k = 1 - STEP; k > LEAST && over(); k -= STEP) of.style.zoom = k.toFixed(2);
  });
  return box;
}
