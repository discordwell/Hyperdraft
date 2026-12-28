// Which relics did their thing in what the last action came to, and how often: for a page that holds them folded away, where
// the light that tells it goes by. Regression (a stranger on a phone, 2026-12-28): two men lost 36 health as a turn began, to
// two relics that answered each other, and nothing on the page said to what.

import type { EventBlock, GameEvent } from "@yard/core";

type Entry = EventBlock | GameEvent;

/** By relic, in the order they first did. */
export function actedIn(events: readonly EventBlock[]): ReadonlyMap<string, number> {
  const out = new Map<string, number>();
  const walk = (xs: readonly Entry[]): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children);
      else if (x.e === "triggered" && x.by.src === "relic") out.set(x.by.relic, (out.get(x.by.relic) ?? 0) + 1);
    }
  };
  walk(events);
  return out;
}
