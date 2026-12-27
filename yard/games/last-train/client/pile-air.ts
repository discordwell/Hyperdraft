// What is in the air between the train and the discard pile (thrown.tsx), for the pile's count: the Cinders a Highball
// makes are cards of it at once, and the page counts each as its lump lands.

import { useSyncExternalStore } from "react";

/** How many of the lumps the pile's count holds are still falling, how far it gives under one that landed, 0 to 1, and the most it says while lumps leave it that its cards follow later (null: none do). */
export type PileAir = { readonly falling: number; readonly dip: number; readonly most: number | null };
const STILL: PileAir = { falling: 0, dip: 0, most: null };

const flights = new Map<symbol, Partial<PileAir>>();
const listeners = new Set<() => void>();
let air: PileAir = STILL;

/** One flight's part of it, or that it is over. */
export function inTheAir(flight: symbol, part: Partial<PileAir> | null): void {
  if (part === null) flights.delete(flight);
  else flights.set(flight, part);
  const all = [...flights.values()];
  const next: PileAir = { falling: all.reduce((n, f) => n + (f.falling ?? 0), 0), dip: Math.max(0, ...all.map((f) => f.dip ?? 0)), most: all.findLast((f) => f.most != null)?.most ?? null };
  if (JSON.stringify(next) === JSON.stringify(air)) return;
  air = next;
  for (const fn of [...listeners]) fn();
}

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const airNow = (): PileAir => air;
export const usePileAir = (): PileAir => useSyncExternalStore(subscribe, airNow, airNow);
