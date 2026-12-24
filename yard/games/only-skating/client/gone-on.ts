// What she has brought up on a page between fights (closer.tsx, raise.tsx) is down for good once that page has gone on, or
// was gone back to: UNDO shows the page as it stood, with nothing up on it.
// Regression (2026-12-24): UNDO pressed while the hammock still sank under her left its close look up as taken, with no way
// on, no way back and nothing more to take back: only a reload helped.

import { useEffect } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { ObsOf } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";

/** `on`: the page it was brought up on (`shown` then), or null with nothing up; `down` puts it down. Whether that page has gone on. */
export function useGoneOn(on: ObsOf<Shape> | null, down: () => void): boolean {
  const { shown, shell } = useSnap<Shape>();
  const past = on !== null && on !== shown, back = shell.back === true;
  useEffect(() => {
    if (past) down();
  }, [down, past]);
  // Taken back before the page had gone on, it is the same page still.
  useEffect(() => {
    if (back) down();
  }, [back, down]);
  return past;
}
