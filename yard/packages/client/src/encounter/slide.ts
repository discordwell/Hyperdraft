// A card that changes its place on the table is seen to go there: out of the hand, or from where it was let go, into the
// clip, and back. It is in its new place at once for every press; only its picture is still on the way.

import { paced } from "../shared/app/pace.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { CLIP_MS } from "../shared/timeline/durations.ts";

/** `el`, which stands at `to`, comes there from `from`; both in design pixels. */
export function slideIn(el: HTMLElement | null, from: Rect | null, to: Rect): void {
  const ms = paced(CLIP_MS);
  if (el === null || from === null || ms === 0) return;
  const x = from.x + from.w / 2 - to.x - to.w / 2;
  const y = from.y + from.h / 2 - to.y - to.h / 2;
  // Over every card it passes.
  const zIndex = 30;
  el.animate([{ translate: `${x}px ${y}px`, scale: from.w / to.w, zIndex }, { translate: "0px 0px", scale: 1, zIndex }], { duration: ms, easing: "cubic-bezier(0.3, 0, 0.4, 1)" });
}
