// The Last Rally on Hard: the hall hears out so many cards a turn, and throws a chair at you for every one after them, as
// soon as it is done. A card you spend is not said to the hall, and nor is a favor you ask for.

import type { EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { openStrike, hitFromRoom, roomBlow, strikesNow, strikesOpen } from "../strikes.ts";

/** How many cards of a turn they hear out, and what each after them does to you. */
type Data = { readonly after: number; readonly hits: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

export const theFloorRule: RoomRule = {
  id: "the_floor",
  hooks: {
    cardDone: (es) => {
      const { after, hits } = dataOf(es);
      if (es.enc.turnState.played > after) hitFromRoom(es, "A chair", hits);
    },
  },
  observe: (es) => {
    const { after } = dataOf(es), hits = roomBlow(es, dataOf(es).hits);
    const open = strikesOpen(es);
    if (open != null) return openStrike(open);
    // A card that still asks you something is not done, and they have heard it all the same.
    const n = Math.max(0, after - es.enc.turnState.played - (open === undefined ? 0 : 1));
    return { strikes: strikesNow(es), short: n > 0 ? `They hear ${n} more ${n === 1 ? "card" : "cards"}` : `The next card hits you for ${hits}`, sign: { n: n > 0 ? n : `\u2212${hits}` } };
  },
};
