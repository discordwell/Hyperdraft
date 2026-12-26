// The game's page under an introduction that covers it comes strip by strip: from its foot up, where most of what is
// painted on a page lies, or upright from its left edge where the game says so (game.ts `Intro.paintedFrom`). The browser
// paints with small programs of its own, one for each way a thing is painted (a round corner, a shadow, words over a
// picture), and makes each the first time it is needed, on the thread every picture of the page waits for; a fight's page
// takes some forty. Regression (the owner's Mac, 2026-12-25): "At the press on HARD on the title: 2.3 seconds in which no
// picture is drawn." The first fight's page was painted whole in the picture its story came with.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Intro } from "../game.ts";

/** How high a strip from the foot is and how wide an upright one, in design px; and how long the page is left alone first, in ms, for the turn that brings the introduction. */
const STRIP = { high: 6, wide: 12, first: 700 } as const;

type UnderProps = { readonly covered: boolean; readonly size: { readonly w: number; readonly h: number }; readonly from: Intro["paintedFrom"]; readonly inert: boolean; readonly children: ReactNode };
/** The page, `size` design px of it: whole, but while it is `covered` one strip more with each picture the browser draws. It is laid out as ever and may be measured. */
export function Under({ covered, size, from, inert, children }: UnderProps): ReactNode {
  const page = useRef<HTMLDivElement>(null), all = from === "left" ? size.w : size.h;
  useLayoutEffect(() => {
    const el = page.current;
    if (!covered || el === null) return;
    // `clip` is a plain rectangle to the browser; a `clip-path` would be one more way to paint, and `overflow` moves what is measured from the foot.
    const show = (px: number): void => (px < all ? el.style.setProperty("clip", from === "left" ? `rect(0px ${px}px auto 0px)` : `rect(${all - px}px auto auto 0px)`) : void el.style.removeProperty("clip"));
    let px = 0, frame = 0;
    const next = (): void => {
      show((px += from === "left" ? STRIP.wide : STRIP.high));
      if (px < all) frame = requestAnimationFrame(next);
    };
    show(px);
    const wait = setTimeout(next, STRIP.first);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(frame);
      show(all);
    };
  }, [covered, all, from]);
  // Covered, it is a layer of its own: nothing of it comes over the introduction, whatever stands highest on it. Regression
  // (filmed on a phone, 2026-12-25): a game's dark curtain over its first page, which lifts once that has its pictures, lay
  // over the story he was reading for half a second as the script came.
  return (
    <div ref={page} inert={inert} style={{ position: "absolute", inset: 0, ...(covered ? { isolation: "isolate" } : {}) }}>
      {children}
    </div>
  );
}
