// What a mouse has come to since it last did something: a mouse left where it pressed, or where it let a card go, points at
// nothing yet, and the page shows the turn as it stands. Used by the lever (lever.tsx) and by the foes' figures, whose
// press moves the sight (fight.tsx `AimSight`).

import { useEffect, useRef } from "react";

export type Point = { readonly x: number; readonly y: number };

/** How far a mouse moves, in the window's pixels, before it has come to a thing again after its last press. */
export const MOVED = 3;

/** How far it goes from where it pressed, in the window's px, before a press there is a new one and does not hurry on what that one began (the shell's own: app/App.tsx `CAME`). */
export const GONE = 24;

/** Where the pointer last pressed, until it has moved from there. */
export type LastPress = { at: Point | null };

/** Tells of the pointer at `p`, wherever on the page that is: once it has left the spot it pressed, that spot is like any other. */
export function strays(last: LastPress, p: Point, by = MOVED): void {
  if (last.at !== null && Math.hypot(p.x - last.at.x, p.y - last.at.y) > by) last.at = null;
}

/** Whether a pointer here has come to rest: a finger's hold always, a mouse once it has left the spot it last pressed. */
export function comes(last: LastPress, p: Point, kind: string): boolean {
  strays(last, p);
  return last.at === null || kind !== "mouse";
}

/** Whether a press now is the last one's again, its pointer never gone from there (`strays` by `GONE`): a mouse's, clicked on while a turn plays. A finger comes down anew each time. */
export const hurries = (last: LastPress, kind: string): boolean => last.at !== null && kind === "mouse";

/** Whether a pointer at `p` was over `r` as the thing drawn there came: it has not come to it, it was there. */
export const wasThere = (p: Point | null, r: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }): boolean => p !== null && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;

/** Hears every move of the pointer in the window, before anything on the page does. */
export function usePointerMoves(hear: (p: Point) => void): void {
  const now = useRef(hear);
  now.current = hear;
  useEffect(() => {
    const on = (e: PointerEvent): void => now.current({ x: e.clientX, y: e.clientY });
    window.addEventListener("pointermove", on, true);
    return () => window.removeEventListener("pointermove", on, true);
  }, []);
}

/** Where the mouse is, as far as the page has been told; a finger is nowhere once it has lifted. */
let mouse: Point | null = null;
export const mouseAt = (): Point | null => mouse;

/** Presses closer together than this, ms, are one row of them: whoever makes them hurries on, and chooses nothing. */
const ROW = 500;
/** How far apart, in the window's px, two of them are made for one place. */
const ONE_PLACE = 24;
let row: { readonly from: number; readonly last: number; readonly at: Point | null } = { from: Number.NEGATIVE_INFINITY, last: Number.NEGATIVE_INFINITY, at: null };
let seen = Number.NEGATIVE_INFINITY;

/** The row a press at `t` belongs to: the one before it goes on, by the same means and in the same place, or it begins one. Pure. */
export function rowWith(was: typeof row, t: number, at: Point | null): typeof row {
  const goesOn = t - was.last <= ROW && (at === null ? was.at === null : was.at !== null && Math.hypot(at.x - was.at.x, at.y - was.at.y) <= ONE_PLACE);
  return { from: goesOn ? was.from : t, last: t, at };
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  for (const heard of ["pointermove", "pointerdown"] as const) window.addEventListener(heard, (e) => void (mouse = e.pointerType === "mouse" ? { x: e.clientX, y: e.clientY } : null), true);
  window.addEventListener("pointerdown", (e) => void (row = rowWith(row, e.timeStamp, { x: e.clientX, y: e.clientY })), true);
  window.addEventListener("keydown", (e) => void (row = rowWith(row, e.timeStamp, null)), true);
}

/** What the page offers can be seen from `at` on (going.ts `useComes`). */
export const seenFrom = (at: number): void => void (seen = at);

/**
 * Whether the last press is one of a row that began before what the page offers could be seen. The way on then takes none
 * of it: it lies where the lever ended the turn that won the fight, and leaves the offer for good.
 */
export const inARow = (): boolean => row.from < seen;
