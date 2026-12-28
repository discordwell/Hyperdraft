// The places of a fight's train, from 1 to `flatcars`: which of them a card can stand on, and how one goes.
//
// A boxcar's place goes with it. From the moment it is off the train no card can stand there (`TrainState.shut`), and once
// what took it off has been done the train draws together: what stood behind moves up. It waits for that because a pass
// and a chain of answers go by the places as they were (`closeUp`: after a card or an act of hers, and as a turn starts).

import type { Lay, TrainCtx, TrainState } from "../types.ts";
import { at } from "../types.ts";

/** Whether nothing is coupled on this place and a card could be. A card laid there this turn is not asked for. */
export const isEmpty = (s: TrainState, flatcar: number): boolean => s.cars[at(flatcar)] === undefined && s.shut?.includes(flatcar) !== true;

/** The empty places, front to back. */
export const emptyPlaces = (s: TrainState): number[] => Array.from({ length: s.flatcars }, (_, i) => i + 1).filter((f) => isEmpty(s, f));

/** The first carriage with no card on it, coupled or laid, or null. */
export const firstEmpty = (s: TrainState): number | null => emptyPlaces(s).find((f) => !s.laid.some((l) => l.flatcar === f)) ?? null;

/** A record keyed by flatcar, renumbered (a flatcar mapped to null leaves it). */
function renumbered<T>(r: Readonly<Record<string, T>>, to: (f: number) => number | null): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(r)) {
    const n = to(Number(k));
    if (n !== null) out[at(n)] = v;
  }
  return out;
}

/** These places, with nothing on them, leave the train: each one behind moves up, in order, with everything keyed by its place (what is kept by a carriage's card stays with it). */
export function takeAway(s: TrainState, places: readonly number[]): void {
  const taken = new Set(places);
  const to = (f: number): number | null => (taken.has(f) ? null : f - places.filter((x) => x < f).length);
  const moved = <T extends Lay>(ls: readonly T[]): T[] => ls.map((l) => ({ ...l, flatcar: to(l.flatcar) ?? l.flatcar }));
  s.cars = renumbered(s.cars, to);
  s.holds = renumbered(s.holds, to);
  s.boarders = renumbered(s.boarders, to);
  if (s.whose !== undefined) s.whose = renumbered(s.whose, to);
  s.laid = moved(s.laid);
  s.next.back = moved(s.next.back);
  s.flatcars -= taken.size;
}

/** The places of the boxcars that are gone leave the train. Each is told, the rearmost first, so the numbers of those still to be told stand. */
export function closeUp(ctx: TrainCtx): void {
  const { s, port } = ctx;
  if (s.shut === undefined) return;
  const shut = [...s.shut].sort((a, b) => b - a);
  delete s.shut;
  takeAway(s, shut);
  for (const flatcar of shut) port.emit("closeUp", 0, { flatcar });
}
