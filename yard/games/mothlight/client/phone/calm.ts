// The sea at rest on a phone. A phone that draws a moving sea for as long as somebody thinks over a card gets warm, so
// once no finger has touched it for a while the sea runs slower and lies still, and nothing is drawn until the next
// touch, or until the fight itself moves. A desk's sea never rests.

import { useEffect } from "react";

/** No touch for this long and the sea begins to settle; how long it takes to, and to run again. */
const REST = { after: 20_000, settle: 3_000, rise: 500 } as const;

let touchedAt = 0;
if (typeof window !== "undefined") {
  const touched = () => {
    touchedAt = performance.now();
    document.documentElement.removeAttribute("data-resting");
  };
  for (const e of ["pointerdown", "pointermove", "pointerup", "keydown"]) window.addEventListener(e, touched, { capture: true, passive: true });
}

/** The coast of the pages between fights rests as the sea does: what twinkles and turns there stops where it is (skin/phone.ts). */
export function useCalm(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const since = performance.now();
    const look = setInterval(() => document.documentElement.toggleAttribute("data-resting", performance.now() - Math.max(since, touchedAt) > REST.after), 1000);
    return () => {
      clearInterval(look);
      document.documentElement.removeAttribute("data-resting");
    };
  }, [on]);
}

/** A sea's own time, the clock's where it is not `on`: `at` is told the clock's (ms) every frame and says the sea's, which stops while it rests. */
export function makeCalm(on: () => boolean, clock: () => number = () => performance.now(), touched: () => number = () => touchedAt) {
  let last: number | null = null, sea = 0, run = 1, moved = clock();
  return {
    /** `moving`: something plays, touched or not. */
    at(ms: number, moving: boolean): number {
      if (!on()) return ms;
      const now = clock(), step = last === null ? 0 : Math.max(0, Math.min(100, ms - last));
      if (last === null) sea = ms;
      last = ms;
      if (moving) moved = now;
      const rests = now - Math.max(moved, touched()) > REST.after;
      run = Math.min(1, Math.max(0, run + (rests ? -step / REST.settle : step / REST.rise)));
      sea += step * run * run * (3 - 2 * run);
      return sea;
    },
    rests: () => on() && run === 0,
  };
}
