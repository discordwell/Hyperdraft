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
