// The Last Rally on Hard: the hall hears out so many cards a turn, and throws a chair at you for every one after them, as
// soon as it is done. A card you spend is not said to the hall, and nor is a favor you ask for.

import type { EncSim } from "@yard/core";
import { dealHit } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** How many cards of a turn they hear out, and what each after them does to you. */
type Data = { readonly after: number; readonly hits: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

export const theFloorRule: RoomRule = {
  id: "the_floor",
  hooks: {
    cardDone: (es) => {
      const { after, hits } = dataOf(es);
      if (es.enc.turnState.played > after) dealHit(es, { src: "case" }, null, { unit: "player" }, hits, true);
    },
  },
  observe: (es) => {
    const { after, hits } = dataOf(es);
    const n = Math.max(0, after - es.enc.turnState.played);
    return { short: n > 0 ? `They hear ${n} more ${n === 1 ? "card" : "cards"}` : `The next card hits you for ${hits}`, sign: { n: n > 0 ? n : `−${hits}` } };
  },
};
