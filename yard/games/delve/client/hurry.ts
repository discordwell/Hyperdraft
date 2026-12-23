// The page's own moves under way, and the press that hurries them (2026-12-23, as asked: "the next press hurries it"). A
// press goes on to what it was made on: nothing under a move waits for it.

import { SKIP_RATE } from "../../../packages/shell/src/stage/timing.ts";

const under = new Set<Animation>();
const PRESSES = ["pointerdown", "keydown"] as const;

function hurry(e: Event): void {
  // A key held down is one press.
  if ((e as Partial<KeyboardEvent>).repeat === true) return;
  for (const a of under) a.updatePlaybackRate(SKIP_RATE);
}

/** `a`, which the next press plays out as fast as the replay's first skip does. */
export function hurried(a: Animation): Animation {
  if (under.size === 0) for (const on of PRESSES) window.addEventListener(on, hurry, true);
  under.add(a);
  const over = (): void => {
    if (under.delete(a) && under.size === 0) for (const on of PRESSES) window.removeEventListener(on, hurry, true);
  };
  a.finished.then(over, over);
  return a;
}
