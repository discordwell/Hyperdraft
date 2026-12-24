// What is in the air: on its way to the run bar and not there yet. The bar counts a thing as it lands, not as it leaves.
// Whatever flies something there (run/Flights.tsx between fights, the coins of a case that closes) says so here, and what a
// night gives back to his health does as its own bar fills (RunBar.tsx `HealBar`).

import { useSyncExternalStore } from "react";

/** Where on the bar a thing lands. */
export type Landing = "deck" | "purse" | "shelf" | "heart";

const up: Record<Landing, number> = { deck: 0, purse: 0, shelf: 0, heart: 0 };
const counts = new Set<() => void>();
const landings = new Set<(at: Landing) => void>();

const tell = (): void => {
  for (const fn of [...counts]) fn();
};

/**
 * `n` leave for `at` now; fewer than none where they are paid out of it, and it falls as each is laid down. Gives back what lands `some` of them, or all
 * that are left; one that never flies on lands too, so the bar always comes to its true number.
 */
export function leaves(at: Landing, n: number): (some?: number) => void {
  let left = n;
  up[at] += n;
  tell();
  return (some = left) => {
    const now = n < 0 ? Math.max(some === left ? left : -Math.abs(some), left) : Math.min(some, left);
    if (now === 0) return;
    left -= now;
    up[at] -= now;
    tell();
    if (n > 0) for (const fn of [...landings]) fn(at);
  };
}

/** How many of `at`'s are still in the air. */
export function useAir(at: Landing): number {
  return useSyncExternalStore(
    (fn) => {
      counts.add(fn);
      return () => void counts.delete(fn);
    },
    () => up[at],
    () => up[at],
  );
}

/** Hears each landing until the returned stop is called. */
export function onLanding(fn: (at: Landing) => void): () => void {
  landings.add(fn);
  return () => void landings.delete(fn);
}
