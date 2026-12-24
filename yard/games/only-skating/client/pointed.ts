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
// So it is with a page that comes (`usePageCame`): what lies where the mouse was pressed is pointed at by nobody until the
// mouse goes from there, and stands as everything beside it does.
// Regression (2026-12-24, a machine that fidgets): a press on a stop of the map led to a fight whose second card came to lie
// under the mouse. It stood up, and the fight began with 2 of its 3 energy, a trick on the line, a hit on the foe's bar and
// RIDE ON at −13 where it was −9.

import type { FocusEvent, PointerEvent } from "react";
import { useLayoutEffect } from "react";
import { inputKind, kindOfPointer } from "../../../packages/shell/src/app/input.ts";

type Points = { readonly pointerType: string } & Partial<Pick<PointerEvent, "clientX" | "clientY">>;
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

/** Where the mouse is, and where it lay as the page came, until it goes from there. */
let mouse: At | null = null, lay: At | null = null;
/** On the page's root while it lies there. */
const LIES = "data-mouse-lies";
/** Before a rule for what is under the mouse (`:hover`) that lifts it or makes it larger. */
export const WENT_THERE = `:where(:root:not([${LIES}]))`;
const goes = (e: globalThis.PointerEvent): void => {
  if (e.pointerType !== "mouse") return;
  mouse = where(e);
  if (lay === null || near(mouse, lay, STILL)) return;
  lay = null;
  document.documentElement.removeAttribute(LIES);
};
let heard: unknown = null;
function hear(): void {
  if (globalThis.window === undefined || heard === window) return;
  heard = window;
  for (const type of ["pointermove", "pointerdown"] as const) window.addEventListener(type, goes, { capture: true, passive: true });
}
hear();

/** Whether the mouse only lies there since the page came. */
export const onlyLies = (e: Points): boolean => near(where(e), lay, STILL);

function pageCame(): void {
  hear();
  lay = inputKind() === "touch" ? null : mouse;
  if (lay !== null) document.documentElement.setAttribute(LIES, "");
}
/** For a page: as it comes, and with each new `part` of it, nobody points at what lies under the mouse. */
export const usePageCame = (part?: number): void => useLayoutEffect(pageCame, [part]);

/** Whether an `enter` or an `over` is somebody's: a mouse that came after a finger is one only once it moves. */
export const pointsAt = (e: Points): boolean => kindOfPointer(e.pointerType) === "touch" || (inputKind() !== "touch" && !atRest(e) && !onlyLies(e));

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
    if (e.pointerType === "mouse" && !atRest(e) && !onlyLies(e)) on();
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
    pageCame();
    off();
    // `off` is the same for every turn.
  }, [turn]);
}
