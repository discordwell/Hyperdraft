// Whether somebody points at a thing of the page, told in one place for all of them: what ends her turn (land.tsx `Asked`),
// a foe (fight.tsx), a thing of a stop (cell.tsx). The numbers of the page are then that thing's. The mouse points at what it
// is on, the keys at what they have gone to, a finger at what it is on for as long as it is down: one that has gone up points
// at nothing, whatever the browser still says. It leaves the focus on what was tapped, and whenever the page changes under
// the place of the last tap it tells of a mouse that has come there, though none has moved.
// Regression (played by thumb, 2026-12-24): after RIDE ON was tapped and their turn was over, the line said what one more ride
// would leave (67 where it was 20) and the foes' bars had lost their marks, until something else was touched.

import type { FocusEvent, PointerEvent } from "react";
import { inputKind, kindOfPointer } from "../../../packages/shell/src/app/input.ts";

type Points = Pick<PointerEvent, "pointerType">;
/** Whether an `enter` or an `over` is somebody's: a mouse that came after a finger is one only once it moves. */
export const pointsAt = (e: Points): boolean => kindOfPointer(e.pointerType) === "touch" || inputKind() !== "touch";

/** `off`, once the finger that is down goes up, wherever that is. */
export function tillUp(e: Points, off: () => void): void {
  if (kindOfPointer(e.pointerType) !== "touch") return;
  const over = new AbortController();
  for (const end of ["pointerup", "pointercancel"] as const) window.addEventListener(end, () => (over.abort(), off()), { signal: over.signal });
}

/** For the element that is pointed at. */
export const pointing = (on: () => void, off: () => void) => ({
  onPointerEnter: (e: Points): void => {
    if (!pointsAt(e)) return;
    on();
    tillUp(e, off);
  },
  onPointerMove: (e: Points): void => {
    if (e.pointerType === "mouse") on();
  },
  onPointerLeave: off,
  onFocus: (e: Pick<FocusEvent, "target">): void => {
    if (inputKind() !== "touch" && e.target.matches(":focus-visible")) on();
  },
  onBlur: off,
});
