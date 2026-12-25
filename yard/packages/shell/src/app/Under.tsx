// The game's page under an introduction that covers it comes strip by strip, from its foot up, where most of what is painted
// on a page lies. The browser paints with small programs of its own, one for each way a thing is painted (a round corner, a
// shadow, words over a picture), and makes each the first time it is needed, on the thread every picture of the page waits
// for; a fight's page takes some forty. Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3
// seconds in which no picture is drawn." The first fight's page was painted whole in the picture its story came with.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";

/** How high a strip is, in design px, and for how long the page is left alone first, in ms: the turn that brings the introduction. */
const STRIP = { high: 6, first: 700 } as const;

/** The page, `high` design px of it: whole, but while it is `covered` one strip more with each picture the browser draws. It is laid out as ever and may be measured. */
export function Under({ covered, high, inert, children }: { readonly covered: boolean; readonly high: number; readonly inert: boolean; readonly children: ReactNode }): ReactNode {
  const page = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = page.current;
    if (!covered || el === null) return;
    // `clip` is a plain rectangle to the browser; a `clip-path` would be one more way to paint, and `overflow` moves what is measured from the foot.
    const from = (y: number): void => (y > 0 ? el.style.setProperty("clip", `rect(${y}px auto auto 0px)`) : void el.style.removeProperty("clip"));
    let y = high, frame = 0;
    const next = (): void => {
      from((y -= STRIP.high));
      if (y > 0) frame = requestAnimationFrame(next);
    };
    from(y);
    const wait = setTimeout(next, STRIP.first);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(frame);
      from(0);
    };
  }, [covered, high]);
  // Covered, it is a layer of its own: nothing of it comes over the introduction, whatever stands highest on it. Regression
  // (filmed on a phone, 2026-12-25): a game's dark curtain over its first page, which lifts once that has its pictures, lay
  // over the story he was reading for half a second as the script came.
  return (
    <div ref={page} inert={inert} style={{ position: "absolute", inset: 0, ...(covered ? { isolation: "isolate" } : {}) }}>
      {children}
    </div>
  );
}
