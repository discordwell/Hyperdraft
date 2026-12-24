// Which figures the stage draws in their picture at work this frame (rail/scenery.ts `dress`): the card over a carriage
// stands out of the way of that picture for as long as it is there (fight.tsx `CoupledChip`).

import { useSyncExternalStore } from "react";
import type { FigureId } from "../../../packages/shell/src/game.ts";

const working = new Set<FigureId>();
const listeners = new Set<() => void>();

/** The stage draws `who` in this pose now. */
export function drawnIn(who: FigureId, pose: string): void {
  const works = pose === "attack";
  if (works === working.has(who)) return;
  if (works) working.add(who);
  else working.delete(who);
  for (const fn of [...listeners]) fn();
}

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export function useAtWork(who: FigureId): boolean {
  const now = (): boolean => working.has(who);
  return useSyncExternalStore(subscribe, now, now);
}
