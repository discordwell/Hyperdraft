// A finger held on a thing that shows itself large at a tap: it sees the same. A note of its own lay over two other cards on
// a phone and said less (2026-12-24).

import type { PointerEvent } from "react";
import { useEffect, useRef } from "react";

/** So long it lies there to be held and no tap, ms: after that a phone gives no press for it. */
const HELD_MS = 420;

export function useHeld(shows: () => void) {
  const lies = useRef(0), off = (): void => clearTimeout(lies.current);
  useEffect(() => off, []);
  return {
    onPointerDown: (e: PointerEvent): void => { off(); if (e.pointerType !== "mouse") lies.current = window.setTimeout(shows, HELD_MS); },
    onPointerUp: off, onPointerCancel: off, onPointerLeave: off,
    onContextMenu: (e: { preventDefault(): void }): void => e.preventDefault(),
  };
}
