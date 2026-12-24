// Whether somebody points at a thing of the page, told in one place for all of them: what ends her turn (land.tsx `Asked`),
// a foe (fight.tsx), a thing of a stop (cell.tsx). The numbers of the page are then that thing's. The mouse points at what it
// is on, the keys at what they have gone to, a finger at what it is on for as long as it is down: one that has gone up points
// at nothing, whatever the browser still says. It leaves the focus on what was tapped, and whenever the page changes under
// the place of the last tap it tells of a mouse that has come there, though none has moved.
// What was asked of one turn is answered once the next begins (`useAnswered`): what still rests on RIDE ON or on a foe then
// points at nothing, until it goes off it and comes back, or a hand's breadth from where it lay.
// Regression (played by thumb and by mouse, 2026-12-24): after RIDE ON was pressed and their turn was over, the line said what
// one more ride would leave (67 where it was 20, 37 where it was 10) and the foes' bars had lost their marks, until something
// else was touched.

import type { FocusEvent, PointerEvent } from "react";
import { useLayoutEffect } from "react";
import { inputKind, kindOfPointer } from "../../../packages/shell/src/app/input.ts";

type Points = Pick<PointerEvent, "pointerType"> & Partial<Pick<PointerEvent, "clientX" | "clientY">>;
type At = { readonly x: number; readonly y: number };

/** How far a mouse goes from where a turn's end found it before it points again, and how far off a page that moves under it can put it, in px. */
const HAND = 60, STILL = 3;
/** Where the mouse last was on something that is pointed at, and where the end of a turn found it at rest. */
let last: At | null = null, rests: At | null = null;
const where = (e: Points): At | null => (e.clientX === undefined || e.clientY === undefined ? null : { x: e.clientX, y: e.clientY });
const near = (a: At | null, b: At | null, far: number): boolean => a !== null && b !== null && Math.hypot(a.x - b.x, a.y - b.y) < far;
/** Whether a mouse that is on something is still at rest there from a turn that is over. */
const atRest = (e: Points): boolean => {
  last = where(e);
  if (near(last, rests, HAND)) return true;
  rests = null;
  return false;
};

/** Whether an `enter` or an `over` is somebody's: a mouse that came after a finger is one only once it moves. */
export const pointsAt = (e: Points): boolean => kindOfPointer(e.pointerType) === "touch" || (inputKind() !== "touch" && !atRest(e));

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
    if (e.pointerType === "mouse" && !atRest(e)) on();
  },
  onPointerLeave: (e: Points): void => {
    // It has gone off it, or only what lay under it has gone: then it still rests there.
    const at = where(e);
    if (!near(at, rests, STILL)) rests = null;
    if (!near(at, last, STILL)) last = null;
    off();
  },
  onFocus: (e: Pick<FocusEvent, "target">): void => {
    if (inputKind() !== "touch" && e.target.matches(":focus-visible")) on();
  },
  onBlur: off,
});

/** With each new `turn` nothing is pointed at (`off`), whatever rests there. */
export function useAnswered(turn: number | null, off: () => void): void {
  useLayoutEffect(() => {
    rests = last;
    off();
    // `off` is the same for every turn.
  }, [turn]);
}
