// A finger held on a card of the hand reads it: standing still it opens the card's explanation, as a hold on anything
// does (Tip.tsx), and sliding along the row it reads each card it passes large. Lifted off the row it takes the card it
// reads with it, as a drag. A finger that moves before the hold is the drag's or the row's (ui/drag.ts).

import { swallowReleaseClick } from "../click.ts";
import { cancelDrags } from "../drag.ts";
import { whenHeld } from "../hold.ts";
import { tips } from "../Tip.tsx";

/** How long a finger stands before its slide reads: just under a tooltip's hold (Tip.tsx `TIP_PRESS_MS`, 400). */
export const READ_MS = 360;
/** How far a finger may stray and still be held, in window px. */
const STRAY = 6;

export type FingerRead = {
  readonly event: PointerEvent;
  readonly uid: number;
  /** The card of the row a finger at `clientX` is over, or null. */
  readonly under: (clientX: number) => number | null;
  /** The row's top and foot on the window. */
  readonly row: () => { readonly top: number; readonly bottom: number };
  /** The card read now, or null once the finger is gone. */
  readonly read: (uid: number | null) => void;
  /** The finger left the row by its top with this card. */
  readonly lift: (uid: number, at: PointerEvent) => void;
};

/** Watches a finger's press on a card of the hand for a hold. */
export function readByFinger(o: FingerRead): void {
  const id = o.event.pointerId;
  const from = { x: o.event.clientX, y: o.event.clientY };
  let held = false;
  let uid: number | null = null;
  const show = (next: number) => {
    if (next === uid) return;
    uid = next;
    o.read(next);
  };
  const letGo = whenHeld(o.event.timeStamp, READ_MS, () => {
    // No drag starts from this press any more.
    cancelDrags();
    held = true;
  });
  const stop = () => {
    letGo();
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", up, { capture: true });
    window.removeEventListener("pointercancel", gone, { capture: true });
    window.removeEventListener("blur", gone);
    if (uid !== null) o.read(null);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    if (uid === null) {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < STRAY) return;
      if (!held) return stop();
      // Its explanation gives way to the reading.
      tips.lifted(id);
      show(o.uid);
    }
    if (e.clientY < o.row().top) {
      const card = uid ?? o.uid;
      stop();
      o.lift(card, e);
      return;
    }
    show(o.under(e.clientX) ?? uid ?? o.uid);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    if (uid !== null) swallowReleaseClick();
    stop();
  };
  const gone = (e: Event) => {
    if (!("pointerId" in e) || e.pointerId === id) stop();
  };
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerup", up, { capture: true });
  window.addEventListener("pointercancel", gone, { capture: true });
  window.addEventListener("blur", gone);
}
