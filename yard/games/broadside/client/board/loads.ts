// What each side holds as a turn begins, as the page that plays the turn needs it: every card's own blow comes of its verbs.

import { tongue } from "../../content/game.ts";
import type { Fight } from "../../fight/index.ts";
import type { Loads } from "./turn.js";

/** The verbs of the cards in each side, in their order; a card that repeats the one before it has that one's. */
export function loadsOf({ ports, cards }: Fight): Loads {
  return Object.fromEntries(Object.entries(ports).map(([side, loads]) => {
    let before: readonly string[] = [];
    return [side, loads.map(({ c }) => {
      const { id, level } = cards[c]!;
      const verbs = tongue.face(id, level).does.map((u) => u.v);
      if (!verbs.includes("echo")) before = verbs;
      return [c, before] as const;
    })];
  }));
}
