// A page that stands where nobody sees it comes strip by strip. The browser paints with programs of its own, one for each
// way a thing is painted (a round corner, a shadow, a slant, words over a picture), and makes each the first time it is
// needed, on the thread every picture of the page waits for. A fight's page takes forty of them.
// Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3 seconds in which no picture is drawn."
// The first fight's page was painted whole under the story that covered it, in the picture the story came with.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

/** How high a strip is, in design px, and so long the page is left alone first, for the turn that brings what covers it, in ms. */
const STRIP = { high: 6, first: 700 } as const;

/** For the page it is given to, `high` design px of it: shown strip by strip from its foot up, where most of what is painted on a page lies, while it is `covered`, and whole from then on; `whole` hears that it is. It is laid out as ever and asks for its files: the browser alone has less to paint at a time. */
export function useStrips(covered: boolean, high: number, whole?: () => void): RefObject<HTMLDivElement | null> {
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = page.current;
    if (!covered || el === null) return;
    // `clip` is a plain rectangle to the browser. A `clip-path` would be one more way to paint, and `overflow` moves what is measured from the foot.
    const from = (y: number): void => el.style.setProperty("clip", `rect(${y}px auto auto 0px)`);
    let y = high, on = true, wait: ReturnType<typeof setTimeout>;
    const next = (): void => {
      if (!on) return;
      if ((y -= STRIP.high) <= 0) {
        el.style.removeProperty("clip");
        return whole?.();
      }
      from(y);
      // One with each picture the page draws: a machine that is behind draws fewer, and is given no more than it can paint.
      requestAnimationFrame(next);
    };
    from(y);
    wait = setTimeout(next, STRIP.first);
    return () => {
      on = false;
      clearTimeout(wait);
      el.style.removeProperty("clip");
    };
  }, [covered, high]);
  return page;
}
