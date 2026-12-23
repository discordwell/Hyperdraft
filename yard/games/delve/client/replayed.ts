// A page's own drawing that keeps step with the replay under it, so that a press which ends the one ends the other.

import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";

/** Calls `draw` on every frame of the replay with how far it is, in ms at Normal; null: never. */
export function useReplayed(draw: ((t: number) => void) | null): void {
  const { clock, replayer } = useStore();
  const latest = useRef(draw);
  latest.current = draw;
  const runs = draw !== null;
  useLayoutEffect(() => {
    if (!runs) return;
    let on = true;
    const frame = (): boolean => {
      const p = replayer.progress();
      if (on && p !== null) latest.current?.(p.t / Math.max(p.factor, 0.01));
      return on;
    };
    frame();
    clock.loop(frame);
    return () => void (on = false);
  }, [clock, replayer, runs]);
}
