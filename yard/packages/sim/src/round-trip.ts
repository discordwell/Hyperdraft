// A player that goes round. Between fights it takes a choice, comes back by the next to the very state it was in, and takes
// the same choice again, until the run's actions are used up: a menu worth opening, with nothing in it worth taking. Seen on
// Last Train 15a980d6e (Hard, seed 2000059, with habits): the sale at the last stop was opened and left 9,800 times, and the
// row said "capped", which reads as a run lost. A person who has looked into a menu and left it does something else.

import { createHash } from "node:crypto";

export class RoundTrip {
  private readonly made = new Map<string, Map<string, number>>();

  /**
   * The choice to make in `state` where the player says `key`: that one, or, where it was made in this very state oftener
   * than another of `keys`, the last of those made least (what leaves a page stands last on it).
   */
  way(state: unknown, key: string, keys: () => readonly string[]): string {
    const here = createHash("sha256").update(JSON.stringify(state)).digest("base64");
    const made = this.made.get(here) ?? new Map<string, number>();
    this.made.set(here, made);
    const times = (k: string): number => made.get(k) ?? 0;
    let way = key;
    if (times(key) > 0) {
      const all = keys();
      const least = Math.min(...all.map(times));
      if (times(key) > least) way = all.findLast((k) => times(k) === least)!;
    }
    made.set(way, times(way) + 1);
    return way;
  }
}
