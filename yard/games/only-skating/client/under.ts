// A page that stands where nobody sees it comes strip by strip: the story's first page, behind the title's picture. The
// browser paints with programs of its own, one for each way a thing is painted (a round corner, a shadow, a slant, words
// over a picture), and makes each the first time it is needed, on the thread every picture of the page waits for. The
// fight's page under the story is brought so by the shell (its app/Under.tsx; intro.ts `paintedFrom`).
// Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3 seconds in which no picture is drawn."

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

/** How wide a strip is, in design px, and so long the page is left alone first, for the turn that brings what covers it, in ms. */
const STRIP = { wide: 12, first: 700 } as const;

/**
 * For the page it is given to, `wide` design px of it: shown strip by strip from its left edge while it is `covered`, and
 * whole from then on; `whole` hears that it is. It is laid out as ever and asks for its files: the browser alone has less to
 * paint at a time. The strips stand upright: a card or a sign that moves is a picture of its own to the browser, painted
 * whole as its first px shows, and strips that lay across brought a hand's cards all at once, 33 programs in one picture.
 */
export function useStrips(covered: boolean, wide: number, whole?: () => void): RefObject<HTMLDivElement | null> {
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = page.current;
    if (!covered || el === null) return;
    // `clip` is a plain rectangle to the browser. A `clip-path` would be one more way to paint, and `overflow` moves what is measured from the foot.
    const upTo = (x: number): void => el.style.setProperty("clip", `rect(0px ${x}px auto 0px)`);
    let x = 0, on = true, wait: ReturnType<typeof setTimeout>;
    const next = (): void => {
      if (!on) return;
      if ((x += STRIP.wide) >= wide) {
        el.style.removeProperty("clip");
        return whole?.();
      }
      upTo(x);
      // One with each picture the page draws: a machine that is behind draws fewer, and is given no more than it can paint.
      requestAnimationFrame(next);
    };
    upTo(x);
    wait = setTimeout(next, STRIP.first);
    return () => {
      on = false;
      clearTimeout(wait);
      el.style.removeProperty("clip");
    };
  }, [covered, wide]);
  return page;
}
