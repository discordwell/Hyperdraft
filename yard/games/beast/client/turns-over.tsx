// An Unknown on the plan is seen to become what it is (2026-12-27). He sees what one is from the room before it (as asked,
// 2026-12-24; content/map.ts `odd`), and it was so from one page to the next with nothing said: a first-time player who had picked
// his way for its two question marks found two fights there. Its sign turns over in front of him once, the first time it can
// be gone to, and the room keeps a small question mark at its corner for good.

import type { ReactNode } from "react";
import { useLayoutEffect, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { run, useMoves, usePace } from "./door.tsx";
import { ease } from "./skin/foe-pose.ts";

/** In ms at Normal from the plan that first shows it: the page has come to rest, and the sign is over. */
const TURNS = { from: 500, over: 1000 } as const;

/** The rooms whose sign has turned over, kept for the page's life as his course is (grid.tsx). */
const turned = new Set<string>();

/** How far the sign of `of` has turned, 0 to 1: 1 at once with motion off, on a held clock, for one that has turned, and with none to turn (null). */
export function useTurnsOver(of: string | null): number {
  const store = useStore(), moves = useMoves(), pace = usePace();
  const [far, setFar] = useState(1);
  useLayoutEffect(() => {
    if (of === null || !moves || turned.has(of) || store.clock.frozen()) return;
    setFar(0);
    const stop = run(store.clock, (ms) => {
      const u = ease(ms / pace, TURNS.from, TURNS.over);
      setFar(u);
      if (u >= 1) turned.add(of);
      return u < 1;
    });
    return () => (stop(), setFar(1));
  }, [store, of, moves, pace]);
  return far;
}

/** A sign `far` of the way over from what it was to what it is: up off the sheet, on its edge half way, and down again. */
export function TurnsOver(props: { readonly far: number; readonly was: ReactNode; readonly is: ReactNode }) {
  const { far } = props;
  if (far >= 1) return props.is;
  const up = Math.sin(Math.PI * far);
  return <span data-turns-over="" style={{ display: "inline-flex", transform: `scale(${1 + 0.35 * up}) scaleX(${Math.max(0.04, Math.abs(Math.cos(Math.PI * far)))})` }}>{far < 0.5 ? props.was : props.is}</span>;
}
