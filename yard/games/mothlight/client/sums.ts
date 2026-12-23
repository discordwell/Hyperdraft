// The sums of a run, in Pip's boat and on the string of lights: the deck, the purse, the health, the relics. What is
// given flies to its sum, and the sum counts it as it lands: the deck said one more before the card had left its place
// (filmed 2026-12-23).
//
//   n={useLanded("deck", o.owned.length)}   // what is said of a sum the run has `n` of
//   const lands = holds("deck", was);       // something is on its way: the sum stays at `was` …
//   lands(2); lands();                      // … two of it are there; and now all of it

import { useLayoutEffect, useSyncExternalStore } from "react";

export type Sum = "deck" | "gold" | "health" | "relics";

/** What is on its way to each sum, the first sent first. */
const away = new Map<Sum, { was: number }[]>();
/** What the run was last seen to have of each. */
const had = new Map<Sum, number>();
const told = new Set<() => void>();
const tell = (): void => { for (const t of [...told]) t(); };

/** What the run had of it as the page was last drawn. */
export const saidOf = (of: Sum): number | null => had.get(of) ?? null;

/** What a sum says while something is on its way to it, where the run has `n`. */
export function landed(of: Sum, n: number): number {
  const first = away.get(of)?.[0];
  return first === undefined ? n : first.was < n ? Math.min(n, first.was) : Math.max(n, first.was);
}

/** Keeps a sum at `was` until what it is given has come: gives what says that `part` of it has, or all of it. */
export function holds(of: Sum, was: number | null): (part?: number) => void {
  if (was === null) return () => {};
  const one = { was };
  away.set(of, [...(away.get(of) ?? []), one]);
  tell();
  return (part) => {
    if (part === undefined) away.set(of, away.get(of)!.filter((x) => x !== one));
    else one.was += part;
    tell();
  };
}

const subscribe = (t: () => void): (() => void) => { told.add(t); return () => told.delete(t); };

export function useLanded(of: Sum, n: number): number {
  useLayoutEffect(() => { had.set(of, n); }, [of, n]);
  const now = (): number => landed(of, n);
  return useSyncExternalStore(subscribe, now, now);
}
